import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/auth/session", () => ({
  getOrCreateSession: vi.fn(async () => ({
    sessionId: "sess_research_opt",
    expiresAt: new Date("2027-01-01T00:00:00.000Z"),
  })),
}));

vi.mock("@/lib/ai/gemini-client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/ai/gemini-client")>();
  return {
    ...actual,
    generateStructuredJson: vi.fn(),
  };
});

import { generateStructuredJson } from "@/lib/ai/gemini-client";
import {
  RESEARCH_PROMPT_LIMITS,
  buildCompactResearchPromptContext,
} from "@/lib/ai/research-prompt-context";
import {
  COURSE_RECOMMENDATION_RESPONSE_JSON_SCHEMA,
  type ComparisonReport,
} from "@/lib/ai/schemas";
import {
  buildResearchBundleFromCatalogueCourses,
  evaluateCandidateEligibility,
  filterVerifiedCoursesForOccupation,
} from "@/lib/catalogues";
import { POST as researchPost } from "@/app/api/analysis/research/route";

function makeSyntheticComparisonReport(): ComparisonReport {
  return {
    schemaVersion: "comparison_report.v1",
    items: [
      {
        requirementId: "req_1",
        requirementName: "Web Application Development with JavaScript and APIs",
        clusterLabel: "Web Development",
        importance: "required",
        status: "not_evidenced",
        matchedProfileItemIds: [],
        evidenceExcerpts: [],
        evidenceSource: null,
        explanation:
          "You have not yet demonstrated hands-on production web application development with REST APIs and frontend integration in your profile. ".repeat(
            4,
          ),
        nextStep:
          "Complete structured practical training covering HTML, CSS, JavaScript, REST APIs, and database integration with project deliverables. ".repeat(
            3,
          ),
      },
      {
        requirementId: "req_2",
        requirementName: "Database Management and SQL Queries",
        clusterLabel: "SQL & Databases",
        importance: "required",
        status: "partially_evidenced",
        matchedProfileItemIds: ["skill_1"],
        evidenceExcerpts: ["Skills: SQL (basic)"],
        evidenceSource: "Skills",
        explanation:
          "You listed basic SQL familiarity, but schema design, joins, and query optimization for production workloads need deeper verified evidence. ".repeat(
            4,
          ),
        nextStep:
          "Build a relational schema project and practice multi-table queries, indexing, and backup workflows. ".repeat(
            3,
          ),
      },
      {
        requirementId: "req_3",
        requirementName: "Software Testing and Debugging Workflows",
        clusterLabel: "Testing & QA",
        importance: "preferred",
        status: "not_evidenced",
        matchedProfileItemIds: [],
        evidenceExcerpts: [],
        evidenceSource: null,
        explanation:
          "No automated unit or integration testing experience is currently evidenced in your profile. ".repeat(
            4,
          ),
        nextStep: "Practice unit testing, defect tracking, and regression verification. ".repeat(3),
      },
    ],
    summary: {
      overview: "Candidate has foundational skills and needs structured practical coverage.",
      evidencedCount: 0,
      partiallyEvidencedCount: 1,
      notEvidencedCount: 2,
      needsReviewCount: 0,
      keyFocusAreas: ["Web Development", "SQL & Databases", "Testing & QA"],
    },
  };
}

