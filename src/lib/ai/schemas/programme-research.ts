import { z } from "zod";
import {
  ClaimVerificationSchema,
  SourceRefSchema,
  VerificationStateSchema,
} from "./common";

export const SOURCE_FACT_BUNDLE_SCHEMA_VERSION = "source_fact_bundle.v1" as const;
export const COURSE_RECOMMENDATION_SCHEMA_VERSION = "course_recommendations.v1" as const;

export const SourceRecordTypeSchema = z.enum([
  "qualification",
  "pmkvy_programme",
  "course",
  "model_curriculum",
  "training_provider",
  "training_centre",
  "batch",
  "general_learning_resource",
]);

export const CurriculumModuleFactSchema = z.object({
  title: z.string().min(1).max(200),
  moduleCode: z.string().max(60).nullable().optional(),
  topics: z.array(z.string().max(200)).default([]),
  evidenceExcerpt: z.string().max(400).nullable().default(null),
  sourceRefIds: z.array(z.string().min(1)).default([]),
});

export const LearningOutcomeFactSchema = z.object({
  outcome: z.string().min(1).max(300),
  evidenceExcerpt: z.string().max(400).nullable().default(null),
  sourceRefIds: z.array(z.string().min(1)).default([]),
});

export const DurationFactSchema = z.object({
  statedText: z.string().max(160).nullable().default(null),
  numericHours: z.number().positive().nullable().default(null),
  verificationState: VerificationStateSchema,
  evidenceExcerpt: z.string().max(400).nullable().default(null),
  sourceRefIds: z.array(z.string().min(1)).default([]),
});

export const EligibilityFactSchema = z.object({
  statedText: z.string().max(400).nullable().default(null),
  verificationState: VerificationStateSchema,
  evidenceExcerpt: z.string().max(400).nullable().default(null),
  sourceRefIds: z.array(z.string().min(1)).default([]),
});

export const CentreDetailsSchema = z.object({
  providerName: z.string().max(200).nullable().default(null),
  centreName: z.string().max(200).nullable().default(null),
  city: z.string().max(120).nullable().default(null),
  state: z.string().max(120).nullable().default(null),
  locationNote: z.string().max(300).nullable().default(null),
});

export const BatchDetailsSchema = z.object({
  statusText: z.string().max(200).nullable().default(null),
  startDateText: z.string().max(120).nullable().default(null),
  deliveryMode: z.string().max(120).nullable().default(null),
});

export const VerificationBreakdownSchema = z.object({
  qualification: z.string().max(40),
  occupationRelationship: z.string().max(40).optional(),
  pmkvyAssociation: z.string().max(40),
  curriculum: z.string().max(40),
  eligibility: z.string().max(40),
  duration: z.string().max(40),
  availability: z.string().max(40),
  centreIdentified: z.string().max(40).optional(),
  batchAvailability: z.string().max(40).optional(),
});

export const SourceFactRecordSchema = z.object({
  sourceRecordId: z.string().min(1),
  recordType: SourceRecordTypeSchema,
  officialTitle: z.string().max(240).nullable().default(null),
  officialIdentifier: z.string().max(120).nullable().default(null),
  qualificationLevel: z.string().max(80).nullable().default(null),
  awardingBody: z.string().max(200).nullable().default(null),
  sectorName: z.string().max(120).nullable().optional(),
  schemeComponent: z.string().max(60).nullable().optional(),
  qpNosReferences: z.array(z.string().max(80)).optional(),
  eligibilityAlternatives: z.array(z.string().max(260)).optional(),
  durationDiscrepancyNote: z.string().max(400).nullable().optional(),
  verificationBreakdown: VerificationBreakdownSchema.optional(),
  curriculumModules: z.array(CurriculumModuleFactSchema).default([]),
  skillsCovered: z.array(z.string().max(140)).default([]),
  learningOutcomes: z.array(LearningOutcomeFactSchema).default([]),
  duration: DurationFactSchema,
  eligibility: EligibilityFactSchema,
  qualificationExistence: ClaimVerificationSchema,
  pmkvyAssociation: ClaimVerificationSchema,
  centreAvailability: ClaimVerificationSchema,
  centreDetails: CentreDetailsSchema.nullable().default(null),
  batchAvailability: ClaimVerificationSchema,
  batchDetails: BatchDetailsSchema.nullable().default(null),
  sourceRefIds: z.array(z.string().min(1)).min(1),
});

