import { z } from "zod";

// ============================================================================
// MARG PHASES 1, 2 & 3 — CATALOGUE FOUNDATION & MAPPING SCHEMAS
// ============================================================================
// Explicit, independent claim and data-quality statuses.
// Never uses a single "verified" flag to imply unrelated claims.
// ============================================================================

export const DataQualityStatusSchema = z.enum([
  "usable_unverified",
  "needs_review",
  "excluded_conflict",
  "verified",
]);

export type DataQualityStatus = z.infer<typeof DataQualityStatusSchema>;

export const RelationshipVerificationStatusSchema = z.enum([
  "confirmed",
  "unconfirmed_candidate",
  "conflicting_candidate",
  "not_established",
]);

export type RelationshipVerificationStatus = z.infer<
  typeof RelationshipVerificationStatusSchema
>;

export const SourceValidityStatusSchema = z.enum([
  "within_listed_validity",
  "past_listed_validity",
  "date_anomaly_needs_review",
]);

export type SourceValidityStatus = z.infer<typeof SourceValidityStatusSchema>;

export const HoursConsistencyStatusSchema = z.enum([
  "consistent",
  "components_exceed_declared_range",
  "components_below_declared_range",
  "components_incomplete",
  "invalid_numeric_value",
]);

export type HoursConsistencyStatus = z.infer<typeof HoursConsistencyStatusSchema>;

export const PmkvyAssociationClaimStatusSchema = z.enum([
  "confirmed_by_authoritative_evidence",
  "unconfirmed",
]);

export type PmkvyAssociationClaimStatus = z.infer<
  typeof PmkvyAssociationClaimStatusSchema
>;

export const SourceProvenanceSchema = z.object({
  sourceDataset: z.enum([
    "courses_js",
    "nqr_qualifications_xlsx",
    "pmkvy_4029_training_centres",
  ]),
  sourceFilename: z.string().min(1),
  sourceRow: z.number().int().positive(),
  sourceFileLine: z.number().int().positive().nullable().default(null),
  sourceSerialNumber: z.union([z.string(), z.number()]).nullable().default(null),
  sourceSheetName: z.string().nullable().default(null),
  sourceSnapshotDate: z.string().min(1),
  sourceInputSha256: z.string().length(64),
});

export type SourceProvenance = z.infer<typeof SourceProvenanceSchema>;

export const AuthoritativeEvidenceRefSchema = z.object({
  title: z.string().min(1),
  url: z.string().url(),
  authority: z.string().min(1),
  sourceDate: z.string().min(1),
  evidenceType: z.enum([
    "official_nqr_record",
    "official_pmkvy_parliamentary_annexure",
    "official_crosswalk",
  ]),
});

export type AuthoritativeEvidenceRef = z.infer<
  typeof AuthoritativeEvidenceRefSchema
>;

// ============================================================================
// 1. QP CATALOGUE SCHEMA (Courses.js — 1,598 records)
// ============================================================================

export const QpDuplicateEvidenceSchema = z.object({
  classification: z.enum([
    "none",
    "exact_duplicate",
    "conflicting_duplicate",
  ]),
  duplicateSourceRows: z.array(z.number().int().positive()).default([]),
  conflictingFields: z.array(z.string()).default([]),
});

export const QpRecordSchema = z.object({
  recordId: z.string().min(1),
  originalId: z.string(),
  qpCode: z.string(),
  originalValues: z.object({
    qpCode: z.string(),
    sscName: z.string(),
    jobRoleName: z.string(),
    nsqfLevel: z.string(),
  }),
  normalizedValues: z.object({
    qpCode: z.string(),
    sscName: z.string(),
    jobRoleName: z.string(),
    nsqfLevel: z.number().nullable(),
  }),
  provenance: SourceProvenanceSchema,
  dataQualityStatus: DataQualityStatusSchema,
  relationshipVerificationStatus: RelationshipVerificationStatusSchema,
  claims: z.object({
    sourceListingStatus: z.literal("listed_in_qp_snapshot"),
    nqrExistenceStatus: z.literal("unconfirmed"),
    qpToNqrRelationshipStatus: RelationshipVerificationStatusSchema,
    pmkvySchemeAssociation: PmkvyAssociationClaimStatusSchema,
    currentProgrammeEligibility: z.literal("unconfirmed"),
  }),
  quarantinedFromRecommendations: z.boolean(),
  duplicateEvidence: QpDuplicateEvidenceSchema,
  sscAliasCandidateGroup: z.string().nullable().default(null),
  sameRoleDistinctQpCodes: z.array(z.string()).default([]),
  normalizationNotes: z.array(z.string()).default([]),
  dataQualityFlags: z.array(z.string()).default([]),
  reviewOrExclusionReason: z.string().nullable().default(null),
});

