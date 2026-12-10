import rawOccupations from "@/data/catalogues/occupations.json";
import rawCourses from "@/data/catalogues/pmkvy-courses.json";
import rawCuratedPilot from "@/data/catalogues/curated-verified-courses.json";
import rawCentres from "@/data/catalogues/training-centres.json";
import rawHistoricalPartners from "@/data/historical/pmkvy-rpl-training-partners-2020.json";
import rawStateWiseStats from "@/data/historical/state-wise-centre-statistics-2025.json";
import rawSchemeStats2020 from "@/data/historical/pmkvy-scheme-statistics-2020.json";
import {
  CuratedVerifiedCoursesSchema,
  HistoricalPartnersDatasetSchema,
  HistoricalSchemeStats2020Schema,
  OccupationCatalogueSchema,
  PmkvyCourseCatalogueSchema,
  StateWiseCentreStatsSchema,
  TrainingCentreDirectorySchema,
  type CandidateEligibilityStatus,
  type CatalogueCourseRecord,
  type CuratedVerifiedCourses,
  type OccupationCatalogue,
  type OccupationRecord,
  type PmkvyCourseCatalogue,
  type TrainingCentreDirectory,
  type VerifiedTrainingCentreRecord,
} from "@/lib/catalogues/schemas";
import {
  INDIAN_STATES_AND_UTS,
  STATE_SCOPED_LOCATION_ALIASES,
  isValidIndianStateOrUT,
  matchCentresByLocation,
  matchCentresByStateAndCity,
  matchDistrictAggregatesByStateAndCity,
  normalizeLocationText,
  normalizePreferredTrainingLocation,
  normalizeStateName,
  resolveLocationAlias,
  resolveLocationAliasForState,
  type DistrictAliasMatch,
  type IndianStateOrUT,
  type MatchedLocationType,
  type PreferredTrainingLocation,
} from "@/lib/catalogues/location-aliases";
import {
  TARGET_REQUIREMENTS_SCHEMA_VERSION,
  type CandidateProfileDraft,
  type ComparisonReport,
  type NonPmkvyGuidanceItem,
  type SearchResearchResult,
  type SourceFactRecord,
  type SourceRef,
  type TargetRequirements,
} from "@/lib/ai/schemas";
import { getNqrByCode } from "@/lib/catalogues/foundation";
import { classifyPublisherDomain } from "@/lib/source-verification/policy";

export {
  INDIAN_STATES_AND_UTS,
  STATE_SCOPED_LOCATION_ALIASES,
  isValidIndianStateOrUT,
  matchCentresByLocation,
  matchCentresByStateAndCity,
  matchDistrictAggregatesByStateAndCity,
  normalizeLocationText,
  normalizePreferredTrainingLocation,
  normalizeStateName,
  resolveLocationAlias,
  resolveLocationAliasForState,
  type DistrictAliasMatch,
  type IndianStateOrUT,
  type MatchedLocationType,
  type PreferredTrainingLocation,
};

let cachedOccupationCatalogue: OccupationCatalogue | null = null;
let cachedCourseCatalogue: PmkvyCourseCatalogue | null = null;
let cachedCuratedPilot: CuratedVerifiedCourses | null = null;
let cachedTrainingCentres: TrainingCentreDirectory | null = null;

export function getOccupationCatalogue(): OccupationCatalogue {
  if (!cachedOccupationCatalogue) {
    cachedOccupationCatalogue = OccupationCatalogueSchema.parse(rawOccupations);
  }
  return cachedOccupationCatalogue;
}

export function getCourseCatalogue(): PmkvyCourseCatalogue {
  if (!cachedCourseCatalogue) {
    cachedCourseCatalogue = PmkvyCourseCatalogueSchema.parse(rawCourses);
  }
  return cachedCourseCatalogue;
}

export function getCuratedVerifiedCourses(): CuratedVerifiedCourses {
  if (!cachedCuratedPilot) {
    cachedCuratedPilot = CuratedVerifiedCoursesSchema.parse(rawCuratedPilot);
  }
  return cachedCuratedPilot;
}

export function getTrainingCentreDirectory(): TrainingCentreDirectory {
  if (!cachedTrainingCentres) {
    cachedTrainingCentres = TrainingCentreDirectorySchema.parse(rawCentres);
  }
  return cachedTrainingCentres;
}

export function searchTrainingCentres(query: string): {
  matches: VerifiedTrainingCentreRecord[];
  appliedAlias: DistrictAliasMatch | null;
  normalizedQuery: string;
} {
  const dir = getTrainingCentreDirectory();
  return matchCentresByLocation(dir.centres, query);
}

