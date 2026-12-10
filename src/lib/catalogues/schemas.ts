import { z } from "zod";

export const ProvenanceStatusSchema = z.enum([
  "officially_verified",
  "official_historical_listing",
  "secondary_source_unverified",
  "historical_reference_only",
  "imported_unverified",
  "needs_reconciliation",
  "unavailable",
]);

export type ProvenanceStatus = z.infer<typeof ProvenanceStatusSchema>;

export const IndependentVerificationStatusSchema = z.enum([
  "verified",
  "unverified",
  "not_applicable",
  "unavailable",
  "needs_review",
]);

export type IndependentVerificationStatus = z.infer<
  typeof IndependentVerificationStatusSchema
>;

export const CandidateEligibilityStatusSchema = z.enum([
  "meets",
  "does_not_meet",
  "cannot_determine",
]);

export type CandidateEligibilityStatus = z.infer<
  typeof CandidateEligibilityStatusSchema
>;

// ============================================================================
// 1. OCCUPATION MASTER CATALOGUE SCHEMA
// ============================================================================
export const NosReferenceSchema = z.object({
  nosCode: z.string().nullable(),
  title: z.string().min(1),
  mandatory: z.boolean().default(true),
  estimatedHours: z.number().positive().nullable().default(null),
  level: z.string().nullable().default(null),
});

export const CompetencyRequirementSchema = z.object({
  competencyId: z.string().min(1),
  title: z.string().min(1),
  nosCode: z.string().nullable().default(null),
  mandatory: z.boolean().default(true),
  estimatedHours: z.number().positive().nullable().default(null),
  nsqfLevel: z.string().nullable().default(null),
});

export const OccupationRecordSchema = z.object({
  occupationId: z.string().min(1),
  sectorId: z.string().min(1),
  sectorName: z.string().min(1),
  jobRoleName: z.string().min(1),
  qualificationTitle: z.string().nullable().default(null),
  qualificationCode: z.string().nullable().default(null),
  QPCode: z.string().nullable().default(null),
  NOSReferences: z.array(NosReferenceSchema).default([]),
  NSQFLevel: z.string().nullable().default(null),
  competencyRequirements: z.array(CompetencyRequirementSchema).default([]),
  roleSummary: z.string().default(""),
  eligibilitySummary: z.string().nullable().default(null),
  notionalHours: z.number().positive().nullable().default(null),
  awardingBody: z.string().nullable().default(null),
  proposedOccupationGroup: z.string().nullable().default(null),
  schemeApplicability: z.string().nullable().default(null),
  officialSourceUrl: z.string().url(),
  sourceAuthority: z.string().min(1),
  sourceLastUpdated: z.string().nullable().default(null),
  validTill: z.string().nullable().default(null),
  importedAt: z.string().min(1),
  verificationStatus: ProvenanceStatusSchema,
  caveats: z.array(z.string()).default([]),
});

export const SectorCatalogueItemSchema = z.object({
  sectorId: z.string().min(1),
  sectorName: z.string().min(1),
  nqrSectorCode: z.string().optional(),
  roleCount: z.number().int().nonnegative(),
});

export const OccupationCatalogueSchema = z.object({
  schemaVersion: z.literal("occupation_catalogue.v1"),
  sourceAuthority: z.string().min(1),
  primaryPortalUrls: z.object({
    nqrSearchUrl: z.string().url(),
    sidhSectorListUrl: z.string().url(),
  }),
  importedAt: z.string().min(1),
  sectors: z.array(SectorCatalogueItemSchema).min(1),
  occupations: z.array(OccupationRecordSchema).min(1),
});

export type OccupationRecord = z.infer<typeof OccupationRecordSchema>;
export type SectorCatalogueItem = z.infer<typeof SectorCatalogueItemSchema>;
export type OccupationCatalogue = z.infer<typeof OccupationCatalogueSchema>;

// ============================================================================
// 2. PMKVY COURSE CATALOGUE & CURATED PILOT SCHEMAS
// ============================================================================
export const SupportingSourceRefSchema = z.object({
  title: z.string().min(1),
  url: z.string().url(),
  authority: z.string().min(1),
  sourceDate: z.string().min(1),
});

export type SupportingSourceRef = z.infer<typeof SupportingSourceRefSchema>;

export const NormalizedEligibilitySchema = z.object({
  summary: z.string().min(1),
  acceptedEducationTiers: z.array(
    z.enum([
      "no_formal_education",
      "school_below_10th",
      "10th_pass",
      "12th_or_diploma_or_iti",
      "graduate",
      "postgraduate",
    ]),
  ),
});

