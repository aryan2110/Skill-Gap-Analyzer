import {
  TARGET_REQUIREMENTS_SCHEMA_VERSION,
  TargetRequirementsSchema,
  type SourceRef,
  type TargetRequirements,
} from "@/lib/ai/schemas";

export function normalizeAndValidateTargetRequirements(
  raw: unknown,
  defaults: {
    mode: "occupation" | "job_description";
    sourceBasis: "official_standard" | "reputable_role_profile" | "pasted_job_description";
    fallbackTitle?: string;
    sources?: SourceRef[];
  },
): TargetRequirements {
  if (raw === null || typeof raw !== "object" || Array.isArray(raw)) {
    throw new Error("Target requirements output must be a JSON object.");
  }

  const obj = raw as Record<string, unknown>;
  const rawReqs = Array.isArray(obj.requirements) ? obj.requirements : [];

  const requirements = rawReqs
    .filter((r): r is Record<string, unknown> => r !== null && typeof r === "object" && !Array.isArray(r))
    .map((r, idx) => {
      const name = typeof r.name === "string" ? r.name.trim().slice(0, 160) : "";
      const importance =
        r.importance === "required" || r.importance === "preferred" || r.importance === "unclear"
          ? r.importance
          : "required";
      return {
        requirementId:
          typeof r.requirementId === "string" && r.requirementId.trim().length > 0
            ? r.requirementId.trim()
            : `req_${idx + 1}`,
        name,
        category:
          typeof r.category === "string" && r.category.trim().length > 0
            ? r.category.trim().slice(0, 80)
            : "Technical",
        importance,
        description:
          typeof r.description === "string" ? r.description.trim().slice(0, 500) : "",
        evidenceExcerpt:
          typeof r.evidenceExcerpt === "string" ? r.evidenceExcerpt.trim().slice(0, 500) : "",
        sourceRefIds: Array.isArray(r.sourceRefIds)
          ? r.sourceRefIds.filter((s): s is string => typeof s === "string" && s.trim().length > 0)
          : [],
      };
    })
    .filter((r) => r.name.length > 0);

  const sourceBasis =
    obj.sourceBasis === "official_standard" ||
    obj.sourceBasis === "reputable_role_profile" ||
    obj.sourceBasis === "pasted_job_description"
      ? obj.sourceBasis
      : defaults.sourceBasis;

  return TargetRequirementsSchema.parse({
    schemaVersion: TARGET_REQUIREMENTS_SCHEMA_VERSION,
    mode: defaults.mode,
    targetTitle:
      typeof obj.targetTitle === "string" && obj.targetTitle.trim().length > 0
        ? obj.targetTitle.trim().slice(0, 180)
        : (defaults.fallbackTitle || "Target Role").slice(0, 180),
    targetSummary:
      typeof obj.targetSummary === "string" ? obj.targetSummary.trim().slice(0, 1200) : "",
    sourceBasis: defaults.mode === "job_description" ? "pasted_job_description" : sourceBasis,
    qualificationCode:
      typeof obj.qualificationCode === "string" && obj.qualificationCode.trim().length > 0
        ? obj.qualificationCode.trim().slice(0, 120)
        : null,
    nsqfLevel:
      typeof obj.nsqfLevel === "string" && obj.nsqfLevel.trim().length > 0
        ? obj.nsqfLevel.trim().slice(0, 60)
        : null,
    awardingBody:
      typeof obj.awardingBody === "string" && obj.awardingBody.trim().length > 0
        ? obj.awardingBody.trim().slice(0, 180)
        : null,
    sources: defaults.sources ?? [],
    requirements,
    optionalGeneralSuggestions: Array.isArray(obj.optionalGeneralSuggestions)
      ? obj.optionalGeneralSuggestions
          .filter((s): s is string => typeof s === "string" && s.trim().length > 0)
          .map((s) => s.trim().slice(0, 300))
      : [],
    warnings: Array.isArray(obj.warnings)
      ? obj.warnings
          .filter((s): s is string => typeof s === "string" && s.trim().length > 0)
          .map((s) => s.trim().slice(0, 300))
      : [],
  });
}
