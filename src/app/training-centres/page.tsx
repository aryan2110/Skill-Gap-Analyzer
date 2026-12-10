"use client";

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  ArrowUpRight,
  BarChart3,
  Building2,
  ChevronDown,
  ChevronUp,
  Compass,
  ExternalLink,
  History,
  Info,
  MapPin,
  Search,
} from "lucide-react";
import type {
  CourseRecommendationResult,
  PreferredTrainingLocationRecord,
  SearchResearchResult,
  TargetRequirements,
} from "@/lib/ai/schemas";
import type {
  PunjabStatewideAggregate2026,
  VerifiedTrainingCentreRecord,
} from "@/lib/catalogues/schemas";
import type { CentreDiscoveryResponse } from "@/lib/centres/discovery-schema";
import {
  INDIAN_STATES_AND_UTS,
  isValidIndianStateOrUT,
  normalizeStateName,
  type DistrictAliasMatch,
  type MatchedLocationType,
} from "@/lib/catalogues/location-aliases";
import { AppSidebarShell } from "@/components/layout/app-sidebar-shell";
import {
  AuditedDirectorySection,
  type AuditedDirectoryPayload,
} from "@/components/centres/audited-directory-section";
import { PublicDiscoverySection } from "@/components/centres/public-discovery-section";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface ReportDetail {
  id: string;
  targetRequirements: TargetRequirements;
  preferredTrainingLocation?: PreferredTrainingLocationRecord | null;
  researchResult?: SearchResearchResult;
  recommendationResult?: CourseRecommendationResult;
}

interface DistrictAggregateRow {
  state: string;
  district: string;
  pmkvy4CentreCount: number;
  sourceDate: string;
  sourceTitle: string;
  sourceUrl: string;
  sourceAuthority: string;
  caveat: string;
}

interface CentreSearchApiResponse {
  searchLocation: {
    city: string;
    stateOrUT: string;
    normalizedCity: string;
    normalizedState: string;
    matchedDistrict: string | null;
    matchedLocationType: MatchedLocationType;
    appliedAlias: DistrictAliasMatch | null;
  };
  cacheKey: string;
  individualCentres: VerifiedTrainingCentreRecord[];
  mapReadyCentres: VerifiedTrainingCentreRecord[];
  districtAggregates: DistrictAggregateRow[];
  statewideAggregate: PunjabStatewideAggregate2026 | null;
  auditedDirectory?: AuditedDirectoryPayload | null;
  officialPortalLinks: {
    skillIndiaDigitalCentres: string;
    msdeDistrictPdf2026: string;
    rajyaSabhaPunjabPmkk2024?: string;
    pibPunjabAggregate2026?: string;
  };
  directoryCoverageNote: string;
  suggestedCitiesByState?: Record<string, string[]>;
  historicalSchemeStats2020?: HistoricalSchemeStats2020;
  stateWiseStats2025?: StateWiseStats2025;
}

interface SchemeMetric {
  value: number;
  rawDisplay: string;
}

interface HistoricalSchemeStats2020 {
  snapshotDate: string;
  qualificationsAndCaveats: string[];
  components: {
    rpl: {
      label: string;
      metrics: {
        trainingCentresRegistered: SchemeMetric;
        trainingPartnersRegistered: SchemeMetric;
        jobRoles: SchemeMetric;
        enrolledCandidates: SchemeMetric;
        ongoingTraining: SchemeMetric;
        trainedCandidates: SchemeMetric;
        assessedCandidates: SchemeMetric;
        passedCandidates: SchemeMetric;
      };
    };
    stt: {
      label: string;
      metrics: {
        trainingCentresRegistered: SchemeMetric;
        trainingPartnersRegistered: SchemeMetric;
        jobRoles: SchemeMetric;
        enrolledCandidates: SchemeMetric;
        ongoingTraining: SchemeMetric;
        trainedCandidates: SchemeMetric;
        assessedCandidates: SchemeMetric;
        passedCandidates: SchemeMetric;
        totalPlaced: SchemeMetric;
        placementPercentage: SchemeMetric;
      };
    };
    specialProjects: {
      label: string;
      metrics: {
        trainingCentresRegistered: SchemeMetric;
        implementingAgenciesSPIAs: SchemeMetric;
        jobRoles: SchemeMetric;
        enrolledCandidates: SchemeMetric;
        ongoingTraining: SchemeMetric;
        trainedCandidates: SchemeMetric;
        assessedCandidates: SchemeMetric;
        passedCandidates: SchemeMetric;
        totalPlaced: SchemeMetric;
        placementPercentage: SchemeMetric;
      };
    };
  };
}

interface StateWiseStats2025 {
  separatePmkvyCentreClaim: {
    reportedCount: number;
    claimDescription: string;
    sourceDate: string;
    verificationStatus: string;
    caveat: string;
  };
  combinedMultiSchemeStateTable: {
    sourceDate: string;
    verificationStatus: string;
    includedInstitutionTypes: string[];
    stateRowCount: number;
    declaredGrandTotal: number;
    calculatedRowSum: number;
    discrepancy: number;
    caveats: string[];
    rows: Array<{ stateOrUt: string; reportedCount: number }>;
  };
}