export interface LocationScopedCentreSearchResult {
  searchLocation: {
    city: string;
    stateOrUT: IndianStateOrUT;
    normalizedCity: string;
    normalizedState: IndianStateOrUT;
    matchedDistrict: string | null;
    matchedLocationType: MatchedLocationType;
    appliedAlias: DistrictAliasMatch | null;
  };
  individualCentres: VerifiedTrainingCentreRecord[];
  mapReadyCentres: VerifiedTrainingCentreRecord[];
  districtAggregates: Array<{
    state: string;
    district: string;
    pmkvy4CentreCount: number;
    sourceDate: string;
    sourceTitle: string;
    sourceUrl: string;
    sourceAuthority: string;
    caveat: string;
  }>;
  statewideAggregate: TrainingCentreDirectory["punjabStatewideAggregate2026"] | null;
  cacheKey: string;
}

/**
 * Strictly location-aware centre & district-aggregate search.
 * Requires BOTH city and valid Indian State/UT.
 * Never returns Punjab records for a non-Punjab state and never returns all 22 records as a fallback.
 * Keeps individual PMKK records (31 Dec 2024) strictly separate from MSDE district aggregates (16 Mar 2026).
 */
export function searchTrainingCentresByLocation(input: {
  city: string;
  stateOrUT: string;
}): LocationScopedCentreSearchResult {
  const city = input.city.trim();
  const canonicalState = normalizeStateName(input.stateOrUT);
  if (!city || !canonicalState) {
    throw new Error("Both city/district and a valid Indian State or Union Territory are required.");
  }

  const dir = getTrainingCentreDirectory();

  // A. Individual PMKK/centre directory — strictly scoped by state first, then resolved district/city
  const individualResult = matchCentresByStateAndCity(dir.centres, {
    city,
    stateOrUT: canonicalState,
  });

  // B. Official MSDE 2026 district aggregate counts — independently scoped by state and district
  const msdeMeta = dir.officialDistrictAggregateCounts2026;
  const aggregateResult = matchDistrictAggregatesByStateAndCity(msdeMeta.rows, {
    city,
    stateOrUT: canonicalState,
  });

  const matchedDistrict =
    individualResult.matchedDistrict ?? aggregateResult.matchedDistrict ?? null;

  const appliedAlias = individualResult.appliedAlias ?? aggregateResult.appliedAlias ?? null;

  let matchedLocationType: MatchedLocationType = "unmatched_local";
  if (individualResult.matches.length > 0 || aggregateResult.matches.length > 0) {
    if (appliedAlias) {
      matchedLocationType = appliedAlias.isCityToDistrictAlias
        ? "city_to_district_alias"
        : "district_spelling_normalized";
    } else {
      matchedLocationType = "exact_district";
    }
  }

  const mapReadyCentres = getCentresWithVerifiedCoordinates(individualResult.matches);

  // Punjab statewide aggregate is ONLY relevant when the user explicitly searched Punjab
  const statewideAggregate =
    canonicalState === "Punjab" ? dir.punjabStatewideAggregate2026 : null;

  return {
    searchLocation: {
      city,
      stateOrUT: canonicalState,
      normalizedCity: individualResult.normalizedCity,
      normalizedState: canonicalState,
      matchedDistrict,
      matchedLocationType,
      appliedAlias,
    },
    individualCentres: individualResult.matches,
    mapReadyCentres,
    districtAggregates: aggregateResult.matches.map((row) => ({
      state: row.state,
      district: row.district,
      pmkvy4CentreCount: row.pmkvy4CentreCount,
      sourceDate: msdeMeta.sourceDate,
      sourceTitle: msdeMeta.sourceTitle,
      sourceUrl: msdeMeta.sourceUrl,
      sourceAuthority: msdeMeta.sourceAuthority,
      caveat: msdeMeta.caveat,
    })),
    statewideAggregate,
    cacheKey: `${normalizeLocationText(canonicalState)}::${individualResult.normalizedCity}`,
  };
}