export const CourseCurriculumModuleSchema = z.object({
  moduleCode: z.string().nullable().default(null),
  title: z.string().min(1),
  estimatedHours: z.number().positive().nullable().default(null),
});

export const CatalogueCourseRecordSchema = z.object({
  courseId: z.string().min(1),
  sourceRowIndex: z.number().int().positive(),
  sourceLineNumber: z.number().int().positive(),
  courseTitle: z.string().min(1),
  normalizedTitle: z.string().min(1),
  sectorId: z.string().nullable().default(null),
  sector: z.string().nullable().default(null),
  durationRaw: z.string(),
  durationUnitAsProvided: z.string().min(1),
  officialNotionalHours: z.number().positive().nullable().default(null),
  durationConflictFlag: z.boolean().default(false),
  durationSuspiciousFlag: z.boolean().default(false),
  durationDiscrepancyNote: z.string().nullable().default(null),
  eligibilityRaw: z.string(),
  normalizedEligibility: NormalizedEligibilitySchema.nullable().default(null),
  officialEligibilityText: z.string().nullable().default(null),
  eligibilityAlternatives: z.array(z.string()).default([]),
  schemeComponent: z.enum(["RPL", "STT", "Special Projects"]).nullable().default(null),

  // Six independent verification statuses
  qualificationVerificationStatus: IndependentVerificationStatusSchema,
  pmkvyAssociationStatus: IndependentVerificationStatusSchema,
  curriculumVerificationStatus: IndependentVerificationStatusSchema,
  eligibilityVerificationStatus: IndependentVerificationStatusSchema,
  durationVerificationStatus: IndependentVerificationStatusSchema,
  availabilityVerificationStatus: IndependentVerificationStatusSchema,

  relatedOccupationIds: z.array(z.string()).default([]),
  qualificationId: z.string().nullable().default(null),
  qpNosReferences: z.array(z.string()).default([]),
  nsqfLevel: z.string().nullable().default(null),
  curriculum: z.array(CourseCurriculumModuleSchema).default([]),
  learningOutcomes: z.array(z.string()).default([]),
  skillsCovered: z.array(z.string()).default([]),
  awardingBody: z.string().nullable().default(null),
  officialCourseUrl: z.string().url().nullable().default(null),
  supportingSourceUrls: z.array(SupportingSourceRefSchema).default([]),
  sourceUrl: z.string().min(1),
  sourceAuthority: z.string().min(1),
  sourceLastUpdated: z.literal("2025-01-23"),
  officialValidTill: z.string().nullable().default(null),
  nearDuplicateFlag: z.boolean().default(false),
  inCuratedPilot: z.boolean().default(false),
  verificationStatus: ProvenanceStatusSchema,
  importedAt: z.string().min(1),
  caveats: z.array(z.string()).default([]),
});

export const PmkvyCourseCatalogueSchema = z.object({
  schemaVersion: z.enum(["pmkvy_course_catalogue.v1", "pmkvy_course_catalogue.v2"]),
  sourceFile: z.string().min(1),
  documentHeadingYearClaim: z.string().optional(),
  sourceLastUpdated: z.literal("2025-01-23"),
  importedAt: z.string().min(1),
  totalParsedRows: z.number().int().positive(),
  retainedRecordCount: z.number().int().positive(),
  courses: z.array(CatalogueCourseRecordSchema).min(1),
});

export const CuratedVerifiedCoursesSchema = z.object({
  schemaVersion: z.literal("curated_verified_courses.v1"),
  generatedAt: z.string().min(1),
  sourceNotes: z.array(z.string()).min(1),
  totalCuratedCount: z.number().int().positive(),
  pmkvyVerifiedCount: z.number().int().nonnegative(),
  nqrOnlyUnconfirmedPmkvyCount: z.number().int().nonnegative(),
  courses: z.array(CatalogueCourseRecordSchema).min(1),
});

export type CatalogueCourseRecord = z.infer<typeof CatalogueCourseRecordSchema>;
export type PmkvyCourseCatalogue = z.infer<typeof PmkvyCourseCatalogueSchema>;
export type CuratedVerifiedCourses = z.infer<typeof CuratedVerifiedCoursesSchema>;

