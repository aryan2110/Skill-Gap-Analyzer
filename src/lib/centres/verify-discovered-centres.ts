import {
  normalizeLocationText,
  normalizeStateName,
  resolveLocationAliasForState,
  type IndianStateOrUT,
} from "@/lib/catalogues/location-aliases";
import { classifyPublisherDomain } from "@/lib/source-verification/policy";
import {
  DiscoveredCentreRecordSchema,
  type CentreActiveStatus,
  type CentreListingStatus,
  type DiscoveredCentreRecord,
  type DiscoveredSourceMeta,
  type LocationVerificationStatus,
  type RawExtractedCentreCandidate,
  type SchemeAssociationStatus,
} from "@/lib/centres/discovery-schema";

export const MAX_DISCOVERED_CENTRES = 10;
export const MAX_INSPECTED_URLS = 3;

const PRIVATE_OR_AUTH_PATH_PATTERNS = [
  /\/login\b/i,
  /\/signin\b/i,
  /\/auth\b/i,
  /\/ekyc\b/i,
  /\/e-kyc\b/i,
  /\/dashboard\b/i,
  /\/tp-dashboard\b/i,
  /\/candidate-dashboard\b/i,
  /\/learner\/profile\b/i,
  /\/admin\b/i,
  /\/my-account\b/i,
  /\/otp\b/i,
];

const AGGREGATE_TITLE_PATTERNS = [
  /(?<![.\d])\b\d+\s+(?:pmkvy|pmkk|training)\s+centres\b/i,
  /\btotal\s+(?:pmkvy|pmkk|training)?\s*centres\b/i,
  /\bdistrict[- ]wise\s+(?:list|count|summary|centres)\b/i,
  /\bstate[- ]wise\s+(?:list|count|summary|centres)\b/i,
  /\baggregate\s+(?:count|centres|statistics)\b/i,
  /^pmkvy\s*(?:4\.0|3\.0|2\.0)?\s*(?:training\s*)?centres\s+in\s+/i,
  /^list\s+of\s+(?:pmkvy|pmkk|training)\s+centres\b/i,
];

const HISTORICAL_EVIDENCE_PATTERNS = [
  /\b(2016|2017|2018|2019|2020|2021|2022|2023|2024)\b/,
  /\b(rajya sabha|lok sabha|parliament|unstarred question|starred question|annexure|pmkvy\s*[123]\.0|historical|archive|archival|as\s+on\s+\d{1,2}[./-]\d{1,2}[./-]20(?:1\d|2[0-4]))\b/i,
];

const CURRENT_DATE_PATTERNS = [
  /\b202[56]\b/,
  /\b(2025|2026)-\d{2}-\d{2}\b/,
  /\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+202[56]\b/i,
];

const EXPLICIT_PMKVY_PATTERNS = [
  /\bpmkvy\b/i,
  /\bpradhan\s+mantri\s+kaushal\s+vikas\s+yojana\b/i,
  /\bpmkk\b/i,
  /\bpradhan\s+mantri\s+kaushal\s+kendra\b/i,
];

const ACTIVE_OPERATIONAL_PATTERNS = [
  /\b(currently\s+active|active\s+training\s+centre|active\s+centre|status:\s*active|operational|enrolling|open\s+batch|live\s+batch)\b/i,
];

const INACTIVE_PATTERNS = [
  /\b(closed|inactive|de-?empanelled|blacklisted|suspended|terminated|defunct)\b/i,
];

export function isOfficialAuthorityDomain(urlOrDomain: string): boolean {
  const classified = classifyPublisherDomain(urlOrDomain);
  return (
    classified.publisherType === "skill_india_digital" ||
    classified.publisherType === "msde_pmkvy" ||
    classified.publisherType === "nqr" ||
    classified.publisherType === "nsdc_ssc" ||
    classified.publisherType === "government_awarding_body"
  );
}