function TrainingCentresContent() {
  const searchParams = useSearchParams();
  const requestedReportId = searchParams.get("reportId");
  const initialCityParam = (searchParams.get("city") ?? "").trim();
  const initialStateParam = normalizeStateName(searchParams.get("state") ?? "") ?? "";

  const requestSeqRef = useRef(0);
  const abortControllerRef = useRef<AbortController | null>(null);
  const discoveryAbortRef = useRef<AbortController | null>(null);
  const discoverySeqRef = useRef(0);

  const [report, setReport] = useState<ReportDetail | null>(null);
  const [cityInput, setCityInput] = useState(initialCityParam);
  const [stateInput, setStateInput] = useState(initialStateParam);
  const [validationError, setValidationError] = useState<string | null>(null);

  const [suggestedCitiesByState, setSuggestedCitiesByState] = useState<Record<string, string[]>>(
    {},
  );
  const [historicalStats2020, setHistoricalStats2020] =
    useState<HistoricalSchemeStats2020 | null>(null);
  const [stateStats2025, setStateStats2025] = useState<StateWiseStats2025 | null>(null);

  const [searchResult, setSearchResult] = useState<CentreSearchApiResponse | null>(null);
  const [selectedCentreId, setSelectedCentreId] = useState<string | null>(null);
  const [directoryFilterLoading, setDirectoryFilterLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Explicit on-demand public discovery state (NEVER auto-triggered; cleared on location change)
  const [discoveryResult, setDiscoveryResult] = useState<CentreDiscoveryResponse | null>(null);
  const [discovering, setDiscovering] = useState(false);
  const [discoveryError, setDiscoveryError] = useState<string | null>(null);

  // Collapsible archival/contextual sections (collapsed by default)
  const [snapshotOpen, setSnapshotOpen] = useState(false);
  const [snapshotTab, setSnapshotTab] = useState<"rpl" | "stt" | "specialProjects">("rpl");
  const [contextStatsOpen, setContextStatsOpen] = useState(false);

  const executeLocationSearch = useCallback(
    async (city: string, stateOrUT: string, reportIdForContext?: string | null) => {
      const trimmedCity = city.trim();
      const canonicalState = normalizeStateName(stateOrUT);

      if (!trimmedCity && !canonicalState) {
        setValidationError("Please enter a city or district and select a State or Union Territory.");
        return;
      }
      if (!trimmedCity) {
        setValidationError("Please enter a city or district name.");
        return;
      }
      if (!canonicalState || !isValidIndianStateOrUT(canonicalState)) {
        setValidationError("Please select a valid Indian State or Union Territory.");
        return;
      }

      setValidationError(null);
      setError(null);

      // Immediately clear stale previous results, selection, AND previous public discovery results
      setSearchResult(null);
      setSelectedCentreId(null);
      setDiscoveryResult(null);
      setDiscoveryError(null);
      setDiscovering(false);
      if (discoveryAbortRef.current) {
        discoveryAbortRef.current.abort();
      }
      discoverySeqRef.current += 1;
      setSearching(true);

      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      const controller = new AbortController();
      abortControllerRef.current = controller;
      const reqId = ++requestSeqRef.current;

      try {
        const params = new URLSearchParams({
          city: trimmedCity,
          state: canonicalState,
        });
        if (reportIdForContext) {
          params.set("reportId", reportIdForContext);
        }

        const res = await fetch(`/api/catalogues/centres?${params.toString()}`, {
          cache: "no-store",
          signal: controller.signal,
        });
        const json = await res.json();

        if (reqId !== requestSeqRef.current) return;

        if (!res.ok) {
          setError(json.error?.message ?? "Could not search training centres for this location.");
          return;
        }

        setSearchResult(json as CentreSearchApiResponse);
        if (json.suggestedCitiesByState) {
          setSuggestedCitiesByState(json.suggestedCitiesByState);
        }
        if (json.historicalSchemeStats2020) {
          setHistoricalStats2020(json.historicalSchemeStats2020);
        }
        if (json.stateWiseStats2025) {
          setStateStats2025(json.stateWiseStats2025);
        }
        const firstCentre = (json.individualCentres as VerifiedTrainingCentreRecord[])?.[0] ?? null;
        setSelectedCentreId(firstCentre ? firstCentre.centreId : null);
      } catch (err) {
        if ((err as Error)?.name === "AbortError") return;
        if (reqId === requestSeqRef.current) {
          setError("Could not search training centre records right now.");
        }
      } finally {
        if (reqId === requestSeqRef.current) {
          setSearching(false);
        }
      }
    },
    [],
  );

  useEffect(() => {
    let active = true;
    async function init() {
      setInitialLoading(true);
      setError(null);
      try {
        await fetch("/api/session", { method: "POST" });

        const [metaRes, reportsRes] = await Promise.all([
          fetch("/api/catalogues/centres?meta=1", { cache: "no-store" }),
          fetch("/api/reports", { cache: "no-store" }),
        ]);

        if (metaRes.ok) {
          const metaJson = await metaRes.json();
          if (active) {
            setSuggestedCitiesByState(metaJson.suggestedCitiesByState ?? {});
            setHistoricalStats2020(metaJson.historicalSchemeStats2020 ?? null);
            setStateStats2025(metaJson.stateWiseStats2025 ?? null);
          }
        }

        let loadedReport: ReportDetail | null = null;
        if (reportsRes.ok) {
          const reportsJson = await reportsRes.json();
          const targetId = requestedReportId ?? reportsJson.reports?.[0]?.id ?? null;
          if (targetId) {
            const detailRes = await fetch(`/api/reports/${targetId}`, { cache: "no-store" });
            if (detailRes.ok) {
              const detailJson = await detailRes.json();
              loadedReport = detailJson.report ?? null;
              if (active) setReport(loadedReport);
            }
          }
        }

        if (!active) return;

        // Priority 1: Explicit city & state query parameters
        if (initialCityParam && initialStateParam) {
          setCityInput(initialCityParam);
          setStateInput(initialStateParam);
          await executeLocationSearch(
            initialCityParam,
            initialStateParam,
            loadedReport?.id ?? null,
          );
          return;
        }

        // Priority 2: Report's saved preferredTrainingLocation (prefill and search strictly for that location)
        const savedLoc = loadedReport?.preferredTrainingLocation;
        const normalizedSavedState = savedLoc?.stateOrUT
          ? normalizeStateName(savedLoc.stateOrUT)
          : null;
        if (savedLoc?.city?.trim() && normalizedSavedState) {
          setCityInput(savedLoc.city.trim());
          setStateInput(normalizedSavedState);
          await executeLocationSearch(
            savedLoc.city.trim(),
            normalizedSavedState,
            loadedReport?.id ?? null,
          );
          return;
        }

        // Priority 3: No saved location (no report, or legacy report without location)
        // NEVER silently default to Punjab — keep inputs blank and prompt user.
        setSearchResult(null);
        setSelectedCentreId(null);
      } catch {
        if (active) setError("Could not initialize training centre search.");
      } finally {
        if (active) setInitialLoading(false);
      }
    }
    init();
    return () => {
      active = false;
      abortControllerRef.current?.abort();
      discoveryAbortRef.current?.abort();
    };
  }, [requestedReportId, initialCityParam, initialStateParam, executeLocationSearch]);

  const primaryPmkvyCourseContext = useMemo(() => {
    const firstRec = report?.recommendationResult?.recommendations?.find(
      (r) => r.recommendationType === "pmkvy_association_confirmed",
    );
    if (!firstRec) return "";
    const fact = report?.researchResult?.records?.find(
      (rec) => rec.sourceRecordId === firstRec.sourceRecordId,
    );
    return fact?.officialTitle ?? "";
  }, [report]);

  async function handleTriggerPublicDiscovery() {
    if (!searchLoc || discovering) return;

    setDiscoveryError(null);
    setDiscovering(true);

    if (discoveryAbortRef.current) {
      discoveryAbortRef.current.abort();
    }
    const controller = new AbortController();
    discoveryAbortRef.current = controller;
    const seq = ++discoverySeqRef.current;

    try {
      const res = await fetch("/api/centres/discover", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        signal: controller.signal,
        body: JSON.stringify({
          city: searchLoc.city,
          district: searchLoc.matchedDistrict ?? searchLoc.city,
          stateOrUT: searchLoc.stateOrUT,
          occupation: report?.targetRequirements?.targetTitle ?? "",
          pmkvyCourseContext: primaryPmkvyCourseContext,
          reportId: report?.id,
        }),
      });
      const json = await res.json();
      if (seq !== discoverySeqRef.current) return;

      if (!res.ok) {
        setDiscoveryError(
          json.error?.message ??
            "Additional public-source discovery could not be completed. Your existing local data has been preserved.",
        );
        return;
      }

      setDiscoveryResult(json.discovery as CentreDiscoveryResponse);
    } catch (err) {
      if ((err as Error)?.name === "AbortError") return;
      if (seq === discoverySeqRef.current) {
        setDiscoveryError(
          "Additional public-source discovery could not be completed right now. Your existing local directory and district aggregate data remain available.",
        );
      }
    } finally {
      if (seq === discoverySeqRef.current) {
        setDiscovering(false);
      }
    }
  }

  const handleAuditedDirectoryQuery = useCallback(
    async (opts: { q?: string; partner?: string; page?: number }) => {
      if (!searchResult?.auditedDirectory) return;
      const loc = searchResult.auditedDirectory.location;
      setDirectoryFilterLoading(true);
      try {
        const params = new URLSearchParams({
          city: loc.requestedCity,
          state: loc.canonicalState,
          page: String(opts.page ?? 1),
          pageSize: "20",
        });
        if (opts.q) params.set("q", opts.q);
        if (opts.partner) params.set("partner", opts.partner);

        const res = await fetch(`/api/centres/search?${params.toString()}`, {
          cache: "no-store",
        });
        if (!res.ok) return;
        const json = (await res.json()) as AuditedDirectoryPayload;
        setSearchResult((prev) =>
          prev
            ? {
                ...prev,
                auditedDirectory: json,
              }
            : prev,
        );
      } finally {
        setDirectoryFilterLoading(false);
      }
    },
    [searchResult],
  );

  const suggestedCitiesForSelectedState = useMemo(() => {
    if (!stateInput) return [];
    return suggestedCitiesByState[stateInput] ?? [];
  }, [suggestedCitiesByState, stateInput]);

  const individualCentres = searchResult?.individualCentres ?? [];
  const districtAggregates = searchResult?.districtAggregates ?? [];
  const mapReadyCentres = searchResult?.mapReadyCentres ?? [];
  const statewideAggregate = searchResult?.statewideAggregate ?? null;
  const searchLoc = searchResult?.searchLocation ?? null;

  const activeCentre =
    individualCentres.find((c) => c.centreId === selectedCentreId) ??
    individualCentres[0] ??
    null;

  const googleMapsSearchUrl = useMemo(() => {
    if (!searchLoc) return "https://www.google.com/maps/search/?api=1&query=PMKVY+training+centre";
    const q = `PMKVY training centre in ${searchLoc.city}, ${searchLoc.stateOrUT}`;
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
  }, [searchLoc]);

  const canSubmitSearch = cityInput.trim().length > 0 && isValidIndianStateOrUT(stateInput);

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    executeLocationSearch(cityInput, stateInput, report?.id ?? null);
  }

  return (
    <AppSidebarShell activeSection="centres">
      <div className="space-y-8">
        {/* Header & Mandatory Location Search Bar */}
        <div className="space-y-5 border-b border-[var(--marg-border)] pb-6">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-[var(--marg-text)] sm:text-4xl">
              Training Centres
            </h1>
            <p className="mt-2 text-sm text-[var(--marg-text-muted)]">
              Location-scoped lookup across MARG&apos;s audited PMKVY 4.0 training centre
              directory (4,029 records), curated historical PMKK listings, and official MSDE
              district-level aggregates
              {report?.targetRequirements?.targetTitle
                ? ` · Target role: ${report.targetRequirements.targetTitle}`
                : ""}
              .
            </p>
          </div>

          <form
            onSubmit={handleSearchSubmit}
            className="grid gap-3 rounded-lg border border-[var(--marg-border)] bg-[var(--marg-surface)] p-4 sm:grid-cols-12 sm:items-end"
          >
            <div className="space-y-1.5 sm:col-span-5">
              <label
                htmlFor="centres-city-input"
                className="block text-xs font-medium text-[var(--marg-text)]"
              >
                City / District <span className="text-red-600">*</span>
              </label>
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--marg-text-muted)]"
                  aria-hidden="true"
                />
                <Input
                  id="centres-city-input"
                  list="centres-city-suggestions"
                  aria-label="Preferred city or district"
                  value={cityInput}
                  onChange={(e) => {
                    setCityInput(e.target.value);
                    if (validationError) setValidationError(null);
                  }}
                  placeholder="e.g., Kanpur, Phagwara, Ludhiana, Chandigarh"
                  className="pl-9"
                />
                <datalist id="centres-city-suggestions">
                  {suggestedCitiesForSelectedState.map((suggestion) => (
                    <option key={suggestion} value={suggestion} />
                  ))}
                </datalist>
              </div>
            </div>

            <div className="space-y-1.5 sm:col-span-4">
              <label
                htmlFor="centres-state-select"
                className="block text-xs font-medium text-[var(--marg-text)]"
              >
                State / Union Territory <span className="text-red-600">*</span>
              </label>
              <select
                id="centres-state-select"
                aria-label="State or Union Territory"
                value={stateInput}
                onChange={(e) => {
                  setStateInput(e.target.value);
                  if (validationError) setValidationError(null);
                }}
                className="h-10 w-full rounded-md border border-[var(--marg-border)] bg-[var(--marg-bg)] px-3 text-sm text-[var(--marg-text)]"
              >
                <option value="">Select State / Union Territory</option>
                {INDIAN_STATES_AND_UTS.map((stateName) => (
                  <option key={stateName} value={stateName}>
                    {stateName}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-3">
              <Button
                type="submit"
                disabled={searching || !canSubmitSearch}
                className="h-10 w-full"
              >
                <Search className="h-4 w-4" aria-hidden="true" />
                <span>{searching ? "Searching..." : "Search Centres"}</span>
              </Button>
            </div>

            {validationError && (
              <p className="text-xs font-medium text-red-600 sm:col-span-12" role="alert">
                {validationError}
              </p>
            )}
          </form>
        </div>

        {error && <Alert variant="error">{error}</Alert>}

        {initialLoading || searching ? (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="h-64 animate-pulse rounded-lg border border-[var(--marg-border)] bg-[var(--marg-surface)] lg:col-span-7" />
            <div className="h-64 animate-pulse rounded-lg border border-[var(--marg-border)] bg-[var(--marg-surface)] lg:col-span-5" />
          </div>
        ) : !searchResult || !searchLoc ? (
          /* Prompt required location when no report or legacy report has no preferred location */
          <section
            aria-label="Location required"
            className="rounded-lg border border-[var(--marg-border)] bg-[var(--marg-surface)] p-7 sm:p-9 space-y-4"
          >
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--marg-text-muted)]">
              <MapPin className="h-4 w-4 text-[var(--marg-forest)] dark:text-[var(--marg-lime)]" />
              <span>PREFERRED LOCATION REQUIRED</span>
            </div>
            <h2 className="text-xl font-semibold text-[var(--marg-text)]">
              Enter your city/district and state to look up local training centre data
            </h2>
            <p className="max-w-2xl text-sm leading-relaxed text-[var(--marg-text-muted)]">
              {report
                ? "This older analysis report does not have a saved preferred training location. Enter both your city/district and State/UT above to view location-scoped results."
                : "Select both your city/district and State/Union Territory above. MARG strictly scopes results to your selected location and never shows unrelated states."}
            </p>
            <div className="pt-2">
              <Button asChild size="sm" variant="outline">
                <a
                  href="https://www.skillindiadigital.gov.in/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span>Check live PMKVY batches on Skill India Digital Hub</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </Button>
            </div>
          </section>
        ) : (
          <div className="space-y-6">
            {/* Explicit Active Search Location Summary Banner */}
            <section
              aria-label="Active search location summary"
              data-testid="search-location-summary"
              className="rounded-lg border border-[var(--marg-border)] bg-[var(--marg-surface)] p-4 sm:p-5 space-y-2.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                  <span>
                    <span className="text-[var(--marg-text-muted)]">Search location: </span>
                    <strong className="font-semibold text-[var(--marg-text)]">
                      {searchLoc.city}, {searchLoc.stateOrUT}
                    </strong>
                  </span>
                  {searchLoc.matchedDistrict && (
                    <>
                      <span className="text-[var(--marg-text-muted)]">·</span>
                      <span>
                        <span className="text-[var(--marg-text-muted)]">Matched district: </span>
                        <strong className="font-semibold text-[var(--marg-text)]">
                          {searchLoc.matchedDistrict}
                        </strong>
                      </span>
                    </>
                  )}
                </div>

                <Badge variant={individualCentres.length > 0 ? "evidenced" : "unknown"}>
                  {individualCentres.length > 0
                    ? searchLoc.appliedAlias?.isCityToDistrictAlias
                      ? "District-level historical listing"
                      : "Historical local PMKK listing"
                    : districtAggregates.length > 0
                      ? "District-level PMKVY 4.0 aggregate only"
                      : "No local record found"}
                </Badge>
              </div>

              {searchLoc.appliedAlias && (
                <p className="text-xs leading-relaxed text-[var(--marg-text-muted)]">
                  <strong className="font-medium text-[var(--marg-text)]">Result type: </strong>
                  {individualCentres.length > 0 && searchLoc.appliedAlias.isCityToDistrictAlias
                    ? "District-level historical listing. "
                    : ""}
                  {searchLoc.appliedAlias.explanation}
                </p>
              )}
            </section>

            {/* Main Two-Column Results Layout */}
            <div className="grid gap-6 lg:grid-cols-12">
              {/* Left Column: Audited PMKVY Directory + Historical PMKK + Public Discovery + MSDE Aggregates */}
              <div className="space-y-6 lg:col-span-7">
                {searchResult.auditedDirectory && (
                  <AuditedDirectorySection
                    key={`${searchResult.auditedDirectory.location.canonicalState}::${searchResult.auditedDirectory.location.requestedCity}`}
                    directory={searchResult.auditedDirectory}
                    loading={directoryFilterLoading}
                    onSelectSuggestedDistrict={(district) => {
                      setCityInput(district);
                      executeLocationSearch(
                        district,
                        searchResult.auditedDirectory!.location.canonicalState,
                        report?.id ?? null,
                      );
                    }}
                    onFilterChange={({ q, partner }) => {
                      handleAuditedDirectoryQuery({ q, partner, page: 1 });
                    }}
                    onPageChange={(nextPage) => {
                      handleAuditedDirectoryQuery({
                        q: searchResult.auditedDirectory?.filters.q ?? "",
                        partner: searchResult.auditedDirectory?.filters.partner ?? "",
                        page: nextPage,
                      });
                    }}
                  />
                )}

                {/* SECTION A: Individual PMKK / Centre Listings (Rajya Sabha Historical) */}
                <section
                  aria-label="Individual PMKK centre records"
                  className="space-y-3 border-t border-[var(--marg-border)] pt-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="text-base font-semibold text-[var(--marg-text)]">
                        Individual PMKK / Training Centre Listings
                      </h2>
                      <p className="text-xs text-[var(--marg-text-muted)]">
                        Showing {individualCentres.length} matching{" "}
                        {individualCentres.length === 1 ? "record" : "records"} for{" "}
                        {searchLoc.city}, {searchLoc.stateOrUT}
                      </p>
                    </div>
                    <Badge variant="unknown">Active status &amp; batches unconfirmed</Badge>
                  </div>

                  {individualCentres.length === 0 ? (
                    <div
                      data-testid="no-individual-centres"
                      className="rounded-lg border border-[var(--marg-border)] bg-[var(--marg-surface)] p-6 space-y-4"
                    >
                      <div className="flex items-center justify-between">
                        <Building2
                          className="h-5 w-5 text-[var(--marg-text-muted)]"
                          aria-hidden="true"
                        />
                        <Badge variant="unknown">No verified local individual record</Badge>
                      </div>

                      <div className="space-y-1.5">
                        <h3 className="text-base font-semibold text-[var(--marg-text)]">
                          No verified individual PMKVY centre listing in MARG&apos;s local directory
                          for {searchLoc.city}, {searchLoc.stateOrUT}
                        </h3>
                        <p className="text-xs leading-relaxed text-[var(--marg-text-muted)]">
                          MARG&apos;s current local individual PMKK directory only contains 22
                          historical Punjab PMKK records (as of 31 December 2024).{" "}
                          {districtAggregates.length > 0
                            ? "Official district-level aggregate counts for your location are shown separately below."
                            : "No local individual or district-level record matched this query."}
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-2.5 pt-1">
                        <Button asChild size="sm">
                          <a
                            href="https://www.skillindiadigital.gov.in/"
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <span>Check live PMKVY batches on Skill India Digital Hub</span>
                            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                          </a>
                        </Button>
                        <Button asChild variant="outline" size="sm">
                          <a
                            href={googleMapsSearchUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <span>External search results — not verified PMKVY centres</span>
                            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                          </a>
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2.5" data-testid="individual-centres-list">
                      {individualCentres.map((centre) => {
                        const isSelected = centre.centreId === activeCentre?.centreId;
                        return (
                          <button
                            key={centre.centreId}
                            type="button"
                            onClick={() => setSelectedCentreId(centre.centreId)}
                            className={cn(
                              "flex w-full items-start justify-between gap-4 rounded-md border p-4 text-left transition-colors cursor-pointer",
                              isSelected
                                ? "border-[var(--marg-forest)] bg-[var(--marg-soft-green)]"
                                : "border-[var(--marg-border)] bg-[var(--marg-surface)] hover:bg-[var(--marg-surface-2)]",
                            )}
                          >
                            <div className="min-w-0 flex-1 space-y-1.5">
                              <div className="flex flex-wrap items-center gap-2">
                                <p className="text-sm font-semibold text-[var(--marg-text)]">
                                  {centre.centreName}
                                </p>
                                <Badge variant="unknown" className="text-[10px]">
                                  {searchLoc.appliedAlias?.isCityToDistrictAlias
                                    ? "District-level historical match"
                                    : "Historical listing · 31 Dec 2024"}
                                </Badge>
                              </div>

                              {centre.trainingPartner && (
                                <p className="text-xs text-[var(--marg-text-muted)]">
                                  Training Partner:{" "}
                                  <span className="font-medium text-[var(--marg-text)]">
                                    {centre.trainingPartner}
                                  </span>
                                </p>
                              )}

                              <p className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[var(--marg-text-muted)]">
                                <span className="inline-flex items-center gap-1">
                                  <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
                                  <span>
                                    District: {centre.district}, {centre.state}
                                  </span>
                                </span>
                                <span>·</span>
                                <span>{centre.scheme}</span>
                                <span>·</span>
                                <span>Listed 31 Dec 2024</span>
                              </p>

                              {searchLoc.appliedAlias?.isCityToDistrictAlias && (
                                <p className="text-[11px] text-[var(--marg-forest)] dark:text-[var(--marg-lime)]">
                                  {centre.district} district-level historical match (not a confirmed
                                  centre inside {searchLoc.city} city).
                                </p>
                              )}
                            </div>

                            <ArrowUpRight
                              className="mt-1 h-4 w-4 shrink-0 text-[var(--marg-text-muted)]"
                              aria-hidden="true"
                            />
                          </button>
                        );
                      })}
                    </div>
                  )}
                </section>

                {/* ON-DEMAND PUBLIC-SOURCE DISCOVERY (Explicit Student Action Only) */}
                <PublicDiscoverySection
                  city={searchLoc.city}
                  district={searchLoc.matchedDistrict ?? searchLoc.city}
                  stateOrUT={searchLoc.stateOrUT}
                  occupation={report?.targetRequirements?.targetTitle ?? null}
                  localIndividualCount={individualCentres.length}
                  discoveryResult={discoveryResult}
                  discovering={discovering}
                  discoveryError={discoveryError}
                  googleMapsSearchUrl={googleMapsSearchUrl}
                  onTriggerDiscovery={handleTriggerPublicDiscovery}
                />

                {/* SECTION D: Official District-Level PMKVY 4.0 Aggregate (MSDE 16 Mar 2026) */}
                <section
                  aria-label="District-level PMKVY 4.0 aggregate"
                  data-testid="district-aggregate-section"
                  className="space-y-3 border-t border-[var(--marg-border)] pt-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <BarChart3
                        className="h-4 w-4 text-[var(--marg-forest)] dark:text-[var(--marg-lime)]"
                        aria-hidden="true"
                      />
                      <h2 className="text-base font-semibold text-[var(--marg-text)]">
                        District-level PMKVY 4.0 aggregate
                      </h2>
                    </div>
                    <Badge variant="navy">Official MSDE Aggregate · 16 Mar 2026</Badge>
                  </div>

                  {districtAggregates.length > 0 ? (
                    <div className="space-y-2.5">
                      {districtAggregates.map((agg) => (
                        <div
                          key={`${agg.state}-${agg.district}`}
                          className="rounded-lg border border-[var(--marg-border)] bg-[var(--marg-surface)] p-4 sm:p-5 space-y-2.5"
                        >
                          <div className="flex items-start justify-between gap-4">
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-[var(--marg-text)]">
                                {agg.district}, {agg.state}
                              </p>
                              <p className="mt-0.5 text-xs text-[var(--marg-text-muted)]">
                                Official district aggregate count (NOT a named individual centre)
                              </p>
                            </div>
                            <div className="shrink-0 text-right">
                              <p className="text-2xl font-bold font-mono leading-none text-[var(--marg-forest)] dark:text-[var(--marg-lime)]">
                                {agg.pmkvy4CentreCount}
                              </p>
                              <p className="mt-1 text-[11px] text-[var(--marg-text-muted)]">
                                reported PMKVY 4.0 centres
                              </p>
                            </div>
                          </div>

                          <p className="text-xs leading-relaxed text-[var(--marg-text-muted)]">
                            {agg.caveat} A reported district count of {agg.pmkvy4CentreCount} does
                            not provide {agg.pmkvy4CentreCount} individual centre names.
                          </p>

                          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--marg-border)] pt-2.5 text-[11px] text-[var(--marg-text-muted)]">
                            <span>
                              Source: {agg.sourceAuthority} ({agg.sourceDate})
                            </span>
                            <a
                              href={agg.sourceUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 font-medium text-[var(--marg-forest)] hover:underline dark:text-[var(--marg-lime)]"
                            >
                              <span>Official MSDE PDF</span>
                              <ExternalLink className="h-3 w-3" aria-hidden="true" />
                            </a>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="rounded-lg border border-[var(--marg-border)] bg-[var(--marg-surface)] p-4 text-xs text-[var(--marg-text-muted)]">
                      No matching district row found in the official MSDE PMKVY 4.0 district
                      aggregate table (16 March 2026) for &ldquo;{searchLoc.city},{" "}
                      {searchLoc.stateOrUT}&rdquo;. Try entering the official district name or check
                      live centres directly on Skill India Digital Hub.
                    </div>
                  )}
                </section>
              </div>

              {/* Right Column: Selected Centre Details + Compact Map Notice + Prominent SIDH CTA */}
              <div className="space-y-4 lg:col-span-5">
                {activeCentre && (
                  <section
                    aria-label="Selected training centre details"
                    className="rounded-lg border border-[var(--marg-border)] bg-[var(--marg-surface)] p-5 space-y-3.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--marg-text-muted)]">
                        SELECTED RECORD
                      </span>
                      <Badge variant="unknown">
                        {searchLoc.appliedAlias?.isCityToDistrictAlias
                          ? "District-level historical match"
                          : "Official Historical Listing"}
                      </Badge>
                    </div>

                    <div>
                      <h2 className="text-lg font-semibold text-[var(--marg-text)]">
                        {activeCentre.centreName}
                      </h2>
                      {activeCentre.trainingPartner && (
                        <p className="mt-1 text-xs text-[var(--marg-text-muted)]">
                          Training partner:{" "}
                          <strong className="font-medium text-[var(--marg-text)]">
                            {activeCentre.trainingPartner}
                          </strong>
                        </p>
                      )}
                    </div>

                    <dl className="grid grid-cols-2 gap-3 border-t border-[var(--marg-border)] pt-3 text-xs">
                      <div>
                        <dt className="text-[var(--marg-text-muted)]">District / State</dt>
                        <dd className="mt-0.5 font-medium text-[var(--marg-text)]">
                          {activeCentre.district}, {activeCentre.state}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[var(--marg-text-muted)]">Scheme &amp; Type</dt>
                        <dd className="mt-0.5 font-medium text-[var(--marg-text)]">
                          {activeCentre.scheme} ({activeCentre.recordType})
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[var(--marg-text-muted)]">Listing Date</dt>
                        <dd className="mt-0.5 font-medium text-[var(--marg-text)]">
                          31 December 2024
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[var(--marg-text-muted)]">Active Status &amp; Batches</dt>
                        <dd className="mt-0.5 font-medium text-[var(--marg-text)]">
                          Unconfirmed locally
                        </dd>
                      </div>
                    </dl>

                    <p className="rounded border border-[var(--marg-border)] bg-[var(--marg-bg)] p-2.5 text-[11px] leading-relaxed text-[var(--marg-text-muted)]">
                      Course offerings, street address, map coordinates, and current active batches
                      are not stated in this historical parliamentary listing and must be confirmed
                      on Skill India Digital Hub.
                    </p>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
                      <a
                        href={activeCentre.officialSourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-[var(--marg-forest)] hover:underline dark:text-[var(--marg-lime)]"
                      >
                        <span>Rajya Sabha Q. 1560 PDF</span>
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${activeCentre.centreName} ${activeCentre.district} ${activeCentre.state}`)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[var(--marg-text-muted)] hover:text-[var(--marg-text)] hover:underline"
                      >
                        <span>External search results — not verified PMKVY centres</span>
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    </div>
                  </section>
                )}

                {/* Compact Map Presentation: Only render map if verified coordinates exist; otherwise compact explanatory panel when individual listings exist */}
                {mapReadyCentres.length > 0 ? (
                  <section
                    aria-label="Verified Coordinates Map"
                    className="rounded-lg border border-[var(--marg-border)] bg-[var(--marg-surface)] p-4 space-y-2"
                  >
                    <p className="text-xs font-semibold text-[var(--marg-text)]">
                      {mapReadyCentres.length} verified centre{" "}
                      {mapReadyCentres.length === 1 ? "coordinate" : "coordinates"}
                    </p>
                  </section>
                ) : individualCentres.length > 0 ? (
                  <section
                    aria-label="Map availability notice"
                    data-testid="map-unavailable-panel"
                    className="rounded-lg border border-[var(--marg-border)] bg-[var(--marg-surface)] p-4 space-y-1.5"
                  >
                    <div className="flex items-center gap-2 text-xs font-semibold text-[var(--marg-text)]">
                      <Compass
                        className="h-4 w-4 text-[var(--marg-text-muted)]"
                        aria-hidden="true"
                      />
                      <span>Map unavailable for these historical listings</span>
                    </div>
                    <p className="text-xs leading-relaxed text-[var(--marg-text-muted)]">
                      Verified street addresses and coordinates are not provided in the source
                      record.
                    </p>
                  </section>
                ) : null}

                {/* Prominent Official SIDH Live-Batch Action & NSDC Candidate Enrollment Guide */}
                <section className="rounded-lg bg-[#193D2E] p-5 text-[#FAF8F2] dark:border dark:border-[var(--marg-border)] dark:bg-[#203C2C] space-y-3">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#C9ED83]">
                    LIVE BATCHES &amp; ENROLMENT
                  </p>
                  <p className="text-xs leading-relaxed text-[#E5EED6]/90">
                    Current open batches, batch IDs, active training centres, and course-to-centre
                    mapping for{" "}
                    <strong>
                      {searchLoc.city}, {searchLoc.stateOrUT}
                    </strong>{" "}
                    must be confirmed directly on the official Skill India Digital Hub (SIDH) after
                    learner registration, login, and e-KYC.
                  </p>
                  <a
                    href="https://www.skillindiadigital.gov.in/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-10 w-full items-center justify-between rounded-md bg-[#C9ED83] px-4 text-xs font-semibold text-[#151713] transition-opacity hover:opacity-90"
                  >
                    <span>Check live PMKVY batches on Skill India Digital Hub</span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  </a>
                  <a
                    href="https://support.nsdcindia.org/portal/en/kb/articles/pmkvy-4-0-candidate-enrollment"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#C9ED83] hover:underline"
                  >
                    <span>NSDC PMKVY 4.0 Candidate Enrollment Guide (SIDH steps)</span>
                    <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                  </a>
                </section>

                {/* Punjab Statewide Aggregate Context Card — ONLY shown when the user explicitly searched Punjab */}
                {statewideAggregate && (
                  <section
                    aria-label="Punjab statewide PMKVY aggregate"
                    className="rounded-lg border border-[var(--marg-border)] bg-[var(--marg-surface)] p-4 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--marg-text)]">
                        <Info
                          className="h-3.5 w-3.5 text-[var(--marg-forest)] dark:text-[var(--marg-lime)]"
                          aria-hidden="true"
                        />
                        <span>Punjab Statewide Context</span>
                      </div>
                      <Badge variant="navy" className="text-[10px]">
                        Statewide Aggregate
                      </Badge>
                    </div>
                    <p className="text-sm font-semibold text-[var(--marg-text)]">
                      {statewideAggregate.displayLabel}
                    </p>
                    <p className="text-[11px] leading-relaxed text-[var(--marg-text-muted)]">
                      {statewideAggregate.caveat}
                    </p>
                    <a
                      href={statewideAggregate.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--marg-forest)] hover:underline dark:text-[var(--marg-lime)]"
                    >
                      <span>Official PIB Press Release (PRID 2289890)</span>
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  </section>
                )}
              </div>
            </div>
          </div>
        )}

        {/* COLLAPSIBLE HISTORICAL & CONTEXTUAL ARCHIVES (ALWAYS SEPARATE FROM LOCATION SEARCH) */}
        <div className="space-y-4 border-t border-[var(--marg-border)] pt-8">
          <div className="flex flex-wrap items-center gap-2">
            <History className="h-4 w-4 text-[var(--marg-text-muted)]" aria-hidden="true" />
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--marg-text-muted)]">
              HISTORICAL &amp; NATIONAL CONTEXTUAL ARCHIVES (SEPARATE FROM INDIVIDUAL CENTRES)
            </p>
          </div>

          {historicalStats2020 && (
            <section className="rounded-lg border border-[var(--marg-border)] bg-[var(--marg-surface)]">
              <button
                type="button"
                onClick={() => setSnapshotOpen((prev) => !prev)}
                aria-expanded={snapshotOpen}
                className="flex w-full items-center justify-between gap-4 p-4 sm:p-5 text-left cursor-pointer"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-sm font-semibold text-[var(--marg-text)] sm:text-base">
                      Historical PMKVY Scheme Snapshot — 20 October 2020
                    </h2>
                    <Badge variant="unknown">Historical Reference Only</Badge>
                  </div>
                  <p className="text-xs text-[var(--marg-text-muted)]">
                    Archival national PMKVY 2.0 dashboard snapshot across RPL, Short Term Training,
                    and Special Projects. Not currently active centres.
                  </p>
                </div>
                {snapshotOpen ? (
                  <ChevronUp className="h-4 w-4 shrink-0 text-[var(--marg-text-muted)]" />
                ) : (
                  <ChevronDown className="h-4 w-4 shrink-0 text-[var(--marg-text-muted)]" />
                )}
              </button>

              {snapshotOpen && (
                <div className="border-t border-[var(--marg-border)] p-5 space-y-5">
                  <div role="tablist" className="flex flex-wrap gap-2">
                    {(
                      [
                        { id: "rpl", label: "RPL" },
                        { id: "stt", label: "Short Term Training" },
                        { id: "specialProjects", label: "Special Projects" },
                      ] as const
                    ).map((tab) => (
                      <button
                        key={tab.id}
                        role="tab"
                        aria-selected={snapshotTab === tab.id}
                        type="button"
                        onClick={() => setSnapshotTab(tab.id)}
                        className={cn(
                          "rounded-md border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                          snapshotTab === tab.id
                            ? "border-[var(--marg-forest)] bg-[var(--marg-lime)] text-[var(--marg-lime-fg)]"
                            : "border-[var(--marg-border)] bg-[var(--marg-bg)] text-[var(--marg-text-muted)] hover:text-[var(--marg-text)]",
                        )}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  {snapshotTab === "rpl" && (
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                      {[
                        [
                          "Training Centres (Historical)",
                          historicalStats2020.components.rpl.metrics.trainingCentresRegistered
                            .rawDisplay,
                        ],
                        [
                          "Training Partners (Historical)",
                          historicalStats2020.components.rpl.metrics.trainingPartnersRegistered
                            .rawDisplay,
                        ],
                        ["Job Roles", historicalStats2020.components.rpl.metrics.jobRoles.rawDisplay],
                        [
                          "Enrolled Candidates",
                          historicalStats2020.components.rpl.metrics.enrolledCandidates.rawDisplay,
                        ],
                        [
                          "Ongoing Training",
                          historicalStats2020.components.rpl.metrics.ongoingTraining.rawDisplay,
                        ],
                        [
                          "Trained Candidates",
                          historicalStats2020.components.rpl.metrics.trainedCandidates.rawDisplay,
                        ],
                        [
                          "Assessed Candidates",
                          historicalStats2020.components.rpl.metrics.assessedCandidates.rawDisplay,
                        ],
                        [
                          "Passed Candidates",
                          historicalStats2020.components.rpl.metrics.passedCandidates.rawDisplay,
                        ],
                      ].map(([label, val]) => (
                        <div
                          key={label}
                          className="rounded border border-[var(--marg-border)] bg-[var(--marg-bg)] p-3"
                        >
                          <p className="text-[11px] text-[var(--marg-text-muted)]">{label}</p>
                          <p className="mt-1 text-base font-semibold text-[var(--marg-text)]">
                            {val}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}

                  {snapshotTab === "stt" && (
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                      {[
                        [
                          "Training Centres (Historical)",
                          historicalStats2020.components.stt.metrics.trainingCentresRegistered
                            .rawDisplay,
                        ],
                        [
                          "Training Partners (Historical)",
                          historicalStats2020.components.stt.metrics.trainingPartnersRegistered
                            .rawDisplay,
                        ],
                        ["Job Roles", historicalStats2020.components.stt.metrics.jobRoles.rawDisplay],
                        [
                          "Enrolled Candidates",
                          historicalStats2020.components.stt.metrics.enrolledCandidates.rawDisplay,
                        ],
                        [
                          "Ongoing Training",
                          historicalStats2020.components.stt.metrics.ongoingTraining.rawDisplay,
                        ],
                        [
                          "Trained Candidates",
                          historicalStats2020.components.stt.metrics.trainedCandidates.rawDisplay,
                        ],
                        [
                          "Assessed Candidates",
                          historicalStats2020.components.stt.metrics.assessedCandidates.rawDisplay,
                        ],
                        [
                          "Passed Candidates",
                          historicalStats2020.components.stt.metrics.passedCandidates.rawDisplay,
                        ],
                        [
                          "Total Placed",
                          historicalStats2020.components.stt.metrics.totalPlaced.rawDisplay,
                        ],
                        [
                          "Placement Percentage",
                          historicalStats2020.components.stt.metrics.placementPercentage.rawDisplay,
                        ],
                      ].map(([label, val]) => (
                        <div
                          key={label}
                          className="rounded border border-[var(--marg-border)] bg-[var(--marg-bg)] p-3"
                        >
                          <p className="text-[11px] text-[var(--marg-text-muted)]">{label}</p>
                          <p className="mt-1 text-base font-semibold text-[var(--marg-text)]">
                            {val}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}

                  {snapshotTab === "specialProjects" && (
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                      {[
                        [
                          "Training Centres (Historical)",
                          historicalStats2020.components.specialProjects.metrics
                            .trainingCentresRegistered.rawDisplay,
                        ],
                        [
                          "Implementing Agencies (SPIAs)",
                          historicalStats2020.components.specialProjects.metrics
                            .implementingAgenciesSPIAs.rawDisplay,
                        ],
                        [
                          "Job Roles",
                          historicalStats2020.components.specialProjects.metrics.jobRoles.rawDisplay,
                        ],
                        [
                          "Enrolled Candidates",
                          historicalStats2020.components.specialProjects.metrics.enrolledCandidates
                            .rawDisplay,
                        ],
                        [
                          "Ongoing Training",
                          historicalStats2020.components.specialProjects.metrics.ongoingTraining
                            .rawDisplay,
                        ],
                        [
                          "Trained Candidates",
                          historicalStats2020.components.specialProjects.metrics.trainedCandidates
                            .rawDisplay,
                        ],
                        [
                          "Assessed Candidates",
                          historicalStats2020.components.specialProjects.metrics.assessedCandidates
                            .rawDisplay,
                        ],
                        [
                          "Passed Candidates",
                          historicalStats2020.components.specialProjects.metrics.passedCandidates
                            .rawDisplay,
                        ],
                        [
                          "Total Placed",
                          historicalStats2020.components.specialProjects.metrics.totalPlaced
                            .rawDisplay,
                        ],
                        [
                          "Placement Percentage",
                          historicalStats2020.components.specialProjects.metrics.placementPercentage
                            .rawDisplay,
                        ],
                      ].map(([label, val]) => (
                        <div
                          key={label}
                          className="rounded border border-[var(--marg-border)] bg-[var(--marg-bg)] p-3"
                        >
                          <p className="text-[11px] text-[var(--marg-text-muted)]">{label}</p>
                          <p className="mt-1 text-base font-semibold text-[var(--marg-text)]">
                            {val}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}

                  <ul className="space-y-1 rounded border border-[var(--marg-border)] bg-[var(--marg-bg)] p-3.5 text-[11px] leading-relaxed text-[var(--marg-text-muted)]">
                    {historicalStats2020.qualificationsAndCaveats.map((c, idx) => (
                      <li key={idx}>{c}</li>
                    ))}
                  </ul>
                </div>
              )}
            </section>
          )}

          {stateStats2025 && (
            <section className="rounded-lg border border-[var(--marg-border)] bg-[var(--marg-surface)]">
              <button
                type="button"
                onClick={() => setContextStatsOpen((prev) => !prev)}
                aria-expanded={contextStatsOpen}
                className="flex w-full items-center justify-between gap-4 p-4 sm:p-5 text-left cursor-pointer"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-sm font-semibold text-[var(--marg-text)] sm:text-base">
                      Secondary Multi-Scheme State Table (19 August 2025 · Needs Reconciliation)
                    </h2>
                    <Badge variant="unknown">Contextual Only</Badge>
                  </div>
                  <p className="text-xs text-[var(--marg-text-muted)]">
                    Combined multi-scheme state counts flagged for arithmetic reconciliation. Never
                    used as individual training centres or map pins.
                  </p>
                </div>
                {contextStatsOpen ? (
                  <ChevronUp className="h-4 w-4 shrink-0 text-[var(--marg-text-muted)]" />
                ) : (
                  <ChevronDown className="h-4 w-4 shrink-0 text-[var(--marg-text-muted)]" />
                )}
              </button>

              {contextStatsOpen && (
                <div className="border-t border-[var(--marg-border)] p-5 space-y-4">
                  <div className="rounded border border-[var(--marg-border)] bg-[var(--marg-bg)] p-3.5 text-xs">
                    <p className="font-semibold text-[var(--marg-text)]">
                      Secondary-Source Reported Claim (
                      {stateStats2025.separatePmkvyCentreClaim.sourceDate}):{" "}
                      {stateStats2025.separatePmkvyCentreClaim.reportedCount.toLocaleString()} PMKVY
                      training centres
                    </p>
                    <p className="mt-1 text-[var(--marg-text-muted)]">
                      Status: {stateStats2025.separatePmkvyCentreClaim.verificationStatus}.{" "}
                      {stateStats2025.separatePmkvyCentreClaim.caveat}
                    </p>
                  </div>

                  <p className="text-xs text-[var(--marg-text-muted)]">
                    Includes:{" "}
                    {stateStats2025.combinedMultiSchemeStateTable.includedInstitutionTypes.join(
                      ", ",
                    )}{" "}
                    (NOT a PMKVY-only count). Calculated sum of{" "}
                    {stateStats2025.combinedMultiSchemeStateTable.stateRowCount} rows:{" "}
                    <strong>
                      {stateStats2025.combinedMultiSchemeStateTable.calculatedRowSum.toLocaleString()}
                    </strong>{" "}
                    vs declared grand total:{" "}
                    <strong>
                      {stateStats2025.combinedMultiSchemeStateTable.declaredGrandTotal.toLocaleString()}
                    </strong>{" "}
                    (discrepancy:{" "}
                    <strong>{stateStats2025.combinedMultiSchemeStateTable.discrepancy}</strong>).
                  </p>
                </div>
              )}
            </section>
          )}
        </div>
      </div>
    </AppSidebarShell>
  );
}

export default function TrainingCentresPage() {
  return (
    <Suspense
      fallback={
        <AppSidebarShell activeSection="centres">
          <div className="h-80 animate-pulse rounded-lg border border-[var(--marg-border)] bg-[var(--marg-surface)]" />
        </AppSidebarShell>
      }
    >
      <TrainingCentresContent />
    </Suspense>
  );
}