export type QpRecord = z.infer<typeof QpRecordSchema>;

export const QpCatalogueFileSchema = z.object({
  schemaVersion: z.literal("qp_catalogue.v1"),
  sourceDataset: z.literal("courses_js"),
  sourceFilename: z.literal("Courses.js"),
  sourceSnapshotDate: z.string().min(1),
  sourceInputSha256: z.string().length(64),
  totalRecords: z.number().int().nonnegative(),
  uniquePrimaryIds: z.number().int().nonnegative(),
  statusCounts: z.object({
    usable_unverified: z.number().int().nonnegative(),
    needs_review: z.number().int().nonnegative(),
    excluded_conflict: z.number().int().nonnegative(),
    verified: z.number().int().nonnegative(),
  }),
  records: z.array(QpRecordSchema),
});

export type QpCatalogueFile = z.infer<typeof QpCatalogueFileSchema>;

// ============================================================================
// 2. NQR QUALIFICATION CATALOGUE SCHEMA (Qualifications XLSX — 2,814 records)
// ============================================================================

export const NqrTrainingDeliverySchema = z.object({
  components: z.record(z.string(), z.number().nullable()),
  componentSum: z.number().nullable(),
  mandatoryComponentSum: z.number().nullable(),
  diffFromMin: z.number().nullable(),
  diffFromMax: z.number().nullable(),
  missingComponents: z.array(z.string()),
  invalidComponents: z.record(z.string(), z.string()),
  hoursConsistencyStatus: HoursConsistencyStatusSchema,
});

export const NqrDuplicateEvidenceSchema = z.object({
  classification: z.enum(["none", "conflicting_duplicate"]),
  duplicateSourceRows: z.array(z.number().int().positive()).default([]),
  conflictingFields: z.array(z.string()).default([]),
});

export const NqrQualificationRecordSchema = z.object({
  recordId: z.string().min(1),
  originalId: z.string(),
  nqrCode: z.string(),
  originalValues: z.object({
    nqrCode: z.string(),
    title: z.string(),
    description: z.string(),
    sector: z.string(),
    nsqfLevel: z.string(),
    minimumNotationalHours: z.string(),
    maximumNotationalHours: z.string(),
    originalApprovalDate: z.string(),
    validTill: z.string(),
    awardingBody: z.string(),
    certifyingBodies: z.string(),
    proposedOccupations: z.string(),
    progressionPathway: z.string(),
    qualificationType: z.string(),
    adoptedQualification: z.string(),
    trainingDeliveryHoursRaw: z.string(),
    version: z.string(),
  }),
  normalizedValues: z.object({
    nqrCode: z.string(),
    title: z.string(),
    description: z.string(),
    sector: z.string().nullable(),
    nsqfLevel: z.number().nullable(),
    minimumNotationalHours: z.number().nullable(),
    maximumNotationalHours: z.number().nullable(),
    originalApprovalDateIso: z.string().nullable(),
    validTillIso: z.string().nullable(),
    awardingBody: z.string(),
    certifyingBodies: z.string().nullable(),
    proposedOccupations: z.string().nullable(),
    progressionPathway: z.string().nullable(),
    qualificationType: z.string().nullable(),
    adoptedQualification: z.string().nullable(),
  }),
  trainingDelivery: NqrTrainingDeliverySchema,
  sourceValidity: z.object({
    status: SourceValidityStatusSchema,
    referenceDate: z.string().min(1),
    originalApprovalDateIso: z.string().nullable(),
    validTillIso: z.string().nullable(),
    caveat: z.string().min(1),
  }),
  provenance: SourceProvenanceSchema,
  dataQualityStatus: DataQualityStatusSchema,
  relationshipVerificationStatus: RelationshipVerificationStatusSchema,
  claims: z.object({
    qualificationExistsInNqr: z.literal("confirmed_in_snapshot"),
    nqrValidityStatus: SourceValidityStatusSchema,
    qpRelationshipStatus: RelationshipVerificationStatusSchema,
    pmkvySchemeAssociation: PmkvyAssociationClaimStatusSchema,
    pmkvyEvidence: z.array(AuthoritativeEvidenceRefSchema).default([]),
    currentProgrammeEligibility: z.literal("unconfirmed"),
    centreProgrammeAssociation: z.literal("unavailable"),
  }),
  quarantinedFromRecommendations: z.boolean(),
  duplicateEvidence: NqrDuplicateEvidenceSchema,
  normalizationNotes: z.array(z.string()).default([]),
  dataQualityFlags: z.array(z.string()).default([]),
  reviewOrExclusionReason: z.string().nullable().default(null),
});

