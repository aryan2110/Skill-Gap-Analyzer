import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import {
  normalizeLocationText,
  normalizeStateName,
} from "@/lib/catalogues/location-aliases";
import {
  CatalogueManifestSchema,
  NqrCatalogueFileSchema,
  PmkvyCentresCatalogueFileSchema,
  QpCatalogueFileSchema,
  QualificationMappingsFileSchema,
  type AuthoritativeEvidenceRef,
  type AuthoritativePmkvyAssociation,
  type CatalogueManifest,
  type DataQualityStatus,
  type HoursConsistencyStatus,
  type MappingReviewStatus,
  type NqrCatalogueFile,
  type NqrQualificationRecord,
  type PmkvyCentreRecord,
  type PmkvyCentresCatalogueFile,
  type QpCatalogueFile,
  type QpRecord,
  type QualificationMappingRecord,
  type QualificationMappingsFile,
  type RelationshipVerificationStatus,
  type SourceValidityStatus,
  type SscAliasCandidate,
} from "@/lib/catalogues/foundation/schemas";

// ============================================================================
// Raw Audit Input Record Shapes (Read-Only from Phase 0 Audit Outputs)
// ============================================================================

export interface AuditQpRawRecord {
  qpCode: string;
  sscNameRaw: string;
  sscNameNormalized: string;
  jobRoleNameRaw: string;
  jobRoleNameNormalized: string;
  nsqfLevel: number | null;
  nsqfLevelRaw: string;
  pmkvySchemeAssociation: string;
  sourceRow: number;
  sourceFileLine?: number | null;
  sourceSlNo?: number | string | null;
  sourceDataset: string;
  normalizationNotes: string[];
  dataQualityFlags: string[];
  needsHumanReview?: boolean;
}

export interface AuditNqrRawRecord {
  nqrCode: string;
  titleRaw: string;
  titleNormalized: string;
  description: string;
  sectorRaw: string;
  sectorNormalized: string;
  nsqfLevel: number | null;
  nsqfLevelRaw: string;
  minimumNotationalHours: number | null;
  maximumNotationalHours: number | null;
  trainingDeliveryComponents: {
    components: Record<string, number | null>;
    componentSum: number | null;
    mandatoryComponentSum: number | null;
    diffFromMin: number | null;
    diffFromMax: number | null;
    missingComponents: string[];
    invalidComponents: Record<string, string>;
    hoursConsistencyStatus: string;
  };
  originalApprovalDate: string | null;
  validTill: string | null;
  validityStatus: string;
  awardingBody: string;
  proposedOccupations: string;
  progressionPathway: string;
  qualificationType: string;
  pmkvySchemeAssociation: string;
  sourceRow: number;
  sourceDataset: string;
  normalizationNotes: string[];
  dataQualityFlags: string[];
  sourceMetadata?: {
    sheetName?: string;
    serialNumber?: string;
    version?: string;
    awardingBodyRaw?: string;
    certifyingBodies?: string;
    adoptedQualification?: string;
    descriptionRaw?: string;
    minimumNotationalHoursRaw?: string;
    maximumNotationalHoursRaw?: string;
    originallyApprovedRaw?: string;
    validTillRaw?: string;
    trainingDeliveryHoursRaw?: string;
  };
}

export interface AuditCentreRawRecord {
  tcId: string;
  serialNumber: number | null;
  centreNameRaw: string;
  centreNameNormalized: string;
  trainingPartnerRaw: string;
  trainingPartnerNormalized: string;
  stateRaw: string;
  stateCanonical: string;
  districtRaw: string;
  districtCanonical: string;
  jobRoles: null;
  targets: null;
  schemeContext: string;
  listingStatus: string;
  currentActiveStatus: string;
  currentBatchAvailability: string;
  sourceUpdatedAt: string;
  retrievedAt: string;
  sourceDataset: string;
  sourceRow: number;
  normalizationNotes: string[];
  dataQualityFlags: string[];
}

export interface AuditCrosswalkCsvRow {
  qp_code: string;
  qp_role_name: string;
  ssc_name: string;
  qp_nsqf_level: string;
  nqr_qualification_code: string;
  nqr_title: string;
  nqr_awarding_body: string;
  nqr_nsqf_level: string;
  match_method: string;
  match_rationale: string;
  conflicts: string;
  review_status: string;
}

export interface AuditDistrictReviewCsvRow {
  state_raw: string;
  state_canonical: string;
  district_raw: string;
  proposed_district_canonical: string;
  affected_record_count: string;
  reason_for_normalization: string;
  mapping_type: string;
}

export interface CuratedPmkvySourceCourse {
  courseTitle: string;
  qualificationId: string | null;
  schemeComponent: "RPL" | "STT" | "Special Projects" | null;
  pmkvyAssociationStatus: string;
  supportingSourceUrls?: Array<{
    title: string;
    url: string;
    authority: string;
    sourceDate: string;
  }>;
}

export interface FoundationIngestionInput {
  auditReferenceDate: string;
  inputChecksums: Array<{
    fileName: string;
    relativePath: string;
    sizeBytes: number;
    sha256: string;
  }>;
  qpRecords: AuditQpRawRecord[];
  nqrRecords: AuditNqrRawRecord[];
  centreRecords: AuditCentreRawRecord[];
  crosswalkRows: AuditCrosswalkCsvRow[];
  districtReviewRows: AuditDistrictReviewCsvRow[];
  curatedPmkvySources?: CuratedPmkvySourceCourse[];
}

export interface FoundationBuildOutput {
  qpCatalogue: QpCatalogueFile;
  nqrCatalogue: NqrCatalogueFile;
  centresCatalogue: PmkvyCentresCatalogueFile;
  qualificationMappings: QualificationMappingsFile;
  manifest: CatalogueManifest;
}

// ============================================================================
// Pending SSC Alias Groups (Kept Pending — Never Silently Merged)
// ============================================================================

const SSC_ALIAS_CANDIDATE_DEFINITIONS: Array<{
  groupId: string;
  label: string;
  variants: string[];
  rationale: string;
}> = [
  {
    groupId: "ssc_alias_automotive",
    label: "Automotive SSC naming variant",
    variants: ["Automotive", "Automotive Skills Development Council"],
    rationale:
      "Pending human review before consolidating 'Automotive' into 'Automotive Skills Development Council'.",
  },
  {
    groupId: "ssc_alias_electronics",
    label: "Electronics SSC singular/plural naming variant",
    variants: [
      "Electronic Sector Skill Council of India",
      "Electronics Sector Skills Council of India",
    ],
    rationale:
      "Pending human review before consolidating singular/plural naming variants of ESSCI.",
  },
  {
    groupId: "ssc_alias_it_ites",
    label: "IT-ITeS SSC naming variant",
    variants: ["IT-ITeS Sector Skill Council", "IT-ITeS SSC NASSCOM"],
    rationale:
      "Pending human review before consolidating 'IT-ITeS SSC NASSCOM' with 'IT-ITeS Sector Skill Council'.",
  },
  {
    groupId: "ssc_alias_management",
    label: "Management SSC abbreviated vs full name",
    variants: [
      "Management & Entrepreneurship and Professional Skills Council",
      "Management SSC",
    ],
    rationale:
      "Pending human review; also involved in conflicting duplicate QP codes MEP/Q0201 and MEP/Q0202.",
  },
  {
    groupId: "ssc_alias_mining",
    label: "Mining SSC acronym vs full name",
    variants: [
      "SCMS (Skill council of Mining Sector)",
      "Skill Council for Mining Sector",
    ],
    rationale:
      "Pending human review before consolidating acronym and full name variants of Mining SSC.",
  },
  {
    groupId: "ssc_alias_sports",
    label: "Sports/SPEFL SSC naming variant",
    variants: [
      "Sports, Physical Education, Fitness & Leisure Skills Council (SPEFL-SC)",
      "Sports, Physical Education, Fitness and Leisure Sector Skill Council",
    ],
    rationale:
      "Pending human review before consolidating ampersand/acronym variants of SPEFL-SC.",
  },
];

