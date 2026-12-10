import {
  INDIAN_STATES_AND_UTS,
  isValidIndianStateOrUT,
  normalizeLocationText,
  normalizeStateName,
  resolveLocationAliasForState,
  type DistrictAliasMatch,
  type IndianStateOrUT,
} from "@/lib/catalogues/location-aliases";
import {
  getPmkvyCentresStore,
  type PaginatedResult,
} from "@/lib/catalogues/foundation/catalogue-store";
import type { PmkvyCentreRecord } from "@/lib/catalogues/foundation/schemas";

// ============================================================================
// Phase 3 — Indexed PMKVY Training Centre Discovery Service
// ============================================================================
// Strict geographic rules:
//  1. BOTH city/district and State/UT are mandatory.
//  2. Deterministic normalization only (spelling/casing/whitespace).
//  3. Districts are strictly scoped to their State/UT (zero cross-state leaks).
//  4. No silent fuzzy matching or unapproved rename substitution.
//  5. No state-wide results returned as city-specific results.
//  6. Quarantined conflicting TC IDs (TC109584, TC159275) excluded from results.
//  7. Activity, batch availability, job roles, addresses, contacts are NEVER
//     invented — always returned explicitly as unconfirmed / null.
// ============================================================================

export type CentreLocationMatchStatus =
  | "exact_district"
  | "approved_city_to_district_alias"
  | "deterministic_spelling_normalized"
  | "unmapped_location";

export interface DistrictDirectoryOption {
  districtCanonical: string;
  districtOriginalVariants: string[];
  centreCount: number;
  hasPendingGeoReview: boolean;
  pendingProposedName: string | null;
}

export interface CentreDiscoveryQuery {
  city: string;
  state: string;
  partner?: string;
  q?: string;
  page?: number;
  pageSize?: number;
}

export interface CentreDiscoveryValidationError {
  ok: false;
  errorCode: "LOCATION_REQUIRED" | "INVALID_STATE";
  message: string;
}

export interface CentreDiscoverySuccess {
  ok: true;
  location: {
    requestedCity: string;
    requestedState: string;
    normalizedCityKey: string;
    canonicalState: IndianStateOrUT;
    matchedDistrictCanonical: string | null;
    matchedDistrictOriginalExamples: string[];
    matchStatus: CentreLocationMatchStatus;
    appliedAlias: DistrictAliasMatch | null;
    locationGuidance: string | null;
    suggestedDistricts: DistrictDirectoryOption[];
  };
  filters: {
    partner: string | null;
    q: string | null;
  };
  centres: PmkvyCentreRecord[];
  pagination: PaginatedResult<PmkvyCentreRecord>["pagination"];
  excludedConflictCount: number;
  provenance: {
    sourceDataset: "pmkvy_4029_training_centres";
    sourceFilename: "pmkvy_4029_training_centers.csv";
    sourceSnapshotDate: "2025-06-16";
    schemeContext: "STT-CSCM-PMKVY-4.0";
    limitationsNote: string;
  };
}

export type CentreDiscoveryResult =
  | CentreDiscoveryValidationError
  | CentreDiscoverySuccess;

interface CentreGeoIndex {
  byStateDistrictKey: Map<string, PmkvyCentreRecord[]>;
  quarantinedByStateDistrictKey: Map<string, PmkvyCentreRecord[]>;
  districtsByState: Map<IndianStateOrUT, DistrictDirectoryOption[]>;
  pendingProposalToSourceDistrict: Map<IndianStateOrUT, Map<string, string>>;
  totalSearchableCentres: number;
  totalQuarantinedCentres: number;
  totalStateDistrictPairs: number;
}

let cachedGeoIndex: CentreGeoIndex | null = null;

export function resetCentreGeoIndexForTest(): void {
  cachedGeoIndex = null;
}