// ============================================================================
// 3. HISTORICAL & STATE-WISE STATISTICS SCHEMAS
// ============================================================================
export const HistoricalPartnerRecordSchema = z.object({
  recordId: z.string().min(1),
  sourceLineNumber: z.number().int().positive(),
  state: z.string().nullable(),
  district: z.string().nullable(),
  sector: z.string().nullable(),
  trainingPartner: z.string().min(1),
  reportedCentreCount: z.number().int().nonnegative().nullable(),
  isDummyRecord: z.boolean(),
  hasMissingLocation: z.boolean(),
  sourceDate: z.literal("2020-10-20"),
  sourceFile: z.string().min(1),
  recordStatus: z.literal("historical_reference_only"),
  verificationStatus: z.literal("historical_reference_only"),
});

export const HistoricalPartnersDatasetSchema = z.object({
  schemaVersion: z.literal("historical_rpl_partners.v1"),
  sourceFile: z.string().min(1),
  sourceDate: z.literal("2020-10-20"),
  importedAt: z.string().min(1),
  recordStatus: z.literal("historical_reference_only"),
  verificationStatus: z.literal("historical_reference_only"),
  totalRows: z.number().int().nonnegative(),
  dummyRecordCount: z.number().int().nonnegative(),
  missingLocationCount: z.number().int().nonnegative(),
  caveats: z.array(z.string()),
  records: z.array(HistoricalPartnerRecordSchema),
});

export const StateWiseCentreStatsSchema = z.object({
  schemaVersion: z.literal("state_wise_centre_statistics.v1"),
  sourceFile: z.string().min(1),
  importedAt: z.string().min(1),
  separatePmkvyCentreClaim: z.object({
    reportedCount: z.literal(2339),
    claimDescription: z.string().min(1),
    sourceDate: z.literal("2025-08-19"),
    verificationStatus: ProvenanceStatusSchema,
    caveat: z.string().min(1),
  }),
  combinedMultiSchemeStateTable: z.object({
    sourceDate: z.literal("2025-08-19"),
    verificationStatus: z.literal("needs_reconciliation"),
    includedInstitutionTypes: z.array(z.string()).min(1),
    stateRowCount: z.number().int().positive(),
    declaredGrandTotal: z.number().int().positive(),
    calculatedRowSum: z.number().int().positive(),
    discrepancy: z.number().int(),
    reconciliationFlag: z.boolean(),
    caveats: z.array(z.string()),
    rows: z.array(
      z.object({
        stateOrUt: z.string().min(1),
        reportedCount: z.number().int().nonnegative(),
      }),
    ),
  }),
});

export const SchemeMetricValueSchema = z.object({
  value: z.number(),
  starred: z.boolean().optional(),
  doubleStarred: z.boolean().optional(),
  rawDisplay: z.string().min(1),
});

export const HistoricalSchemeStats2020Schema = z.object({
  schemaVersion: z.literal("pmkvy_scheme_statistics_2020.v1"),
  snapshotDate: z.literal("2020-10-20"),
  importedAt: z.string().min(1),
  recordStatus: z.literal("historical_reference_only"),
  verificationStatus: z.literal("historical_reference_only"),
  sourceFiles: z.array(z.string()).min(3),
  qualificationsAndCaveats: z.array(z.string()).min(1),
  components: z.object({
    rpl: z.object({
      componentId: z.literal("rpl"),
      label: z.string(),
      snapshotDate: z.literal("2020-10-20"),
      metrics: z.object({
        trainingCentresRegistered: SchemeMetricValueSchema,
        trainingPartnersRegistered: SchemeMetricValueSchema,
        jobRoles: SchemeMetricValueSchema,
        enrolledCandidates: SchemeMetricValueSchema,
        ongoingTraining: SchemeMetricValueSchema,
        trainedCandidates: SchemeMetricValueSchema,
        assessedCandidates: SchemeMetricValueSchema,
        passedCandidates: SchemeMetricValueSchema,
        totalPlaced: SchemeMetricValueSchema.nullable(),
        placementPercentage: SchemeMetricValueSchema.nullable(),
      }),
    }),
    stt: z.object({
      componentId: z.literal("stt"),
      label: z.string(),
      snapshotDate: z.literal("2020-10-20"),
      filterShown: z.string().optional(),
      metrics: z.object({
        trainingCentresRegistered: SchemeMetricValueSchema,
        trainingPartnersRegistered: SchemeMetricValueSchema,
        jobRoles: SchemeMetricValueSchema,
        enrolledCandidates: SchemeMetricValueSchema,
        ongoingTraining: SchemeMetricValueSchema,
        trainedCandidates: SchemeMetricValueSchema,
        assessedCandidates: SchemeMetricValueSchema,
        passedCandidates: SchemeMetricValueSchema,
        totalPlaced: SchemeMetricValueSchema,
        placementPercentage: SchemeMetricValueSchema,
      }),
    }),
    specialProjects: z.object({
      componentId: z.literal("special_projects"),
      label: z.string(),
      snapshotDate: z.literal("2020-10-20"),
      metrics: z.object({
        trainingCentresRegistered: SchemeMetricValueSchema,
        implementingAgenciesSPIAs: SchemeMetricValueSchema,
        jobRoles: SchemeMetricValueSchema,
        enrolledCandidates: SchemeMetricValueSchema,
        ongoingTraining: SchemeMetricValueSchema,
        trainedCandidates: SchemeMetricValueSchema,
        assessedCandidates: SchemeMetricValueSchema,
        passedCandidates: SchemeMetricValueSchema,
        totalPlaced: SchemeMetricValueSchema,
        placementPercentage: SchemeMetricValueSchema,
      }),
    }),
  }),
});

