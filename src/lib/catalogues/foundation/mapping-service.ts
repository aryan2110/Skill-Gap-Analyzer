import {
  getNqrByCode,
  getQpByCode,
  getQualificationMappingsFile,
  type PaginatedResult,
} from "@/lib/catalogues/foundation/catalogue-store";
import type {
  AuthoritativeEvidenceRef,
  AuthoritativePmkvyAssociation,
  MappingReviewStatus,
  PmkvyAssociationClaimStatus,
  QualificationMappingRecord,
  RelationshipVerificationStatus,
  SourceValidityStatus,
  SscAliasCandidate,
} from "@/lib/catalogues/foundation/schemas";

// ============================================================================
// Phase 2 — Qualification Mapping & Independent Verification Claims Service
// ============================================================================
// Strictly separates:
//  - confirmedMappings (authoritative identifier/crosswalk evidence only)
//  - candidateMappings (title/similarity proposals & conflicts needing review)
//  - independent claims: NQR existence, QP relationship, PMKVY scheme
//    association, current programme eligibility, and centre association.
// ============================================================================

export interface MappingQueryOptions {
  status?: MappingReviewStatus;
  confirmedOnly?: boolean;
  includeNoMatch?: boolean;
  qpCode?: string;
  nqrCode?: string;
  ssc?: string;
  awardingBody?: string;
  sector?: string;
  discrepancyOnly?: boolean;
  q?: string;
  page?: number;
  pageSize?: number;
}

export interface IndependentQualificationClaims {
  queriedQpCode: string | null;
  queriedNqrCode: string | null;
  existsInNqr: "confirmed_in_snapshot" | "not_found";
  nqrValidityStatus: SourceValidityStatus | null;
  qpToNqrRelationship: RelationshipVerificationStatus;
  confirmedQpNqrMappingCount: number;
  unconfirmedCandidateMappingCount: number;
  pmkvySchemeAssociation: PmkvyAssociationClaimStatus;
  pmkvyEvidence: AuthoritativeEvidenceRef[];
  currentProgrammeEligibility: "unconfirmed";
  centreProgrammeAssociation: "unavailable";
  explanation: string;
}

let cachedByQpCode: Map<string, QualificationMappingRecord[]> | null = null;
let cachedByNqrCode: Map<string, QualificationMappingRecord[]> | null = null;
let cachedPmkvyByNqrCode: Map<string, AuthoritativePmkvyAssociation> | null = null;

function ensureMappingIndexes() {
  if (cachedByQpCode && cachedByNqrCode && cachedPmkvyByNqrCode) {
    return {
      byQpCode: cachedByQpCode,
      byNqrCode: cachedByNqrCode,
      pmkvyByNqrCode: cachedPmkvyByNqrCode,
    };
  }

  const file = getQualificationMappingsFile();
  const byQpCode = new Map<string, QualificationMappingRecord[]>();
  const byNqrCode = new Map<string, QualificationMappingRecord[]>();
  const pmkvyByNqrCode = new Map<string, AuthoritativePmkvyAssociation>();

  const allRows = [...file.confirmedMappings, ...file.candidateMappings];
  for (const row of allRows) {
    const qpKey = row.qpCode.toUpperCase();
    const qpArr = byQpCode.get(qpKey) ?? [];
    qpArr.push(row);
    byQpCode.set(qpKey, qpArr);

    if (row.nqrCode) {
      const nqrKey = row.nqrCode.toUpperCase();
      const nqrArr = byNqrCode.get(nqrKey) ?? [];
      nqrArr.push(row);
      byNqrCode.set(nqrKey, nqrArr);
    }
  }

  for (const assoc of file.pmkvySchemeAssociations) {
    pmkvyByNqrCode.set(assoc.nqrCode.toUpperCase(), assoc);
  }

  cachedByQpCode = byQpCode;
  cachedByNqrCode = byNqrCode;
  cachedPmkvyByNqrCode = pmkvyByNqrCode;
  return { byQpCode, byNqrCode, pmkvyByNqrCode };
}

export function resetMappingIndexesForTest(): void {
  cachedByQpCode = null;
  cachedByNqrCode = null;
  cachedPmkvyByNqrCode = null;
}

export function getMappingsForQpCode(qpCode: string): {
  confirmed: QualificationMappingRecord[];
  candidates: QualificationMappingRecord[];
} {
  const key = qpCode.trim().toUpperCase();
  if (!key) return { confirmed: [], candidates: [] };
  const rows = ensureMappingIndexes().byQpCode.get(key) ?? [];
  return {
    confirmed: rows.filter((r) => r.isConfirmed),
    candidates: rows.filter((r) => !r.isConfirmed),
  };
}