// ============================================================================
// RFC-4180 Compliant Deterministic CSV Parser (Zero External Dependencies)
// ============================================================================

export function parseCsvRows(csvContent: string): Array<Record<string, string>> {
  const text = csvContent.replace(/^\uFEFF/, "");
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentField = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i]!;
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          currentField += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        currentField += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      currentRow.push(currentField);
      currentField = "";
    } else if (ch === "\r") {
      if (text[i + 1] === "\n") {
        i += 1;
      }
      currentRow.push(currentField);
      rows.push(currentRow);
      currentRow = [];
      currentField = "";
    } else if (ch === "\n") {
      currentRow.push(currentField);
      rows.push(currentRow);
      currentRow = [];
      currentField = "";
    } else {
      currentField += ch;
    }
  }

  if (currentField.length > 0 || currentRow.length > 0) {
    currentRow.push(currentField);
    rows.push(currentRow);
  }

  if (rows.length === 0) return [];
  const headers = rows[0]!.map((h) => h.trim());
  const records: Array<Record<string, string>> = [];

  for (let r = 1; r < rows.length; r++) {
    const values = rows[r]!;
    if (values.length === 1 && values[0] === "") continue;
    const obj: Record<string, string> = {};
    for (let c = 0; c < headers.length; c++) {
      const key = headers[c];
      if (!key) continue;
      obj[key] = values[c] ?? "";
    }
    records.push(obj);
  }

  return records;
}

export function sha256String(content: string): string {
  return crypto.createHash("sha256").update(content, "utf8").digest("hex");
}

export function sha256File(filePath: string): { sha256: string; sizeBytes: number } {
  const buf = fs.readFileSync(filePath);
  const sha256 = crypto.createHash("sha256").update(buf).digest("hex");
  return { sha256, sizeBytes: buf.byteLength };
}

function canonicalTextKey(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function parseOptionalNumber(raw: string | undefined): number | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const num = Number(trimmed);
  return Number.isFinite(num) ? num : null;
}

function normalizeHoursConsistencyStatus(raw: string): HoursConsistencyStatus {
  const allowed: HoursConsistencyStatus[] = [
    "consistent",
    "components_exceed_declared_range",
    "components_below_declared_range",
    "components_incomplete",
    "invalid_numeric_value",
  ];
  return allowed.includes(raw as HoursConsistencyStatus)
    ? (raw as HoursConsistencyStatus)
    : "components_incomplete";
}

function normalizeValidityStatus(raw: string): SourceValidityStatus {
  if (raw === "within_listed_validity") return "within_listed_validity";
  if (raw === "past_listed_validity") return "past_listed_validity";
  return "date_anomaly_needs_review";
}

function getValidityCaveat(status: SourceValidityStatus, validTillIso: string | null): string {
  if (status === "date_anomaly_needs_review") {
    return "Source validity date precedes original approval date or is anomalous; requires verification on NQR / KaushalVerse.";
  }
  if (status === "past_listed_validity") {
    return `Listed validity date (${validTillIso ?? "unknown"}) is prior to the audit snapshot reference date. This reflects source-record snapshot validity only and does not prove no newer version exists on NQR.`;
  }
  return `Listed validity date (${validTillIso ?? "unknown"}) is within the audit snapshot reference date. Live validity and current version status should still be confirmed on NQR / KaushalVerse.`;
}

function normalizeMappingStatus(raw: string): MappingReviewStatus {
  // Never promote title similarity or unverified audit statuses to confirmed_authoritative.
  if (raw === "strong_candidate_needs_review") return "strong_candidate_needs_review";
  if (raw === "possible_title_match") return "possible_title_match";
  if (raw === "conflicting_match") return "conflicting_match";
  return "no_match";
}

function mappingStatusToRelationshipClaim(
  status: MappingReviewStatus,
): RelationshipVerificationStatus {
  if (status === "confirmed_authoritative") return "confirmed";
  if (status === "conflicting_match") return "conflicting_candidate";
  if (status === "strong_candidate_needs_review" || status === "possible_title_match") {
    return "unconfirmed_candidate";
  }
  return "not_established";
}

// ============================================================================
// Core Deterministic Builder (Testable with Real Inputs OR Synthetic Fixtures)
// ============================================================================