export type NqrQualificationRecord = z.infer<
  typeof NqrQualificationRecordSchema
>;

export const NqrCatalogueFileSchema = z.object({
  schemaVersion: z.literal("nqr_qualifications.v1"),
  sourceDataset: z.literal("nqr_qualifications_xlsx"),
  sourceFilename: z.literal("Qualifications 07-12-2026 08_50_50.xlsx"),
  sourceSnapshotDate: z.string().min(1),
  auditReferenceDate: z.string().min(1),
  sourceInputSha256: z.string().length(64),
  totalRecords: z.number().int().nonnegative(),
  uniquePrimaryIds: z.number().int().nonnegative(),
  statusCounts: z.object({
    usable_unverified: z.number().int().nonnegative(),
    needs_review: z.number().int().nonnegative(),
    excluded_conflict: z.number().int().nonnegative(),
    verified: z.number().int().nonnegative(),
  }),
  validityCounts: z.object({
    within_listed_validity: z.number().int().nonnegative(),
    past_listed_validity: z.number().int().nonnegative(),
    date_anomaly_needs_review: z.number().int().nonnegative(),
  }),
  records: z.array(NqrQualificationRecordSchema),
});

export type NqrCatalogueFile = z.infer<typeof NqrCatalogueFileSchema>;

// ============================================================================
// 3. PMKVY TRAINING CENTRE CATALOGUE SCHEMA (4,029 records)
// ============================================================================

export const CentreDuplicateEvidenceSchema = z.object({
  classification: z.enum(["none", "conflicting_duplicate_tc_id"]),
  duplicateSourceRows: z.array(z.number().int().positive()).default([]),
  conflictingFields: z.array(z.string()).default([]),
});

export const PmkvyCentreRecordSchema = z.object({
  recordId: z.string().min(1),
  originalId: z.string(),
  tcId: z.string(),
  originalValues: z.object({
    tcId: z.string(),
    centreName: z.string(),
    trainingPartner: z.string(),
    state: z.string(),
    district: z.string(),
  }),
  normalizedValues: z.object({
    tcId: z.string(),
    centreName: z.string(),
    trainingPartner: z.string(),
    stateCanonical: z.string(),
    stateLookupCanonical: z.string(),
    districtCanonical: z.string(),
    stateKey: z.string(),
    districtKey: z.string(),
  }),
  unavailableFields: z.object({
    jobRoles: z.null(),
    targets: z.null(),
    streetAddress: z.null(),
    contactDetails: z.null(),
    coordinates: z.null(),
    ratings: z.null(),
    coursesOffered: z.null(),
    availableSeats: z.null(),
    currentBatches: z.null(),
  }),
  provenance: SourceProvenanceSchema.extend({
    schemeContext: z.literal("STT-CSCM-PMKVY-4.0"),
    retrievedAt: z.string().min(1),
  }),
  dataQualityStatus: DataQualityStatusSchema,
  relationshipVerificationStatus: RelationshipVerificationStatusSchema,
  claims: z.object({
    sourceListingStatus: z.literal("listed_in_pmkvy_directory_snapshot"),
    pmkvySchemeContext: z.literal("STT-CSCM-PMKVY-4.0"),
    currentRegistrationStatus: z.literal("unconfirmed"),
    currentActiveStatus: z.literal("unconfirmed"),
    currentBatchAvailability: z.literal("unconfirmed"),
    jobRoleAssociationStatus: z.literal("unavailable"),
    candidateEligibilityStatus: z.literal("unconfirmed"),
  }),
  quarantinedFromDiscovery: z.boolean(),
  duplicateEvidence: CentreDuplicateEvidenceSchema,
  repeatedNameGroup: z.object({
    hasRepeatedNameAcrossDistinctTcIds: z.boolean(),
    distinctTcIdsInGroup: z.number().int().positive(),
  }),
  pendingGeoProposal: z
    .object({
      field: z.enum(["state", "district"]),
      proposedValue: z.string(),
      reason: z.string(),
    })
    .nullable()
    .default(null),
  normalizationNotes: z.array(z.string()).default([]),
  dataQualityFlags: z.array(z.string()).default([]),
  reviewOrExclusionReason: z.string().nullable().default(null),
});

