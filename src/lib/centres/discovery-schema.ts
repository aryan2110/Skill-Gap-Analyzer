import { z } from "zod";
import { isValidIndianStateOrUT } from "@/lib/catalogues/location-aliases";
import { SourcePublisherTypeSchema } from "@/lib/ai/schemas/common";

export const SchemeAssociationStatusSchema = z.enum([
  "confirmed",
  "unconfirmed",
  "not_established",
]);

export type SchemeAssociationStatus = z.infer<typeof SchemeAssociationStatusSchema>;

export const CentreListingStatusSchema = z.enum([
  "official_current",
  "official_historical",
  "secondary_source",
  "aggregate_only",
]);

export type CentreListingStatus = z.infer<typeof CentreListingStatusSchema>;

export const CentreActiveStatusSchema = z.enum([
  "confirmed_active",
  "confirmed_inactive",
  "unconfirmed",
]);

export type CentreActiveStatus = z.infer<typeof CentreActiveStatusSchema>;

export const LocationVerificationStatusSchema = z.enum([
  "official_address",
  "independently_geocoded",
  "district_only",
  "unavailable",
]);

export type LocationVerificationStatus = z.infer<typeof LocationVerificationStatusSchema>;

export const CentreDiscoveryRequestSchema = z.object({
  city: z.string().trim().max(120).optional().default(""),
  district: z.string().trim().min(1, "District or city is required.").max(120),
  stateOrUT: z
    .string()
    .trim()
    .min(1, "State or Union Territory is required.")
    .max(120)
    .refine((val) => isValidIndianStateOrUT(val), {
      message: "Please select a valid Indian State or Union Territory.",
    }),
  occupation: z.string().trim().max(180).optional().default(""),
  pmkvyCourseContext: z.string().trim().max(200).optional().default(""),
  reportId: z.string().trim().max(64).optional(),
});

export type CentreDiscoveryRequest = z.infer<typeof CentreDiscoveryRequestSchema>;

export const DiscoveredSourceMetaSchema = z.object({
  sourceRefId: z.string().min(1),
  title: z.string().min(1),
  url: z.string().url(),
  resolvedUrl: z.string().url().nullable().default(null),
  domain: z.string().min(1),
  publisherType: SourcePublisherTypeSchema,
  publisher: z.string().min(1),
  providerCitationText: z.string().nullable().default(null),
  inspected: z.boolean().default(false),
  retrievalStatus: z
    .enum(["not_inspected", "success", "failed", "blocked_or_unreadable", "skipped_private"])
    .default("not_inspected"),
  retrievedAt: z.string().min(1),
});

export type DiscoveredSourceMeta = z.infer<typeof DiscoveredSourceMetaSchema>;

export const DiscoveredCentreRecordSchema = z.object({
  centreName: z.string().min(1).max(200),
  centreId: z.string().trim().max(100).nullable().default(null),
  trainingPartner: z.string().trim().max(200).nullable().default(null),
  city: z.string().trim().max(120).nullable().default(null),
  district: z.string().trim().max(120).nullable().default(null),
  stateOrUT: z.string().trim().min(1).max(120),
  address: z.string().trim().max(400).nullable().default(null),
  latitude: z.number().min(-90).max(90).nullable().default(null),
  longitude: z.number().min(-180).max(180).nullable().default(null),
  centreType: z.string().trim().max(100).nullable().default(null),
  schemeName: z.string().trim().max(120).nullable().default(null),
  schemeAssociationStatus: SchemeAssociationStatusSchema,
  listingStatus: CentreListingStatusSchema,
  activeStatus: CentreActiveStatusSchema,
  locationVerificationStatus: LocationVerificationStatusSchema,
  courseMappings: z.array(z.string().trim().min(1).max(160)).max(10).default([]),
  sourceTitle: z.string().min(1).max(300),
  sourceUrl: z.string().url(),
  sourceAuthority: z.string().min(1).max(200),
  sourceDate: z.string().trim().max(60).nullable().default(null),
  retrievedAt: z.string().min(1),
  supportingEvidence: z.string().min(1).max(700),
  additionalSourceUrls: z.array(z.string().url()).max(5).default([]),
});