export function getSuggestedLocationsByState(): Record<string, string[]> {
  const dir = getTrainingCentreDirectory();
  const byState = new Map<string, Set<string>>();

  for (const state of INDIAN_STATES_AND_UTS) {
    byState.set(state, new Set<string>());
  }

  for (const row of dir.officialDistrictAggregateCounts2026.rows) {
    const canonical = normalizeStateName(row.state);
    if (canonical && byState.has(canonical)) {
      byState.get(canonical)!.add(row.district);
    }
  }

  // Add known user-friendly city aliases (e.g., Phagwara, Mohali, Kanpur, Noida)
  const extraCityAliases: Array<[IndianStateOrUT, string]> = [
    ["Punjab", "Phagwara"],
    ["Punjab", "Mohali"],
    ["Punjab", "Ropar"],
    ["Punjab", "Nawanshahr"],
    ["Uttar Pradesh", "Kanpur"],
    ["Uttar Pradesh", "Noida"],
    ["Uttar Pradesh", "Greater Noida"],
  ];
  for (const [state, city] of extraCityAliases) {
    byState.get(state)?.add(city);
  }

  const result: Record<string, string[]> = {};
  for (const [state, set] of byState.entries()) {
    result[state] = Array.from(set).sort((a, b) => a.localeCompare(b));
  }
  return result;
}

export function getHistoricalPartners2020() {
  return HistoricalPartnersDatasetSchema.parse(rawHistoricalPartners);
}

export function getPublicHistoricalPartners2020() {
  const dataset = getHistoricalPartners2020();
  return {
    ...dataset,
    records: dataset.records.filter((r) => !r.isDummyRecord),
  };
}

export function getStateWiseCentreStats2025() {
  return StateWiseCentreStatsSchema.parse(rawStateWiseStats);
}

export function getHistoricalSchemeStats2020() {
  return HistoricalSchemeStats2020Schema.parse(rawSchemeStats2020);
}

export function getOccupationById(occupationId: string): OccupationRecord | null {
  const trimmed = occupationId.trim();
  if (!trimmed) return null;
  const catalogue = getOccupationCatalogue();
  return catalogue.occupations.find((o) => o.occupationId === trimmed) ?? null;
}