export const VerifiedTrainingCentreRecordSchema = z.object({
  centreId: z.string().min(1),
  serialNumber: z.number().int().positive().optional(),
  centreName: z.string().min(1),
  trainingPartner: z.string().min(1).nullable().default(null),
  state: z.string().min(1),
  district: z.string().min(1),
  scheme: z.string().min(1).default("PMKVY 4.0"),
  recordType: z.string().min(1).default("PMKK"),
  sourceDocument: z.string().min(1).nullable().default(null),
  sourceDate: z.string().min(1).default("2024-12-31"),
  currentActiveStatus: z.enum(["confirmed_active", "inactive", "unconfirmed"]).default("unconfirmed"),
  currentCourseAvailability: z.enum(["confirmed", "unconfirmed"]).default("unconfirmed"),
  currentBatchAvailability: z.enum(["confirmed", "unconfirmed"]).default("unconfirmed"),
  address: z.string().nullable().default(null),
  latitude: z.number().min(-90).max(90).nullable().default(null),
  longitude: z.number().min(-180).max(180).nullable().default(null),
  associatedSector: z.string().nullable().default(null),
  associatedCourseOrQualification: z.string().nullable().default(null),
  schemeComponent: z.string().nullable().default(null),
  activeStatus: z.enum(["active", "inactive", "unknown"]).default("unknown"),
  lastVerifiedDate: z.string().min(1),
  officialSourceUrl: z.string().url(),
  verificationStatus: ProvenanceStatusSchema,
});

export const PunjabStatewideAggregate2026Schema = z.object({
  state: z.literal("Punjab"),
  reportedPmkvyCentreCount: z.literal(619),
  referenceDate: z.literal("2026-06-30"),
  displayLabel: z.literal("619 reported PMKVY training centres across Punjab — 30 June 2026"),
  sourceTitle: z.string().min(1),
  sourceUrl: z.string().url(),
  sourceAuthority: z.string().min(1),
  recordScope: z.literal("statewide_aggregate"),
  verificationStatus: z.literal("officially_verified"),
  caveat: z.string().min(1),
});

export const TrainingCentreDirectorySchema = z.object({
  schemaVersion: z.enum(["training_centre_directory.v1", "training_centre_directory.v2"]),
  importedAt: z.string().min(1),
  verificationStatus: ProvenanceStatusSchema,
  officialPortalLinks: z.object({
    skillIndiaDigitalCentres: z.string().url(),
    msdeDistrictPdf2026: z.string().url(),
    rajyaSabhaPunjabPmkk2024: z.string().url().optional(),
    pibPunjabAggregate2026: z.string().url().optional(),
  }),
  availabilityNote: z.string().min(1),
  centres: z.array(VerifiedTrainingCentreRecordSchema),
  punjabStatewideAggregate2026: PunjabStatewideAggregate2026Schema,
  officialDistrictAggregateCounts2026: z.object({
    sourceTitle: z.string().min(1),
    sourceUrl: z.string().url(),
    sourceAuthority: z.string().min(1),
    sourceDate: z.literal("2026-03-16"),
    verificationStatus: z.literal("officially_verified"),
    caveat: z.string().min(1),
    districtRowCount: z.number().int().nonnegative(),
    rows: z.array(
      z.object({
        state: z.string().min(1),
        district: z.string().min(1),
        pmkvy4CentreCount: z.number().int().nonnegative(),
      }),
    ),
  }),
});

export type VerifiedTrainingCentreRecord = z.infer<typeof VerifiedTrainingCentreRecordSchema>;
export type TrainingCentreDirectory = z.infer<typeof TrainingCentreDirectorySchema>;
export type PunjabStatewideAggregate2026 = z.infer<typeof PunjabStatewideAggregate2026Schema>;