export type PmkvyCentreRecord = z.infer<typeof PmkvyCentreRecordSchema>;

export const PmkvyCentresCatalogueFileSchema = z.object({
  schemaVersion: z.literal("pmkvy_training_centres.v1"),
  sourceDataset: z.literal("pmkvy_4029_training_centres"),
  sourceFilename: z.literal("pmkvy_4029_training_centers.csv"),
  sourceSnapshotDate: z.literal("2025-06-16"),
  sourceInputSha256: z.string().length(64),
  totalRecords: z.number().int().nonnegative(),
  uniquePrimaryIds: z.number().int().nonnegative(),
  statusCounts: z.object({
    usable_unverified: z.number().int().nonnegative(),
    needs_review: z.number().int().nonnegative(),
    excluded_conflict: z.number().int().nonnegative(),
    verified: z.number().int().nonnegative(),
  }),
  records: z.array(PmkvyCentreRecordSchema),
});

export type PmkvyCentresCatalogueFile = z.infer<
  typeof PmkvyCentresCatalogueFileSchema
>;

// ============================================================================
// 4. PHASE 2 — QUALIFICATION MAPPING LAYER SCHEMAS
// ============================================================================

export const MappingReviewStatusSchema = z.enum([
  "confirmed_authoritative",
  "strong_candidate_needs_review",
  "possible_title_match",
  "conflicting_match",
  "no_match",
]);

export type MappingReviewStatus = z.infer<typeof MappingReviewStatusSchema>;

export const MappingDiscrepanciesSchema = z.object({
  nsqfLevelMismatch: z.boolean(),
  awardingBodyMismatchOrUnverified: z.boolean(),
  titleDiscrepancy: z.boolean(),
  nqrPastListedValidity: z.boolean(),
  details: z.array(z.string()),
});

export type MappingDiscrepancies = z.infer<typeof MappingDiscrepanciesSchema>;

export const QualificationMappingRecordSchema = z.object({
  mappingId: z.string().min(1),
  qpCode: z.string().min(1),
  qpRoleNameOriginal: z.string(),
  qpRoleNameNormalized: z.string(),
  sscNameNormalized: z.string(),
  qpNsqfLevel: z.number().nullable(),
  nqrCode: z.string().nullable(),
  nqrTitleOriginal: z.string().nullable(),
  nqrTitleNormalized: z.string().nullable(),
  nqrAwardingBody: z.string().nullable(),
  nqrSector: z.string().nullable(),
  nqrNsqfLevel: z.number().nullable(),
  nqrValidityStatus: SourceValidityStatusSchema.nullable(),
  isConfirmed: z.boolean(),
  reviewStatus: MappingReviewStatusSchema,
  matchMethod: z.string().min(1),
  matchRationale: z.string().min(1),
  discrepancies: MappingDiscrepanciesSchema,
  supportingEvidence: AuthoritativeEvidenceRefSchema.nullable(),
  independentClaims: z.object({
    nqrExists: z.enum(["confirmed_in_snapshot", "not_found"]),
    qpToNqrRelationship: RelationshipVerificationStatusSchema,
    pmkvySchemeAssociation: PmkvyAssociationClaimStatusSchema,
    currentProgrammeEligibility: z.literal("unconfirmed"),
    centreProgrammeAssociation: z.literal("unavailable"),
  }),
});

export type QualificationMappingRecord = z.infer<
  typeof QualificationMappingRecordSchema
>;

export const AuthoritativePmkvyAssociationSchema = z.object({
  nqrCode: z.string().min(1),
  nqrTitle: z.string().min(1),
  schemeName: z.literal("PMKVY 4.0"),
  schemeComponent: z.enum(["STT", "RPL", "Special Projects"]).nullable(),
  associationStatus: z.literal("confirmed_by_authoritative_evidence"),
  currentEligibilityStatus: z.literal("unconfirmed"),
  evidence: z.array(AuthoritativeEvidenceRefSchema).min(1),
});

export type AuthoritativePmkvyAssociation = z.infer<
  typeof AuthoritativePmkvyAssociationSchema
>;

export const SscAliasCandidateSchema = z.object({
  groupId: z.string().min(1),
  label: z.string().min(1),
  status: z.literal("pending_review"),
  variants: z.array(
    z.object({
      sscNameNormalized: z.string().min(1),
      recordCount: z.number().int().nonnegative(),
    }),
  ),
  rationale: z.string().min(1),
});