export function searchOccupations(options: {
  sectorId?: string;
  query?: string;
}): OccupationRecord[] {
  const catalogue = getOccupationCatalogue();
  const sectorFilter = options.sectorId?.trim().toLowerCase() || "";
  const q = options.query?.trim().toLowerCase() || "";

  return catalogue.occupations.filter((occ) => {
    if (sectorFilter && occ.sectorId.toLowerCase() !== sectorFilter) {
      return false;
    }
    if (!q) return true;
    const haystack = [
      occ.jobRoleName,
      occ.qualificationTitle,
      occ.qualificationCode,
      occ.QPCode,
      occ.NSQFLevel,
      occ.sectorName,
      occ.awardingBody,
      occ.roleSummary,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    return haystack.includes(q);
  });
}

/**
 * Deterministic conversion of an officially verified NQR OccupationRecord
 * into TargetRequirements for Operation 2 (Skill-Gap Analysis). Zero AI calls.
 */
export function occupationToTargetRequirements(occ: OccupationRecord): TargetRequirements {
  const classified = classifyPublisherDomain(occ.officialSourceUrl);
  const sourceRef: SourceRef = {
    sourceRefId: "src_occ_1",
    title: `${occ.jobRoleName} (${occ.qualificationCode ?? occ.occupationId})`,
    url: occ.officialSourceUrl,
    domain: classified.domain,
    publisherType: classified.publisherType,
    publisher: occ.sourceAuthority,
    providerCitationText: occ.roleSummary ? occ.roleSummary.slice(0, 300) : null,
    retrievedAt: occ.importedAt,
    publicationOrValidityDate: occ.validTill ?? occ.sourceLastUpdated ?? null,
  };

  const requirements = occ.competencyRequirements.map((comp, idx) => ({
    requirementId: comp.competencyId || `req_${idx + 1}`,
    name: comp.title.slice(0, 160),
    category: comp.nosCode ? `NOS ${comp.nosCode}` : occ.sectorName,
    importance: comp.mandatory ? ("required" as const) : ("preferred" as const),
    description: [
      comp.nosCode ? `Official NOS ${comp.nosCode}.` : null,
      comp.estimatedHours ? `Estimated size: ${comp.estimatedHours} notional hours.` : null,
      comp.nsqfLevel ? `NSQF Level ${comp.nsqfLevel}.` : null,
    ]
      .filter(Boolean)
      .join(" ")
      .slice(0, 500),
    evidenceExcerpt: occ.roleSummary ? occ.roleSummary.slice(0, 480) : comp.title.slice(0, 480),
    sourceRefIds: ["src_occ_1"],
  }));

  return {
    schemaVersion: TARGET_REQUIREMENTS_SCHEMA_VERSION,
    mode: "occupation",
    targetTitle: occ.jobRoleName.slice(0, 180),
    targetSummary: (
      occ.roleSummary ||
      `${occ.jobRoleName} (${occ.sectorName}${occ.NSQFLevel ? `, ${occ.NSQFLevel}` : ""})`
    ).slice(0, 1200),
    sourceBasis: "official_standard",
    qualificationCode: occ.qualificationCode ?? occ.QPCode ?? null,
    nsqfLevel: occ.NSQFLevel ?? null,
    awardingBody: occ.awardingBody ?? null,
    sources: [sourceRef],
    requirements:
      requirements.length > 0
        ? requirements
        : [
            {
              requirementId: "req_1",
              name: occ.jobRoleName.slice(0, 160),
              category: occ.sectorName,
              importance: "required",
              description: occ.roleSummary.slice(0, 500),
              evidenceExcerpt: occ.roleSummary.slice(0, 480),
              sourceRefIds: ["src_occ_1"],
            },
          ],
    optionalGeneralSuggestions: [],
    warnings: occ.caveats.slice(0, 3),
  };
}

/**
 * Deterministic candidate eligibility evaluation using ONLY confirmed profile fields.
 * Never infers age, completed degrees, or unstated years of experience.
 */
export function evaluateCandidateEligibility(
  course: Pick<
    CatalogueCourseRecord,
    "eligibilityAlternatives" | "officialEligibilityText" | "eligibilityRaw"
  >,
  profile: Pick<CandidateProfileDraft, "profileSummary" | "education" | "experience"> | null,
): {
  status: CandidateEligibilityStatus;
  explanation: string;
} {
  const alternatives =
    course.eligibilityAlternatives && course.eligibilityAlternatives.length > 0
      ? course.eligibilityAlternatives
      : course.officialEligibilityText
        ? [course.officialEligibilityText]
        : course.eligibilityRaw && !/^(n\/?a|-)$/i.test(course.eligibilityRaw.trim())
          ? [course.eligibilityRaw]
          : [];

  if (alternatives.length === 0) {
    return {
      status: "cannot_determine",
      explanation:
        "Course eligibility criteria are not stated in the verified source record.",
    };
  }

  const combinedCourseText = alternatives.join(" | ").toLowerCase();
  if (/no formal education|ability to read and write/i.test(combinedCourseText)) {
    return {
      status: "meets",
      explanation: "Open entry criteria (no formal education prerequisite).",
    };
  }

  if (!profile || (profile.education.length === 0 && !profile.profileSummary.trim())) {
    return {
      status: "cannot_determine",
      explanation:
        "Confirmed education details are missing from your profile; eligibility cannot be assumed.",
    };
  }

  const eduText = [
    ...profile.education.map((e) =>
      [e.qualification, e.field, e.dates, e.evidenceExcerpt].filter(Boolean).join(" "),
    ),
    profile.profileSummary,
  ]
    .join(" | ")
    .toLowerCase();

  // Detect strictly from explicit profile evidence
  const hasPursuingUg =
    /(third[- ]year|3rd[- ]year|second[- ]year|2nd[- ]year|final[- ]year|4th[- ]year|undergraduate|pursuing|2023\s*[–-]\s*2027|2024\s*[–-]\s*2028)/i.test(
      eduText,
    ) && /(b\.?tech|b\.?e\.?|b\.?sc|bca|b\.?com|b\.?a\.?|bachelor|ug|undergraduate)/i.test(eduText);

  const hasCompleted3rdYearOrAbove = /(final[- ]year|4th[- ]year)/i.test(eduText) && hasPursuingUg;
  const hasCompleted2ndYearUg =
    (/(third[- ]year|3rd[- ]year|final[- ]year|4th[- ]year)/i.test(eduText) && hasPursuingUg) ||
    false;

  const hasCompletedUg =
    !hasPursuingUg &&
    /(b\.?tech|b\.?e\.?|b\.?sc|bca|b\.?com|bachelor|graduate|m\.?tech|m\.?sc|mca|mba|postgraduate)/i.test(
      eduText,
    ) &&
    !/(pursuing|expected|present|2027|2028|2029)/i.test(eduText);

  const has12thOrHigher =
    hasCompletedUg ||
    hasPursuingUg ||
    /(12th|class xii|higher secondary|hsc|diploma|iti|intermediate)/i.test(eduText);

  const has10thOrHigher =
    has12thOrHigher || /(10th|class x|matric|ssc|secondary)/i.test(eduText);

  // Check each alternative independently; meeting ANY alternative satisfies eligibility
  let sawUnmetHigherRequirement = false;
  let sawAmbiguousRequirement = false;

  for (const alt of alternatives) {
    const a = alt.toLowerCase();
    const requiresExperience = /with\s+[0-9.]+\s*year/i.test(a);

    if (/no formal education|ability to read/i.test(a)) {
      return { status: "meets", explanation: `Meets open-entry alternative: ${alt}.` };
    }
    if (/\b(8th|9th|10th)\b/i.test(a) && !requiresExperience) {
      if (has10thOrHigher) {
        return {
          status: "meets",
          explanation: `Confirmed education meets alternative: ${alt}.`,
        };
      }
      sawAmbiguousRequirement = true;
      continue;
    }
    if (/\b12th\b/i.test(a) && !requiresExperience) {
      if (has12thOrHigher) {
        return {
          status: "meets",
          explanation: `Confirmed education meets alternative: ${alt}.`,
        };
      }
      sawAmbiguousRequirement = true;
      continue;
    }
    if (/(ug 1st year|1st year of 3-year)/i.test(a) && !requiresExperience) {
      if (hasPursuingUg || hasCompletedUg) {
        return {
          status: "meets",
          explanation: `Confirmed undergraduate education meets alternative: ${alt}.`,
        };
      }
      sawAmbiguousRequirement = true;
      continue;
    }
    if (/(completed 2nd year of 3-year|pursuing 2nd year of 3-year)/i.test(a) && !requiresExperience) {
      if (hasCompleted2ndYearUg || hasCompletedUg) {
        return {
          status: "meets",
          explanation: `Confirmed undergraduate progress meets alternative: ${alt}.`,
        };
      }
      sawAmbiguousRequirement = true;
      continue;
    }
    if (/ug 4th year\s*\(completed\)|\bgraduate\b/i.test(a) && !requiresExperience) {
      if (hasCompletedUg) {
        return {
          status: "meets",
          explanation: `Confirmed completed degree meets alternative: ${alt}.`,
        };
      }
      if (hasPursuingUg) {
        sawUnmetHigherRequirement = true;
      } else {
        sawAmbiguousRequirement = true;
      }
      continue;
    }
    if (/ug diploma\s*\(completed\)/i.test(a) && !requiresExperience) {
      if (hasCompletedUg || hasCompleted3rdYearOrAbove) {
        return {
          status: "meets",
          explanation: `Confirmed education meets alternative: ${alt}.`,
        };
      }
      sawAmbiguousRequirement = true;
      continue;
    }
    // Experience-gated or specialized diploma/NSQF alternatives cannot be assumed met without explicit proof
    if (requiresExperience) {
      if (profile.experience.length === 0) {
        sawUnmetHigherRequirement = true;
      } else {
        sawAmbiguousRequirement = true;
      }
      continue;
    }
    sawAmbiguousRequirement = true;
  }

  if (sawUnmetHigherRequirement && !sawAmbiguousRequirement) {
    return {
      status: "does_not_meet",
      explanation: `Confirmed profile does not yet meet stated prerequisites (${alternatives.join(" OR ")}).`,
    };
  }

  return {
    status: "cannot_determine",
    explanation: `Cannot confirm eligibility from current profile alone; check official criteria: ${alternatives.join(" OR ")}.`,
  };
}

/**
 * Deterministic TypeScript filtering of the curated verified pilot catalogue
 * BEFORE calling Gemini Operation 3 (Course Ranking).
 *
 * Strictly separates:
 * - Primary PMKVY candidates: independently verified PMKVY 4.0 + NQR curriculum + no essential eligibility conflict
 * - Other Official Qualifications: NQR-verified qualifications whose PMKVY association is unconfirmed
 *
 * Excludes all 1,207 unverified rows from the primary recommendation shortlist.
 */
export function filterVerifiedCoursesForOccupation(options: {
  occupation: OccupationRecord | null;
  sectorId?: string | null;
  comparisonReport: ComparisonReport;
  profile?: Pick<CandidateProfileDraft, "profileSummary" | "education" | "experience"> | null;
  maxCandidates?: number;
}): {
  candidates: CatalogueCourseRecord[];
  pmkvyVerifiedCandidates: CatalogueCourseRecord[];
  nqrOnlyCandidates: CatalogueCourseRecord[];
  excludedUnverifiedCount: number;
  excludedIneligibleCount: number;
  totalSectorCourses: number;
} {
  const fullCatalogue = getCourseCatalogue();
  const pilot = getCuratedVerifiedCourses();
  const excludedUnverifiedCount = fullCatalogue.courses.filter(
    (c) => c.qualificationVerificationStatus !== "verified",
  ).length;

  const targetSectorId = (options.occupation?.sectorId ?? options.sectorId ?? "").toLowerCase();
  const gapTokens = new Set(
    options.comparisonReport.items
      .filter(
        (i) =>
          i.status === "not_evidenced" ||
          i.status === "partially_evidenced" ||
          i.status === "needs_review",
      )
      .flatMap((i) =>
        `${i.requirementName} ${i.clusterLabel ?? ""} ${i.explanation}`
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, " ")
          .split(" ")
          .filter((t) => t.length >= 3),
      ),
  );

  let totalSectorCourses = 0;
  let excludedIneligibleCount = 0;
  const seenQualIds = new Set<string>();
  const seenTitles = new Set<string>();
  const scoredPmkvy: Array<{ course: CatalogueCourseRecord; score: number }> = [];
  const scoredNqrOnly: Array<{ course: CatalogueCourseRecord; score: number }> = [];

  for (const course of pilot.courses) {
    if (course.qualificationVerificationStatus !== "verified") continue;
    // Never recommend any NQR identifier quarantined as excluded_conflict in Phase 1 foundation
    if (course.qualificationId) {
      const foundationRows = getNqrByCode(course.qualificationId);
      if (
        foundationRows.length > 0 &&
        foundationRows.every((r) => r.dataQualityStatus === "excluded_conflict")
      ) {
        continue;
      }
    }
    if (targetSectorId && course.sectorId && course.sectorId.toLowerCase() !== targetSectorId) {
      continue;
    }
    totalSectorCourses += 1;

    // Must have verified curriculum / learning outcome evidence
    const hasCurriculumEvidence =
      course.curriculumVerificationStatus === "verified" &&
      (course.curriculum.length > 0 || course.learningOutcomes.length > 0);
    if (!hasCurriculumEvidence) continue;

    // Deduplicate by qualificationId and normalizedTitle
    const qualKey = (course.qualificationId || "").trim().toLowerCase();
    if (qualKey && seenQualIds.has(qualKey)) continue;
    if (seenTitles.has(course.normalizedTitle)) continue;
    if (qualKey) seenQualIds.add(qualKey);
    seenTitles.add(course.normalizedTitle);

    // Check essential eligibility conflict if profile was supplied
    const eligEval = options.profile
      ? evaluateCandidateEligibility(course, options.profile)
      : null;
    if (eligEval?.status === "does_not_meet") {
      excludedIneligibleCount += 1;
      continue;
    }

    // Deterministic relevance heuristic (for shortlisting only, not final ranking)
    let score = 1;
    if (
      options.occupation &&
      course.relatedOccupationIds.includes(options.occupation.occupationId)
    ) {
      score += 5;
    }
    if (eligEval?.status === "meets") {
      score += 2;
    }
    const courseText = [
      course.courseTitle,
      ...course.skillsCovered,
      ...course.learningOutcomes,
      ...course.curriculum.map((m) => `${m.title} ${m.moduleCode ?? ""}`),
    ]
      .join(" ")
      .toLowerCase();
    for (const tok of gapTokens) {
      if (courseText.includes(tok)) {
        score += 1;
      }
    }

    if (course.pmkvyAssociationStatus === "verified") {
      scoredPmkvy.push({ course, score });
    } else {
      scoredNqrOnly.push({ course, score });
    }
  }

  scoredPmkvy.sort((a, b) => b.score - a.score);
  scoredNqrOnly.sort((a, b) => b.score - a.score);

  const limit = options.maxCandidates ?? 8;
  const pmkvyVerifiedCandidates = scoredPmkvy.slice(0, limit).map((s) => s.course);
  const nqrOnlyCandidates = scoredNqrOnly.slice(0, 4).map((s) => s.course);

  // Combined shortlist preserves PMKVY-verified courses first, plus up to 3 NQR-only official
  // qualifications so they can be evaluated and presented separately in "Other Official Qualifications".
  const candidates = [
    ...pmkvyVerifiedCandidates,
    ...nqrOnlyCandidates.slice(0, Math.max(0, limit - pmkvyVerifiedCandidates.length)),
  ];

  return {
    candidates,
    pmkvyVerifiedCandidates,
    nqrOnlyCandidates,
    excludedUnverifiedCount,
    excludedIneligibleCount,
    totalSectorCourses,
  };
}

