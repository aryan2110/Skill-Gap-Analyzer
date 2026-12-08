import { NextResponse } from "next/server";
import { z } from "zod";
import { getOrCreateSession } from "@/lib/auth/session";
import { generateStructuredJson } from "@/lib/ai/gemini-client";
import { RUNTIME_PROMPTS } from "@/lib/ai/prompts";
import {
  assertNoScoreFields,
  COMPARISON_REPORT_RESPONSE_JSON_SCHEMA,
  COMPARISON_REPORT_SCHEMA_VERSION,
  CandidateProfileDraftSchema,
  ComparisonReportSchema,
  TargetRequirementsSchema,
  type CandidateProfileDraft,
  type ComparisonItem,
  type ComparisonReport,
  type TargetRequirements,
} from "@/lib/ai/schemas";
import { apiErrorResponse } from "@/lib/validation/api-response";
import { checkRateLimit } from "@/lib/validation/rate-limit";

const CompareRequestSchema = z.object({
  profile: z.preprocess((val) => {
    if (val && typeof val === "object" && !Array.isArray(val)) {
      const copy = { ...(val as Record<string, unknown>) };
      delete copy.id;
      delete copy.revision;
      delete copy.updatedAt;
      delete copy.sourceMode;
      return copy;
    }
    return val;
  }, CandidateProfileDraftSchema),
  targetRequirements: TargetRequirementsSchema,
});

function deriveConciseClusterLabel(requirementName: string): string {
  const cleaned = requirementName
    .replace(/\(\s*\d+\s*hours?\s*\)/gi, "")
    .replace(/^(develop and design|monitor and manage|package software for|migrate|implement|design and develop|maintain and manage|create and maintain)\s+/i, "")
    .replace(/\s+/g, " ")
    .trim();
  const words = cleaned.split(" ").filter(Boolean);
  if (words.length <= 4 && cleaned.length <= 42) {
    return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
  }
  return words
    .slice(0, 4)
    .join(" ")
    .replace(/[,;:\-]+$/, "")
    .slice(0, 56);
}

function collectValidProfileItemIds(profile: CandidateProfileDraft): Set<string> {
  const ids = new Set<string>();
  for (const s of profile.skills) ids.add(s.itemId);
  for (const e of profile.education) ids.add(e.itemId);
  for (const x of profile.experience) ids.add(x.itemId);
  for (const p of profile.projects) ids.add(p.itemId);
  for (const c of profile.certifications) ids.add(c.itemId);
  for (const k of profile.completedCourses) ids.add(k.itemId);
  return ids;
}

function normalizeComparisonReport(
  raw: unknown,
  targetRequirements: TargetRequirements,
  profile: CandidateProfileDraft,
): ComparisonReport {
  assertNoScoreFields(raw);
  if (raw === null || typeof raw !== "object" || Array.isArray(raw)) {
    throw new Error("Comparison output must be a JSON object.");
  }

  const validProfileIds = collectValidProfileItemIds(profile);
  const obj = raw as Record<string, unknown>;
  const rawItems = Array.isArray(obj.items) ? obj.items : [];
  const byReqId = new Map<string, Record<string, unknown>>();
  for (const item of rawItems) {
    if (item && typeof item === "object" && !Array.isArray(item)) {
      const rec = item as Record<string, unknown>;
      if (typeof rec.requirementId === "string" && !byReqId.has(rec.requirementId)) {
        byReqId.set(rec.requirementId, rec);
      }
    }
  }

  const normalizedItems: ComparisonItem[] = targetRequirements.requirements.map((req) => {
    const found = byReqId.get(req.requirementId);
    let status: ComparisonItem["status"] =
      found &&
      (found.status === "evidenced" ||
        found.status === "partially_evidenced" ||
        found.status === "not_evidenced" ||
        found.status === "needs_review")
        ? found.status
        : "needs_review";

    // Post-validation: only keep matchedProfileItemIds that actually exist in the confirmed profile
    const matchedProfileItemIds = Array.isArray(found?.matchedProfileItemIds)
      ? found.matchedProfileItemIds
          .filter(
            (id): id is string =>
              typeof id === "string" && id.trim().length > 0 && validProfileIds.has(id.trim()),
          )
          .slice(0, 8)
      : [];

    const evidenceExcerpts = Array.isArray(found?.evidenceExcerpts)
      ? found.evidenceExcerpts
          .filter((e): e is string => typeof e === "string" && e.trim().length > 0)
          .map((e) => e.trim().slice(0, 480))
          .slice(0, 5)
      : [];

    // Post-validation: never allow "evidenced" without any supporting profile ID or excerpt
    if (
      status === "evidenced" &&
      matchedProfileItemIds.length === 0 &&
      evidenceExcerpts.length === 0
    ) {
      status = "needs_review";
    }

    const rawCluster =
      typeof found?.clusterLabel === "string" && found.clusterLabel.trim().length >= 2
        ? found.clusterLabel.trim().slice(0, 58)
        : deriveConciseClusterLabel(req.name);

    const evidenceSource =
      typeof found?.evidenceSource === "string" && found.evidenceSource.trim().length > 0
        ? found.evidenceSource.trim().slice(0, 150)
        : null;

    const explanation =
      typeof found?.explanation === "string" && found.explanation.trim().length > 0
        ? found.explanation.trim().slice(0, 780)
        : status === "not_evidenced"
          ? `No supporting evidence for "${req.name}" was found in your profile. This does not mean you lack the skill.`
          : `Review your profile evidence against "${req.name}".`;

    const nextStep =
      typeof found?.nextStep === "string" && found.nextStep.trim().length > 0
        ? found.nextStep.trim().slice(0, 480)
        : status === "evidenced"
          ? "Highlight concrete project outcomes demonstrating this competency."
          : `Build applied project evidence or explore verified training covering ${rawCluster}.`;

    return {
      requirementId: req.requirementId,
      requirementName: req.name,
      clusterLabel: rawCluster,
      importance: req.importance,
      status,
      matchedProfileItemIds,
      evidenceExcerpts,
      evidenceSource,
      explanation,
      nextStep,
    };
  });

  const evidencedCount = normalizedItems.filter((i) => i.status === "evidenced").length;
  const partiallyEvidencedCount = normalizedItems.filter(
    (i) => i.status === "partially_evidenced",
  ).length;
  const notEvidencedCount = normalizedItems.filter((i) => i.status === "not_evidenced").length;
  const needsReviewCount = normalizedItems.filter((i) => i.status === "needs_review").length;

  const rawSummary =
    obj.summary && typeof obj.summary === "object" && !Array.isArray(obj.summary)
      ? (obj.summary as Record<string, unknown>)
      : {};

  const overview =
    typeof rawSummary.overview === "string" && rawSummary.overview.trim().length > 0
      ? rawSummary.overview.trim().slice(0, 980)
      : `Compared your profile against ${normalizedItems.length} official competencies for ${targetRequirements.targetTitle}: ${evidencedCount} evidenced, ${partiallyEvidencedCount} partially evidenced, and ${notEvidencedCount} not yet evidenced in your resume.`;

  const keyFocusAreas = Array.isArray(rawSummary.keyFocusAreas)
    ? rawSummary.keyFocusAreas
        .filter((k): k is string => typeof k === "string" && k.trim().length > 0)
        .map((k) => k.trim().slice(0, 190))
        .slice(0, 6)
    : normalizedItems
        .filter((i) => i.status === "not_evidenced" || i.status === "partially_evidenced")
        .slice(0, 5)
        .map((i) => i.clusterLabel ?? i.requirementName);

  const report = ComparisonReportSchema.parse({
    schemaVersion: COMPARISON_REPORT_SCHEMA_VERSION,
    items: normalizedItems,
    summary: {
      overview,
      evidencedCount,
      partiallyEvidencedCount,
      notEvidencedCount,
      needsReviewCount,
      keyFocusAreas,
    },
  });

  assertNoScoreFields(report);
  return report;
}

