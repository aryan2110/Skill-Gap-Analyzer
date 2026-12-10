import { z } from "zod";
import { isValidIndianStateOrUT } from "@/lib/catalogues/location-aliases";

export const MatchedLocationTypeSchema = z.enum([
  "exact_district",
  "city_to_district_alias",
  "district_spelling_normalized",
  "unmatched_local",
]);

export const PreferredTrainingLocationSchema = z.object({
  city: z.string().trim().min(1, "City or district is required.").max(120),
  stateOrUT: z
    .string()
    .trim()
    .min(1, "State or Union Territory is required.")
    .max(120)
    .refine((val) => isValidIndianStateOrUT(val), {
      message: "Please select a valid Indian State or Union Territory.",
    }),
  normalizedCity: z.string().trim().max(120).optional(),
  normalizedDistrict: z.string().trim().max(120).nullable().optional(),
  normalizedState: z.string().trim().max(120).optional(),
  matchedLocationType: MatchedLocationTypeSchema.optional(),
});

export type PreferredTrainingLocationRecord = z.infer<typeof PreferredTrainingLocationSchema>;

export const VerificationStateSchema = z.enum([
  "supported",
  "partially_supported",
  "conflicting",
  "not_found",
  "unavailable",
]);

export type VerificationState = z.infer<typeof VerificationStateSchema>;

export const SourcePublisherTypeSchema = z.enum([
  "skill_india_digital",
  "msde_pmkvy",
  "nqr",
  "nsdc_ssc",
  "government_awarding_body",
  "training_provider",
  "reputable_secondary",
  "other_public",
]);

export type SourcePublisherType = z.infer<typeof SourcePublisherTypeSchema>;

export const SourceRefSchema = z.object({
  sourceRefId: z.string().min(1),
  title: z.string().min(1),
  url: z.string().url(),
  domain: z.string().min(1),
  publisherType: SourcePublisherTypeSchema,
  publisher: z.string().min(1),
  providerCitationText: z.string().nullable().default(null),
  retrievedAt: z.string().min(1),
  publicationOrValidityDate: z.string().nullable().default(null),
});

export type SourceRef = z.infer<typeof SourceRefSchema>;

export const ClaimVerificationSchema = z.object({
  state: VerificationStateSchema,
  summary: z.string().min(1),
  evidenceExcerpt: z.string().nullable().default(null),
  sourceRefIds: z.array(z.string().min(1)).default([]),
});

export type ClaimVerification = z.infer<typeof ClaimVerificationSchema>;

export const FORBIDDEN_SCORE_KEYS = new Set([
  "score",
  "overallScore",
  "matchScore",
  "percentage",
  "matchPercentage",
  "matchRate",
  "readinessScore",
  "rankingScore",
  "weightedScore",
]);

export function assertNoScoreFields(value: unknown, path = "root"): void {
  if (value === null || typeof value !== "object") {
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((item, idx) => assertNoScoreFields(item, `${path}[${idx}]`));
    return;
  }
  for (const [key, nested] of Object.entries(value)) {
    if (FORBIDDEN_SCORE_KEYS.has(key)) {
      throw new Error(`Forbidden numerical score field "${key}" detected at ${path}.${key}`);
    }
    assertNoScoreFields(nested, `${path}.${key}`);
  }
}