export function buildFoundationCatalogues(
  input: FoundationIngestionInput,
): FoundationBuildOutput {
  const checksumByFile = new Map(
    input.inputChecksums.map((item) => [item.fileName, item.sha256]),
  );
  const qpSha = checksumByFile.get("Courses.js") ?? "0".repeat(64);
  const nqrSha =
    checksumByFile.get("Qualifications 07-12-2026 08_50_50.xlsx") ?? "0".repeat(64);
  const centreSha =
    checksumByFile.get("pmkvy_4029_training_centers.csv") ?? "0".repeat(64);

  // --------------------------------------------------------------------------
  // 0. Index Authoritative PMKVY Associations (Strictly Backed by Official Docs)
  // --------------------------------------------------------------------------
  const authoritativePmkvyByNqrCode = new Map<string, AuthoritativePmkvyAssociation>();
  const nqrCodeSet = new Set(input.nqrRecords.map((r) => r.nqrCode.trim().toUpperCase()));

  for (const curated of input.curatedPmkvySources ?? []) {
    if (curated.pmkvyAssociationStatus !== "verified" || !curated.qualificationId) {
      continue;
    }
    const upperCode = curated.qualificationId.trim().toUpperCase();
    if (!nqrCodeSet.has(upperCode)) continue;

    const evidence: AuthoritativeEvidenceRef[] = (curated.supportingSourceUrls ?? []).map(
      (src) => ({
        title: src.title,
        url: src.url,
        authority: src.authority,
        sourceDate: src.sourceDate,
        evidenceType: src.url.includes("nqr.gov.in")
          ? "official_nqr_record"
          : "official_pmkvy_parliamentary_annexure",
      }),
    );

    const hasOfficialPmkvyDoc = evidence.some(
      (e) => e.evidenceType === "official_pmkvy_parliamentary_annexure",
    );
    if (!hasOfficialPmkvyDoc) continue;

    authoritativePmkvyByNqrCode.set(upperCode, {
      nqrCode: curated.qualificationId.trim(),
      nqrTitle: curated.courseTitle,
      schemeName: "PMKVY 4.0",
      schemeComponent: curated.schemeComponent ?? null,
      associationStatus: "confirmed_by_authoritative_evidence",
      currentEligibilityStatus: "unconfirmed",
      evidence,
    });
  }

  // --------------------------------------------------------------------------
  // 1. Pre-index Crosswalk Relationships by QP Code & NQR Code
  // --------------------------------------------------------------------------
  const bestQpRelationshipStatus = new Map<string, RelationshipVerificationStatus>();
  const bestNqrRelationshipStatus = new Map<string, RelationshipVerificationStatus>();
  const relPriority: Record<RelationshipVerificationStatus, number> = {
    confirmed: 4,
    unconfirmed_candidate: 3,
    conflicting_candidate: 2,
    not_established: 1,
  };

  function recordBestRel(
    map: Map<string, RelationshipVerificationStatus>,
    key: string,
    status: RelationshipVerificationStatus,
  ) {
    const upper = key.trim().toUpperCase();
    if (!upper) return;
    const prev = map.get(upper);
    if (!prev || relPriority[status] > relPriority[prev]) {
      map.set(upper, status);
    }
  }

  for (const row of input.crosswalkRows) {
    const revStatus = normalizeMappingStatus(row.review_status);
    const relStatus = mappingStatusToRelationshipClaim(revStatus);
    recordBestRel(bestQpRelationshipStatus, row.qp_code, relStatus);
    if (row.nqr_qualification_code.trim()) {
      recordBestRel(bestNqrRelationshipStatus, row.nqr_qualification_code, relStatus);
    }
  }

  // --------------------------------------------------------------------------
  // 2. Build Catalogue 1 — QP Catalogue (Courses.js)
  // --------------------------------------------------------------------------
  const qpByCode = new Map<string, AuditQpRawRecord[]>();
  const qpByRoleKey = new Map<string, Set<string>>();
  for (const r of input.qpRecords) {
    const codeKey = r.qpCode.trim().toUpperCase();
    const arr = qpByCode.get(codeKey) ?? [];
    arr.push(r);
    qpByCode.set(codeKey, arr);

    const roleKey = canonicalTextKey(r.jobRoleNameNormalized);
    if (roleKey) {
      const set = qpByRoleKey.get(roleKey) ?? new Set<string>();
      set.add(r.qpCode.trim());
      qpByRoleKey.set(roleKey, set);
    }
  }

  const sscAliasGroupByVariant = new Map<string, string>();
  const sscRecordCounts = new Map<string, number>();
  for (const def of SSC_ALIAS_CANDIDATE_DEFINITIONS) {
    for (const v of def.variants) {
      sscAliasGroupByVariant.set(v, def.label);
    }
  }
  for (const r of input.qpRecords) {
    sscRecordCounts.set(
      r.sscNameNormalized,
      (sscRecordCounts.get(r.sscNameNormalized) ?? 0) + 1,
    );
  }

  const qpStatusCounts = {
    usable_unverified: 0,
    needs_review: 0,
    excluded_conflict: 0,
    verified: 0,
  };
  const quarantinedQpCodes = new Set<string>();

  const qpRecordsBuilt: QpRecord[] = [...input.qpRecords]
    .sort((a, b) => a.sourceRow - b.sourceRow)
    .map((raw) => {
      const codeKey = raw.qpCode.trim().toUpperCase();
      const groupRows = qpByCode.get(codeKey) ?? [raw];
      const duplicateSourceRows = groupRows
        .map((g) => g.sourceRow)
        .sort((a, b) => a - b);

      const conflictingFields: string[] = [];
      if (groupRows.length > 1) {
        const distinctSsc = new Set(groupRows.map((g) => g.sscNameNormalized));
        const distinctRole = new Set(groupRows.map((g) => g.jobRoleNameNormalized));
        const distinctNsqf = new Set(groupRows.map((g) => String(g.nsqfLevel)));
        if (distinctSsc.size > 1) conflictingFields.push("sscName");
        if (distinctRole.size > 1) conflictingFields.push("jobRoleName");
        if (distinctNsqf.size > 1) conflictingFields.push("nsqfLevel");
      }

      const isConflictingDuplicate =
        conflictingFields.length > 0 ||
        raw.dataQualityFlags.some((f) => f.startsWith("duplicate_qp_conflicting"));
      const isExactDuplicate =
        !isConflictingDuplicate &&
        (groupRows.length > 1 || raw.dataQualityFlags.includes("duplicate_qp_exact"));
      const isMissingNsqf =
        raw.nsqfLevel === null || raw.dataQualityFlags.includes("missing_nsqf_level");
      const isMissingRequired =
        !raw.qpCode.trim() ||
        !raw.sscNameNormalized.trim() ||
        !raw.jobRoleNameNormalized.trim();

      let dataQualityStatus: DataQualityStatus = "usable_unverified";
      let reviewOrExclusionReason: string | null = null;
      let quarantinedFromRecommendations = false;

      if (isConflictingDuplicate) {
        dataQualityStatus = "excluded_conflict";
        quarantinedFromRecommendations = true;
        quarantinedQpCodes.add(raw.qpCode.trim());
        reviewOrExclusionReason = `Quarantined conflicting duplicate QP code (${raw.qpCode.trim()}) across source rows ${duplicateSourceRows.join(", ")}; conflicting fields: ${conflictingFields.join(", ") || "unspecified"}.`;
      } else if (isExactDuplicate || isMissingNsqf || isMissingRequired) {
        dataQualityStatus = "needs_review";
        const reasons: string[] = [];
        if (isExactDuplicate) {
          reasons.push(
            `Exact duplicate QP code across source rows ${duplicateSourceRows.join(", ")}; preserved pending human deduplication approval.`,
          );
        }
        if (isMissingNsqf) {
          reasons.push("Missing NSQF level in source dataset; value not assumed.");
        }
        if (isMissingRequired) {
          reasons.push("Missing required identifier/title/SSC field in source dataset.");
        }
        reviewOrExclusionReason = reasons.join(" ");
      }

      qpStatusCounts[dataQualityStatus] += 1;

      const roleKey = canonicalTextKey(raw.jobRoleNameNormalized);
      const sameRoleCodes = Array.from(qpByRoleKey.get(roleKey) ?? [])
        .filter((c) => c.toUpperCase() !== codeKey)
        .sort((a, b) => a.localeCompare(b));

      const relStatus: RelationshipVerificationStatus =
        bestQpRelationshipStatus.get(codeKey) ?? "not_established";

      return {
        recordId: `qp_row_${raw.sourceRow}`,
        originalId: raw.qpCode,
        qpCode: raw.qpCode.trim(),
        originalValues: {
          qpCode: raw.qpCode,
          sscName: raw.sscNameRaw,
          jobRoleName: raw.jobRoleNameRaw,
          nsqfLevel: raw.nsqfLevelRaw,
        },
        normalizedValues: {
          qpCode: raw.qpCode.trim(),
          sscName: raw.sscNameNormalized,
          jobRoleName: raw.jobRoleNameNormalized,
          nsqfLevel: raw.nsqfLevel,
        },
        provenance: {
          sourceDataset: "courses_js",
          sourceFilename: "Courses.js",
          sourceRow: raw.sourceRow,
          sourceFileLine: raw.sourceFileLine ?? null,
          sourceSerialNumber: raw.sourceSlNo ?? null,
          sourceSheetName: null,
          sourceSnapshotDate: input.auditReferenceDate,
          sourceInputSha256: qpSha,
        },
        dataQualityStatus,
        relationshipVerificationStatus: relStatus,
        claims: {
          sourceListingStatus: "listed_in_qp_snapshot",
          nqrExistenceStatus: "unconfirmed",
          qpToNqrRelationshipStatus: relStatus,
          pmkvySchemeAssociation: "unconfirmed",
          currentProgrammeEligibility: "unconfirmed",
        },
        quarantinedFromRecommendations,
        duplicateEvidence: {
          classification: isConflictingDuplicate
            ? "conflicting_duplicate"
            : isExactDuplicate
              ? "exact_duplicate"
              : "none",
          duplicateSourceRows: groupRows.length > 1 ? duplicateSourceRows : [],
          conflictingFields,
        },
        sscAliasCandidateGroup:
          sscAliasGroupByVariant.get(raw.sscNameNormalized) ?? null,
        sameRoleDistinctQpCodes: sameRoleCodes,
        normalizationNotes: [...raw.normalizationNotes],
        dataQualityFlags: [...raw.dataQualityFlags],
        reviewOrExclusionReason,
      };
    });

  const qpCatalogue = QpCatalogueFileSchema.parse({
    schemaVersion: "qp_catalogue.v1",
    sourceDataset: "courses_js",
    sourceFilename: "Courses.js",
    sourceSnapshotDate: input.auditReferenceDate,
    sourceInputSha256: qpSha,
    totalRecords: qpRecordsBuilt.length,
    uniquePrimaryIds: qpByCode.size,
    statusCounts: qpStatusCounts,
    records: qpRecordsBuilt,
  });

  // --------------------------------------------------------------------------
  // 3. Build Catalogue 2 — NQR Qualification Catalogue
  // --------------------------------------------------------------------------
  const nqrByCode = new Map<string, AuditNqrRawRecord[]>();
  for (const r of input.nqrRecords) {
    const codeKey = r.nqrCode.trim().toUpperCase();
    const arr = nqrByCode.get(codeKey) ?? [];
    arr.push(r);
    nqrByCode.set(codeKey, arr);
  }

  const nqrStatusCounts = {
    usable_unverified: 0,
    needs_review: 0,
    excluded_conflict: 0,
    verified: 0,
  };
  const nqrValidityCounts = {
    within_listed_validity: 0,
    past_listed_validity: 0,
    date_anomaly_needs_review: 0,
  };
  const quarantinedNqrCodes = new Set<string>();
  const nqrByCodeLookup = new Map<string, NqrQualificationRecord>();

  const nqrRecordsBuilt: NqrQualificationRecord[] = [...input.nqrRecords]
    .sort((a, b) => a.sourceRow - b.sourceRow)
    .map((raw) => {
      const codeKey = raw.nqrCode.trim().toUpperCase();
      const groupRows = nqrByCode.get(codeKey) ?? [raw];
      const duplicateSourceRows = groupRows
        .map((g) => g.sourceRow)
        .sort((a, b) => a - b);

      const conflictingFields: string[] = [];
      if (groupRows.length > 1) {
        if (new Set(groupRows.map((g) => g.titleNormalized)).size > 1) {
          conflictingFields.push("title");
        }
        if (new Set(groupRows.map((g) => String(g.nsqfLevel))).size > 1) {
          conflictingFields.push("nsqfLevel");
        }
        if (
          new Set(
            groupRows.map(
              (g) => `${g.minimumNotationalHours}:${g.maximumNotationalHours}`,
            ),
          ).size > 1
        ) {
          conflictingFields.push("notationalHours");
        }
        if (new Set(groupRows.map((g) => g.awardingBody)).size > 1) {
          conflictingFields.push("awardingBody");
        }
      }

      const isConflictingDuplicate =
        groupRows.length > 1 ||
        raw.dataQualityFlags.includes("duplicate_code_conflicting_fields");

      const hoursStatus = normalizeHoursConsistencyStatus(
        raw.trainingDeliveryComponents.hoursConsistencyStatus,
      );
      const validityStatus = normalizeValidityStatus(raw.validityStatus);
      nqrValidityCounts[validityStatus] += 1;

      const hasDateAnomaly =
        validityStatus === "date_anomaly_needs_review" ||
        raw.dataQualityFlags.includes("valid_till_before_original_approval");
      const hasInvalidHours =
        hoursStatus === "invalid_numeric_value" ||
        raw.dataQualityFlags.includes("hours_invalid_numeric_value") ||
        (raw.minimumNotationalHours !== null &&
          raw.maximumNotationalHours !== null &&
          raw.minimumNotationalHours > raw.maximumNotationalHours);
      const hasHoursDiscrepancy =
        hoursStatus !== "consistent" && !hasInvalidHours;
      const hasMissingSector =
        !raw.sectorNormalized.trim() || raw.dataQualityFlags.includes("missing_sector");
      const hasMissingDeliveryHours =
        raw.dataQualityFlags.includes("hours_components_incomplete") ||
        raw.dataQualityFlags.includes("hours_some_components_missing") ||
        !raw.sourceMetadata?.trainingDeliveryHoursRaw?.trim() ||
        raw.sourceMetadata?.trainingDeliveryHoursRaw?.trim() === "N.A.";

      let dataQualityStatus: DataQualityStatus = "usable_unverified";
      let reviewOrExclusionReason: string | null = null;
      let quarantinedFromRecommendations = false;

      if (isConflictingDuplicate) {
        dataQualityStatus = "excluded_conflict";
        quarantinedFromRecommendations = true;
        quarantinedNqrCodes.add(raw.nqrCode.trim());
        reviewOrExclusionReason = `Quarantined conflicting duplicate NQR qualification code (${raw.nqrCode.trim()}) across workbook rows ${duplicateSourceRows.join(", ")}; conflicting fields: ${conflictingFields.join(", ") || "fields differ"}.`;
      } else if (
        hasDateAnomaly ||
        hasInvalidHours ||
        hasHoursDiscrepancy ||
        hasMissingSector ||
        hasMissingDeliveryHours
      ) {
        dataQualityStatus = "needs_review";
        const reasons: string[] = [];
        if (hasDateAnomaly) {
          reasons.push(
            `Date anomaly: validTill (${raw.validTill ?? "missing"}) precedes originalApprovalDate (${raw.originalApprovalDate ?? "missing"}).`,
          );
        }
        if (hasInvalidHours) {
          reasons.push(
            `Invalid training-hour values (min=${raw.minimumNotationalHours}, max=${raw.maximumNotationalHours}); preserved raw without substitution.`,
          );
        } else if (hasHoursDiscrepancy) {
          reasons.push(
            `Training delivery hours discrepancy (${hoursStatus}); preserved raw without substitution.`,
          );
        }
        if (hasMissingSector) {
          reasons.push("Missing sector value in NQR workbook.");
        }
        if (hasMissingDeliveryHours && !hasHoursDiscrepancy && !hasInvalidHours) {
          reasons.push("Missing or incomplete training delivery hours in NQR workbook.");
        }
        reviewOrExclusionReason = reasons.join(" ");
      }

      nqrStatusCounts[dataQualityStatus] += 1;

      const relStatus: RelationshipVerificationStatus =
        bestNqrRelationshipStatus.get(codeKey) ?? "not_established";
      const pmkvyAssoc = authoritativePmkvyByNqrCode.get(codeKey);
      const meta = raw.sourceMetadata ?? {};

      const record: NqrQualificationRecord = {
        recordId: `nqr_row_${raw.sourceRow}`,
        originalId: raw.nqrCode,
        nqrCode: raw.nqrCode.trim(),
        originalValues: {
          nqrCode: raw.nqrCode,
          title: raw.titleRaw,
          description: meta.descriptionRaw ?? raw.description,
          sector: raw.sectorRaw,
          nsqfLevel: raw.nsqfLevelRaw,
          minimumNotationalHours:
            meta.minimumNotationalHoursRaw ??
            (raw.minimumNotationalHours === null ? "" : String(raw.minimumNotationalHours)),
          maximumNotationalHours:
            meta.maximumNotationalHoursRaw ??
            (raw.maximumNotationalHours === null ? "" : String(raw.maximumNotationalHours)),
          originalApprovalDate: meta.originallyApprovedRaw ?? raw.originalApprovalDate ?? "",
          validTill: meta.validTillRaw ?? raw.validTill ?? "",
          awardingBody: meta.awardingBodyRaw ?? raw.awardingBody,
          certifyingBodies: meta.certifyingBodies ?? "",
          proposedOccupations: raw.proposedOccupations ?? "",
          progressionPathway: raw.progressionPathway ?? "",
          qualificationType: raw.qualificationType ?? "",
          adoptedQualification: meta.adoptedQualification ?? "",
          trainingDeliveryHoursRaw: meta.trainingDeliveryHoursRaw ?? "",
          version: meta.version ?? "",
        },
        normalizedValues: {
          nqrCode: raw.nqrCode.trim(),
          title: raw.titleNormalized,
          description: raw.description,
          sector: raw.sectorNormalized.trim() ? raw.sectorNormalized.trim() : null,
          nsqfLevel: raw.nsqfLevel,
          minimumNotationalHours: raw.minimumNotationalHours,
          maximumNotationalHours: raw.maximumNotationalHours,
          originalApprovalDateIso: raw.originalApprovalDate,
          validTillIso: raw.validTill,
          awardingBody: raw.awardingBody.trim(),
          certifyingBodies: meta.certifyingBodies?.trim() ? meta.certifyingBodies.trim() : null,
          proposedOccupations: raw.proposedOccupations?.trim()
            ? raw.proposedOccupations.trim()
            : null,
          progressionPathway: raw.progressionPathway?.trim()
            ? raw.progressionPathway.trim()
            : null,
          qualificationType: raw.qualificationType?.trim()
            ? raw.qualificationType.trim()
            : null,
          adoptedQualification:
            meta.adoptedQualification?.trim() && meta.adoptedQualification.trim() !== "N.A."
              ? meta.adoptedQualification.trim()
              : null,
        },
        trainingDelivery: {
          components: { ...raw.trainingDeliveryComponents.components },
          componentSum: raw.trainingDeliveryComponents.componentSum,
          mandatoryComponentSum: raw.trainingDeliveryComponents.mandatoryComponentSum,
          diffFromMin: raw.trainingDeliveryComponents.diffFromMin,
          diffFromMax: raw.trainingDeliveryComponents.diffFromMax,
          missingComponents: [...raw.trainingDeliveryComponents.missingComponents],
          invalidComponents: { ...raw.trainingDeliveryComponents.invalidComponents },
          hoursConsistencyStatus: hoursStatus,
        },
        sourceValidity: {
          status: validityStatus,
          referenceDate: input.auditReferenceDate,
          originalApprovalDateIso: raw.originalApprovalDate,
          validTillIso: raw.validTill,
          caveat: getValidityCaveat(validityStatus, raw.validTill),
        },
        provenance: {
          sourceDataset: "nqr_qualifications_xlsx",
          sourceFilename: "Qualifications 07-12-2026 08_50_50.xlsx",
          sourceRow: raw.sourceRow,
          sourceFileLine: null,
          sourceSerialNumber: meta.serialNumber ?? null,
          sourceSheetName: meta.sheetName ?? "Worksheet",
          sourceSnapshotDate: input.auditReferenceDate,
          sourceInputSha256: nqrSha,
        },
        dataQualityStatus,
        relationshipVerificationStatus: relStatus,
        claims: {
          qualificationExistsInNqr: "confirmed_in_snapshot",
          nqrValidityStatus: validityStatus,
          qpRelationshipStatus: relStatus,
          pmkvySchemeAssociation: pmkvyAssoc
            ? "confirmed_by_authoritative_evidence"
            : "unconfirmed",
          pmkvyEvidence: pmkvyAssoc ? pmkvyAssoc.evidence : [],
          currentProgrammeEligibility: "unconfirmed",
          centreProgrammeAssociation: "unavailable",
        },
        quarantinedFromRecommendations,
        duplicateEvidence: {
          classification: isConflictingDuplicate ? "conflicting_duplicate" : "none",
          duplicateSourceRows: groupRows.length > 1 ? duplicateSourceRows : [],
          conflictingFields,
        },
        normalizationNotes: [...raw.normalizationNotes],
        dataQualityFlags: [...raw.dataQualityFlags],
        reviewOrExclusionReason,
      };

      if (!nqrByCodeLookup.has(codeKey)) {
        nqrByCodeLookup.set(codeKey, record);
      }
      return record;
    });

  const nqrCatalogue = NqrCatalogueFileSchema.parse({
    schemaVersion: "nqr_qualifications.v1",
    sourceDataset: "nqr_qualifications_xlsx",
    sourceFilename: "Qualifications 07-12-2026 08_50_50.xlsx",
    sourceSnapshotDate: input.auditReferenceDate,
    auditReferenceDate: input.auditReferenceDate,
    sourceInputSha256: nqrSha,
    totalRecords: nqrRecordsBuilt.length,
    uniquePrimaryIds: nqrByCode.size,
    statusCounts: nqrStatusCounts,
    validityCounts: nqrValidityCounts,
    records: nqrRecordsBuilt,
  });

  // --------------------------------------------------------------------------
  // 4. Build Catalogue 3 — PMKVY Training Centre Catalogue (4,029 records)
  // --------------------------------------------------------------------------
  const tcById = new Map<string, AuditCentreRawRecord[]>();
  const tcIdsByCentreNameKey = new Map<string, Set<string>>();
  for (const r of input.centreRecords) {
    const idKey = r.tcId.trim().toUpperCase();
    const arr = tcById.get(idKey) ?? [];
    arr.push(r);
    tcById.set(idKey, arr);

    const nameKey = canonicalTextKey(r.centreNameNormalized);
    if (nameKey) {
      const set = tcIdsByCentreNameKey.get(nameKey) ?? new Set<string>();
      set.add(idKey);
      tcIdsByCentreNameKey.set(nameKey, set);
    }
  }

  // Index pending geographic review proposals from district-normalization-review.csv
  const pendingDistrictProposals = new Map<
    string,
    { proposedValue: string; reason: string }
  >();
  const pendingStateProposals = new Map<
    string,
    { proposedValue: string; reason: string }
  >();
  for (const row of input.districtReviewRows) {
    if (row.mapping_type !== "requires_review") continue;
    if (row.district_raw === "(all districts in state/UT)") {
      pendingStateProposals.set(row.state_raw.trim().toLowerCase(), {
        proposedValue: row.state_canonical.trim(),
        reason: row.reason_for_normalization.trim(),
      });
    } else {
      const key = `${row.state_canonical.trim().toLowerCase()}::${row.district_raw.trim().toLowerCase()}`;
      pendingDistrictProposals.set(key, {
        proposedValue: row.proposed_district_canonical.trim(),
        reason: row.reason_for_normalization.trim(),
      });
    }
  }

  const centreStatusCounts = {
    usable_unverified: 0,
    needs_review: 0,
    excluded_conflict: 0,
    verified: 0,
  };
  const quarantinedTcIds = new Set<string>();

  const centreRecordsBuilt: PmkvyCentreRecord[] = [...input.centreRecords]
    .sort((a, b) => a.sourceRow - b.sourceRow)
    .map((raw) => {
      const idKey = raw.tcId.trim().toUpperCase();
      const groupRows = tcById.get(idKey) ?? [raw];
      const duplicateSourceRows = groupRows
        .map((g) => g.sourceRow)
        .sort((a, b) => a - b);

      const conflictingFields: string[] = [];
      if (groupRows.length > 1) {
        if (new Set(groupRows.map((g) => g.centreNameNormalized)).size > 1) {
          conflictingFields.push("centreName");
        }
        if (new Set(groupRows.map((g) => g.trainingPartnerNormalized)).size > 1) {
          conflictingFields.push("trainingPartner");
        }
        if (new Set(groupRows.map((g) => g.districtCanonical)).size > 1) {
          conflictingFields.push("district");
        }
        if (new Set(groupRows.map((g) => g.stateCanonical)).size > 1) {
          conflictingFields.push("state");
        }
      }

      const isConflictingTcId =
        groupRows.length > 1 ||
        raw.dataQualityFlags.some((f) => f.startsWith("duplicate_tc_id"));

      const stateLookupCanonical =
        normalizeStateName(raw.stateCanonical) ??
        normalizeStateName(raw.stateRaw) ??
        raw.stateCanonical.trim();

      const districtReviewKey = `${raw.stateCanonical.trim().toLowerCase()}::${raw.districtRaw.trim().toLowerCase()}`;
      const districtProposal = pendingDistrictProposals.get(districtReviewKey);
      const stateProposal = pendingStateProposals.get(raw.stateRaw.trim().toLowerCase());

      const hasPendingGeoReview =
        raw.dataQualityFlags.includes("district_normalization_review_pending") ||
        raw.dataQualityFlags.includes("state_normalization_review_pending") ||
        Boolean(districtProposal) ||
        Boolean(stateProposal);

      let dataQualityStatus: DataQualityStatus = "usable_unverified";
      let reviewOrExclusionReason: string | null = null;
      let quarantinedFromDiscovery = false;

      if (isConflictingTcId) {
        dataQualityStatus = "excluded_conflict";
        quarantinedFromDiscovery = true;
        quarantinedTcIds.add(raw.tcId.trim());
        reviewOrExclusionReason = `Quarantined conflicting duplicate TC ID (${raw.tcId.trim()}) across CSV rows ${duplicateSourceRows.join(", ")}; conflicting fields: ${conflictingFields.join(", ") || "record conflict"}.`;
      } else if (hasPendingGeoReview) {
        dataQualityStatus = "needs_review";
        if (districtProposal) {
          reviewOrExclusionReason = `Pending district normalization review: source '${raw.districtRaw}' -> proposed '${districtProposal.proposedValue}' (${districtProposal.reason}).`;
        } else if (stateProposal) {
          reviewOrExclusionReason = `Pending state/UT naming review: source '${raw.stateRaw}' -> proposed '${stateProposal.proposedValue}' (${stateProposal.reason}).`;
        } else {
          reviewOrExclusionReason = "Pending geographic normalization review.";
        }
      }

      centreStatusCounts[dataQualityStatus] += 1;

      const nameKey = canonicalTextKey(raw.centreNameNormalized);
      const distinctTcCountForName = tcIdsByCentreNameKey.get(nameKey)?.size ?? 1;

      return {
        recordId: `tc_row_${raw.sourceRow}`,
        originalId: raw.tcId,
        tcId: raw.tcId.trim(),
        originalValues: {
          tcId: raw.tcId,
          centreName: raw.centreNameRaw,
          trainingPartner: raw.trainingPartnerRaw,
          state: raw.stateRaw,
          district: raw.districtRaw,
        },
        normalizedValues: {
          tcId: raw.tcId.trim(),
          centreName: raw.centreNameNormalized,
          trainingPartner: raw.trainingPartnerNormalized,
          stateCanonical: raw.stateCanonical.trim(),
          stateLookupCanonical,
          districtCanonical: raw.districtCanonical.trim(),
          stateKey: normalizeLocationText(stateLookupCanonical),
          districtKey: normalizeLocationText(raw.districtCanonical),
        },
        unavailableFields: {
          jobRoles: null,
          targets: null,
          streetAddress: null,
          contactDetails: null,
          coordinates: null,
          ratings: null,
          coursesOffered: null,
          availableSeats: null,
          currentBatches: null,
        },
        provenance: {
          sourceDataset: "pmkvy_4029_training_centres",
          sourceFilename: "pmkvy_4029_training_centers.csv",
          sourceRow: raw.sourceRow,
          sourceFileLine: null,
          sourceSerialNumber: raw.serialNumber,
          sourceSheetName: null,
          sourceSnapshotDate: "2025-06-16",
          sourceInputSha256: centreSha,
          schemeContext: "STT-CSCM-PMKVY-4.0",
          retrievedAt: raw.retrievedAt,
        },
        dataQualityStatus,
        relationshipVerificationStatus: "not_established",
        claims: {
          sourceListingStatus: "listed_in_pmkvy_directory_snapshot",
          pmkvySchemeContext: "STT-CSCM-PMKVY-4.0",
          currentRegistrationStatus: "unconfirmed",
          currentActiveStatus: "unconfirmed",
          currentBatchAvailability: "unconfirmed",
          jobRoleAssociationStatus: "unavailable",
          candidateEligibilityStatus: "unconfirmed",
        },
        quarantinedFromDiscovery,
        duplicateEvidence: {
          classification: isConflictingTcId ? "conflicting_duplicate_tc_id" : "none",
          duplicateSourceRows: groupRows.length > 1 ? duplicateSourceRows : [],
          conflictingFields,
        },
        repeatedNameGroup: {
          hasRepeatedNameAcrossDistinctTcIds: distinctTcCountForName > 1,
          distinctTcIdsInGroup: distinctTcCountForName,
        },
        pendingGeoProposal: districtProposal
          ? {
              field: "district",
              proposedValue: districtProposal.proposedValue,
              reason: districtProposal.reason,
            }
          : stateProposal
            ? {
                field: "state",
                proposedValue: stateProposal.proposedValue,
                reason: stateProposal.reason,
              }
            : null,
        normalizationNotes: [...raw.normalizationNotes],
        dataQualityFlags: [...raw.dataQualityFlags],
        reviewOrExclusionReason,
      };
    });

  const centresCatalogue = PmkvyCentresCatalogueFileSchema.parse({
    schemaVersion: "pmkvy_training_centres.v1",
    sourceDataset: "pmkvy_4029_training_centres",
    sourceFilename: "pmkvy_4029_training_centers.csv",
    sourceSnapshotDate: "2025-06-16",
    sourceInputSha256: centreSha,
    totalRecords: centreRecordsBuilt.length,
    uniquePrimaryIds: tcById.size,
    statusCounts: centreStatusCounts,
    records: centreRecordsBuilt,
  });

  // --------------------------------------------------------------------------
  // 5. Build Phase 2 — Qualification Mapping Layer
  // --------------------------------------------------------------------------
  const confirmedMappings: QualificationMappingRecord[] = [];
  const candidateMappings: QualificationMappingRecord[] = [];
  const bestStatusPerUniqueQp = new Map<string, MappingReviewStatus>();
  const statusPriority: Record<MappingReviewStatus, number> = {
    confirmed_authoritative: 5,
    strong_candidate_needs_review: 4,
    conflicting_match: 3,
    possible_title_match: 2,
    no_match: 1,
  };

  const candidateRowCounts = {
    strong_candidate_needs_review: 0,
    possible_title_match: 0,
    conflicting_match: 0,
    no_match: 0,
  };

  for (let i = 0; i < input.crosswalkRows.length; i++) {
    const row = input.crosswalkRows[i]!;
    const reviewStatus = normalizeMappingStatus(row.review_status);
    const qpCode = row.qp_code.trim();
    const nqrCode = row.nqr_qualification_code.trim() || null;
    const qpNsqfLevel = parseOptionalNumber(row.qp_nsqf_level);
    const nqrNsqfLevel = parseOptionalNumber(row.nqr_nsqf_level);

    const nqrRecord = nqrCode
      ? nqrByCodeLookup.get(nqrCode.toUpperCase()) ?? null
      : null;

    const rawConflicts =
      row.conflicts && row.conflicts.trim().toLowerCase() !== "none"
        ? row.conflicts
            .split(";")
            .map((s) => s.trim())
            .filter(Boolean)
        : [];

    const nsqfLevelMismatch =
      (qpNsqfLevel !== null &&
        nqrNsqfLevel !== null &&
        qpNsqfLevel !== nqrNsqfLevel) ||
      rawConflicts.some((c) => c.includes("nsqf_level_mismatch"));
    const awardingBodyMismatchOrUnverified = rawConflicts.some((c) =>
      c.includes("awarding_body_differs_or_unverified"),
    );
    const nqrPastListedValidity =
      nqrRecord?.sourceValidity.status === "past_listed_validity" ||
      rawConflicts.some((c) => c.includes("nqr_past_listed_validity"));
    const qpNormTitle = row.qp_role_name.replace(/\s+/g, " ").trim();
    const nqrNormTitle = nqrRecord?.normalizedValues.title ?? (row.nqr_title.trim() || null);
    const titleDiscrepancy = Boolean(
      nqrNormTitle &&
        canonicalTextKey(qpNormTitle) !== canonicalTextKey(nqrNormTitle),
    );

    const pmkvyConfirmed = Boolean(
      nqrCode && authoritativePmkvyByNqrCode.has(nqrCode.toUpperCase()),
    );

    const mappingRecord: QualificationMappingRecord = {
      mappingId: `map_${String(i + 1).padStart(4, "0")}`,
      qpCode,
      qpRoleNameOriginal: row.qp_role_name,
      qpRoleNameNormalized: qpNormTitle,
      sscNameNormalized: row.ssc_name.trim(),
      qpNsqfLevel,
      nqrCode,
      nqrTitleOriginal: row.nqr_title.trim() || null,
      nqrTitleNormalized: nqrNormTitle,
      nqrAwardingBody: row.nqr_awarding_body.trim() || null,
      nqrSector: nqrRecord?.normalizedValues.sector ?? null,
      nqrNsqfLevel,
      nqrValidityStatus: nqrRecord?.sourceValidity.status ?? null,
      isConfirmed: false, // NEVER promoted without authoritative identifier crosswalk!
      reviewStatus,
      matchMethod: row.match_method.trim() || "none",
      matchRationale: row.match_rationale.trim(),
      discrepancies: {
        nsqfLevelMismatch,
        awardingBodyMismatchOrUnverified,
        titleDiscrepancy,
        nqrPastListedValidity,
        details: rawConflicts,
      },
      supportingEvidence: null,
      independentClaims: {
        nqrExists: nqrRecord ? "confirmed_in_snapshot" : "not_found",
        qpToNqrRelationship: mappingStatusToRelationshipClaim(reviewStatus),
        pmkvySchemeAssociation: pmkvyConfirmed
          ? "confirmed_by_authoritative_evidence"
          : "unconfirmed",
        currentProgrammeEligibility: "unconfirmed",
        centreProgrammeAssociation: "unavailable",
      },
    };

    candidateMappings.push(mappingRecord);
    if (reviewStatus !== "confirmed_authoritative") {
      candidateRowCounts[reviewStatus] += 1;
    }

    const upperQp = qpCode.toUpperCase();
    const prevBest = bestStatusPerUniqueQp.get(upperQp);
    if (!prevBest || statusPriority[reviewStatus] > statusPriority[prevBest]) {
      bestStatusPerUniqueQp.set(upperQp, reviewStatus);
    }
  }

  const uniqueQpByBestStatus = {
    confirmed_authoritative: 0,
    strong_candidate_needs_review: 0,
    possible_title_match: 0,
    conflicting_match: 0,
    no_match: 0,
  };
  for (const st of bestStatusPerUniqueQp.values()) {
    uniqueQpByBestStatus[st] += 1;
  }

  const sscAliasCandidates: SscAliasCandidate[] = SSC_ALIAS_CANDIDATE_DEFINITIONS.map(
    (def) => ({
      groupId: def.groupId,
      label: def.label,
      status: "pending_review",
      variants: def.variants.map((v) => ({
        sscNameNormalized: v,
        recordCount: sscRecordCounts.get(v) ?? 0,
      })),
      rationale: def.rationale,
    }),
  );

  const pmkvySchemeAssociations = Array.from(
    authoritativePmkvyByNqrCode.values(),
  ).sort((a, b) => a.nqrCode.localeCompare(b.nqrCode));

  const qualificationMappings = QualificationMappingsFileSchema.parse({
    schemaVersion: "qualification_mappings.v1",
    sourceSnapshotDate: input.auditReferenceDate,
    directQpCodeColumnInNqr: false,
    confirmedMappings,
    candidateMappings,
    pmkvySchemeAssociations,
    sscAliasCandidates,
    summary: {
      uniqueQpCodesEvaluated: bestStatusPerUniqueQp.size,
      totalMappingRows: confirmedMappings.length + candidateMappings.length,
      confirmedCount: confirmedMappings.length,
      unconfirmedCandidateRowCount: candidateMappings.length,
      uniqueQpByBestStatus,
      candidateRowsByStatus: candidateRowCounts,
      pmkvyConfirmedNqrCount: pmkvySchemeAssociations.length,
      pmkvyUnconfirmedNqrCount:
        nqrCatalogue.totalRecords - pmkvySchemeAssociations.length,
      pendingSscAliasPairs: sscAliasCandidates.length,
    },
  });

  // --------------------------------------------------------------------------
  // 6. Build Manifest with Deterministic Content Checksums
  // --------------------------------------------------------------------------
  const qpJson = JSON.stringify(qpCatalogue, null, 2);
  const nqrJson = JSON.stringify(nqrCatalogue, null, 2);
  const centresJson = JSON.stringify(centresCatalogue, null, 2);
  const mappingsJson = JSON.stringify(qualificationMappings, null, 2);

  const manifest = CatalogueManifestSchema.parse({
    schemaVersion: "catalogue_manifest.v1",
    auditReferenceDate: input.auditReferenceDate,
    inputChecksums: input.inputChecksums,
    datasets: {
      qp: {
        file: "src/data/catalogues/foundation/qp-catalogue.v1.json",
        totalRecords: qpCatalogue.totalRecords,
        uniquePrimaryIds: qpCatalogue.uniquePrimaryIds,
        usableUnverified: qpCatalogue.statusCounts.usable_unverified,
        needsReview: qpCatalogue.statusCounts.needs_review,
        excludedConflict: qpCatalogue.statusCounts.excluded_conflict,
        verified: qpCatalogue.statusCounts.verified,
        quarantinedIdentifiers: Array.from(quarantinedQpCodes).sort(),
        contentSha256: sha256String(qpJson),
      },
      nqr: {
        file: "src/data/catalogues/foundation/nqr-qualifications.v1.json",
        totalRecords: nqrCatalogue.totalRecords,
        uniquePrimaryIds: nqrCatalogue.uniquePrimaryIds,
        usableUnverified: nqrCatalogue.statusCounts.usable_unverified,
        needsReview: nqrCatalogue.statusCounts.needs_review,
        excludedConflict: nqrCatalogue.statusCounts.excluded_conflict,
        verified: nqrCatalogue.statusCounts.verified,
        quarantinedIdentifiers: Array.from(quarantinedNqrCodes).sort(),
        contentSha256: sha256String(nqrJson),
      },
      centres: {
        file: "src/data/catalogues/foundation/pmkvy-training-centres.v1.json",
        totalRecords: centresCatalogue.totalRecords,
        uniquePrimaryIds: centresCatalogue.uniquePrimaryIds,
        usableUnverified: centresCatalogue.statusCounts.usable_unverified,
        needsReview: centresCatalogue.statusCounts.needs_review,
        excludedConflict: centresCatalogue.statusCounts.excluded_conflict,
        verified: centresCatalogue.statusCounts.verified,
        quarantinedIdentifiers: Array.from(quarantinedTcIds).sort(),
        contentSha256: sha256String(centresJson),
      },
    },
    mappings: {
      file: "src/data/catalogues/foundation/qualification-mappings.v1.json",
      confirmedCount: qualificationMappings.summary.confirmedCount,
      uniqueQpCodesEvaluated: qualificationMappings.summary.uniqueQpCodesEvaluated,
      totalMappingRows: qualificationMappings.summary.totalMappingRows,
      pmkvyConfirmedNqrCount: qualificationMappings.summary.pmkvyConfirmedNqrCount,
      contentSha256: sha256String(mappingsJson),
    },
  });

  return {
    qpCatalogue,
    nqrCatalogue,
    centresCatalogue,
    qualificationMappings,
    manifest,
  };
}

