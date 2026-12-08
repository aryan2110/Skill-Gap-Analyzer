"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  GitCompare,
  Layers,
  Search,
} from "lucide-react";
import type {
  NqrQualificationRecord,
  QpRecord,
  QualificationMappingRecord,
} from "@/lib/catalogues/foundation/schemas";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type ExplorerTab = "nqr" | "qp" | "mappings";

interface PaginationMeta {
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}

interface MappingSummary {
  uniqueQpCodesEvaluated: number;
  totalMappingRows: number;
  confirmedCount: number;
  unconfirmedCandidateRowCount: number;
  uniqueQpByBestStatus: {
    confirmed_authoritative: number;
    strong_candidate_needs_review: number;
    possible_title_match: number;
    conflicting_match: number;
    no_match: number;
  };
  pmkvyConfirmedNqrCount: number;
  pmkvyUnconfirmedNqrCount: number;
  pendingSscAliasPairs: number;
}

export function QualificationCatalogueExplorer() {
  const [activeTab, setActiveTab] = useState<ExplorerTab>("nqr");
  const [searchText, setSearchText] = useState("");
  const [appliedQuery, setAppliedQuery] = useState("");
  const [sectorFilter, setSectorFilter] = useState("");
  const [sscFilter, setSscFilter] = useState("");
  const [validityFilter, setValidityFilter] = useState("");
  const [pmkvyFilter, setPmkvyFilter] = useState("");
  const [mappingStatusFilter, setMappingStatusFilter] = useState("strong_candidate_needs_review");
  const [page, setPage] = useState(1);

  const [sectors, setSectors] = useState<string[]>([]);
  const [sscNames, setSscNames] = useState<string[]>([]);
  const [nqrItems, setNqrItems] = useState<NqrQualificationRecord[]>([]);
  const [qpItems, setQpItems] = useState<QpRecord[]>([]);
  const [mappingItems, setMappingItems] = useState<QualificationMappingRecord[]>([]);
  const [mappingSummary, setMappingSummary] = useState<MappingSummary | null>(null);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    pageSize: 10,
    totalItems: 0,
    totalPages: 1,
  });
  const [excludedQuarantinedCount, setExcludedQuarantinedCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      if (activeTab === "nqr") {
        const params = new URLSearchParams({
          type: "nqr",
          page: String(page),
          pageSize: "10",
        });
        if (appliedQuery) params.set("q", appliedQuery);
        if (sectorFilter) params.set("sector", sectorFilter);
        if (validityFilter) params.set("validityStatus", validityFilter);
        if (pmkvyFilter) params.set("pmkvyStatus", pmkvyFilter);

        const res = await fetch(`/api/catalogues/qualifications?${params.toString()}`, {
          cache: "no-store",
        });
        if (!res.ok) throw new Error("Could not load NQR qualification catalogue.");
        const json = await res.json();
        setNqrItems(json.items ?? []);
        setPagination(json.pagination);
        setExcludedQuarantinedCount(json.excludedQuarantinedCount ?? 0);
        if (json.filterOptions?.sectors) {
          setSectors(json.filterOptions.sectors);
        }
      } else if (activeTab === "qp") {
        const params = new URLSearchParams({
          type: "qp",
          page: String(page),
          pageSize: "10",
        });
        if (appliedQuery) params.set("q", appliedQuery);
        if (sscFilter) params.set("ssc", sscFilter);

        const res = await fetch(`/api/catalogues/qualifications?${params.toString()}`, {
          cache: "no-store",
        });
        if (!res.ok) throw new Error("Could not load QP reference catalogue.");
        const json = await res.json();
        setQpItems(json.items ?? []);
        setPagination(json.pagination);
        setExcludedQuarantinedCount(json.excludedQuarantinedCount ?? 0);
        if (json.filterOptions?.sscNames) {
          setSscNames(json.filterOptions.sscNames);
        }
      } else {
        const params = new URLSearchParams({
          page: String(page),
          pageSize: "10",
          includeNoMatch: mappingStatusFilter === "no_match" ? "1" : "0",
        });
        if (appliedQuery) params.set("q", appliedQuery);
        if (mappingStatusFilter) params.set("status", mappingStatusFilter);

        const res = await fetch(`/api/catalogues/mappings?${params.toString()}`, {
          cache: "no-store",
        });
        if (!res.ok) throw new Error("Could not load QP-to-NQR crosswalk mappings.");
        const json = await res.json();
        setMappingItems(json.items ?? []);
        setPagination(json.pagination);
        setMappingSummary(json.summary ?? null);
        setExcludedQuarantinedCount(0);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load audited catalogues.");
    } finally {
      setLoading(false);
    }
  }, [
    activeTab,
    appliedQuery,
    sectorFilter,
    sscFilter,
    validityFilter,
    pmkvyFilter,
    mappingStatusFilter,
    page,
  ]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  function handleTabChange(nextTab: ExplorerTab) {
    setActiveTab(nextTab);
    setPage(1);
    setAppliedQuery("");
    setSearchText("");
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPage(1);
    setAppliedQuery(searchText.trim());
  }

  return (
    <section
      aria-label="Audited qualification catalogues and crosswalk"
      data-testid="qualification-catalogue-explorer"
      className="space-y-5 border-t border-[var(--marg-border)] pt-8"
    >
      <div className="space-y-2">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--marg-text-muted)]">
          AUDITED CATALOGUE FOUNDATION
        </p>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold text-[var(--marg-text)]">
              NQR Qualifications, QP Packs &amp; Crosswalk Status
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[var(--marg-text-muted)]">
              Server-side filtered access to MARG&apos;s audited source catalogues. Source listing,
              NQR validity, QP–NQR relationship, and PMKVY scheme association are tracked
              independently; conflicting identifiers are quarantined automatically.
            </p>
          </div>
          {excludedQuarantinedCount > 0 && (
            <Badge variant="unknown">
              {excludedQuarantinedCount} conflicting{" "}
              {excludedQuarantinedCount === 1 ? "record" : "records"} quarantined
            </Badge>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div role="tablist" className="flex flex-wrap gap-2">
        {(
          [
            { id: "nqr", label: "NQR Qualifications (2,814)", icon: BookOpen },
            { id: "qp", label: "QP Reference Packs (1,598)", icon: Layers },
            { id: "mappings", label: "QP–NQR Crosswalk", icon: GitCompare },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const selected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => handleTabChange(tab.id)}
              className={cn(
                "inline-flex items-center gap-2 rounded-md border px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer",
                selected
                  ? "border-[var(--marg-forest)] bg-[var(--marg-lime)] text-[var(--marg-lime-fg)]"
                  : "border-[var(--marg-border)] bg-[var(--marg-surface)] text-[var(--marg-text-muted)] hover:text-[var(--marg-text)]",
              )}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Filter Bar */}
      <form
        onSubmit={handleSearchSubmit}
        className="grid gap-3 rounded-lg border border-[var(--marg-border)] bg-[var(--marg-surface)] p-4 sm:grid-cols-12"
      >
        <div className="relative sm:col-span-5">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--marg-text-muted)]"
            aria-hidden="true"
          />
          <Input
            aria-label="Search qualifications or codes"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder={
              activeTab === "nqr"
                ? "Search NQR code, title, awarding body..."
                : activeTab === "qp"
                  ? "Search QP code, job role, SSC..."
                  : "Search QP code, NQR code, or title..."
            }
            className="h-9 pl-9 text-xs"
          />
        </div>

        {activeTab === "nqr" && (
          <>
            <div className="sm:col-span-3">
              <select
                aria-label="Filter by sector"
                value={sectorFilter}
                onChange={(e) => {
                  setSectorFilter(e.target.value);
                  setPage(1);
                }}
                className="h-9 w-full rounded-md border border-[var(--marg-border)] bg-[var(--marg-bg)] px-2.5 text-xs text-[var(--marg-text)]"
              >
                <option value="">All sectors</option>
                {sectors.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <select
                aria-label="Filter by snapshot validity"
                value={validityFilter}
                onChange={(e) => {
                  setValidityFilter(e.target.value);
                  setPage(1);
                }}
                className="h-9 w-full rounded-md border border-[var(--marg-border)] bg-[var(--marg-bg)] px-2.5 text-xs text-[var(--marg-text)]"
              >
                <option value="">All validity</option>
                <option value="within_listed_validity">Within validity</option>
                <option value="past_listed_validity">Past listed validity</option>
                <option value="date_anomaly_needs_review">Date anomaly</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <select
                aria-label="Filter by PMKVY evidence"
                value={pmkvyFilter}
                onChange={(e) => {
                  setPmkvyFilter(e.target.value);
                  setPage(1);
                }}
                className="h-9 w-full rounded-md border border-[var(--marg-border)] bg-[var(--marg-bg)] px-2.5 text-xs text-[var(--marg-text)]"
              >
                <option value="">All PMKVY status</option>
                <option value="confirmed_by_authoritative_evidence">
                  PMKVY confirmed (annexure)
                </option>
                <option value="unconfirmed">PMKVY unconfirmed</option>
              </select>
            </div>
          </>
        )}

        {activeTab === "qp" && (
          <div className="sm:col-span-5">
            <select
              aria-label="Filter by Sector Skill Council"
              value={sscFilter}
              onChange={(e) => {
                setSscFilter(e.target.value);
                setPage(1);
              }}
              className="h-9 w-full rounded-md border border-[var(--marg-border)] bg-[var(--marg-bg)] px-2.5 text-xs text-[var(--marg-text)]"
            >
              <option value="">All Sector Skill Councils</option>
              {sscNames.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        )}

        {activeTab === "mappings" && (
          <div className="sm:col-span-5">
            <select
              aria-label="Filter by crosswalk review status"
              value={mappingStatusFilter}
              onChange={(e) => {
                setMappingStatusFilter(e.target.value);
                setPage(1);
              }}
              className="h-9 w-full rounded-md border border-[var(--marg-border)] bg-[var(--marg-bg)] px-2.5 text-xs text-[var(--marg-text)]"
            >
              <option value="strong_candidate_needs_review">
                Strong candidates needing review (184 QPs)
              </option>
              <option value="conflicting_match">
                Conflicting matches / NSQF mismatches (202 QPs)
              </option>
              <option value="possible_title_match">Possible title matches (62 QPs)</option>
              <option value="no_match">Unmatched QP records (1,139 QPs)</option>
              <option value="">All non-empty candidates</option>
            </select>
          </div>
        )}

        <div className="sm:col-span-2 sm:col-start-11">
          <Button type="submit" size="sm" disabled={loading} className="h-9 w-full text-xs">
            Search
          </Button>
        </div>
      </form>

      {error && <Alert variant="error">{error}</Alert>}

      {/* Crosswalk Honesty Banner */}
      {activeTab === "mappings" && mappingSummary && (
        <div className="rounded-md border border-[var(--marg-border)] bg-[var(--marg-surface)] p-4 text-xs space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-semibold text-[var(--marg-text)]">
              Confirmed QP–NQR Mappings: {mappingSummary.confirmedCount} of{" "}
              {mappingSummary.uniqueQpCodesEvaluated.toLocaleString()} unique QP codes
            </p>
            <Badge variant="unknown">Relationship not confirmed</Badge>
          </div>
          <p className="leading-relaxed text-[var(--marg-text-muted)]">
            No direct NSDC QP code column was present in the supplied NQR workbook. All{" "}
            {mappingSummary.uniqueQpByBestStatus.strong_candidate_needs_review} strong candidates,{" "}
            {mappingSummary.uniqueQpByBestStatus.possible_title_match} possible title matches, and{" "}
            {mappingSummary.uniqueQpByBestStatus.conflicting_match} conflicting candidates remain
            unconfirmed pending an official NCVET/NSDC crosswalk.
          </p>
        </div>
      )}

      {/* Results List */}
      {loading ? (
        <div className="space-y-2.5">
          <div className="h-24 animate-pulse rounded-md border border-[var(--marg-border)] bg-[var(--marg-surface)]" />
          <div className="h-24 animate-pulse rounded-md border border-[var(--marg-border)] bg-[var(--marg-surface)]" />
        </div>
      ) : activeTab === "nqr" ? (
        <div className="space-y-2.5" data-testid="nqr-catalogue-results">
          {nqrItems.length === 0 ? (
            <p className="rounded-md border border-[var(--marg-border)] bg-[var(--marg-surface)] p-5 text-xs text-[var(--marg-text-muted)]">
              No NQR qualification records matched the current filters.
            </p>
          ) : (
            nqrItems.map((rec) => (
              <article
                key={rec.recordId}
                className="rounded-md border border-[var(--marg-border)] bg-[var(--marg-surface)] p-4 space-y-2"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="space-y-0.5">
                    <h3 className="text-sm font-semibold text-[var(--marg-text)]">
                      {rec.normalizedValues.title}
                    </h3>
                    <p className="font-mono text-[11px] text-[var(--marg-text-muted)]">
                      {rec.nqrCode}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge variant="navy" className="text-[10px]">
                      Qualification exists in NQR
                    </Badge>
                    {rec.claims.pmkvySchemeAssociation ===
                    "confirmed_by_authoritative_evidence" ? (
                      <Badge variant="evidenced" className="text-[10px]">
                        PMKVY 4.0 confirmed (official annexure)
                      </Badge>
                    ) : (
                      <Badge variant="unknown" className="text-[10px]">
                        PMKVY association unconfirmed
                      </Badge>
                    )}
                    {rec.dataQualityStatus === "needs_review" && (
                      <Badge variant="partial" className="text-[10px]">
                        Needs review
                      </Badge>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--marg-text-muted)]">
                  <span>Sector: {rec.normalizedValues.sector ?? "Missing in source"}</span>
                  <span>·</span>
                  <span>
                    NSQF:{" "}
                    {rec.normalizedValues.nsqfLevel !== null
                      ? `Level ${rec.normalizedValues.nsqfLevel}`
                      : "Not specified"}
                  </span>
                  <span>·</span>
                  <span>
                    Hours:{" "}
                    {rec.normalizedValues.minimumNotationalHours !== null
                      ? rec.normalizedValues.minimumNotationalHours ===
                        rec.normalizedValues.maximumNotationalHours
                        ? `${rec.normalizedValues.minimumNotationalHours} hrs`
                        : `${rec.normalizedValues.minimumNotationalHours}–${rec.normalizedValues.maximumNotationalHours} hrs`
                      : "Not specified"}
                  </span>
                  <span>·</span>
                  <span>Awarding Body: {rec.normalizedValues.awardingBody}</span>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-[11px] text-[var(--marg-text-muted)]">
                  <span className="rounded border border-[var(--marg-border)] bg-[var(--marg-bg)] px-2 py-0.5">
                    {rec.sourceValidity.status === "within_listed_validity"
                      ? `Within listed validity (till ${rec.sourceValidity.validTillIso ?? "unknown"})`
                      : rec.sourceValidity.status === "past_listed_validity"
                        ? `Past listed validity in snapshot (${rec.sourceValidity.validTillIso ?? "unknown"}) — newer version not ruled out`
                        : "Date anomaly — needs review"}
                  </span>
                  <span className="rounded border border-[var(--marg-border)] bg-[var(--marg-bg)] px-2 py-0.5">
                    QP relationship: Relationship not confirmed
                  </span>
                </div>

                {rec.reviewOrExclusionReason && (
                  <p className="flex items-start gap-1.5 text-[11px] text-amber-800 dark:text-amber-300">
                    <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0" aria-hidden="true" />
                    <span>{rec.reviewOrExclusionReason}</span>
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--marg-border)] pt-2 text-[11px] text-[var(--marg-text-muted)]">
                  <span>
                    Source: {rec.provenance.sourceFilename} · Row {rec.provenance.sourceRow} ·
                    Snapshot {rec.provenance.sourceSnapshotDate}
                  </span>
                  {rec.claims.pmkvyEvidence.length > 0 && (
                    <a
                      href={rec.claims.pmkvyEvidence[0]!.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-[var(--marg-forest)] hover:underline dark:text-[var(--marg-lime)]"
                    >
                      <span>Supporting source</span>
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </article>
            ))
          )}
        </div>
      ) : activeTab === "qp" ? (
        <div className="space-y-2.5" data-testid="qp-catalogue-results">
          {qpItems.length === 0 ? (
            <p className="rounded-md border border-[var(--marg-border)] bg-[var(--marg-surface)] p-5 text-xs text-[var(--marg-text-muted)]">
              No QP reference records matched the current filters.
            </p>
          ) : (
            qpItems.map((rec) => (
              <article
                key={rec.recordId}
                className="rounded-md border border-[var(--marg-border)] bg-[var(--marg-surface)] p-4 space-y-2"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-semibold text-[var(--marg-text)]">
                      {rec.normalizedValues.jobRoleName}
                    </h3>
                    <p className="font-mono text-[11px] text-[var(--marg-text-muted)]">
                      {rec.qpCode}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge variant="navy" className="text-[10px]">
                      Listed in source dataset
                    </Badge>
                    <Badge variant="unknown" className="text-[10px]">
                      PMKVY association unconfirmed
                    </Badge>
                    {rec.dataQualityStatus === "needs_review" && (
                      <Badge variant="partial" className="text-[10px]">
                        Needs review
                      </Badge>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--marg-text-muted)]">
                  <span>SSC: {rec.normalizedValues.sscName}</span>
                  <span>·</span>
                  <span>
                    NSQF:{" "}
                    {rec.normalizedValues.nsqfLevel !== null
                      ? `Level ${rec.normalizedValues.nsqfLevel}`
                      : "Missing in source"}
                  </span>
                  <span>·</span>
                  <span>NQR Crosswalk: Relationship not confirmed</span>
                </div>

                {rec.reviewOrExclusionReason && (
                  <p className="text-[11px] text-amber-800 dark:text-amber-300">
                    {rec.reviewOrExclusionReason}
                  </p>
                )}

                <p className="border-t border-[var(--marg-border)] pt-2 text-[11px] text-[var(--marg-text-muted)]">
                  Source: {rec.provenance.sourceFilename} · Row {rec.provenance.sourceRow} ·
                  Snapshot {rec.provenance.sourceSnapshotDate}
                </p>
              </article>
            ))
          )}
        </div>
      ) : (
        <div className="space-y-2.5" data-testid="mappings-catalogue-results">
          {mappingItems.length === 0 ? (
            <p className="rounded-md border border-[var(--marg-border)] bg-[var(--marg-surface)] p-5 text-xs text-[var(--marg-text-muted)]">
              No crosswalk rows matched the current filters.
            </p>
          ) : (
            mappingItems.map((m) => (
              <article
                key={m.mappingId}
                className="rounded-md border border-[var(--marg-border)] bg-[var(--marg-surface)] p-4 space-y-2"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-[var(--marg-text)]">
                      {m.qpCode} — {m.qpRoleNameNormalized}
                    </p>
                    <p className="text-xs text-[var(--marg-text-muted)]">
                      SSC: {m.sscNameNormalized} · QP NSQF:{" "}
                      {m.qpNsqfLevel !== null ? `Level ${m.qpNsqfLevel}` : "Missing"}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge variant="unknown" className="text-[10px]">
                      Relationship not confirmed
                    </Badge>
                    <Badge variant="partial" className="text-[10px]">
                      {m.reviewStatus.replaceAll("_", " ")}
                    </Badge>
                  </div>
                </div>

                {m.nqrCode ? (
                  <div className="rounded border border-[var(--marg-border)] bg-[var(--marg-bg)] p-2.5 text-xs space-y-1">
                    <p className="font-medium text-[var(--marg-text)]">
                      Candidate NQR: {m.nqrTitleNormalized}{" "}
                      <span className="font-mono text-[11px] text-[var(--marg-text-muted)]">
                        ({m.nqrCode})
                      </span>
                    </p>
                    <p className="text-[11px] text-[var(--marg-text-muted)]">
                      Awarding Body: {m.nqrAwardingBody} · NQR NSQF:{" "}
                      {m.nqrNsqfLevel !== null ? `Level ${m.nqrNsqfLevel}` : "Unknown"} · Match
                      method: {m.matchMethod}
                    </p>
                    {m.discrepancies.details.length > 0 && (
                      <p className="text-[11px] text-amber-800 dark:text-amber-300">
                        Discrepancies: {m.discrepancies.details.join("; ")}
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="text-xs text-[var(--marg-text-muted)]">{m.matchRationale}</p>
                )}
              </article>
            ))
          )}
        </div>
      )}

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between rounded-md border border-[var(--marg-border)] bg-[var(--marg-surface)] px-4 py-2.5 text-xs">
          <span className="text-[var(--marg-text-muted)]">
            Page {pagination.page} of {pagination.totalPages} (
            {pagination.totalItems.toLocaleString()} records)
          </span>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={loading || pagination.page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Previous</span>
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={loading || pagination.page >= pagination.totalPages}
              onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
            >
              <span>Next</span>
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Button>
          </div>
        </div>
      )}
    </section>
  );
}
