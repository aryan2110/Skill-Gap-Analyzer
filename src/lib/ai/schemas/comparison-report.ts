import { z } from "zod";
import { RequirementImportanceSchema } from "./target-requirements";

export const COMPARISON_REPORT_SCHEMA_VERSION = "comparison_report.v1" as const;

export const ComparisonStatusSchema = z.enum([
  "evidenced",
  "partially_evidenced",
  "not_evidenced",
  "needs_review",
]);

export const ComparisonItemSchema = z
  .object({
    requirementId: z.string().min(1),
    requirementName: z.string().min(1).max(160),
    clusterLabel: z.string().min(1).max(60).optional(),
    importance: RequirementImportanceSchema,
    status: ComparisonStatusSchema,
    matchedProfileItemIds: z.array(z.string().min(1)).default([]),
    evidenceExcerpts: z.array(z.string().max(500)).default([]),
    evidenceSource: z.string().max(160).nullable().optional(),
    explanation: z.string().min(1).max(800),
    nextStep: z.string().min(1).max(500),
  })
  .strict();

export const ComparisonSummarySchema = z
  .object({
    overview: z.string().min(1).max(1000),
    evidencedCount: z.number().int().nonnegative(),
    partiallyEvidencedCount: z.number().int().nonnegative(),
    notEvidencedCount: z.number().int().nonnegative(),
    needsReviewCount: z.number().int().nonnegative(),
    keyFocusAreas: z.array(z.string().max(200)).default([]),
  })
  .strict();

export const ComparisonReportSchema = z
  .object({
    schemaVersion: z
      .literal(COMPARISON_REPORT_SCHEMA_VERSION)
      .default(COMPARISON_REPORT_SCHEMA_VERSION),
    items: z.array(ComparisonItemSchema).min(1),
    summary: ComparisonSummarySchema,
  })
  .strict();

export type ComparisonStatus = z.infer<typeof ComparisonStatusSchema>;
export type ComparisonItem = z.infer<typeof ComparisonItemSchema>;
export type ComparisonSummary = z.infer<typeof ComparisonSummarySchema>;
export type ComparisonReport = z.infer<typeof ComparisonReportSchema>;