export type DiscoveredCentreRecord = z.infer<typeof DiscoveredCentreRecordSchema>;

/**
 * Raw extraction shape returned by Gemini before deterministic verification.
 * AI MUST NOT assign final verification labels; it reports observations bound to sourceRefId.
 */
export const RawExtractedCentreCandidateSchema = z.object({
  centreName: z.string().trim().min(1).max(200),
  centreId: z.string().trim().max(100).nullable().optional(),
  trainingPartner: z.string().trim().max(200).nullable().optional(),
  city: z.string().trim().max(120).nullable().optional(),
  district: z.string().trim().max(120).nullable().optional(),
  stateOrUT: z.string().trim().max(120).nullable().optional(),
  address: z.string().trim().max(400).nullable().optional(),
  centreType: z.string().trim().max(100).nullable().optional(),
  schemeName: z.string().trim().max(120).nullable().optional(),
  claimsExplicitPmkvyAssociation: z.boolean().optional().default(false),
  claimsCurrentOperationalStatus: z
    .enum(["active", "inactive", "historical_or_unconfirmed"])
    .optional()
    .default("historical_or_unconfirmed"),
  isAggregateCountOnly: z.boolean().optional().default(false),
  explicitCourseMappings: z.array(z.string().trim().max(160)).max(10).optional().default([]),
  sourceRefId: z.string().trim().min(1),
  sourceDate: z.string().trim().max(60).nullable().optional(),
  supportingEvidence: z.string().trim().min(1).max(700),
});

export type RawExtractedCentreCandidate = z.infer<typeof RawExtractedCentreCandidateSchema>;

export const RawCentreExtractionBundleSchema = z.object({
  candidates: z.array(RawExtractedCentreCandidateSchema).max(20).default([]),
  extractionNotes: z.array(z.string().max(400)).max(8).default([]),
});

export type RawCentreExtractionBundle = z.infer<typeof RawCentreExtractionBundleSchema>;

export const CentreDiscoveryResponseSchema = z.object({
  schemaVersion: z.literal("centre_discovery.v1").default("centre_discovery.v1"),
  queryContext: z.object({
    city: z.string(),
    district: z.string(),
    stateOrUT: z.string(),
    occupation: z.string().nullable(),
    pmkvyCourseContext: z.string().nullable(),
  }),
  cacheKey: z.string().min(1),
  cached: z.boolean(),
  retrievedAt: z.string().min(1),
  cacheExpiresAt: z.string().min(1),
  officialCurrent: z.array(DiscoveredCentreRecordSchema).max(10),
  officialHistorical: z.array(DiscoveredCentreRecordSchema).max(10),
  potentialLeads: z.array(DiscoveredCentreRecordSchema).max(10),
  totalIndividualRecords: z.number().int().nonnegative().max(10),
  excludedAggregateCount: z.number().int().nonnegative(),
  sources: z.array(DiscoveredSourceMetaSchema),
  searchQueriesUsed: z.array(z.string()),
  warnings: z.array(z.string()),
  limitations: z.array(z.string()),
  providerUsage: z.object({
    searchProvider: z.enum(["openai", "gemini"]).default("openai"),
    searchModel: z.string().default("gpt-4o-mini"),
    openaiSearchCalls: z.number().int().nonnegative().default(0),
    geminiSearchCalls: z.number().int().nonnegative().default(0),
    groundedSearchCalls: z.number().int().nonnegative(),
    urlContextCalls: z.number().int().nonnegative(),
    structuredExtractionCalls: z.number().int().nonnegative(),
    inspectedUrlCount: z.number().int().nonnegative(),
    webSearchQueryCount: z.number().int().nonnegative(),
    searchInputTokens: z.number().int().nonnegative().optional(),
    searchOutputTokens: z.number().int().nonnegative().optional(),
  }),
});

export type CentreDiscoveryResponse = z.infer<typeof CentreDiscoveryResponseSchema>;
