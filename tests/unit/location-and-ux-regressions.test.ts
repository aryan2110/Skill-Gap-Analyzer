import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  INDIAN_STATES_AND_UTS,
  getTrainingCentreDirectory,
  matchCentresByLocation,
  matchCentresByStateAndCity,
  matchDistrictAggregatesByStateAndCity,
  normalizePreferredTrainingLocation,
  resolveLocationAliasForState,
  searchTrainingCentresByLocation,
} from "@/lib/catalogues";
import { PreferredTrainingLocationSchema } from "@/lib/ai/schemas";

describe("MARG Location Scoping, Alias & UX Regression Suite", () => {
  // 1. Preferred city and state are required
  it("requires both city/district and a valid Indian State/UT in PreferredTrainingLocationSchema", () => {
    expect(INDIAN_STATES_AND_UTS).toHaveLength(36);
    expect(INDIAN_STATES_AND_UTS).toContain("Punjab");
    expect(INDIAN_STATES_AND_UTS).toContain("Uttar Pradesh");
    expect(INDIAN_STATES_AND_UTS).toContain("Chandigarh");

    expect(() =>
      PreferredTrainingLocationSchema.parse({ city: "", stateOrUT: "Punjab" }),
    ).toThrow();
    expect(() =>
      PreferredTrainingLocationSchema.parse({ city: "   ", stateOrUT: "Punjab" }),
    ).toThrow();
    expect(() =>
      PreferredTrainingLocationSchema.parse({ city: "Kanpur", stateOrUT: "" }),
    ).toThrow();
    expect(() =>
      PreferredTrainingLocationSchema.parse({ city: "Kanpur", stateOrUT: "Invalid State" }),
    ).toThrow();

    const parsed = PreferredTrainingLocationSchema.parse({
      city: "  Kanpur  ",
      stateOrUT: "Uttar Pradesh",
    });
    expect(parsed.city).toBe("Kanpur");
    expect(parsed.stateOrUT).toBe("Uttar Pradesh");
  });

  // 4. State scoping happens BEFORE city/district alias matching
  it("scopes strictly by state BEFORE resolving city-to-district aliases", () => {
    // Phagwara is a Punjab alias -> MUST NOT resolve when state is Uttar Pradesh
    expect(resolveLocationAliasForState("Phagwara", "Uttar Pradesh")).toBeNull();
    expect(resolveLocationAliasForState("Phagwara", "Chandigarh")).toBeNull();

    // Kanpur is an Uttar Pradesh alias -> MUST NOT resolve when state is Punjab
    expect(resolveLocationAliasForState("Kanpur", "Punjab")).toBeNull();

    // Valid state-scoped aliases resolve cleanly
    const phagwaraPunjab = resolveLocationAliasForState("Phagwara", "Punjab");
    expect(phagwaraPunjab?.canonicalDistrict).toBe("Kapurthala");
    expect(phagwaraPunjab?.state).toBe("Punjab");
    expect(phagwaraPunjab?.isCityToDistrictAlias).toBe(true);

    const kanpurUp = resolveLocationAliasForState("Kanpur", "Uttar Pradesh");
    expect(kanpurUp?.canonicalDistrict).toBe("Kanpur Nagar");
    expect(kanpurUp?.state).toBe("Uttar Pradesh");
    expect(kanpurUp?.isCityToDistrictAlias).toBe(true);

    // Searching Phagwara in Uttar Pradesh returns 0 Punjab centres
    const wrongState = searchTrainingCentresByLocation({
      city: "Phagwara",
      stateOrUT: "Uttar Pradesh",
    });
    expect(wrongState.individualCentres).toHaveLength(0);
    expect(wrongState.districtAggregates).toHaveLength(0);
    expect(wrongState.statewideAggregate).toBeNull();
  });

  // 5. Phagwara maps only to Kapurthala district within Punjab
  it("resolves Phagwara, Punjab to PMKK JITM KAPURTHALA as a district-level historical match with zero inferred pins", () => {
    const res = searchTrainingCentresByLocation({
      city: "Phagwara",
      stateOrUT: "Punjab",
    });

    expect(res.searchLocation.city).toBe("Phagwara");
    expect(res.searchLocation.stateOrUT).toBe("Punjab");
    expect(res.searchLocation.matchedDistrict).toBe("Kapurthala");
    expect(res.searchLocation.matchedLocationType).toBe("city_to_district_alias");
    expect(res.searchLocation.appliedAlias?.isCityToDistrictAlias).toBe(true);

    expect(res.individualCentres).toHaveLength(1);
    expect(res.individualCentres[0]?.centreName).toBe("PMKK JITM KAPURTHALA");
    expect(res.individualCentres[0]?.trainingPartner).toBe("Jitm Skills Private Limited");
    expect(res.individualCentres[0]?.district).toBe("Kapurthala");
    expect(res.individualCentres[0]?.state).toBe("Punjab");
    expect(res.individualCentres[0]?.sourceDate).toBe("2024-12-31");
    expect(res.individualCentres[0]?.currentActiveStatus).toBe("unconfirmed");
    expect(res.individualCentres[0]?.currentBatchAvailability).toBe("unconfirmed");

    // Zero verified coordinates -> no map pins
    expect(res.mapReadyCentres).toHaveLength(0);

    // MSDE district aggregate kept separate
    expect(res.districtAggregates).toHaveLength(1);
    expect(res.districtAggregates[0]?.district).toBe("Kapurthala");
    expect(res.districtAggregates[0]?.pmkvy4CentreCount).toBe(7);

    // Cache key includes BOTH normalized state and normalized city
    expect(res.cacheKey).toBe("punjab::phagwara");
  });

  // 6. Kanpur, Uttar Pradesh NEVER returns Punjab records; MSDE Kanpur Nagar stays separate
  it("returns zero Punjab records for Kanpur, Uttar Pradesh and separates MSDE Kanpur Nagar district aggregate", () => {
    const res = searchTrainingCentresByLocation({
      city: "Kanpur",
      stateOrUT: "Uttar Pradesh",
    });

    expect(res.searchLocation.city).toBe("Kanpur");
    expect(res.searchLocation.stateOrUT).toBe("Uttar Pradesh");
    expect(res.searchLocation.matchedDistrict).toBe("Kanpur Nagar");
    expect(res.individualCentres).toHaveLength(0);
    expect(res.mapReadyCentres).toHaveLength(0);
    expect(res.statewideAggregate).toBeNull(); // Punjab PIB 619 NEVER shown for UP

    // Official MSDE 2026 district aggregate for Kanpur Nagar (59) appears separately
    expect(res.districtAggregates).toHaveLength(1);
    expect(res.districtAggregates[0]?.state).toBe("Uttar Pradesh");
    expect(res.districtAggregates[0]?.district).toBe("Kanpur Nagar");
    expect(res.districtAggregates[0]?.pmkvy4CentreCount).toBe(59);
    expect(res.districtAggregates[0]?.sourceDate).toBe("2026-03-16");
    expect(res.cacheKey).toBe("uttar pradesh::kanpur");
  });

  // Cross-state matrix: Ludhiana, Jalandhar, Amritsar, Patiala, Kapurthala, Chandigarh
  it("filters Punjab districts strictly and handles Chandigarh without Punjab fallback", () => {
    const ludhiana = searchTrainingCentresByLocation({ city: "Ludhiana", stateOrUT: "Punjab" });
    expect(ludhiana.individualCentres.length).toBeGreaterThan(0);
    expect(ludhiana.individualCentres.every((c) => c.district === "Ludhiana")).toBe(true);
    expect(ludhiana.districtAggregates[0]?.district).toBe("Ludhiana");
    expect(ludhiana.districtAggregates[0]?.pmkvy4CentreCount).toBe(57);

    const jalandhar = searchTrainingCentresByLocation({ city: "Jalandhar", stateOrUT: "Punjab" });
    expect(jalandhar.individualCentres.length).toBeGreaterThan(0);
    expect(jalandhar.individualCentres.every((c) => c.district === "Jalandhar")).toBe(true);

    const amritsar = searchTrainingCentresByLocation({ city: "Amritsar", stateOrUT: "Punjab" });
    expect(amritsar.individualCentres.length).toBeGreaterThan(0);
    expect(amritsar.individualCentres.every((c) => c.district === "Amritsar")).toBe(true);

    const patiala = searchTrainingCentresByLocation({ city: "Patiala", stateOrUT: "Punjab" });
    expect(patiala.individualCentres.length).toBeGreaterThan(0);
    expect(patiala.individualCentres.every((c) => c.district === "Patiala")).toBe(true);

    const kapurthala = searchTrainingCentresByLocation({ city: "Kapurthala", stateOrUT: "Punjab" });
    expect(kapurthala.individualCentres.every((c) => c.district === "Kapurthala")).toBe(true);

    const chandigarh = searchTrainingCentresByLocation({
      city: "Chandigarh",
      stateOrUT: "Chandigarh",
    });
    expect(chandigarh.individualCentres).toHaveLength(0); // Never falls back to Punjab!
    expect(chandigarh.statewideAggregate).toBeNull();
    expect(chandigarh.districtAggregates).toHaveLength(1);
    expect(chandigarh.districtAggregates[0]?.state).toBe("Chandigarh");
    expect(chandigarh.districtAggregates[0]?.district).toBe("Chandigarh");
    expect(chandigarh.districtAggregates[0]?.pmkvy4CentreCount).toBe(10);
  });

  // 7. Unknown location and empty queries NEVER return all 22 Punjab records
  it("never returns all 22 Punjab records for unknown locations or empty queries", () => {
    const dir = getTrainingCentreDirectory();

    expect(matchCentresByLocation(dir.centres, "").matches).toHaveLength(0);
    expect(matchCentresByLocation(dir.centres, "   ").matches).toHaveLength(0);
    expect(matchCentresByLocation(dir.centres, "Punjab").matches).toHaveLength(0);
    expect(matchCentresByLocation(dir.centres, "Kanpur, Uttar Pradesh").matches).toHaveLength(0);

    expect(
      matchCentresByStateAndCity(dir.centres, { city: "", stateOrUT: "Punjab" }).matches,
    ).toHaveLength(0);
    expect(
      matchCentresByStateAndCity(dir.centres, { city: "Ludhiana", stateOrUT: "" }).matches,
    ).toHaveLength(0);

    const unknownUp = searchTrainingCentresByLocation({
      city: "Unknownville",
      stateOrUT: "Uttar Pradesh",
    });
    expect(unknownUp.individualCentres).toHaveLength(0);
    expect(unknownUp.districtAggregates).toHaveLength(0);
    expect(unknownUp.statewideAggregate).toBeNull();

    const unknownPb = searchTrainingCentresByLocation({
      city: "Unknownville",
      stateOrUT: "Punjab",
    });
    expect(unknownPb.individualCentres).toHaveLength(0);
    expect(unknownPb.districtAggregates).toHaveLength(0);
  });

  // Normalization preserves user-entered city & state while enriching district metadata
  it("preserves original user-entered city/state while enriching normalized fields", () => {
    const dir = getTrainingCentreDirectory();
    const enrichedKanpur = normalizePreferredTrainingLocation(
      { city: "Kanpur", stateOrUT: "Uttar Pradesh" },
      dir.officialDistrictAggregateCounts2026.rows,
    );
    expect(enrichedKanpur.city).toBe("Kanpur");
    expect(enrichedKanpur.stateOrUT).toBe("Uttar Pradesh");
    expect(enrichedKanpur.normalizedCity).toBe("kanpur");
    expect(enrichedKanpur.normalizedDistrict).toBe("Kanpur Nagar");
    expect(enrichedKanpur.normalizedState).toBe("Uttar Pradesh");
    expect(enrichedKanpur.matchedLocationType).toBe("city_to_district_alias");

    const aggMatches = matchDistrictAggregatesByStateAndCity(
      dir.officialDistrictAggregateCounts2026.rows,
      { city: "Kanpur", stateOrUT: "Uttar Pradesh" },
    );
    expect(aggMatches.matches).toHaveLength(1);
    expect(aggMatches.matches[0]?.district).toBe("Kanpur Nagar");
  });

  // 14, 15, 19: Structural UI invariants (collapsed by default, no internal source IDs leaked)
  it("keeps breakdown, other qualifications, and sources collapsed by default and never renders internal source IDs", () => {
    const skillMapSource = fs.readFileSync(
      path.join(process.cwd(), "src/app/skill-map/page.tsx"),
      "utf8",
    );
    const comparisonCardSource = fs.readFileSync(
      path.join(process.cwd(), "src/components/analysis/comparison-card.tsx"),
      "utf8",
    );
    const sourcesPanelSource = fs.readFileSync(
      path.join(process.cwd(), "src/components/analysis/sources-panel.tsx"),
      "utf8",
    );
    const analyzeSource = fs.readFileSync(
      path.join(process.cwd(), "src/app/analyze/page.tsx"),
      "utf8",
    );

    // Breakdown, other qualifications, and sources panel are collapsed by default on /skill-map
    expect(skillMapSource).toContain("const [breakdownOpen, setBreakdownOpen] = useState(false)");
    expect(skillMapSource).toContain("const [otherQualsOpen, setOtherQualsOpen] = useState(false)");
    expect(skillMapSource).toContain("defaultOpen={false}");

    // ComparisonCard defaults to collapsed
    expect(comparisonCardSource).toContain("useState(forceExpanded)");
    expect(comparisonCardSource).toContain("forceExpanded = false");

    // SourcesPanel defaults to collapsed and never renders src.sourceRefId in visible JSX
    expect(sourcesPanelSource).toContain("defaultOpen = false");
    expect(sourcesPanelSource).not.toContain("{src.sourceRefId}");

    // /analyze requires preferredCity & preferredState with no hardcoded Punjab default
    expect(analyzeSource).toContain('const [preferredState, setPreferredState] = useState("")');
    expect(analyzeSource).toContain("disabled={busy || !isLocationValid}");
    expect(analyzeSource).not.toContain("<ComparisonCard");
    expect(analyzeSource).not.toContain("<RecommendationCard");
  });
});