describe("Research Prompt Optimization & Provenance Safeguards", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("reduces Gemini prompt payload substantially while preserving complete provenance in researchResult", () => {
    const report = makeSyntheticComparisonReport();
    const gaps = report.items;

    const filteredUnoptimized = filterVerifiedCoursesForOccupation({
      occupation: null,
      sectorId: "it-ites",
      comparisonReport: report,
      profile: null,
      maxCandidates: 8,
    });
    expect(filteredUnoptimized.candidates.length).toBeGreaterThan(0);

    const fullBundle = buildResearchBundleFromCatalogueCourses(
      filteredUnoptimized.candidates,
      "IT-ITeS benchmark filter",
    );
    const eligibilityMap = new Map(
      filteredUnoptimized.candidates.map((c) => [c.courseId, evaluateCandidateEligibility(c, null)]),
    );

    const legacyPromptPayload = JSON.stringify({
      gaps,
      eligibilitySummaryForPrompt: filteredUnoptimized.candidates.map((c) => ({
        sourceRecordId: c.courseId,
        courseTitle: c.courseTitle,
        pmkvyAssociationStatus: c.pmkvyAssociationStatus,
        deterministicEligibility: eligibilityMap.get(c.courseId),
      })),
      records: fullBundle.records,
    });

    const compact = buildCompactResearchPromptContext({
      gaps,
      records: fullBundle.records,
      eligibilityByRecordId: eligibilityMap,
    });
    const compactPromptPayload = JSON.stringify(compact);

    // Compact payload drops verbose boilerplate & duplicated fields by >50%
    expect(compactPromptPayload.length).toBeLessThan(legacyPromptPayload.length * 0.5);
    expect(compact.candidates.length).toBeLessThanOrEqual(
      RESEARCH_PROMPT_LIMITS.maxCandidatesForPrompt,
    );
    expect(compact.gaps[0]?.importance).toBe("required");
    // Compact gaps omit verbose explanation/nextStep prose
    expect("explanation" in (compact.gaps[0] ?? {})).toBe(false);
    expect("nextStep" in (compact.gaps[0] ?? {})).toBe(false);
    // Underlying full bundle still preserves complete provenance and verification metadata
    for (const rec of fullBundle.records) {
      expect(rec.sourceRefIds.length).toBeGreaterThan(0);
      expect(rec.verificationBreakdown).toBeDefined();
      expect(rec.qualificationExistence.evidenceExcerpt).toBeTruthy();
    }
  });

  it("transmits COURSE_RECOMMENDATION_RESPONSE_JSON_SCHEMA, uses compact prompt, and preserves deterministic PMKVY safeguards", async () => {
    const report = makeSyntheticComparisonReport();

    // Discover real shortlisted IT-ITeS candidates so we can test server-side PMKVY downgrade
    const filtered = filterVerifiedCoursesForOccupation({
      occupation: null,
      sectorId: "it-ites",
      comparisonReport: report,
      profile: null,
      maxCandidates: RESEARCH_PROMPT_LIMITS.maxCandidatesForPrompt,
    });
    expect(filtered.candidates.length).toBeGreaterThan(0);

    const pmkvyCourse = filtered.candidates.find((c) => c.pmkvyAssociationStatus === "verified");
    const nqrOnlyCourse = filtered.candidates.find((c) => c.pmkvyAssociationStatus !== "verified");

    const mockRecommendations = [];
    if (pmkvyCourse) {
      mockRecommendations.push({
        sourceRecordId: pmkvyCourse.courseId,
        recommendationType: "pmkvy_association_confirmed" as const,
        gapCoverage: [
          {
            requirementId: "req_1",
            requirementName: "Web Application Development with JavaScript and APIs",
            curriculumModuleTitle: pmkvyCourse.curriculum[0]?.title ?? null,
            nosReference: pmkvyCourse.curriculum[0]?.moduleCode ?? null,
            coverage: "direct" as const,
            reason: "Directly covers practical software and web development modules.",
          },
        ],
        whyRecommended: "Matches your web development gap with official PMKVY 4.0 verification.",
        eligibilityStatus: "cannot_determine" as const,
        eligibilityAssessment: "Verify eligibility criteria on Skill India Digital Hub.",
        limitations: ["Live batch schedules must be checked on SIDH."],
      });
    }
    // Deliberately simulate Gemini trying to misclassify an NQR-only course as PMKVY-confirmed
    if (nqrOnlyCourse) {
      mockRecommendations.push({
        sourceRecordId: nqrOnlyCourse.courseId,
        recommendationType: "pmkvy_association_confirmed" as const,
        gapCoverage: [
          {
            requirementId: "req_2",
            requirementName: "Database Management and SQL Queries",
            curriculumModuleTitle: nqrOnlyCourse.curriculum[0]?.title ?? null,
            nosReference: nqrOnlyCourse.curriculum[0]?.moduleCode ?? null,
            coverage: "partial" as const,
            reason: "Covers related data management modules.",
          },
        ],
        whyRecommended: "Addresses your database skill gap.",
        eligibilityStatus: "cannot_determine" as const,
        eligibilityAssessment: "Verify eligibility on NQR.",
        limitations: [],
      });
    }

    vi.mocked(generateStructuredJson).mockResolvedValueOnce({
      schemaVersion: "course_recommendations.v1",
      recommendations: mockRecommendations,
      otherOfficialQualifications: [],
      noMatchReason: null,
      overallLimitations: ["Confirm active batches on SIDH."],
    });

    const req = new Request("http://localhost:3000/api/analysis/research", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sectorId: "it-ites",
        targetTitle: "Junior Software Developer",
        comparisonReport: report,
        candidateEducationSummary: "B.Sc. Computer Science",
      }),
    });

    const res = await researchPost(req);
    expect(res.status).toBe(200);
    const json = await res.json();

    // 1. Verify provider-side responseJsonSchema was transmitted and prompt is compact
    expect(generateStructuredJson).toHaveBeenCalledTimes(1);
    const callArgs = vi.mocked(generateStructuredJson).mock.calls[0]?.[0];
    expect(callArgs?.responseJsonSchema).toEqual(COURSE_RECOMMENDATION_RESPONSE_JSON_SCHEMA);
    expect(callArgs?.userPrompt).not.toContain("verificationBreakdown");
    expect(callArgs?.userPrompt).not.toContain("centreAvailability");
    expect(callArgs?.userPrompt).not.toContain("batchAvailability");

    // 2. Verify complete provenance & verification metadata is preserved in HTTP response
    expect(json.researchResult.sources.length).toBeGreaterThan(0);
    expect(json.researchResult.records.length).toBeLessThanOrEqual(
      RESEARCH_PROMPT_LIMITS.maxCandidatesForPrompt,
    );
    for (const rec of json.researchResult.records) {
      expect(rec.verificationBreakdown).toBeDefined();
      expect(rec.sourceRefIds.length).toBeGreaterThan(0);
    }

    // 3. Verify server-side PMKVY safeguard: Gemini CANNOT upgrade an NQR-only course to PMKVY-confirmed
    if (nqrOnlyCourse) {
      expect(
        json.recommendationResult.recommendations.some(
          (r: { sourceRecordId: string }) => r.sourceRecordId === nqrOnlyCourse.courseId,
        ),
      ).toBe(false);
      expect(
        json.recommendationResult.otherOfficialQualifications.some(
          (r: { sourceRecordId: string; recommendationType: string }) =>
            r.sourceRecordId === nqrOnlyCourse.courseId &&
            r.recommendationType === "official_qualification_only",
        ),
      ).toBe(true);
    }
  });
});