export function isBlockedOrPrivateUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return true;
    const host = parsed.hostname.toLowerCase();
    if (
      host === "localhost" ||
      host === "127.0.0.1" ||
      host === "::1" ||
      host.endsWith(".local") ||
      host.endsWith(".internal") ||
      /^10\./.test(host) ||
      /^192\.168\./.test(host)
    ) {
      return true;
    }
    if (PRIVATE_OR_AUTH_PATH_PATTERNS.some((rx) => rx.test(parsed.pathname + parsed.search))) {
      return true;
    }
    return false;
  } catch {
    return true;
  }
}

export function getSourceAuthorityRank(urlOrDomain: string): number {
  const classified = classifyPublisherDomain(urlOrDomain);
  const host = classified.domain.toLowerCase();
  if (classified.publisherType === "skill_india_digital") return 100;
  if (host.includes("msde.gov.in") || host.includes("pmkvyofficial.org")) return 95;
  if (classified.publisherType === "nsdc_ssc" || classified.publisherType === "nqr") return 90;
  if (host.includes("sansad.in") || host.includes("pib.gov.in") || host.includes("data.gov.in")) {
    return 85;
  }
  if (classified.publisherType === "government_awarding_body") return 80;
  return 20;
}

/**
 * Deduplicates actual provider-returned sources, excludes private/authenticated URLs,
 * and prioritizes up to `maxUrls` (default 3) highest-authority public URLs for URL Context inspection.
 */
export function prioritizeAndSelectUrlsForInspection(
  sources: DiscoveredSourceMeta[],
  maxUrls = MAX_INSPECTED_URLS,
): {
  selected: DiscoveredSourceMeta[];
  skippedPrivate: DiscoveredSourceMeta[];
} {
  const seen = new Set<string>();
  const eligible: Array<{ source: DiscoveredSourceMeta; rank: number; idx: number }> = [];
  const skippedPrivate: DiscoveredSourceMeta[] = [];

  sources.forEach((source, idx) => {
    const effectiveUrl = source.resolvedUrl ?? source.url;
    if (isBlockedOrPrivateUrl(effectiveUrl)) {
      skippedPrivate.push(source);
      return;
    }
    // Skip unresolved Google grounding redirect URLs if a better canonical URL exists,
    // though keep them ranked lower if needed (Gemini URL Context can still attempt public URLs).
    const key = effectiveUrl.trim().toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);

    const isRedirectWrapper = effectiveUrl.includes("vertexaisearch.cloud.google.com");
    const rank = isRedirectWrapper
      ? Math.max(10, getSourceAuthorityRank(source.domain) - 15)
      : getSourceAuthorityRank(effectiveUrl);

    eligible.push({ source, rank, idx });
  });

  eligible.sort((a, b) => b.rank - a.rank || a.idx - b.idx);
  return {
    selected: eligible.slice(0, Math.min(maxUrls, MAX_INSPECTED_URLS)).map((e) => e.source),
    skippedPrivate,
  };
}

function hasConcreteStreetAddress(
  address: string | null | undefined,
  district: string | null | undefined,
  stateOrUT: string,
): boolean {
  if (!address) return false;
  const trimmed = address.trim();
  if (trimmed.length < 12) return false;

  const normAddr = normalizeLocationText(trimmed);
  const normDist = district ? normalizeLocationText(district) : "";
  const normState = normalizeLocationText(stateOrUT);

  // Reject addresses that are merely "District, State" or "City, District, State"
  const stripped = normAddr
    .replace(new RegExp(`\\b${normState}\\b`, "g"), "")
    .replace(normDist ? new RegExp(`\\b${normDist}\\b`, "g") : /^$/, "")
    .replace(/\b(india|district|dist|uttar pradesh|punjab)\b/g, "")
    .replace(/\s+/g, " ")
    .trim();

  if (stripped.length < 6) return false;

  // Look for concrete address markers (pin code, road/marg/sector/plot/ward/block/near/opp/building/complex/house/floor)
  return (
    /\b\d{6}\b/.test(trimmed) ||
    /\b(road|rd|marg|sector|plot|ward|block|colony|nagar|bazar|bazaar|chowk|near|opp|opposite|complex|tower|building|floor|campus|industrial|area|phase|street|lane|gali|chauraha|crossing|bypass|highway|nh[-\s]?\d+|sh[-\s]?\d+|tehsil|tahsil)\b/i.test(
      trimmed,
    )
  );
}