// ============================================================================
// Workspace Loader (Read-Only from data-audit/input & data-audit/output)
// ============================================================================

export function loadWorkspaceIngestionInput(rootDir: string): FoundationIngestionInput {
  const inputDir = path.join(rootDir, "data-audit", "input");
  const auditOutputDir = path.join(rootDir, "data-audit", "output");

  const auditSummaryPath = path.join(auditOutputDir, "catalogue-audit-summary.json");
  const auditSummary = JSON.parse(fs.readFileSync(auditSummaryPath, "utf8")) as {
    auditReferenceDate: string;
  };

  const inputFileNames = [
    "Courses.js",
    "Qualifications 07-12-2026 08_50_50.xlsx",
    "pmkvy_4029_training_centers.csv",
  ];

  const inputChecksums = inputFileNames.map((fileName) => {
    const fullPath = path.join(inputDir, fileName);
    const { sha256, sizeBytes } = sha256File(fullPath);
    return {
      fileName,
      relativePath: `data-audit/input/${fileName}`,
      sizeBytes,
      sha256,
    };
  });

  const qpRecords = JSON.parse(
    fs.readFileSync(path.join(auditOutputDir, "qp-catalogue-clean.json"), "utf8"),
  ) as AuditQpRawRecord[];

  const nqrRecords = JSON.parse(
    fs.readFileSync(path.join(auditOutputDir, "nqr-qualifications-clean.json"), "utf8"),
  ) as AuditNqrRawRecord[];

  const centreRecords = JSON.parse(
    fs.readFileSync(path.join(auditOutputDir, "pmkvy-centres-clean.json"), "utf8"),
  ) as AuditCentreRawRecord[];

  const crosswalkRows = parseCsvRows(
    fs.readFileSync(path.join(auditOutputDir, "qp-nqr-crosswalk-review.csv"), "utf8"),
  ) as unknown as AuditCrosswalkCsvRow[];

  const districtReviewRows = parseCsvRows(
    fs.readFileSync(
      path.join(auditOutputDir, "district-normalization-review.csv"),
      "utf8",
    ),
  ) as unknown as AuditDistrictReviewCsvRow[];

  const curatedPath = path.join(
    rootDir,
    "src",
    "data",
    "catalogues",
    "curated-verified-courses.json",
  );
  let curatedPmkvySources: CuratedPmkvySourceCourse[] = [];
  if (fs.existsSync(curatedPath)) {
    const parsedCurated = JSON.parse(fs.readFileSync(curatedPath, "utf8")) as {
      courses?: CuratedPmkvySourceCourse[];
    };
    curatedPmkvySources = parsedCurated.courses ?? [];
  }

  return {
    auditReferenceDate: auditSummary.auditReferenceDate || "2026-12-07",
    inputChecksums,
    qpRecords,
    nqrRecords,
    centreRecords,
    crosswalkRows,
    districtReviewRows,
    curatedPmkvySources,
  };
}