/**
 * Deterministic non-PMKVY learning guidance derived strictly from identified skill gaps.
 * Only shown separately when no suitable verified PMKVY course recommendation exists.
 */
export function buildGeneralLearningGuidanceFromGaps(
  comparisonReport: ComparisonReport,
): NonPmkvyGuidanceItem[] {
  return comparisonReport.items
    .filter(
      (item) =>
        item.status === "not_evidenced" ||
        item.status === "partially_evidenced" ||
        item.status === "needs_review",
    )
    .slice(0, 4)
    .map((item) => ({
      topic: (item.clusterLabel || item.requirementName).slice(0, 160),
      relatedRequirementId: item.requirementId,
      suggestion: item.nextStep.slice(0, 400),
      label: "General non-PMKVY learning guidance (not an official PMKVY programme)" as const,
    }));
}

/**
 * Converts deterministically shortlisted verified catalogue courses into a canonical
 * SearchResearchResult (SourceFactBundle) compatible with existing MARG schemas & UI.
 */
export function buildResearchBundleFromCatalogueCourses(
  courses: CatalogueCourseRecord[],
  querySummary: string,
  options?: {
    selectedOccupationId?: string | null;
    locationCentreCount?: number | null;
  },
): SearchResearchResult {
  const sources: SourceRef[] = [];
  const records: SourceFactRecord[] = [];
  const retrievedAt = courses[0]?.importedAt ?? new Date().toISOString();
  const sourceIdByUrl = new Map<string, string>();

  function registerSource(input: {
    title: string;
    url: string;
    publisher: string;
    citation: string | null;
    retrievedAt: string;
    date: string | null;
  }): string {
    const existing = sourceIdByUrl.get(input.url);
    if (existing) return existing;
    const id = `src_cat_${sources.length + 1}`;
    const classified = classifyPublisherDomain(input.url);
    sources.push({
      sourceRefId: id,
      title: input.title,
      url: input.url,
      domain: classified.domain,
      publisherType: classified.publisherType,
      publisher: input.publisher,
      providerCitationText: input.citation,
      retrievedAt: input.retrievedAt,
      publicationOrValidityDate: input.date,
    });
    sourceIdByUrl.set(input.url, id);
    return id;
  }

  for (const c of courses) {
    if (!c || !c.officialCourseUrl) continue;

    const nqrSourceRefId = registerSource({
      title: `${c.courseTitle}${c.qualificationId ? ` (${c.qualificationId})` : ""}`,
      url: c.officialCourseUrl,
      publisher: "National Qualifications Register (NQR)",
      citation: c.learningOutcomes[0]?.slice(0, 300) ?? null,
      retrievedAt: c.importedAt,
      date: c.officialValidTill ?? c.sourceLastUpdated,
    });

    const recordSourceRefIds = [nqrSourceRefId];
    const pmkvySourceRefIds: string[] = [];

    for (const sup of c.supportingSourceUrls ?? []) {
      if (sup.url === c.officialCourseUrl) continue;
      const supId = registerSource({
        title: sup.title,
        url: sup.url,
        publisher: sup.authority,
        citation: `Official PMKVY 4.0 job-role listing (${sup.sourceDate})`,
        retrievedAt: c.importedAt,
        date: sup.sourceDate,
      });
      if (!recordSourceRefIds.includes(supId)) {
        recordSourceRefIds.push(supId);
      }
      if (c.pmkvyAssociationStatus === "verified") {
        pmkvySourceRefIds.push(supId);
      }
    }

    // Authoritative NQR notional hours — never display conflicting values as equivalent
    const durationDisplay = c.officialNotionalHours
      ? `${c.officialNotionalHours} notional hours (Official NQR)`
      : `${c.durationRaw} ${c.durationUnitAsProvided} (unverified)`;

    const eligibilityDisplay =
      c.eligibilityAlternatives.length > 0
        ? c.eligibilityAlternatives.join(" OR ")
        : c.officialEligibilityText ||
          c.normalizedEligibility?.summary ||
          (c.eligibilityRaw && c.eligibilityRaw !== "N/A" ? c.eligibilityRaw : null);

    const isPmkvyConfirmed = c.pmkvyAssociationStatus === "verified" && pmkvySourceRefIds.length > 0;

    records.push({
      sourceRecordId: c.courseId,
      recordType: isPmkvyConfirmed ? "pmkvy_programme" : "qualification",
      officialTitle: c.courseTitle,
      officialIdentifier: c.qualificationId,
      qualificationLevel: c.nsqfLevel,
      awardingBody: c.awardingBody,
      sectorName: c.sector ?? null,
      schemeComponent: c.schemeComponent ?? null,
      qpNosReferences: c.qpNosReferences ?? [],
      eligibilityAlternatives: c.eligibilityAlternatives ?? [],
      durationDiscrepancyNote: c.durationDiscrepancyNote ?? null,
      verificationBreakdown: {
        qualification: c.qualificationVerificationStatus,
        occupationRelationship:
          options?.selectedOccupationId &&
          c.relatedOccupationIds.includes(options.selectedOccupationId)
            ? "confirmed"
            : "unconfirmed",
        pmkvyAssociation: c.pmkvyAssociationStatus,
        curriculum: c.curriculumVerificationStatus,
        eligibility: c.eligibilityVerificationStatus,
        duration: c.durationVerificationStatus,
        availability: c.availabilityVerificationStatus,
        centreIdentified:
          typeof options?.locationCentreCount === "number" && options.locationCentreCount > 0
            ? "directory_listed_course_unconfirmed"
            : "unavailable",
        batchAvailability: "unavailable",
      },
      curriculumModules: c.curriculum.map((m) => ({
        title: m.title.slice(0, 200),
        moduleCode: m.moduleCode ?? null,
        topics: m.moduleCode ? [`NOS ${m.moduleCode}`] : [],
        evidenceExcerpt: m.estimatedHours ? `${m.estimatedHours} notional hours` : null,
        sourceRefIds: [nqrSourceRefId],
      })),
      skillsCovered: c.skillsCovered.map((s) => s.slice(0, 140)),
      learningOutcomes: c.learningOutcomes.slice(0, 10).map((lo) => ({
        outcome: lo.slice(0, 300),
        evidenceExcerpt: null,
        sourceRefIds: [nqrSourceRefId],
      })),
      duration: {
        statedText: durationDisplay.slice(0, 160),
        numericHours: c.officialNotionalHours,
        verificationState:
          c.officialNotionalHours !== null
            ? c.durationConflictFlag
              ? "partially_supported"
              : "supported"
            : "partially_supported",
        evidenceExcerpt:
          c.durationDiscrepancyNote ??
          (c.officialNotionalHours
            ? `Official NQR notional hours: ${c.officialNotionalHours}`
            : null),
        sourceRefIds: [nqrSourceRefId],
      },
      eligibility: {
        statedText: eligibilityDisplay ? eligibilityDisplay.slice(0, 400) : null,
        verificationState:
          c.eligibilityVerificationStatus === "verified"
            ? "supported"
            : eligibilityDisplay
              ? "partially_supported"
              : "not_found",
        evidenceExcerpt: eligibilityDisplay ? eligibilityDisplay.slice(0, 400) : null,
        sourceRefIds: [nqrSourceRefId],
      },
      qualificationExistence: {
        state: c.qualificationVerificationStatus === "verified" ? "supported" : "not_found",
        summary: `Officially listed on NQR (${c.qualificationId ?? "verified"}).`,
        evidenceExcerpt: c.officialCourseUrl,
        sourceRefIds: [nqrSourceRefId],
      },
      pmkvyAssociation: {
        state: isPmkvyConfirmed ? "supported" : "not_found",
        summary: isPmkvyConfirmed
          ? "PMKVY 4.0 association independently verified via official MSDE parliamentary record."
          : "Official NQR qualification only — PMKVY 4.0 scheme association is unconfirmed.",
        evidenceExcerpt: isPmkvyConfirmed
          ? c.supportingSourceUrls.find((s) => s.url !== c.officialCourseUrl)?.title ?? null
          : null,
        sourceRefIds: isPmkvyConfirmed ? pmkvySourceRefIds : [],
      },
      centreAvailability: {
        state: "unavailable",
        summary: "Course-specific active training centres must be checked on Skill India Digital Hub.",
        evidenceExcerpt: null,
        sourceRefIds: [],
      },
      centreDetails: null,
      batchAvailability: {
        state: "unavailable",
        summary: "Current open batch availability must be checked on Skill India Digital Hub.",
        evidenceExcerpt: null,
        sourceRefIds: [],
      },
      batchDetails: null,
      sourceRefIds: recordSourceRefIds,
    });
  }

  return {
    schemaVersion: "source_fact_bundle.v1",
    queriesExecuted: [querySummary],
    sources,
    records,
    researchWarnings: [
      "Unverified secondary-source courses were excluded; only curated NQR-verified records were evaluated.",
    ],
    limitations: [
      "PMKVY association is verified independently of NQR registration. Current live batches and centre-course availability must be confirmed on skillindiadigital.gov.in.",
    ],
    retrievedAt,
  };
}

/**
 * Only centres with verified numeric coordinates may ever be plotted as map pins.
 */
export function getCentresWithVerifiedCoordinates(
  centres: VerifiedTrainingCentreRecord[],
): VerifiedTrainingCentreRecord[] {
  return centres.filter(
    (c) =>
      typeof c.latitude === "number" &&
      Number.isFinite(c.latitude) &&
      typeof c.longitude === "number" &&
      Number.isFinite(c.longitude),
  );
}