export function getMappingsForNqrCode(nqrCode: string): {
  confirmed: QualificationMappingRecord[];
  candidates: QualificationMappingRecord[];
} {
  const key = nqrCode.trim().toUpperCase();
  if (!key) return { confirmed: [], candidates: [] };
  const rows = ensureMappingIndexes().byNqrCode.get(key) ?? [];
  return {
    confirmed: rows.filter((r) => r.isConfirmed),
    candidates: rows.filter((r) => !r.isConfirmed),
  };
}

export function getAuthoritativePmkvyAssociation(
  nqrCode: string,
): AuthoritativePmkvyAssociation | null {
  const key = nqrCode.trim().toUpperCase();
  if (!key) return null;
  return ensureMappingIndexes().pmkvyByNqrCode.get(key) ?? null;
}

export function getPendingSscAliasCandidates(): SscAliasCandidate[] {
  return getQualificationMappingsFile().sscAliasCandidates;
}

export function getQualificationMappingSummary() {
  const file = getQualificationMappingsFile();
  return {
    schemaVersion: file.schemaVersion,
    sourceSnapshotDate: file.sourceSnapshotDate,
    directQpCodeColumnInNqr: file.directQpCodeColumnInNqr,
    ...file.summary,
    pendingSscAliasCandidates: file.sscAliasCandidates,
  };
}

export function queryQualificationMappings(
  options: MappingQueryOptions = {},
): PaginatedResult<QualificationMappingRecord> & {
  confirmedCount: number;
  unconfirmedCount: number;
} {
  const file = getQualificationMappingsFile();
  const page = Math.max(1, Math.floor(options.page ?? 1));
  const pageSize = Math.min(50, Math.max(1, Math.floor(options.pageSize ?? 20)));
  const q = options.q?.trim().toLowerCase() ?? "";
  const qpCodeFilter = options.qpCode?.trim().toUpperCase() ?? "";
  const nqrCodeFilter = options.nqrCode?.trim().toUpperCase() ?? "";
  const sscFilter = options.ssc?.trim().toLowerCase() ?? "";
  const abFilter = options.awardingBody?.trim().toLowerCase() ?? "";
  const sectorFilter = options.sector?.trim().toLowerCase() ?? "";
  const includeNoMatch = options.includeNoMatch ?? true;

  const sourcePool = options.confirmedOnly
    ? file.confirmedMappings
    : [...file.confirmedMappings, ...file.candidateMappings];

  const matched: QualificationMappingRecord[] = [];
  for (const row of sourcePool) {
    if (!includeNoMatch && row.reviewStatus === "no_match") {
      continue;
    }
    if (options.status && row.reviewStatus !== options.status) {
      continue;
    }
    if (qpCodeFilter && row.qpCode.toUpperCase() !== qpCodeFilter) {
      continue;
    }
    if (nqrCodeFilter && (row.nqrCode ?? "").toUpperCase() !== nqrCodeFilter) {
      continue;
    }
    if (sscFilter && row.sscNameNormalized.toLowerCase() !== sscFilter) {
      continue;
    }
    if (abFilter && (row.nqrAwardingBody ?? "").toLowerCase() !== abFilter) {
      continue;
    }
    if (sectorFilter && (row.nqrSector ?? "").toLowerCase() !== sectorFilter) {
      continue;
    }
    if (options.discrepancyOnly) {
      const d = row.discrepancies;
      if (
        !d.nsqfLevelMismatch &&
        !d.awardingBodyMismatchOrUnverified &&
        !d.titleDiscrepancy &&
        !d.nqrPastListedValidity
      ) {
        continue;
      }
    }
    if (q) {
      const haystack = [
        row.qpCode,
        row.qpRoleNameNormalized,
        row.sscNameNormalized,
        row.nqrCode ?? "",
        row.nqrTitleNormalized ?? "",
        row.nqrAwardingBody ?? "",
        row.nqrSector ?? "",
      ]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(q)) continue;
    }
    matched.push(row);
  }

  // Predictable sorting: confirmed first, then strong candidates, conflicting, possible, no_match
  const order: Record<MappingReviewStatus, number> = {
    confirmed_authoritative: 1,
    strong_candidate_needs_review: 2,
    conflicting_match: 3,
    possible_title_match: 4,
    no_match: 5,
  };

  matched.sort(
    (a, b) =>
      order[a.reviewStatus] - order[b.reviewStatus] ||
      a.qpCode.localeCompare(b.qpCode) ||
      (a.nqrCode ?? "").localeCompare(b.nqrCode ?? ""),
  );

  const totalItems = matched.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * pageSize;

  return {
    items: matched.slice(start, start + pageSize),
    pagination: {
      page: safePage,
      pageSize,
      totalItems,
      totalPages,
    },
    confirmedCount: matched.filter((r) => r.isConfirmed).length,
    unconfirmedCount: matched.filter((r) => !r.isConfirmed).length,
  };
}

