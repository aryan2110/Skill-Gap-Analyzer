import { z } from "zod";
import { SourceRefSchema } from "./common";

export const TARGET_REQUIREMENTS_SCHEMA_VERSION = "target_requirements.v1" as const;

export const RequirementImportanceSchema = z.enum(["required", "preferred", "unclear"]);

export const TargetRequirementItemSchema = z.object({
  requirementId: z.string().min(1),
  name: z.string().min(1).max(160),
  category: z.string().min(1).max(80),
  importance: RequirementImportanceSchema,
  description: z.string().max(500).default(""),
  evidenceExcerpt: z.string().max(500).default(""),
  sourceRefIds: z.array(z.string().min(1)).default([]),
});

export const TargetRequirementsSchema = z
  .object({
    schemaVersion: z.literal(TARGET_REQUIREMENTS_SCHEMA_VERSION).default(TARGET_REQUIREMENTS_SCHEMA_VERSION),
    mode: z.enum(["occupation", "job_description"]),
    targetTitle: z.string().min(1).max(180),
    targetSummary: z.string().max(1200).default(""),
    sourceBasis: z.enum(["official_standard", "reputable_role_profile", "pasted_job_description"]),
    qualificationCode: z.string().max(120).nullable().default(null),
    nsqfLevel: z.string().max(60).nullable().default(null),
    awardingBody: z.string().max(180).nullable().default(null),
    sources: z.array(SourceRefSchema).default([]),
    requirements: z.array(TargetRequirementItemSchema).min(1),
    optionalGeneralSuggestions: z.array(z.string().max(300)).default([]),
    warnings: z.array(z.string().max(300)).default([]),
  })
  .strict();

export const OccupationCandidateOptionSchema = z.object({
  optionId: z.string().min(1),
  title: z.string().min(1).max(180),
  officialIdentifier: z.string().max(120).nullable().default(null),
  nsqfLevel: z.string().max(60).nullable().default(null),
  awardingBodyOrSSC: z.string().max(180).nullable().default(null),
  sourceBasis: z.enum(["official_standard", "reputable_role_profile"]),
  summary: z.string().max(500).default(""),
  sampleCompetencies: z.array(z.string().max(140)).default([]),
  sourceRefIds: z.array(z.string().min(1)).default([]),
});

export const OccupationDiscoveryResultSchema = z.object({
  query: z.string().min(1),
  options: z.array(OccupationCandidateOptionSchema),
  sources: z.array(SourceRefSchema),
  fallbackRecommended: z.boolean().default(false),
  warnings: z.array(z.string().max(300)).default([]),
});

export type RequirementImportance = z.infer<typeof RequirementImportanceSchema>;
export type TargetRequirementItem = z.infer<typeof TargetRequirementItemSchema>;
export type TargetRequirements = z.infer<typeof TargetRequirementsSchema>;
export type OccupationCandidateOption = z.infer<typeof OccupationCandidateOptionSchema>;
export type OccupationDiscoveryResult = z.infer<typeof OccupationDiscoveryResultSchema>;