function buildCentreGeoIndexFromRecords(
  records: PmkvyCentreRecord[],
): CentreGeoIndex {
  const byStateDistrictKey = new Map<string, PmkvyCentreRecord[]>();
  const quarantinedByStateDistrictKey = new Map<string, PmkvyCentreRecord[]>();
  const districtMetaByState = new Map<
    IndianStateOrUT,
    Map<
      string,
      {
        districtCanonical: string;
        originals: Set<string>;
        count: number;
        hasPendingGeoReview: boolean;
        pendingProposedName: string | null;
      }
    >
  >();
  const pendingProposalToSourceDistrict = new Map<
    IndianStateOrUT,
    Map<string, string>
  >();

  for (const state of INDIAN_STATES_AND_UTS) {
    districtMetaByState.set(state, new Map());
    pendingProposalToSourceDistrict.set(state, new Map());
  }

  let totalSearchableCentres = 0;
  let totalQuarantinedCentres = 0;

  for (const rec of records) {
    const canonicalState = normalizeStateName(
      rec.normalizedValues.stateLookupCanonical || rec.normalizedValues.stateCanonical,
    );
    if (!canonicalState) continue;

    const stateKey = normalizeLocationText(canonicalState);
    const districtKey = normalizeLocationText(rec.normalizedValues.districtCanonical);
    const compositeKey = `${stateKey}::${districtKey}`;

    if (rec.quarantinedFromDiscovery || rec.dataQualityStatus === "excluded_conflict") {
      totalQuarantinedCentres += 1;
      const qArr = quarantinedByStateDistrictKey.get(compositeKey) ?? [];
      qArr.push(rec);
      quarantinedByStateDistrictKey.set(compositeKey, qArr);
      continue;
    }

    totalSearchableCentres += 1;
    const arr = byStateDistrictKey.get(compositeKey) ?? [];
    arr.push(rec);
    byStateDistrictKey.set(compositeKey, arr);

    const stateDistrictMap = districtMetaByState.get(canonicalState)!;
    let entry = stateDistrictMap.get(districtKey);
    if (!entry) {
      entry = {
        districtCanonical: rec.normalizedValues.districtCanonical,
        originals: new Set<string>(),
        count: 0,
        hasPendingGeoReview: false,
        pendingProposedName: null,
      };
      stateDistrictMap.set(districtKey, entry);
    }
    entry.originals.add(rec.originalValues.district);
    entry.count += 1;
    if (rec.pendingGeoProposal?.field === "district") {
      entry.hasPendingGeoReview = true;
      entry.pendingProposedName = rec.pendingGeoProposal.proposedValue;
      const proposalKey = normalizeLocationText(rec.pendingGeoProposal.proposedValue);
      if (proposalKey) {
        pendingProposalToSourceDistrict
          .get(canonicalState)!
          .set(proposalKey, rec.normalizedValues.districtCanonical);
      }
    }
  }

  // Deterministic sort inside every (state, district) bucket
  for (const bucket of byStateDistrictKey.values()) {
    bucket.sort(
      (a, b) =>
        a.normalizedValues.centreName.localeCompare(b.normalizedValues.centreName) ||
        a.tcId.localeCompare(b.tcId) ||
        a.provenance.sourceRow - b.provenance.sourceRow,
    );
  }

  const districtsByState = new Map<IndianStateOrUT, DistrictDirectoryOption[]>();
  let totalStateDistrictPairs = 0;

  for (const [state, map] of districtMetaByState.entries()) {
    const list: DistrictDirectoryOption[] = Array.from(map.values())
      .map((item) => ({
        districtCanonical: item.districtCanonical,
        districtOriginalVariants: Array.from(item.originals).sort((a, b) =>
          a.localeCompare(b),
        ),
        centreCount: item.count,
        hasPendingGeoReview: item.hasPendingGeoReview,
        pendingProposedName: item.pendingProposedName,
      }))
      .sort((a, b) => a.districtCanonical.localeCompare(b.districtCanonical));
    districtsByState.set(state, list);
    totalStateDistrictPairs += list.length;
  }

  return {
    byStateDistrictKey,
    quarantinedByStateDistrictKey,
    districtsByState,
    pendingProposalToSourceDistrict,
    totalSearchableCentres,
    totalQuarantinedCentres,
    totalStateDistrictPairs,
  };
}

function getCentreGeoIndex(): CentreGeoIndex {
  if (!cachedGeoIndex) {
    const store = getPmkvyCentresStore();
    cachedGeoIndex = buildCentreGeoIndexFromRecords(store.catalogue.records);
  }
  return cachedGeoIndex;
}

export function getAuditedDistrictsByState(): Record<string, DistrictDirectoryOption[]> {
  const index = getCentreGeoIndex();
  const out: Record<string, DistrictDirectoryOption[]> = {};
  for (const state of INDIAN_STATES_AND_UTS) {
    out[state] = index.districtsByState.get(state) ?? [];
  }
  return out;
}