/**
 * Evaluates all 5 verification claims independently for a QP code and/or NQR code.
 * Confirming one claim NEVER automatically confirms any other claim.
 */
export function getIndependentQualificationClaims(input: {
  qpCode?: string | null;
  nqrCode?: string | null;
}): IndependentQualificationClaims {
  const qpCode = input.qpCode?.trim() || null;
  const nqrCode = input.nqrCode?.trim() || null;

  const nqrRecords = nqrCode ? getNqrByCode(nqrCode) : [];
  const qpRecords = qpCode ? getQpByCode(qpCode) : [];

  const nonQuarantinedNqr = nqrRecords.find(
    (r) => r.dataQualityStatus !== "excluded_conflict",
  );
  const existsInNqr: "confirmed_in_snapshot" | "not_found" =
    nqrRecords.length > 0 ? "confirmed_in_snapshot" : "not_found";

  const mappings = qpCode
    ? getMappingsForQpCode(qpCode)
    : nqrCode
      ? getMappingsForNqrCode(nqrCode)
      : { confirmed: [], candidates: [] };

  const activeCandidates = mappings.candidates.filter(
    (c) => c.reviewStatus !== "no_match",
  );

  let qpToNqrRelationship: RelationshipVerificationStatus = "not_established";
  if (mappings.confirmed.length > 0) {
    qpToNqrRelationship = "confirmed";
  } else if (
    activeCandidates.some(
      (c) =>
        c.reviewStatus === "strong_candidate_needs_review" ||
        c.reviewStatus === "possible_title_match",
    )
  ) {
    qpToNqrRelationship = "unconfirmed_candidate";
  } else if (activeCandidates.some((c) => c.reviewStatus === "conflicting_match")) {
    qpToNqrRelationship = "conflicting_candidate";
  }

  // PMKVY association is evaluated strictly from authoritative NQR-keyed evidence,
  // never inferred from QP presence or unconfirmed title candidates.
  const pmkvyAssoc = nqrCode ? getAuthoritativePmkvyAssociation(nqrCode) : null;
  const pmkvySchemeAssociation: PmkvyAssociationClaimStatus = pmkvyAssoc
    ? "confirmed_by_authoritative_evidence"
    : "unconfirmed";

  const parts: string[] = [];
  if (nqrCode) {
    parts.push(
      existsInNqr === "confirmed_in_snapshot"
        ? `NQR record ${nqrCode} exists in the audited NQR snapshot.`
        : `NQR record ${nqrCode} was not found in the audited NQR snapshot.`,
    );
  }
  if (qpCode) {
    parts.push(
      qpRecords.length > 0
        ? `QP code ${qpCode} is listed in the source QP catalogue.`
        : `QP code ${qpCode} was not found in the source QP catalogue.`,
    );
  }
  parts.push(
    qpToNqrRelationship === "confirmed"
      ? "Authoritative QP-to-NQR crosswalk confirmed."
      : "QP-to-NQR relationship not confirmed (no official NSDC/NCVET identifier crosswalk present).",
  );
  parts.push(
    pmkvySchemeAssociation === "confirmed_by_authoritative_evidence"
      ? "PMKVY 4.0 scheme association supported by official MSDE/Parliamentary annexure; live batch and candidate eligibility remain unconfirmed."
      : "PMKVY scheme association unconfirmed; NQR or QP listing does not establish PMKVY approval.",
  );

  return {
    queriedQpCode: qpCode,
    queriedNqrCode: nqrCode,
    existsInNqr,
    nqrValidityStatus: nonQuarantinedNqr?.sourceValidity.status ?? null,
    qpToNqrRelationship,
    confirmedQpNqrMappingCount: mappings.confirmed.length,
    unconfirmedCandidateMappingCount: activeCandidates.length,
    pmkvySchemeAssociation,
    pmkvyEvidence: pmkvyAssoc ? pmkvyAssoc.evidence : [],
    currentProgrammeEligibility: "unconfirmed",
    centreProgrammeAssociation: "unavailable",
    explanation: parts.join(" "),
  };
}