export async function POST(req: Request) {
  try {
    const session = await getOrCreateSession();
    const rate = checkRateLimit(`compare:${session.sessionId}`, 12, 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: { code: "RATE_LIMITED", message: "Too many comparison requests. Please wait." } },
        { status: 429 },
      );
    }

    const { profile, targetRequirements } = CompareRequestSchema.parse(await req.json());
    const prompt = RUNTIME_PROMPTS.SKILL_COMPARISON;

    const normalizedSchema = z
      .unknown()
      .transform((val) => normalizeComparisonReport(val, targetRequirements, profile));

    const comparisonReport = await generateStructuredJson({
      systemInstruction: prompt.systemInstruction,
      userPrompt: `Compare the confirmed CandidateProfile against EVERY requirement in TargetRequirements and return ComparisonReport JSON with exact keys:
{
  "schemaVersion": "comparison_report.v1",
  "items": [
    {
      "requirementId": string,
      "requirementName": string (preserve official title),
      "clusterLabel": string (concise 2-4 word display label),
      "importance": "required" | "preferred" | "unclear",
      "status": "evidenced" | "partially_evidenced" | "not_evidenced" | "needs_review",
      "matchedProfileItemIds": string[] (ONLY IDs present in CandidateProfile),
      "evidenceExcerpts": string[],
      "evidenceSource": string | null,
      "explanation": string (second person: "You have demonstrated..."),
      "nextStep": string
    }
  ],
  "summary": {
    "overview": string,
    "evidencedCount": number,
    "partiallyEvidencedCount": number,
    "notEvidencedCount": number,
    "needsReviewCount": number,
    "keyFocusAreas": string[]
  }
}
Do NOT output any score or percentage.

Confirmed CandidateProfile:
${JSON.stringify(profile)}

TargetRequirements:
${JSON.stringify(targetRequirements)}`,
      schema: normalizedSchema,
      responseJsonSchema: COMPARISON_REPORT_RESPONSE_JSON_SCHEMA,
      maxOutputTokens: 4096,
    });

    return NextResponse.json({
      comparisonReport,
      promptVersion: prompt.id,
    });
  } catch (err) {
    const errorCategory =
      err instanceof z.ZodError
        ? "VALIDATION_ERROR"
        : err instanceof Error
          ? err.name || "Error"
          : "UNKNOWN_ERROR";
    const httpStatus =
      err && typeof err === "object" && "statusCode" in err && typeof err.statusCode === "number"
        ? err.statusCode
        : err instanceof z.ZodError
          ? 400
          : 500;
    console.error(
      "[analysis/compare] comparison failed",
      JSON.stringify({
        stage: "skill_comparison",
        errorCategory,
        httpStatus,
      }),
    );
    return apiErrorResponse(err, "Could not complete skill-gap comparison.");
  }
}