export function getAuditedCentreDiscoveryMetadata() {
  const index = getCentreGeoIndex();
  const store = getPmkvyCentresStore();
  return {
    schemaVersion: store.catalogue.schemaVersion,
    sourceDataset: store.catalogue.sourceDataset,
    sourceFilename: store.catalogue.sourceFilename,
    sourceSnapshotDate: store.catalogue.sourceSnapshotDate,
    totalRecords: store.catalogue.totalRecords,
    totalSearchableCentres: index.totalSearchableCentres,
    totalQuarantinedCentres: index.totalQuarantinedCentres,
    totalStatesCovered: INDIAN_STATES_AND_UTS.length,
    totalStateDistrictPairs: index.totalStateDistrictPairs,
    districtsByState: getAuditedDistrictsByState(),
  };
}

/**
 * Pure indexed search function (also accepts custom records for fixture tests).
 */
export function discoverAuditedCentres(
  query: CentreDiscoveryQuery,
  customRecords?: PmkvyCentreRecord[],
): CentreDiscoveryResult {
  const requestedCity = (query.city ?? "").trim();
  const requestedState = (query.state ?? "").trim();

  if (!requestedCity || !requestedState) {
    return {
      ok: false,
      errorCode: "LOCATION_REQUIRED",
      message:
        "Both city/district and State/Union Territory are required to search training centres.",
    };
  }

  const canonicalState = normalizeStateName(requestedState);
  if (!canonicalState || !isValidIndianStateOrUT(requestedState)) {
    return {
      ok: false,
      errorCode: "INVALID_STATE",
      message: `"${requestedState}" is not a recognized Indian State or Union Territory.`,
    };
  }

  const normalizedCityKey = normalizeLocationText(requestedCity);
  if (!normalizedCityKey) {
    return {
      ok: false,
      errorCode: "LOCATION_REQUIRED",
      message: "Please enter a valid city or district name.",
    };
  }

  const index = customRecords
    ? buildCentreGeoIndexFromRecords(customRecords)
    : getCentreGeoIndex();

  const stateKey = normalizeLocationText(canonicalState);
  const stateDistricts = index.districtsByState.get(canonicalState) ?? [];

  let matchedBucket: PmkvyCentreRecord[] | null = null;
  let matchedCompositeKey: string | null = null;
  let matchStatus: CentreLocationMatchStatus = "unmapped_location";
  let appliedAlias: DistrictAliasMatch | null = null;

  // 1. Direct exact deterministic district lookup within canonicalState
  const directKey = `${stateKey}::${normalizedCityKey}`;
  if (
    index.byStateDistrictKey.has(directKey) ||
    index.quarantinedByStateDistrictKey.has(directKey)
  ) {
    matchedBucket = index.byStateDistrictKey.get(directKey) ?? [];
    matchedCompositeKey = directKey;
    matchStatus = "exact_district";
  }

  // 2. Approved state-scoped city/spelling alias lookup (ONLY within canonicalState)
  if (!matchedBucket) {
    const alias = resolveLocationAliasForState(requestedCity, canonicalState);
    if (alias) {
      const candidateKeys = [
        normalizeLocationText(alias.canonicalDistrict),
        ...alias.alternateDistrictSpellings.map((s) => normalizeLocationText(s)),
      ];
      for (const dk of candidateKeys) {
        const compKey = `${stateKey}::${dk}`;
        if (
          index.byStateDistrictKey.has(compKey) ||
          index.quarantinedByStateDistrictKey.has(compKey)
        ) {
          matchedBucket = index.byStateDistrictKey.get(compKey) ?? [];
          matchedCompositeKey = compKey;
          appliedAlias = alias;
          matchStatus = alias.isCityToDistrictAlias
            ? "approved_city_to_district_alias"
            : "deterministic_spelling_normalized";
          break;
        }
      }
    }
  }

  const partnerFilter = query.partner?.trim() || null;
  const textFilter = query.q?.trim() || null;
  const page = Math.max(1, Math.floor(query.page ?? 1));
  const pageSize = Math.min(50, Math.max(1, Math.floor(query.pageSize ?? 20)));

  const provenance = {
    sourceDataset: "pmkvy_4029_training_centres" as const,
    sourceFilename: "pmkvy_4029_training_centers.csv" as const,
    sourceSnapshotDate: "2025-06-16" as const,
    schemeContext: "STT-CSCM-PMKVY-4.0" as const,
    limitationsNote:
      "Published PMKVY 4.0 directory snapshot (2025-06-16). Current operational status, active batches, job-role associations, targets, street addresses, and contact details are not present in this dataset and remain unconfirmed.",
  };

  // 3. Unmapped location: NEVER substitute another district/state or return state-wide centres!
  if (!matchedBucket || !matchedCompositeKey) {
    const pendingMatchDistrict =
      index.pendingProposalToSourceDistrict
        .get(canonicalState)
        ?.get(normalizedCityKey) ?? null;

    const suggestedDistricts: DistrictDirectoryOption[] = [];
    if (pendingMatchDistrict) {
      const hit = stateDistricts.find(
        (d) => d.districtCanonical === pendingMatchDistrict,
      );
      if (hit) suggestedDistricts.push(hit);
    }

    // Add up to 5 deterministic same-state substring/token suggestions (never cross-state)
    const queryTokens = normalizedCityKey
      .split(" ")
      .filter((t) => t.length >= 3);
    for (const d of stateDistricts) {
      if (suggestedDistricts.length >= 5) break;
      if (suggestedDistricts.some((s) => s.districtCanonical === d.districtCanonical)) {
        continue;
      }
      const dKey = normalizeLocationText(d.districtCanonical);
      const isPrefixOrToken =
        dKey.includes(normalizedCityKey) ||
        normalizedCityKey.includes(dKey) ||
        queryTokens.some((tok) => dKey.includes(tok));
      if (isPrefixOrToken) {
        suggestedDistricts.push(d);
      }
    }

    const locationGuidance = pendingMatchDistrict
      ? `No direct district match for "${requestedCity}" in ${canonicalState}. The source directory currently lists "${pendingMatchDistrict}" (pending spelling/rename review) and MARG does not silently substitute unapproved district names. Select "${pendingMatchDistrict}" if that is the district you want.`
      : `Could not map "${requestedCity}" to a listed district in ${canonicalState}. Select a district from ${canonicalState} or check spelling; MARG does not substitute other states or return state-wide centres as city-specific results.`;

    return {
      ok: true,
      location: {
        requestedCity,
        requestedState,
        normalizedCityKey,
        canonicalState,
        matchedDistrictCanonical: null,
        matchedDistrictOriginalExamples: [],
        matchStatus: "unmapped_location",
        appliedAlias: null,
        locationGuidance,
        suggestedDistricts,
      },
      filters: {
        partner: partnerFilter,
        q: textFilter,
      },
      centres: [],
      pagination: {
        page: 1,
        pageSize,
        totalItems: 0,
        totalPages: 1,
      },
      excludedConflictCount: 0,
      provenance,
    };
  }

  const excludedConflictCount =
    index.quarantinedByStateDistrictKey.get(matchedCompositeKey)?.length ?? 0;

  // Apply optional partner / text filters strictly within the matched location bucket
  let filtered = matchedBucket;
  if (partnerFilter) {
    const pLower = partnerFilter.toLowerCase();
    filtered = filtered.filter((c) =>
      c.normalizedValues.trainingPartner.toLowerCase().includes(pLower),
    );
  }
  if (textFilter) {
    const tLower = textFilter.toLowerCase();
    filtered = filtered.filter((c) => {
      const hay = `${c.tcId} ${c.normalizedValues.centreName} ${c.normalizedValues.trainingPartner}`.toLowerCase();
      return hay.includes(tLower);
    });
  }

  const totalItems = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * pageSize;

  const matchedDistrictCanonical =
    matchedBucket[0]?.normalizedValues.districtCanonical ??
    index.quarantinedByStateDistrictKey.get(matchedCompositeKey)?.[0]
      ?.normalizedValues.districtCanonical ??
    appliedAlias?.canonicalDistrict ??
    requestedCity;

  const matchedDistrictOriginals = Array.from(
    new Set(matchedBucket.map((c) => c.originalValues.district)),
  ).sort((a, b) => a.localeCompare(b));

  return {
    ok: true,
    location: {
      requestedCity,
      requestedState,
      normalizedCityKey,
      canonicalState,
      matchedDistrictCanonical,
      matchedDistrictOriginalExamples: matchedDistrictOriginals,
      matchStatus,
      appliedAlias,
      locationGuidance: null,
      suggestedDistricts: [],
    },
    filters: {
      partner: partnerFilter,
      q: textFilter,
    },
    centres: filtered.slice(start, start + pageSize),
    pagination: {
      page: safePage,
      pageSize,
      totalItems,
      totalPages,
    },
    excludedConflictCount,
    provenance,
  };
}