function isGeographicMatch(
  candidate: RawExtractedCentreCandidate,
  targetState: IndianStateOrUT,
  targetDistrict: string,
  targetCity: string,
): boolean {
  // 1. Strict state guard: if candidate specifies a state, it MUST match the requested canonical state!
  if (candidate.stateOrUT && candidate.stateOrUT.trim()) {
    const candidateState = normalizeStateName(candidate.stateOrUT);
    if (candidateState && candidateState !== targetState) {
      return false;
    }
  }

  // Also guard against another Indian state explicitly named inside supportingEvidence / address / centreName
  const combinedGeoText = normalizeLocationText(
    [candidate.centreName, candidate.city, candidate.district, candidate.address]
      .filter(Boolean)
      .join(" "),
  );

  // Explicitly ensure Punjab never leaks into non-Punjab searches
  if (targetState !== "Punjab" && /\bpunjab\b/i.test(combinedGeoText)) {
    return false;
  }

  // 2. Check district / city alignment within the target state
  const alias = resolveLocationAliasForState(targetCity || targetDistrict, targetState);
  const acceptedGeoTokens = new Set<string>();
  const normTargetDist = normalizeLocationText(targetDistrict);
  const normTargetCity = normalizeLocationText(targetCity);
  if (normTargetDist) acceptedGeoTokens.add(normTargetDist);
  if (normTargetCity) acceptedGeoTokens.add(normTargetCity);
  if (alias) {
    acceptedGeoTokens.add(normalizeLocationText(alias.canonicalDistrict));
    for (const alt of alias.alternateDistrictSpellings) {
      acceptedGeoTokens.add(normalizeLocationText(alt));
    }
  }
  // E.g. "Kanpur Nagar" should also accept city token "Kanpur" when district is "Kanpur Nagar"
  if (normTargetDist === "kanpur nagar") {
    acceptedGeoTokens.add("kanpur");
  }

  const candDistNorm = candidate.district ? normalizeLocationText(candidate.district) : "";
  const candCityNorm = candidate.city ? normalizeLocationText(candidate.city) : "";

  if (candDistNorm && acceptedGeoTokens.has(candDistNorm)) return true;
  if (candCityNorm && acceptedGeoTokens.has(candCityNorm)) return true;

  // Check if any accepted token appears cleanly in address / centreName / evidence
  const evidenceHaystack = normalizeLocationText(
    [
      candidate.centreName,
      candidate.city,
      candidate.district,
      candidate.address,
      candidate.supportingEvidence,
    ]
      .filter(Boolean)
      .join(" "),
  );

  for (const token of acceptedGeoTokens) {
    if (token.length >= 3 && evidenceHaystack.includes(token)) {
      return true;
    }
  }

  return false;
}

function isAggregateRecord(candidate: RawExtractedCentreCandidate): boolean {
  if (candidate.isAggregateCountOnly) return true;
  const text = `${candidate.centreName} ${candidate.supportingEvidence}`;
  return AGGREGATE_TITLE_PATTERNS.some((rx) => rx.test(text));
}

function buildDedupeKey(record: DiscoveredCentreRecord): string {
  if (record.centreId && record.centreId.trim().length >= 3) {
    return `id::${normalizeLocationText(record.centreId)}::${normalizeLocationText(record.stateOrUT)}`;
  }
  const cleanName = normalizeLocationText(record.centreName)
    .replace(/\b(private limited|pvt ltd|limited|ltd|pmkk|centre|center|training)\b/g, "")
    .replace(/\s+/g, " ")
    .trim();
  const normDist = normalizeLocationText(record.district ?? record.city ?? "");
  const normState = normalizeLocationText(record.stateOrUT);
  return `name::${cleanName || normalizeLocationText(record.centreName)}::${normDist}::${normState}`;
}

