import { NextResponse } from "next/server";
import { z } from "zod";
import { getOrCreateSession } from "@/lib/auth/session";
import { getServerEnv } from "@/lib/env";
import {
  GeminiApiError,
  generateStructuredJson,
  inspectUrlsWithContext,
  runGroundedSearch,
} from "@/lib/ai/gemini-client";
import { RUNTIME_PROMPTS } from "@/lib/ai/prompts";
import {
  COURSE_RECOMMENDATION_RESPONSE_JSON_SCHEMA,
  CandidateProfileDraftSchema,
  ComparisonReportSchema,
  CourseRecommendationResultSchema,
  PreferredTrainingLocationSchema,
  SOURCE_FACT_BUNDLE_RESPONSE_JSON_SCHEMA,
  SearchResearchResultSchema,
} from "@/lib/ai/schemas";
import {
  RESEARCH_PROMPT_LIMITS,
  buildCompactResearchPromptContext,
} from "@/lib/ai/research-prompt-context";
import {
  buildGeneralLearningGuidanceFromGaps,
  buildResearchBundleFromCatalogueCourses,
  evaluateCandidateEligibility,
  filterVerifiedCoursesForOccupation,
  getOccupationById,
} from "@/lib/catalogues";
import { discoverAuditedCentres } from "@/lib/catalogues/foundation";
import {
  normalizeCacheKey,
  validateAndCapSourceUrls,
  withSourceCacheAndDedupe,
} from "@/lib/search/source-cache";
import {
  validateAndDowngradeRecommendations,
  validateAndSanitizeResearchBundle,
} from "@/lib/source-verification/policy";
import { apiErrorResponse } from "@/lib/validation/api-response";
import { checkRateLimit } from "@/lib/validation/rate-limit";

const ResearchRequestSchema = z.object({
  occupationId: z.string().trim().max(80).optional(),
  sectorId: z.string().trim().max(80).optional(),
  targetTitle: z.string().min(2).max(180),
  comparisonReport: ComparisonReportSchema,
  profile: z
    .preprocess((val) => {
      if (val && typeof val === "object" && !Array.isArray(val)) {
        const copy = { ...(val as Record<string, unknown>) };
        delete copy.id;
        delete copy.revision;
        delete copy.updatedAt;
        delete copy.sourceMode;
        return copy;
      }
      return val;
    }, CandidateProfileDraftSchema)
    .optional(),
  candidateEducationSummary: z.string().max(800).optional(),
  preferredTrainingLocation: PreferredTrainingLocationSchema.optional(),
  locationPreference: z.string().max(120).optional(),
  sourceUrls: z.array(z.string()).max(10).optional(),
});