export const SearchResearchResultSchema = z.object({
  schemaVersion: z
    .literal(SOURCE_FACT_BUNDLE_SCHEMA_VERSION)
    .default(SOURCE_FACT_BUNDLE_SCHEMA_VERSION),
  queriesExecuted: z.array(z.string().max(300)).default([]),
  sources: z.array(SourceRefSchema).default([]),
  records: z.array(SourceFactRecordSchema).default([]),
  researchWarnings: z.array(z.string().max(300)).default([]),
  limitations: z.array(z.string().max(400)).default([]),
  retrievedAt: z.string().min(1),
});

export const RecommendationTypeSchema = z.enum([
  "pmkvy_association_confirmed",
  "official_qualification_only",
  "related_learning_option",
  "unverified_candidate",
]);

export const GapCoverageItemSchema = z.object({
  requirementId: z.string().min(1),
  requirementName: z.string().min(1).max(160),
  curriculumModuleTitle: z.string().max(220).nullable().optional(),
  nosReference: z.string().max(80).nullable().optional(),
  coverage: z.enum(["direct", "partial", "not_established"]),
  reason: z.string().min(1).max(400),
});

export const CourseRecommendationItemSchema = z.object({
  sourceRecordId: z.string().min(1),
  recommendationType: RecommendationTypeSchema,
  gapCoverage: z.array(GapCoverageItemSchema).default([]),
  whyRecommended: z.string().min(1).max(700),
  eligibilityStatus: z
    .enum(["meets", "does_not_meet", "cannot_determine"])
    .optional(),
  eligibilityAssessment: z.string().min(1).max(400),
  limitations: z.array(z.string().max(300)).default([]),
});

export const NonPmkvyGuidanceItemSchema = z.object({
  topic: z.string().min(1).max(160),
  relatedRequirementId: z.string().min(1).max(80).nullable().default(null),
  suggestion: z.string().min(1).max(400),
  label: z.literal("General non-PMKVY learning guidance (not an official PMKVY programme)"),
});

export const CourseRecommendationResultSchema = z.object({
  schemaVersion: z
    .literal(COURSE_RECOMMENDATION_SCHEMA_VERSION)
    .default(COURSE_RECOMMENDATION_SCHEMA_VERSION),
  recommendations: z.array(CourseRecommendationItemSchema).min(0).max(3).default([]),
  otherOfficialQualifications: z
    .array(CourseRecommendationItemSchema)
    .min(0)
    .max(3)
    .optional(),
  generalLearningGuidance: z.array(NonPmkvyGuidanceItemSchema).max(5).optional(),
  noMatchReason: z.string().max(500).nullable().default(null),
  overallLimitations: z.array(z.string().max(400)).default([]),
});

export type NonPmkvyGuidanceItem = z.infer<typeof NonPmkvyGuidanceItemSchema>;

export type SourceFactRecord = z.infer<typeof SourceFactRecordSchema>;
export type SearchResearchResult = z.infer<typeof SearchResearchResultSchema>;
export type RecommendationType = z.infer<typeof RecommendationTypeSchema>;
export type GapCoverageItem = z.infer<typeof GapCoverageItemSchema>;
export type CourseRecommendationItem = z.infer<typeof CourseRecommendationItemSchema>;
export type CourseRecommendationResult = z.infer<typeof CourseRecommendationResultSchema>;