export function ingestFoundationCataloguesFromWorkspace(
  rootDir: string,
): FoundationBuildOutput {
  const input = loadWorkspaceIngestionInput(rootDir);
  return buildFoundationCatalogues(input);
}

export function writeFoundationCataloguesToWorkspace(
  rootDir: string,
  built: FoundationBuildOutput,
): void {
  const outDir = path.join(rootDir, "src", "data", "catalogues", "foundation");
  fs.mkdirSync(outDir, { recursive: true });

  fs.writeFileSync(
    path.join(outDir, "qp-catalogue.v1.json"),
    JSON.stringify(built.qpCatalogue, null, 2) + "\n",
    "utf8",
  );
  fs.writeFileSync(
    path.join(outDir, "nqr-qualifications.v1.json"),
    JSON.stringify(built.nqrCatalogue, null, 2) + "\n",
    "utf8",
  );
  fs.writeFileSync(
    path.join(outDir, "pmkvy-training-centres.v1.json"),
    JSON.stringify(built.centresCatalogue, null, 2) + "\n",
    "utf8",
  );
  fs.writeFileSync(
    path.join(outDir, "qualification-mappings.v1.json"),
    JSON.stringify(built.qualificationMappings, null, 2) + "\n",
    "utf8",
  );
  fs.writeFileSync(
    path.join(outDir, "catalogue-manifest.v1.json"),
    JSON.stringify(built.manifest, null, 2) + "\n",
    "utf8",
  );
}