export async function POST(req: Request) {
  try {
    const session = await getOrCreateSession();
    const rate = checkRateLimit(`research:${session.sessionId}`, 8, 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: { code: "RATE_LIMITED", message: "Too many research requests. Please wait." } },
        { status: 429 },
      );
    }

    const body = ResearchRequestSchema.parse(await req.json());
    const cappedUrls = validateAndCapSourceUrls(body.sourceUrls ?? []);
    const occupation = body.occupationId ? getOccupationById(body.occupationId) : null;

    const gaps = body.comparisonReport.items.filter(
      (item) =>
        item.status === "not_evidenced" ||
        item.status === "partially_evidenced" ||
        item.status === "needs_review",
    );
    const validRequirementIds = new Set(body.comparisonReport.items.map((i) => i.requirementId));

    // Resolve location centre count from Phase 3 indexed directory (0 AI calls)
    const locationCentreLookup = body.preferredTrainingLocation
      ? discoverAuditedCentres({
          city: body.preferredTrainingLocation.city,
          state: body.preferredTrainingLocation.stateOrUT,
          pageSize: 5,
        })
      : null;
    const locationCentreCount =
      locationCentreLookup && locationCentreLookup.ok
        ? locationCentreLookup.pagination.totalItems
        : null;

    // =========================================================================
    // STEP A: Deterministic local curated verified catalogue filtering (0 AI calls)
    // =========================================================================
    const filtered = filterVerifiedCoursesForOccupation({
      occupation,
      sectorId: body.sectorId ?? occupation?.sectorId ?? null,
      comparisonReport: body.comparisonReport,
      profile: body.profile ?? null,
      maxCandidates: RESEARCH_PROMPT_LIMITS.maxCandidatesForPrompt,
    });

    if (filtered.candidates.length > 0 && cappedUrls.length === 0) {
      const researchResult = buildResearchBundleFromCatalogueCourses(
        filtered.candidates,
        `Local curated verified catalogue filter for ${occupation?.jobRoleName ?? body.targetTitle} (sector: ${occupation?.sectorName ?? body.sectorId ?? "all"}; ${filtered.pmkvyVerifiedCandidates.length} PMKVY-verified, ${filtered.nqrOnlyCandidates.length} NQR-only, excluded ${filtered.excludedUnverifiedCount} unverified rows)`,
        {
          selectedOccupationId: occupation?.occupationId ?? null,
          locationCentreCount,
        },
      );

      // Compute deterministic eligibility status for each shortlisted course
      const eligibilityByRecordId = new Map<
        string,
        { status: "meets" | "does_not_meet" | "cannot_determine"; explanation: string }
      >();
      for (const c of filtered.candidates) {
        eligibilityByRecordId.set(
          c.courseId,
          evaluateCandidateEligibility(c, body.profile ?? null),
        );
      }

      // Project only essential gap & candidate fields into the Gemini prompt while preserving
      // full provenance & verification metadata in `researchResult` on the server.
      const compactContext = buildCompactResearchPromptContext({
        gaps,
        records: researchResult.records,
        eligibilityByRecordId,
      });

      // Operation 3: ONE structured Gemini call to evaluate & rank 0–3 PMKVY courses + optional NQR-only qualifications
      const rawRecs = await generateStructuredJson({
        systemInstruction: RUNTIME_PROMPTS.COURSE_RECOMMENDATIONS.systemInstruction,
        userPrompt: `Target occupation: ${occupation?.jobRoleName ?? body.targetTitle} (${occupation?.sectorName ?? "unspecified sector"})
Candidate background: ${body.candidateEducationSummary || "Not specified"}
Skill gaps to address:
${JSON.stringify(compactContext.gaps)}

Shortlisted verified candidates (put ONLY records with pmkvyAssociationState === "supported" in "recommendations" [0-3], and optionally records with pmkvyAssociationState !== "supported" in "otherOfficialQualifications" [0-3]; never upgrade PMKVY status):
${JSON.stringify(compactContext.candidates)}

Return CourseRecommendationResult JSON matching the configured schema. Keep whyRecommended <= 650 chars and eligibilityAssessment <= 380 chars in concise second person.`,
        schema: CourseRecommendationResultSchema,
        responseJsonSchema: COURSE_RECOMMENDATION_RESPONSE_JSON_SCHEMA,
      });

      const recommendationResult = validateAndDowngradeRecommendations(rawRecs, researchResult, {
        validRequirementIds,
        eligibilityByRecordId,
        splitUnconfirmedPmkvy: true,
      });

      const finalRecommendations =
        recommendationResult.recommendations.length === 0
          ? {
              ...recommendationResult,
              generalLearningGuidance: buildGeneralLearningGuidanceFromGaps(body.comparisonReport),
            }
          : recommendationResult;

      return NextResponse.json({
        researchResult,
        recommendationResult: finalRecommendations,
        catalogueStats: {
          shortlistedVerifiedCount: filtered.candidates.length,
          pmkvyVerifiedCandidateCount: filtered.pmkvyVerifiedCandidates.length,
          nqrOnlyCandidateCount: filtered.nqrOnlyCandidates.length,
          excludedUnverifiedCount: filtered.excludedUnverifiedCount,
          excludedIneligibleCount: filtered.excludedIneligibleCount,
          usedLocalCatalogue: true,
        },
        promptVersions: {
          sourceFactExtraction: "catalogue-deterministic-filter.v2",
          courseRecommendations: RUNTIME_PROMPTS.COURSE_RECOMMENDATIONS.id,
        },
      });
    }

    // =========================================================================
    // STEP B: Selective search grounding / URL Context ONLY when local verified
    // catalogue has 0 matching verified records for this sector/role
    // =========================================================================
    const searchMode = getServerEnv().GEMINI_SEARCH_MODE;
    const gapNames = gaps.slice(0, 6).map((g) => g.requirementName);
    const resolvedLocationString = body.preferredTrainingLocation
      ? `${body.preferredTrainingLocation.city}, ${body.preferredTrainingLocation.stateOrUT}`
      : body.locationPreference?.trim() || "";
    const locationSuffix = resolvedLocationString ? ` in ${resolvedLocationString}` : "";
    const query = `PMKVY NSQF NQR qualification training curriculum duration eligibility for ${body.targetTitle}${locationSuffix} covering ${gapNames.join(", ")}`;

    if (searchMode === "off" && cappedUrls.length === 0) {
      const now = new Date().toISOString();
      return NextResponse.json({
        researchResult: {
          schemaVersion: "source_fact_bundle.v1",
          queriesExecuted: [],
          sources: [],
          records: [],
          researchWarnings: [
            `No officially verified courses matched this sector in the local catalogue (${filtered.excludedUnverifiedCount} unverified secondary-source rows were excluded), and automatic web search is disabled (GEMINI_SEARCH_MODE=off).`,
          ],
          limitations: [
            "Unverified secondary-source course rows were excluded. No PMKVY courses were fabricated.",
          ],
          retrievedAt: now,
        },
        recommendationResult: {
          schemaVersion: "course_recommendations.v1",
          recommendations: [],
          otherOfficialQualifications: [],
          generalLearningGuidance: buildGeneralLearningGuidanceFromGaps(body.comparisonReport),
          noMatchReason:
            "No suitable verified PMKVY recommendation is currently available for this occupation in the local catalogue.",
          overallLimitations: ["Only officially verified course records may be recommended."],
        },
        promptVersions: {
          sourceFactExtraction: RUNTIME_PROMPTS.SOURCE_FACT_EXTRACTION.id,
          courseRecommendations: RUNTIME_PROMPTS.COURSE_RECOMMENDATIONS.id,
        },
      });
    }

    const cacheKey = normalizeCacheKey(["research", searchMode, query, ...cappedUrls]);
    let researchResult;

    try {
      researchResult = await withSourceCacheAndDedupe(cacheKey, async () => {
        const grounded =
          cappedUrls.length > 0
            ? await inspectUrlsWithContext({
                urls: cappedUrls,
                systemInstruction: RUNTIME_PROMPTS.SOURCE_FACT_EXTRACTION.systemInstruction,
                prompt: `Inspect these official URLs for PMKVY/NSQF training relevant to ${body.targetTitle}${locationSuffix}.`,
              })
            : await runGroundedSearch({
                systemInstruction: RUNTIME_PROMPTS.SOURCE_FACT_EXTRACTION.systemInstruction,
                queryPrompt: `${query}\n\nPrioritize skillindiadigital.gov.in, nqr.gov.in, nsdcindia.org, pmkvyofficial.org, and msde.gov.in.`,
                useUrlContext: true,
              });

        const rawBundle = await generateStructuredJson({
          systemInstruction: RUNTIME_PROMPTS.SOURCE_FACT_EXTRACTION.systemInstruction,
          userPrompt: `Retrieved sources:\n${JSON.stringify(grounded.sources)}\n\nGrounded search & URL context notes:\n${grounded.text}\n\nExtract SearchResearchResult JSON. Only use sourceRefIds from the provided sources.`,
          schema: SearchResearchResultSchema,
          responseJsonSchema: SOURCE_FACT_BUNDLE_RESPONSE_JSON_SCHEMA,
        });

        return validateAndSanitizeResearchBundle(
          {
            ...rawBundle,
            queriesExecuted: cappedUrls.length > 0 ? cappedUrls : [query],
            retrievedAt: grounded.sources[0]?.retrievedAt ?? new Date().toISOString(),
          },
          grounded.sources,
        );
      });
    } catch (searchErr) {
      const msg =
        searchErr instanceof GeminiApiError
          ? searchErr.message
          : "External source verification could not be completed.";
      const now = new Date().toISOString();
      return NextResponse.json({
        researchResult: {
          schemaVersion: "source_fact_bundle.v1",
          queriesExecuted: [query],
          sources: [],
          records: [],
          researchWarnings: [msg],
          limitations: [
            `No officially verified courses matched this sector in the local catalogue (${filtered.excludedUnverifiedCount} unverified rows excluded), and live web search was unavailable.`,
          ],
          retrievedAt: now,
        },
        recommendationResult: {
          schemaVersion: "course_recommendations.v1",
          recommendations: [],
          otherOfficialQualifications: [],
          noMatchReason: "No verified PMKVY match found for this analysis yet.",
          overallLimitations: [
            "Unverified courses were excluded and external source search was unavailable.",
          ],
        },
        promptVersions: {
          sourceFactExtraction: RUNTIME_PROMPTS.SOURCE_FACT_EXTRACTION.id,
          courseRecommendations: RUNTIME_PROMPTS.COURSE_RECOMMENDATIONS.id,
        },
      });
    }

    if (researchResult.records.length === 0) {
      return NextResponse.json({
        researchResult,
        recommendationResult: {
          schemaVersion: "course_recommendations.v1",
          recommendations: [],
          otherOfficialQualifications: [],
          noMatchReason: "No verified PMKVY match found for this analysis yet.",
          overallLimitations:
            researchResult.limitations.length > 0
              ? researchResult.limitations
              : ["Retrieved sources did not establish a verified PMKVY programme match."],
        },
        promptVersions: {
          sourceFactExtraction: RUNTIME_PROMPTS.SOURCE_FACT_EXTRACTION.id,
          courseRecommendations: RUNTIME_PROMPTS.COURSE_RECOMMENDATIONS.id,
        },
      });
    }

    const compactContext = buildCompactResearchPromptContext({
      gaps,
      records: researchResult.records,
    });

    const rawRecs = await generateStructuredJson({
      systemInstruction: RUNTIME_PROMPTS.COURSE_RECOMMENDATIONS.systemInstruction,
      userPrompt: `User skill gaps:\n${JSON.stringify(compactContext.gaps)}\n\nVerified candidates (select 0 to 3 verified PMKVY matches ONLY where pmkvyAssociationState === "supported"):\n${JSON.stringify(compactContext.candidates)}\n\nReturn CourseRecommendationResult JSON matching the configured schema.`,
      schema: CourseRecommendationResultSchema,
      responseJsonSchema: COURSE_RECOMMENDATION_RESPONSE_JSON_SCHEMA,
    });

    const recommendationResult = validateAndDowngradeRecommendations(rawRecs, researchResult, {
      validRequirementIds,
      splitUnconfirmedPmkvy: true,
    });

    return NextResponse.json({
      researchResult,
      recommendationResult,
      promptVersions: {
        sourceFactExtraction: RUNTIME_PROMPTS.SOURCE_FACT_EXTRACTION.id,
        courseRecommendations: RUNTIME_PROMPTS.COURSE_RECOMMENDATIONS.id,
      },
    });
  } catch (err) {
    const errorCategory =
      err instanceof GeminiApiError
        ? err.code
        : err instanceof z.ZodError
          ? "VALIDATION_ERROR"
          : err instanceof Error
            ? err.name
            : "UNKNOWN_ERROR";
    const httpStatus =
      err instanceof GeminiApiError ? err.statusCode : err instanceof z.ZodError ? 400 : 500;
    console.error(
      "[analysis/research] request failed",
      JSON.stringify({
        stage: "course_recommendations",
        errorCategory,
        httpStatus,
      }),
    );
    return apiErrorResponse(err);
  }
}