export type SscAliasCandidate = z.infer<typeof SscAliasCandidateSchema>;

export const QualificationMappingsFileSchema = z.object({
  schemaVersion: z.literal("qualification_mappings.v1"),
  sourceSnapshotDate: z.string().min(1),
  directQpCodeColumnInNqr: z.literal(false),
  confirmedMappings: z.array(QualificationMappingRecordSchema),
  candidateMappings: z.array(QualificationMappingRecordSchema),
  pmkvySchemeAssociations: z.array(AuthoritativePmkvyAssociationSchema),
  sscAliasCandidates: z.array(SscAliasCandidateSchema),
  summary: z.object({
    uniqueQpCodesEvaluated: z.number().int().nonnegative(),
    totalMappingRows: z.number().int().nonnegative(),
    confirmedCount: z.number().int().nonnegative(),
    unconfirmedCandidateRowCount: z.number().int().nonnegative(),
    uniqueQpByBestStatus: z.object({
      confirmed_authoritative: z.number().int().nonnegative(),
      strong_candidate_needs_review: z.number().int().nonnegative(),
      possible_title_match: z.number().int().nonnegative(),
      conflicting_match: z.number().int().nonnegative(),
      no_match: z.number().int().nonnegative(),
    }),
    candidateRowsByStatus: z.object({
      strong_candidate_needs_review: z.number().int().nonnegative(),
      possible_title_match: z.number().int().nonnegative(),
      conflicting_match: z.number().int().nonnegative(),
      no_match: z.number().int().nonnegative(),
    }),
    pmkvyConfirmedNqrCount: z.number().int().nonnegative(),
    pmkvyUnconfirmedNqrCount: z.number().int().nonnegative(),
    pendingSscAliasPairs: z.number().int().nonnegative(),
  }),
});

export type QualificationMappingsFile = z.infer<
  typeof QualificationMappingsFileSchema
>;

// ============================================================================
// 5. CATALOGUE MANIFEST SCHEMA (Reproducibility & Checksums)
// ============================================================================

export const CatalogueManifestSchema = z.object({
  schemaVersion: z.literal("catalogue_manifest.v1"),
  auditReferenceDate: z.string().min(1),
  inputChecksums: z.array(
    z.object({
      fileName: z.string().min(1),
      relativePath: z.string().min(1),
      sizeBytes: z.number().int().nonnegative(),
      sha256: z.string().length(64),
    }),
  ),
  datasets: z.object({
    qp: z.object({
      file: z.string(),
      totalRecords: z.number().int().nonnegative(),
      uniquePrimaryIds: z.number().int().nonnegative(),
      usableUnverified: z.number().int().nonnegative(),
      needsReview: z.number().int().nonnegative(),
      excludedConflict: z.number().int().nonnegative(),
      verified: z.number().int().nonnegative(),
      quarantinedIdentifiers: z.array(z.string()),
      contentSha256: z.string().length(64),
    }),
    nqr: z.object({
      file: z.string(),
      totalRecords: z.number().int().nonnegative(),
      uniquePrimaryIds: z.number().int().nonnegative(),
      usableUnverified: z.number().int().nonnegative(),
      needsReview: z.number().int().nonnegative(),
      excludedConflict: z.number().int().nonnegative(),
      verified: z.number().int().nonnegative(),
      quarantinedIdentifiers: z.array(z.string()),
      contentSha256: z.string().length(64),
    }),
    centres: z.object({
      file: z.string(),
      totalRecords: z.number().int().nonnegative(),
      uniquePrimaryIds: z.number().int().nonnegative(),
      usableUnverified: z.number().int().nonnegative(),
      needsReview: z.number().int().nonnegative(),
      excludedConflict: z.number().int().nonnegative(),
      verified: z.number().int().nonnegative(),
      quarantinedIdentifiers: z.array(z.string()),
      contentSha256: z.string().length(64),
    }),
  }),
  mappings: z.object({
    file: z.string(),
    confirmedCount: z.number().int().nonnegative(),
    uniqueQpCodesEvaluated: z.number().int().nonnegative(),
    totalMappingRows: z.number().int().nonnegative(),
    pmkvyConfirmedNqrCount: z.number().int().nonnegative(),
    contentSha256: z.string().length(64),
  }),
});

export type CatalogueManifest = z.infer<typeof CatalogueManifestSchema>;
