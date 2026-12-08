export const INDIAN_STATES_AND_UTS = [
  "Andaman and Nicobar Islands",
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chandigarh",
  "Chhattisgarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jammu and Kashmir",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Ladakh",
  "Lakshadweep",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Puducherry",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
] as const;

export type IndianStateOrUT = (typeof INDIAN_STATES_AND_UTS)[number];

export type MatchedLocationType =
  | "exact_district"
  | "city_to_district_alias"
  | "district_spelling_normalized"
  | "unmatched_local";

export interface PreferredTrainingLocation {
  city: string;
  stateOrUT: string;
  normalizedCity?: string;
  normalizedDistrict?: string | null;
  normalizedState?: string;
  matchedLocationType?: MatchedLocationType;
}

export interface DistrictAliasMatch {
  aliasKey: string;
  inputTerm: string;
  canonicalDistrict: string;
  alternateDistrictSpellings: string[];
  state: IndianStateOrUT;
  isCityToDistrictAlias: boolean;
  explanation: string;
}

interface AliasRule {
  canonicalDistrict: string;
  alternateDistrictSpellings?: string[];
  state: IndianStateOrUT;
  isCityToDistrictAlias: boolean;
  explanation: string;
}

export function normalizeLocationText(value: string): string {
  return value
    .toLowerCase()
    .replace(/[.,/\\-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const STATE_SYNONYMS: Record<string, IndianStateOrUT> = {
  "andaman and nicobar islands": "Andaman and Nicobar Islands",
  "andaman & nicobar islands": "Andaman and Nicobar Islands",
  "andaman nicobar islands": "Andaman and Nicobar Islands",
  "dadra and nagar haveli and daman and diu": "Dadra and Nagar Haveli and Daman and Diu",
  "the dadra and nagar haveli and daman and diu": "Dadra and Nagar Haveli and Daman and Diu",
  "dadra & nagar haveli and daman & diu": "Dadra and Nagar Haveli and Daman and Diu",
  "nct of delhi": "Delhi",
  "national capital territory of delhi": "Delhi",
  "new delhi": "Delhi",
  "jammu & kashmir": "Jammu and Kashmir",
  orissa: "Odisha",
  pondicherry: "Puducherry",
  uttaranchal: "Uttarakhand",
  up: "Uttar Pradesh",
  mp: "Madhya Pradesh",
  hp: "Himachal Pradesh",
  jk: "Jammu and Kashmir",
  pb: "Punjab",
};

const CANONICAL_STATE_BY_KEY: Record<string, IndianStateOrUT> = (() => {
  const map: Record<string, IndianStateOrUT> = { ...STATE_SYNONYMS };
  for (const state of INDIAN_STATES_AND_UTS) {
    map[normalizeLocationText(state)] = state;
  }
  return map;
})();

export function normalizeStateName(rawState: string): IndianStateOrUT | null {
  const key = normalizeLocationText(rawState);
  if (!key) return null;
  return CANONICAL_STATE_BY_KEY[key] ?? null;
}

export function isValidIndianStateOrUT(rawState: string): boolean {
  return normalizeStateName(rawState) !== null;
}

/**
 * Explicit, verified Punjab city/spelling -> official district alias mappings.
 * Kept exported for backwards compatibility; runtime matching ALWAYS scopes by state first.
 */
export const PUNJAB_LOCATION_ALIASES: Record<string, AliasRule> = {
  phagwara: {
    canonicalDistrict: "Kapurthala",
    state: "Punjab",
    isCityToDistrictAlias: true,
    explanation:
      "Phagwara is in Kapurthala district. Showing Kapurthala district-level historical PMKK listing (not a confirmed centre inside Phagwara city).",
  },
  mohali: {
    canonicalDistrict: "S.A.S Nagar",
    alternateDistrictSpellings: ["S.A.S. Nagar", "SAS Nagar"],
    state: "Punjab",
    isCityToDistrictAlias: true,
    explanation:
      "Mohali maps to S.A.S Nagar district. Showing district-level historical PMKK listings for S.A.S Nagar.",
  },
  "sas nagar": {
    canonicalDistrict: "S.A.S Nagar",
    alternateDistrictSpellings: ["S.A.S. Nagar", "SAS Nagar"],
    state: "Punjab",
    isCityToDistrictAlias: false,
    explanation: "Normalized district spelling to S.A.S Nagar.",
  },
  "s a s nagar": {
    canonicalDistrict: "S.A.S Nagar",
    alternateDistrictSpellings: ["S.A.S. Nagar", "SAS Nagar"],
    state: "Punjab",
    isCityToDistrictAlias: false,
    explanation: "Normalized district spelling to S.A.S Nagar.",
  },
  "sahibzada ajit singh nagar": {
    canonicalDistrict: "S.A.S Nagar",
    alternateDistrictSpellings: ["S.A.S. Nagar", "SAS Nagar"],
    state: "Punjab",
    isCityToDistrictAlias: false,
    explanation: "Mapped full district name to S.A.S Nagar.",
  },
  ropar: {
    canonicalDistrict: "Rupnagar",
    state: "Punjab",
    isCityToDistrictAlias: false,
    explanation: "Ropar is the alternate official name for Rupnagar district.",
  },
  "sbs nagar": {
    canonicalDistrict: "Shahid Bhagat Singh Nagar",
    state: "Punjab",
    isCityToDistrictAlias: false,
    explanation: "SBS Nagar maps to Shahid Bhagat Singh Nagar district.",
  },
  nawanshahr: {
    canonicalDistrict: "Shahid Bhagat Singh Nagar",
    state: "Punjab",
    isCityToDistrictAlias: true,
    explanation:
      "Nawanshahr is the district headquarters of Shahid Bhagat Singh Nagar district.",
  },
  ferozepur: {
    canonicalDistrict: "Firozepur",
    alternateDistrictSpellings: ["Ferozepur", "Firozepur"],
    state: "Punjab",
    isCityToDistrictAlias: false,
    explanation: "Normalized spelling variant Ferozepur to Firozepur / Ferozepur district.",
  },
  firozepur: {
    canonicalDistrict: "Firozepur",
    alternateDistrictSpellings: ["Ferozepur", "Firozepur"],
    state: "Punjab",
    isCityToDistrictAlias: false,
    explanation: "Matched official Firozepur / Ferozepur district.",
  },
  firozpur: {
    canonicalDistrict: "Firozepur",
    alternateDistrictSpellings: ["Ferozepur", "Firozepur"],
    state: "Punjab",
    isCityToDistrictAlias: false,
    explanation: "Normalized spelling variant Firozpur to Firozepur / Ferozepur district.",
  },
  bhatinda: {
    canonicalDistrict: "Bathinda",
    state: "Punjab",
    isCityToDistrictAlias: false,
    explanation: "Normalized spelling variant Bhatinda to Bathinda.",
  },
  muktsar: {
    canonicalDistrict: "Sri Muktsar Sahib",
    state: "Punjab",
    isCityToDistrictAlias: false,
    explanation: "Mapped Muktsar to Sri Muktsar Sahib district.",
  },
  fatehgarh: {
    canonicalDistrict: "Fatehgarh Sahib",
    state: "Punjab",
    isCityToDistrictAlias: false,
    explanation: "Mapped Fatehgarh to Fatehgarh Sahib district.",
  },
};

/**
 * Controlled state-scoped alias map.
 * Every alias is verified against official administrative geography AND the actual local datasets.
 * State scoping ALWAYS happens before alias lookup.
 */
export const STATE_SCOPED_LOCATION_ALIASES: Record<string, Record<string, AliasRule>> = {
  punjab: PUNJAB_LOCATION_ALIASES,
  "uttar pradesh": {
    kanpur: {
      canonicalDistrict: "Kanpur Nagar",
      state: "Uttar Pradesh",
      isCityToDistrictAlias: true,
      explanation:
        "Kanpur city corresponds to Kanpur Nagar district in the official MSDE PMKVY 4.0 district dataset.",
    },
    allahabad: {
      canonicalDistrict: "Prayagraj",
      state: "Uttar Pradesh",
      isCityToDistrictAlias: false,
      explanation: "Allahabad corresponds to official district name Prayagraj.",
    },
    noida: {
      canonicalDistrict: "Gautam Buddha Nagar",
      state: "Uttar Pradesh",
      isCityToDistrictAlias: true,
      explanation:
        "Noida is in Gautam Buddha Nagar district in the official MSDE PMKVY 4.0 district dataset.",
    },
    "greater noida": {
      canonicalDistrict: "Gautam Buddha Nagar",
      state: "Uttar Pradesh",
      isCityToDistrictAlias: true,
      explanation:
        "Greater Noida is in Gautam Buddha Nagar district in the official MSDE PMKVY 4.0 district dataset.",
    },
  },
};

/**
 * Strictly state-scoped alias resolution: state MUST be validated first.
 * Never resolves a Punjab alias when the selected state is non-Punjab.
 */
export function resolveLocationAliasForState(
  rawCity: string,
  rawStateOrUT: string,
): DistrictAliasMatch | null {
  const canonicalState = normalizeStateName(rawStateOrUT);
  if (!canonicalState) return null;

  const stateAliases = STATE_SCOPED_LOCATION_ALIASES[normalizeLocationText(canonicalState)];
  if (!stateAliases) return null;

  const cleanedCity = normalizeLocationText(rawCity);
  if (!cleanedCity) return null;

  const rule = stateAliases[cleanedCity];
  if (!rule) return null;

  return {
    aliasKey: cleanedCity,
    inputTerm: rawCity.trim(),
    canonicalDistrict: rule.canonicalDistrict,
    alternateDistrictSpellings: rule.alternateDistrictSpellings ?? [],
    state: rule.state,
    isCityToDistrictAlias: rule.isCityToDistrictAlias,
    explanation: rule.explanation,
  };
}

/**
 * Legacy helper for "City, State" strings.
 * If a state segment is present, strictly scopes alias resolution to that state.
 */
export function resolveLocationAlias(rawQuery: string): DistrictAliasMatch | null {
  const segments = rawQuery
    .split(/[,|]+/)
    .map((s) => s.trim())
    .filter(Boolean);

  if (segments.length >= 2) {
    const cityPart = segments[0] ?? "";
    const statePart = segments[segments.length - 1] ?? "";
    const canonicalState = normalizeStateName(statePart);
    if (!canonicalState) return null;
    return resolveLocationAliasForState(cityPart, canonicalState);
  }

  // Single-token legacy call (no state specified): check Punjab aliases only if exact single city key matches
  const cleaned = normalizeLocationText(rawQuery);
  if (!cleaned) return null;
  const punjabRule = PUNJAB_LOCATION_ALIASES[cleaned];
  if (punjabRule) {
    return {
      aliasKey: cleaned,
      inputTerm: rawQuery.trim(),
      canonicalDistrict: punjabRule.canonicalDistrict,
      alternateDistrictSpellings: punjabRule.alternateDistrictSpellings ?? [],
      state: punjabRule.state,
      isCityToDistrictAlias: punjabRule.isCityToDistrictAlias,
      explanation: punjabRule.explanation,
    };
  }

  return null;
}

export interface SearchableCentreLike {
  centreName: string;
  trainingPartner?: string | null;
  district: string;
  state: string;
  address?: string | null;
}

export interface DistrictAggregateLike {
  state: string;
  district: string;
  pmkvy4CentreCount: number;
}

export interface StateScopedCentreMatchResult<T extends SearchableCentreLike> {
  matches: T[];
  appliedAlias: DistrictAliasMatch | null;
  normalizedCity: string;
  normalizedState: IndianStateOrUT | null;
  matchedDistrict: string | null;
  matchedLocationType: MatchedLocationType;
}

export interface StateScopedAggregateMatchResult<T extends DistrictAggregateLike> {
  matches: T[];
  appliedAlias: DistrictAliasMatch | null;
  normalizedCity: string;
  normalizedState: IndianStateOrUT | null;
  matchedDistrict: string | null;
  matchedLocationType: MatchedLocationType;
}

function buildAcceptedDistrictKeys(
  normalizedCity: string,
  appliedAlias: DistrictAliasMatch | null,
): Set<string> {
  const keys = new Set<string>();
  if (appliedAlias) {
    keys.add(normalizeLocationText(appliedAlias.canonicalDistrict));
    for (const alt of appliedAlias.alternateDistrictSpellings) {
      keys.add(normalizeLocationText(alt));
    }
  } else if (normalizedCity) {
    keys.add(normalizedCity);
  }
  return keys;
}

/**
 * Strictly state-scoped matching for individual PMKK/training centre records.
 * Step 1: Filter strictly by canonical state FIRST.
 * Step 2: Apply state-scoped alias resolution.
 * Step 3: Exact district match within the selected state.
 * Never returns all records when city or state is empty. Never leaks Punjab records to other states.
 */
export function matchCentresByStateAndCity<T extends SearchableCentreLike>(
  centres: T[],
  input: { city: string; stateOrUT: string },
): StateScopedCentreMatchResult<T> {
  const normalizedCity = normalizeLocationText(input.city);
  const canonicalState = normalizeStateName(input.stateOrUT);

  if (!normalizedCity || !canonicalState) {
    return {
      matches: [],
      appliedAlias: null,
      normalizedCity,
      normalizedState: canonicalState,
      matchedDistrict: null,
      matchedLocationType: "unmatched_local",
    };
  }

  // 1. Exact state scoping BEFORE any alias or district resolution
  const stateScopedCentres = centres.filter(
    (c) => normalizeStateName(c.state) === canonicalState,
  );

  // 2. State-scoped alias resolution
  const appliedAlias = resolveLocationAliasForState(input.city, canonicalState);
  const acceptedDistrictKeys = buildAcceptedDistrictKeys(normalizedCity, appliedAlias);

  // 3. Exact district match within the scoped state
  const matches = stateScopedCentres.filter((c) =>
    acceptedDistrictKeys.has(normalizeLocationText(c.district)),
  );

  const matchedDistrict =
    matches[0]?.district ?? (appliedAlias ? appliedAlias.canonicalDistrict : null);

  let matchedLocationType: MatchedLocationType = "unmatched_local";
  if (matches.length > 0) {
    if (appliedAlias) {
      matchedLocationType = appliedAlias.isCityToDistrictAlias
        ? "city_to_district_alias"
        : "district_spelling_normalized";
    } else {
      matchedLocationType = "exact_district";
    }
  } else if (appliedAlias) {
    matchedLocationType = appliedAlias.isCityToDistrictAlias
      ? "city_to_district_alias"
      : "district_spelling_normalized";
  }

  return {
    matches,
    appliedAlias,
    normalizedCity,
    normalizedState: canonicalState,
    matchedDistrict,
    matchedLocationType,
  };
}

/**
 * Strictly state-scoped matching for official MSDE 2026 district aggregate counts.
 * Completely independent from individual PMKK centre records.
 */
export function matchDistrictAggregatesByStateAndCity<T extends DistrictAggregateLike>(
  rows: T[],
  input: { city: string; stateOrUT: string },
): StateScopedAggregateMatchResult<T> {
  const normalizedCity = normalizeLocationText(input.city);
  const canonicalState = normalizeStateName(input.stateOrUT);

  if (!normalizedCity || !canonicalState) {
    return {
      matches: [],
      appliedAlias: null,
      normalizedCity,
      normalizedState: canonicalState,
      matchedDistrict: null,
      matchedLocationType: "unmatched_local",
    };
  }

  // 1. Exact state scoping first
  const stateScopedRows = rows.filter(
    (r) => normalizeStateName(r.state) === canonicalState,
  );

  // 2. State-scoped alias resolution
  const appliedAlias = resolveLocationAliasForState(input.city, canonicalState);
  const acceptedDistrictKeys = buildAcceptedDistrictKeys(normalizedCity, appliedAlias);

  // 3. Exact district match within the scoped state
  const matches = stateScopedRows.filter((r) =>
    acceptedDistrictKeys.has(normalizeLocationText(r.district)),
  );

  const matchedDistrict =
    matches[0]?.district ?? (appliedAlias ? appliedAlias.canonicalDistrict : null);

  let matchedLocationType: MatchedLocationType = "unmatched_local";
  if (matches.length > 0) {
    if (appliedAlias) {
      matchedLocationType = appliedAlias.isCityToDistrictAlias
        ? "city_to_district_alias"
        : "district_spelling_normalized";
    } else {
      matchedLocationType = "exact_district";
    }
  }

  return {
    matches,
    appliedAlias,
    normalizedCity,
    normalizedState: canonicalState,
    matchedDistrict,
    matchedLocationType,
  };
}

/**
 * Normalizes and enriches a user-submitted preferred training location deterministically
 * while preserving the user's exact entered city and stateOrUT.
 */
export function normalizePreferredTrainingLocation(
  input: { city: string; stateOrUT: string },
  knownDistrictRows?: DistrictAggregateLike[],
): PreferredTrainingLocation {
  const city = input.city.trim();
  const rawState = input.stateOrUT.trim();
  const canonicalState = normalizeStateName(rawState);
  const normalizedCity = normalizeLocationText(city);

  if (!canonicalState || !normalizedCity) {
    return {
      city,
      stateOrUT: rawState,
      normalizedCity,
      normalizedDistrict: null,
      normalizedState: canonicalState ?? rawState,
      matchedLocationType: "unmatched_local",
    };
  }

  const appliedAlias = resolveLocationAliasForState(city, canonicalState);
  if (appliedAlias) {
    return {
      city,
      stateOrUT: canonicalState,
      normalizedCity,
      normalizedDistrict: appliedAlias.canonicalDistrict,
      normalizedState: canonicalState,
      matchedLocationType: appliedAlias.isCityToDistrictAlias
        ? "city_to_district_alias"
        : "district_spelling_normalized",
    };
  }

  if (knownDistrictRows && knownDistrictRows.length > 0) {
    const agg = matchDistrictAggregatesByStateAndCity(knownDistrictRows, {
      city,
      stateOrUT: canonicalState,
    });
    if (agg.matches.length > 0 && agg.matchedDistrict) {
      return {
        city,
        stateOrUT: canonicalState,
        normalizedCity,
        normalizedDistrict: agg.matchedDistrict,
        normalizedState: canonicalState,
        matchedLocationType: "exact_district",
      };
    }
  }

  return {
    city,
    stateOrUT: canonicalState,
    normalizedCity,
    normalizedDistrict: null,
    normalizedState: canonicalState,
    matchedLocationType: "unmatched_local",
  };
}

/**
 * Legacy single-string query helper (e.g. "Phagwara, Punjab" or "Ludhiana, Punjab").
 * NEVER returns all centres when query is empty, and strictly enforces state scoping when state is provided.
 */
export function matchCentresByLocation<T extends SearchableCentreLike>(
  centres: T[],
  rawQuery: string,
): {
  matches: T[];
  appliedAlias: DistrictAliasMatch | null;
  normalizedQuery: string;
} {
  const normalizedQuery = normalizeLocationText(rawQuery);
  if (!normalizedQuery) {
    // NEVER return all centres when query is empty
    return { matches: [], appliedAlias: null, normalizedQuery: "" };
  }

  const segments = rawQuery
    .split(/[,|]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0 && normalizeLocationText(s) !== "india");

  if (segments.length >= 2) {
    const city = segments[0] ?? "";
    const stateOrUT = segments[segments.length - 1] ?? "";
    const scoped = matchCentresByStateAndCity(centres, { city, stateOrUT });
    return {
      matches: scoped.matches,
      appliedAlias: scoped.appliedAlias,
      normalizedQuery,
    };
  }

  // Single-token query without explicit state: reject state-only queries (e.g., "Punjab" or "Uttar Pradesh")
  // unless matched against a specific district/city alias.
  const single = segments[0] ?? rawQuery.trim();
  if (normalizeStateName(single)) {
    return { matches: [], appliedAlias: null, normalizedQuery };
  }

  const appliedAlias = resolveLocationAlias(single);
  if (appliedAlias) {
    const scoped = matchCentresByStateAndCity(centres, {
      city: single,
      stateOrUT: appliedAlias.state,
    });
    return {
      matches: scoped.matches,
      appliedAlias: scoped.appliedAlias,
      normalizedQuery,
    };
  }

  // Exact district match only (no loose substring fallback)
  const matches = centres.filter(
    (c) => normalizeLocationText(c.district) === normalizedQuery,
  );
  return { matches, appliedAlias: null, normalizedQuery };
}
