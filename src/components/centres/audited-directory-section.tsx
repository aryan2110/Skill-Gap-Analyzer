"use client";

import { useState } from "react";
import {
  AlertTriangle,
  Building2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Info,
  MapPin,
  Search,
} from "lucide-react";
import type { PmkvyCentreRecord } from "@/lib/catalogues/foundation/schemas";
import type { DistrictAliasMatch } from "@/lib/catalogues/location-aliases";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export interface AuditedDistrictSuggestion {
  districtCanonical: string;
  districtOriginalVariants: string[];
  centreCount: number;
  hasPendingGeoReview: boolean;
  pendingProposedName: string | null;
}

export interface AuditedDirectoryPayload {
  ok: true;
  location: {
    requestedCity: string;
    requestedState: string;
    normalizedCityKey: string;
    canonicalState: string;
    matchedDistrictCanonical: string | null;
    matchedDistrictOriginalExamples: string[];
    matchStatus:
      | "exact_district"
      | "approved_city_to_district_alias"
      | "deterministic_spelling_normalized"
      | "unmapped_location";
    appliedAlias: DistrictAliasMatch | null;
    locationGuidance: string | null;
    suggestedDistricts: AuditedDistrictSuggestion[];
  };
  filters: {
    partner: string | null;
    q: string | null;
  };
  centres: PmkvyCentreRecord[];
  pagination: {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
  };
  excludedConflictCount: number;
  provenance: {
    sourceDataset: string;
    sourceFilename: string;
    sourceSnapshotDate: string;
    schemeContext: string;
    limitationsNote: string;
  };
}