function listingStatusPriority(status: CentreListingStatus): number {
  switch (status) {
    case "official_current":
      return 4;
    case "official_historical":
      return 3;
    case "secondary_source":
      return 2;
    case "aggregate_only":
      return 1;
  }
}

export interface VerificationResult {
  officialCurrent: DiscoveredCentreRecord[];
  officialHistorical: DiscoveredCentreRecord[];
  potentialLeads: DiscoveredCentreRecord[];
  excludedAggregateCount: number;
  rejectedUnverifiableCount: number;
  verificationNotes: string[];
}

/**
 * Deterministic source-verification and classification engine.
 * AI discovers candidate observations; TypeScript deterministically assigns ALL verification labels
 * based on source authority, actual provider citations, geographic scope, dates, and explicit evidence.
 */
export function verifyAndClassifyDiscoveredCentres(options: {
  rawCandidates: RawExtractedCentreCandidate[];
  canonicalSources: DiscoveredSourceMeta[];
  targetState: IndianStateOrUT;
  targetDistrict: string;
  targetCity?: string;
  queriedOccupation?: string;
  retrievedAt: string;
}): VerificationResult {
  const sourceById = new Map<string, DiscoveredSourceMeta>();
  for (const src of options.canonicalSources) {
    sourceById.set(src.sourceRefId, src);
  }

  let excludedAggregateCount = 0;
  let rejectedUnverifiableCount = 0;
  const verificationNotes: string[] = [];
  const verifiedByKey = new Map<string, DiscoveredCentreRecord>();

  for (const raw of options.rawCandidates) {
    // 1. Source binding: MUST reference an actual provider-returned citation
    const matchedSource = sourceById.get(raw.sourceRefId);
    if (!matchedSource) {
      rejectedUnverifiableCount += 1;
      continue;
    }

    // If URL inspection was attempted and explicitly failed/blocked, do not treat it as verified current official proof
    const sourceInspectionFailed =
      matchedSource.inspected &&
      (matchedSource.retrievalStatus === "failed" ||
        matchedSource.retrievalStatus === "blocked_or_unreadable");

    // 2. Reject aggregate counts masquerading as individual centres
    if (isAggregateRecord(raw)) {
      excludedAggregateCount += 1;
      continue;
    }

    // 3. Strict geographic constraint guard (state + district/city)
    if (
      !isGeographicMatch(
        raw,
        options.targetState,
        options.targetDistrict,
        options.targetCity ?? "",
      )
    ) {
      rejectedUnverifiableCount += 1;
      continue;
    }

    const effectiveSourceUrl = matchedSource.resolvedUrl ?? matchedSource.url;
    const classifiedSource = classifyPublisherDomain(effectiveSourceUrl);
    const isOfficialSource =
      isOfficialAuthorityDomain(effectiveSourceUrl) ||
      isOfficialAuthorityDomain(matchedSource.domain);

    const evidenceCombined = [
      raw.centreName,
      raw.schemeName,
      raw.supportingEvidence,
      matchedSource.title,
      matchedSource.providerCitationText,
    ]
      .filter(Boolean)
      .join(" ");

    const hasExplicitPmkvyEvidence =
      EXPLICIT_PMKVY_PATTERNS.some((rx) => rx.test(evidenceCombined)) &&
      (raw.claimsExplicitPmkvyAssociation || EXPLICIT_PMKVY_PATTERNS.some((rx) => rx.test(raw.supportingEvidence)));

    // 4. Independent claim: schemeAssociationStatus
    let schemeAssociationStatus: SchemeAssociationStatus = "not_established";
    if (isOfficialSource && hasExplicitPmkvyEvidence && !sourceInspectionFailed) {
      schemeAssociationStatus = "confirmed";
    } else if (hasExplicitPmkvyEvidence) {
      // Secondary-source mention or uninspected failed source -> unconfirmed, never confirmed
      schemeAssociationStatus = "unconfirmed";
    } else if (/\bskill\s+india\b/i.test(evidenceCombined)) {
      // Generic Skill India centre is NOT automatically a PMKVY centre
      schemeAssociationStatus = "unconfirmed";
    } else {
      schemeAssociationStatus = "not_established";
    }

    // 5. Independent claim: activeStatus
    const sourceDateStr = raw.sourceDate?.trim() || null;
    const dateAndEvidence = `${sourceDateStr ?? ""} ${raw.supportingEvidence} ${matchedSource.title}`;
    const isHistoricalOrArchival =
      HISTORICAL_EVIDENCE_PATTERNS.some((rx) => rx.test(dateAndEvidence)) &&
      !CURRENT_DATE_PATTERNS.some((rx) => rx.test(sourceDateStr ?? ""));
    const hasCurrentOfficialDate = CURRENT_DATE_PATTERNS.some((rx) =>
      rx.test(`${sourceDateStr ?? ""} ${raw.supportingEvidence}`),
    );
    const hasExplicitActiveSignal =
      raw.claimsCurrentOperationalStatus === "active" &&
      ACTIVE_OPERATIONAL_PATTERNS.some((rx) => rx.test(raw.supportingEvidence));
    const hasExplicitInactiveSignal =
      raw.claimsCurrentOperationalStatus === "inactive" ||
      INACTIVE_PATTERNS.some((rx) => rx.test(raw.supportingEvidence));

    let activeStatus: CentreActiveStatus = "unconfirmed";
    if (hasExplicitInactiveSignal && isOfficialSource) {
      activeStatus = "confirmed_inactive";
    } else if (
      isOfficialSource &&
      !sourceInspectionFailed &&
      !isHistoricalOrArchival &&
      hasCurrentOfficialDate &&
      hasExplicitActiveSignal
    ) {
      activeStatus = "confirmed_active";
    } else {
      activeStatus = "unconfirmed";
    }

    // 6. Deterministic listingStatus classification
    let listingStatus: CentreListingStatus;
    if (!isOfficialSource) {
      listingStatus = "secondary_source";
    } else if (
      schemeAssociationStatus === "confirmed" &&
      activeStatus === "confirmed_active" &&
      !sourceInspectionFailed
    ) {
      listingStatus = "official_current";
    } else {
      listingStatus = "official_historical";
    }

    // 7. Independent claim: locationVerificationStatus (never infer coordinates from district)
    const resolvedDistrict = raw.district?.trim() || options.targetDistrict;
    const resolvedCity = raw.city?.trim() || options.targetCity?.trim() || null;
    const concreteAddress = hasConcreteStreetAddress(
      raw.address,
      resolvedDistrict,
      options.targetState,
    );

    let locationVerificationStatus: LocationVerificationStatus = "unavailable";
    if (isOfficialSource && concreteAddress && !sourceInspectionFailed) {
      locationVerificationStatus = "official_address";
    } else if (resolvedDistrict || resolvedCity) {
      locationVerificationStatus = "district_only";
    }

    // 8. Independent claim: courseMappings (never assume queried occupation unless explicitly in supportingEvidence)
    const evidenceLower = raw.supportingEvidence.toLowerCase();
    const verifiedCourseMappings = (raw.explicitCourseMappings ?? [])
      .map((c) => c.trim())
      .filter((courseName) => {
        if (!courseName) return false;
        // Require at least one significant word of the course name to actually appear in supportingEvidence
        const tokens = courseName
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, " ")
          .split(" ")
          .filter((t) => t.length >= 4);
        if (tokens.length === 0) return false;
        return tokens.some((tok) => evidenceLower.includes(tok));
      })
      .slice(0, 8);

    const parsedRecord = DiscoveredCentreRecordSchema.safeParse({
      centreName: raw.centreName.trim(),
      centreId: raw.centreId?.trim() || null,
      trainingPartner: raw.trainingPartner?.trim() || null,
      city: resolvedCity,
      district: resolvedDistrict,
      stateOrUT: options.targetState,
      address: raw.address?.trim() || null,
      latitude: null,
      longitude: null,
      centreType: raw.centreType?.trim() || null,
      schemeName: raw.schemeName?.trim() || (hasExplicitPmkvyEvidence ? "PMKVY" : null),
      schemeAssociationStatus,
      listingStatus,
      activeStatus,
      locationVerificationStatus,
      courseMappings: verifiedCourseMappings,
      sourceTitle: matchedSource.title,
      sourceUrl: effectiveSourceUrl,
      sourceAuthority: classifiedSource.publisher,
      sourceDate: sourceDateStr,
      retrievedAt: options.retrievedAt,
      supportingEvidence: raw.supportingEvidence.trim(),
      additionalSourceUrls: [],
    });

    if (!parsedRecord.success) {
      rejectedUnverifiableCount += 1;
      continue;
    }

    const record = parsedRecord.data;
    const dedupeKey = buildDedupeKey(record);
    const existing = verifiedByKey.get(dedupeKey);

    if (!existing) {
      verifiedByKey.set(dedupeKey, record);
    } else {
      // Multi-source corroboration for the same centre: keep higher-authority listing, preserve corroborating URL
      const newRank = listingStatusPriority(record.listingStatus);
      const oldRank = listingStatusPriority(existing.listingStatus);
      if (newRank > oldRank) {
        const extraUrls = Array.from(
          new Set([
            ...existing.additionalSourceUrls,
            ...(existing.sourceUrl !== record.sourceUrl ? [existing.sourceUrl] : []),
          ]),
        ).slice(0, 5);
        verifiedByKey.set(dedupeKey, {
          ...record,
          centreId: record.centreId ?? existing.centreId,
          trainingPartner: record.trainingPartner ?? existing.trainingPartner,
          address: record.address ?? existing.address,
          additionalSourceUrls: extraUrls,
        });
      } else {
        const extraUrls = Array.from(
          new Set([
            ...existing.additionalSourceUrls,
            ...(record.sourceUrl !== existing.sourceUrl ? [record.sourceUrl] : []),
          ]),
        ).slice(0, 5);
        verifiedByKey.set(dedupeKey, {
          ...existing,
          centreId: existing.centreId ?? record.centreId,
          trainingPartner: existing.trainingPartner ?? record.trainingPartner,
          address: existing.address ?? record.address,
          additionalSourceUrls: extraUrls,
        });
      }
    }
  }

  // Enforce global hard cap of MAX_DISCOVERED_CENTRES (10), prioritizing official_current > official_historical > secondary_source
  const allDeduped = Array.from(verifiedByKey.values())
    .sort((a, b) => listingStatusPriority(b.listingStatus) - listingStatusPriority(a.listingStatus))
    .slice(0, MAX_DISCOVERED_CENTRES);

  if (excludedAggregateCount > 0) {
    verificationNotes.push(
      `Excluded ${excludedAggregateCount} aggregate count reference(s) from individual centre listings.`,
    );
  }
  if (rejectedUnverifiableCount > 0) {
    verificationNotes.push(
      `Filtered out ${rejectedUnverifiableCount} candidate mention(s) lacking verifiable location or provider citation.`,
    );
  }

  return {
    officialCurrent: allDeduped.filter((r) => r.listingStatus === "official_current"),
    officialHistorical: allDeduped.filter((r) => r.listingStatus === "official_historical"),
    potentialLeads: allDeduped.filter((r) => r.listingStatus === "secondary_source"),
    excludedAggregateCount,
    rejectedUnverifiableCount,
    verificationNotes,
  };
}