export function AuditedDirectorySection({
  directory,
  loading,
  onSelectSuggestedDistrict,
  onFilterChange,
  onPageChange,
}: {
  directory: AuditedDirectoryPayload;
  loading: boolean;
  onSelectSuggestedDistrict: (district: string) => void;
  onFilterChange: (filters: { q: string; partner: string }) => void;
  onPageChange: (nextPage: number) => void;
}) {
  const [filterQuery, setFilterQuery] = useState(directory.filters.q ?? "");
  const [partnerFilter, setPartnerFilter] = useState(directory.filters.partner ?? "");

  const { location, centres, pagination, excludedConflictCount, provenance } = directory;

  function handleApplyFilters(e: React.FormEvent) {
    e.preventDefault();
    onFilterChange({
      q: filterQuery.trim(),
      partner: partnerFilter.trim(),
    });
  }

  function handleClearFilters() {
    setFilterQuery("");
    setPartnerFilter("");
    onFilterChange({ q: "", partner: "" });
  }

  const hasActiveFilters = Boolean(directory.filters.q || directory.filters.partner);

  return (
    <section
      aria-label="Published PMKVY 4.0 training centre directory"
      data-testid="audited-pmkvy-directory-section"
      className="space-y-4"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-[var(--marg-text)]">
            PMKVY 4.0 Published Training Centre Directory
          </h2>
          <p className="text-xs text-[var(--marg-text-muted)]">
            {location.matchStatus === "unmapped_location"
              ? `No exact district match in ${location.canonicalState} for "${location.requestedCity}"`
              : `${pagination.totalItems} listed ${pagination.totalItems === 1 ? "centre" : "centres"} in ${location.matchedDistrictCanonical ?? location.requestedCity}, ${location.canonicalState} · Snapshot ${provenance.sourceSnapshotDate}`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <Badge variant="navy">Listed in source dataset</Badge>
          <Badge variant="unknown">Current centre status unconfirmed</Badge>
        </div>
      </div>

      {location.appliedAlias && (
        <div className="rounded-md border border-[var(--marg-border)] bg-[var(--marg-surface)] p-3 text-xs text-[var(--marg-text-muted)]">
          <strong className="font-medium text-[var(--marg-text)]">
            Approved state-scoped mapping:{" "}
          </strong>
          {location.appliedAlias.explanation}
        </div>
      )}

      {excludedConflictCount > 0 && (
        <div className="flex items-start gap-2 rounded-md border border-amber-500/30 bg-amber-500/5 p-3 text-xs text-amber-800 dark:text-amber-300">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <p>
            {excludedConflictCount} source {excludedConflictCount === 1 ? "row" : "rows"} with a
            conflicting duplicate TC ID in this district {excludedConflictCount === 1 ? "was" : "were"}{" "}
            quarantined pending Skill India Digital verification.
          </p>
        </div>
      )}

      {location.matchStatus === "unmapped_location" ? (
        <div
          data-testid="audited-directory-unmapped"
          className="rounded-lg border border-[var(--marg-border)] bg-[var(--marg-surface)] p-5 space-y-4"
        >
          <div className="flex items-start gap-2.5">
            <Info
              className="mt-0.5 h-4 w-4 shrink-0 text-[var(--marg-text-muted)]"
              aria-hidden="true"
            />
            <div className="space-y-1">
              <p className="text-sm font-semibold text-[var(--marg-text)]">
                Location could not be mapped confidently in {location.canonicalState}
              </p>
              <p className="text-xs leading-relaxed text-[var(--marg-text-muted)]">
                {location.locationGuidance}
              </p>
            </div>
          </div>

          {location.suggestedDistricts.length > 0 && (
            <div className="space-y-2 border-t border-[var(--marg-border)] pt-3">
              <p className="text-xs font-medium text-[var(--marg-text)]">
                Select a source district in {location.canonicalState}:
              </p>
              <div className="flex flex-wrap gap-2">
                {location.suggestedDistricts.map((s) => (
                  <Button
                    key={s.districtCanonical}
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => onSelectSuggestedDistrict(s.districtCanonical)}
                  >
                    <span>
                      {s.districtCanonical} ({s.centreCount})
                    </span>
                  </Button>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <>
          {/* Within-location filter form */}
          {(pagination.totalItems > 5 || hasActiveFilters) && (
            <form
              onSubmit={handleApplyFilters}
              className="grid gap-2.5 rounded-md border border-[var(--marg-border)] bg-[var(--marg-surface)] p-3 sm:grid-cols-12"
            >
              <div className="relative sm:col-span-5">
                <Search
                  className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--marg-text-muted)]"
                  aria-hidden="true"
                />
                <Input
                  aria-label="Filter centres by name or TC ID"
                  value={filterQuery}
                  onChange={(e) => setFilterQuery(e.target.value)}
                  placeholder="Filter by centre name or TC ID"
                  className="h-9 pl-8 text-xs"
                />
              </div>
              <div className="sm:col-span-4">
                <Input
                  aria-label="Filter by training partner"
                  value={partnerFilter}
                  onChange={(e) => setPartnerFilter(e.target.value)}
                  placeholder="Filter by training partner"
                  className="h-9 text-xs"
                />
              </div>
              <div className="flex items-center gap-1.5 sm:col-span-3">
                <Button type="submit" size="sm" disabled={loading} className="h-9 flex-1 text-xs">
                  Apply
                </Button>
                {hasActiveFilters && (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={loading}
                    onClick={handleClearFilters}
                    className="h-9 text-xs"
                  >
                    Clear
                  </Button>
                )}
              </div>
            </form>
          )}

          {centres.length === 0 ? (
            <div
              data-testid="audited-directory-empty"
              className="rounded-lg border border-[var(--marg-border)] bg-[var(--marg-surface)] p-5 space-y-2.5"
            >
              <div className="flex items-center justify-between">
                <Building2 className="h-4 w-4 text-[var(--marg-text-muted)]" aria-hidden="true" />
                <Badge variant="unknown">No matching directory records</Badge>
              </div>
              <p className="text-sm font-semibold text-[var(--marg-text)]">
                No published PMKVY 4.0 directory listings matched your current filter in{" "}
                {location.matchedDistrictCanonical ?? location.requestedCity},{" "}
                {location.canonicalState}.
              </p>
              <p className="text-xs text-[var(--marg-text-muted)]">
                MARG never substitutes another city or state when no matching centres are found.
                {hasActiveFilters
                  ? " Try clearing your text or training-partner filter above."
                  : " Verify active batches directly on Skill India Digital Hub."}
              </p>
            </div>
          ) : (
            <div className="space-y-2.5" data-testid="audited-centres-list">
              {centres.map((centre) => {
                const showOriginalDistrict =
                  centre.originalValues.district !== centre.normalizedValues.districtCanonical;
                const showOriginalState =
                  centre.originalValues.state !== centre.normalizedValues.stateCanonical;

                return (
                  <article
                    key={centre.recordId}
                    data-testid="audited-centre-card"
                    className="rounded-md border border-[var(--marg-border)] bg-[var(--marg-surface)] p-4 space-y-2.5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm font-semibold text-[var(--marg-text)]">
                            {centre.normalizedValues.centreName}
                          </h3>
                          <span className="rounded border border-[var(--marg-border)] bg-[var(--marg-bg)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--marg-text-muted)]">
                            {centre.tcId}
                          </span>
                        </div>
                        <p className="text-xs text-[var(--marg-text-muted)]">
                          Training Partner:{" "}
                          <span className="font-medium text-[var(--marg-text)]">
                            {centre.normalizedValues.trainingPartner}
                          </span>
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge variant="navy" className="text-[10px]">
                          Listed in source dataset
                        </Badge>
                        {centre.dataQualityStatus === "needs_review" && (
                          <Badge variant="partial" className="text-[10px]">
                            Geo spelling review pending
                          </Badge>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--marg-text-muted)]">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
                        <span>
                          {centre.normalizedValues.districtCanonical},{" "}
                          {centre.normalizedValues.stateLookupCanonical}
                        </span>
                      </span>
                      {(showOriginalDistrict || showOriginalState) && (
                        <span className="text-[11px]">
                          (Source: {centre.originalValues.district}, {centre.originalValues.state})
                        </span>
                      )}
                      <span>·</span>
                      <span>{centre.provenance.schemeContext}</span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-[var(--marg-text-muted)]">
                      <span className="rounded border border-[var(--marg-border)] bg-[var(--marg-bg)] px-2 py-0.5">
                        Current centre status unconfirmed
                      </span>
                      <span className="rounded border border-[var(--marg-border)] bg-[var(--marg-bg)] px-2 py-0.5">
                        Batch availability not available
                      </span>
                      <span className="rounded border border-[var(--marg-border)] bg-[var(--marg-bg)] px-2 py-0.5">
                        Job-role associations unavailable
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--marg-border)] pt-2 text-[11px] text-[var(--marg-text-muted)]">
                      <span>
                        Source: {centre.provenance.sourceFilename} · Row{" "}
                        {centre.provenance.sourceRow} · Snapshot{" "}
                        {centre.provenance.sourceSnapshotDate}
                      </span>
                      <a
                        href="https://www.skillindiadigital.gov.in/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-[var(--marg-forest)] hover:underline dark:text-[var(--marg-lime)]"
                      >
                        <span>Verify on SIDH</span>
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    </div>
                  </article>
                );
              })}

              {/* Pagination Controls */}
              {pagination.totalPages > 1 && (
                <div className="flex items-center justify-between rounded-md border border-[var(--marg-border)] bg-[var(--marg-surface)] px-4 py-2.5 text-xs">
                  <span className="text-[var(--marg-text-muted)]">
                    Page {pagination.page} of {pagination.totalPages} ({pagination.totalItems}{" "}
                    centres)
                  </span>
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={loading || pagination.page <= 1}
                      onClick={() => onPageChange(pagination.page - 1)}
                    >
                      <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Previous</span>
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={loading || pagination.page >= pagination.totalPages}
                      onClick={() => onPageChange(pagination.page + 1)}
                    >
                      <span>Next</span>
                      <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Button>
                  </div>
                </div>
              )}

              <p className="text-[11px] leading-relaxed text-[var(--marg-text-muted)]">
                {provenance.limitationsNote}
              </p>
            </div>
          )}
        </>
      )}
    </section>
  );
}
