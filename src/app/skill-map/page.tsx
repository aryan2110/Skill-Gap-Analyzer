"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BookmarkCheck,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  FileSearch,
  Layers,
  Loader2,
  MapPin,
  ShieldCheck,
} from "lucide-react";
import type {
  CandidateProfileDraft,
  ComparisonReport,
  CourseRecommendationItem,
  CourseRecommendationResult,
  PreferredTrainingLocationRecord,
  SearchResearchResult,
  SourceFactRecord,
  SourceRef,
  TargetRequirements,
} from "@/lib/ai/schemas";
import type { TrainingCentreReportSnapshot } from "@/lib/db/models";
import { AppSidebarShell } from "@/components/layout/app-sidebar-shell";
import { ComparisonCard } from "@/components/analysis/comparison-card";
import { SourcesPanel } from "@/components/analysis/sources-panel";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  groupCandidateSkills,
  partitionCourseRecommendations,
} from "@/lib/skills/group-candidate-skills";
import { cn, formatDisplayDate } from "@/lib/utils";

interface ReportSummary {
  id: string;
  targetTitle: string;
  mode: "occupation" | "job_description";
  preferredTrainingLocation?: PreferredTrainingLocationRecord | null;
  createdAt: string;
}

interface ReportDetail {
  id: string;
  occupationId?: string | null;
  qualificationId?: string | null;
  foundationCatalogueVersion?: string | null;
  profileSnapshot?: CandidateProfileDraft | null;
  preferredTrainingLocation?: PreferredTrainingLocationRecord | null;
  trainingCentreSnapshot?: TrainingCentreReportSnapshot | null;
  targetRequirements: TargetRequirements;
  comparisonReport: ComparisonReport;
  researchResult: SearchResearchResult;
  recommendationResult: CourseRecommendationResult;
  createdAt: string;
}

const INITIAL_VISIBLE_SKILLS_LIMIT = 8;

function getEligibilityBadgeMeta(status?: string): {
  label: string;
  variant: "evidenced" | "gap" | "unknown";
} {
  if (status === "meets") return { label: "Eligibility met", variant: "evidenced" };
  if (status === "does_not_meet") return { label: "Does not meet", variant: "gap" };
  return { label: "Cannot determine", variant: "unknown" };
}

function deriveShortGapLabel(name: string, clusterLabel?: string): string {
  if (clusterLabel && clusterLabel.trim()) return clusterLabel.trim();
  const cleaned = name
    .replace(/\(\s*\d+\s*hours?\s*\)/gi, "")
    .replace(
      /^(develop and design|monitor and manage|package software for|migrate|implement|design and develop|maintain and manage|create and maintain)\s+/i,
      "",
    )
    .replace(/\s+/g, " ")
    .trim();
  const words = cleaned.split(/\s+/).filter(Boolean);
  return words.length <= 4 ? cleaned : words.slice(0, 4).join(" ");
}

function getFirstSentence(text: string): string {
  const cleaned = text.trim();
  if (!cleaned) return "";
  const match = cleaned.match(/^(.+?[.!?])(\s+|$)/);
  return match ? match[1]!.trim() : cleaned;
}

function SkillMapContent() {
  const searchParams = useSearchParams();
  const requestedId = searchParams.get("reportId");

  const [reports, setReports] = useState<ReportSummary[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(requestedId);
  const [report, setReport] = useState<ReportDetail | null>(null);
  const [sessionProfile, setSessionProfile] = useState<CandidateProfileDraft | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [savedToast, setSavedToast] = useState(false);
  const [retryingResearch, setRetryingResearch] = useState(false);
  const [retryResearchError, setRetryResearchError] = useState<string | null>(null);

  // Progressive disclosure states (concise & collapsed by default)
  const [showAllCandidateSkills, setShowAllCandidateSkills] = useState(false);
  const [expandedCourseIds, setExpandedCourseIds] = useState<Record<string, boolean>>({});
  const [otherQualsOpen, setOtherQualsOpen] = useState(false);
  const [breakdownOpen, setBreakdownOpen] = useState(false);
  const [focusedRequirementId, setFocusedRequirementId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function loadList() {
      setLoading(true);
      setError(null);
      try {
        await fetch("/api/session", { method: "POST" });
        const [listRes, profileRes] = await Promise.all([
          fetch("/api/reports", { cache: "no-store" }),
          fetch("/api/profile", { cache: "no-store" }),
        ]);
        if (!listRes.ok) throw new Error("Failed to load reports");
        const listJson = await listRes.json();
        const items: ReportSummary[] = listJson.reports ?? [];

        if (profileRes.ok) {
          const profJson = await profileRes.json();
          if (active && profJson.profile) {
            setSessionProfile(profJson.profile);
          }
        }

        if (!active) return;
        setReports(items);

        const targetId =
          requestedId && items.some((r) => r.id === requestedId)
            ? requestedId
            : items[0]?.id ?? null;

        setSelectedId(targetId);

        if (targetId) {
          const detailRes = await fetch(`/api/reports/${targetId}`, { cache: "no-store" });
          if (detailRes.ok) {
            const detailJson = await detailRes.json();
            if (active) setReport(detailJson.report ?? null);
          }
        } else {
          setReport(null);
        }
      } catch {
        if (active) {
          setError("Could not load your skill map right now.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    loadList();
    return () => {
      active = false;
    };
  }, [requestedId]);

  async function handleSelectReport(id: string) {
    setSelectedId(id);
    setReport(null);
    setLoading(true);
    setError(null);
    setExpandedCourseIds({});
    setShowAllCandidateSkills(false);
    setOtherQualsOpen(false);
    setBreakdownOpen(false);
    setFocusedRequirementId(null);
    try {
      const res = await fetch(`/api/reports/${id}`, { cache: "no-store" });
      if (!res.ok) throw new Error("Failed");
      const json = await res.json();
      setReport(json.report ?? null);
    } catch {
      setError("Could not load the selected analysis.");
    } finally {
      setLoading(false);
    }
  }

  // Left panel ("Skills you have") reads DIRECTLY from confirmed `candidateProfile.skills`
  const activeCandidateProfile = report?.profileSnapshot ?? sessionProfile;
  const candidateSkillGroups = useMemo(
    () => groupCandidateSkills(activeCandidateProfile?.skills ?? []),
    [activeCandidateProfile],
  );
  const totalCandidateSkills = useMemo(
    () => candidateSkillGroups.reduce((sum, g) => sum + g.skills.length, 0),
    [candidateSkillGroups],
  );

  // Truncated view for default compact overview ("View all skills" expands the rest)
  const visibleSkillGroups = useMemo(() => {
    if (showAllCandidateSkills || totalCandidateSkills <= INITIAL_VISIBLE_SKILLS_LIMIT) {
      return candidateSkillGroups;
    }
    let remaining = INITIAL_VISIBLE_SKILLS_LIMIT;
    const sliced: typeof candidateSkillGroups = [];
    for (const group of candidateSkillGroups) {
      if (remaining <= 0) break;
      const take = group.skills.slice(0, remaining);
      if (take.length > 0) {
        sliced.push({ ...group, skills: take });
        remaining -= take.length;
      }
    }
    return sliced;
  }, [candidateSkillGroups, showAllCandidateSkills, totalCandidateSkills]);

  // Right panel ("Skills to build") displays concise 2-4 word skill cluster labels
  const skillsToBuild = useMemo(() => {
    if (!report) return [];
    return report.comparisonReport.items.filter(
      (item) =>
        item.status === "partially_evidenced" ||
        item.status === "not_evidenced" ||
        item.status === "needs_review",
    );
  }, [report]);

  const evidencedCompetenciesCount = useMemo(() => {
    if (!report) return 0;
    return report.comparisonReport.items.filter((item) => item.status === "evidenced").length;
  }, [report]);

  const recordsById = useMemo(() => {
    const map = new Map<string, SourceFactRecord>();
    for (const r of report?.researchResult?.records ?? []) {
      map.set(r.sourceRecordId, r);
    }
    return map;
  }, [report]);

  const sourcesById = useMemo(() => {
    const map = new Map<string, SourceRef>();
    for (const s of report?.researchResult?.sources ?? []) {
      map.set(s.sourceRefId, s);
    }
    for (const s of report?.targetRequirements?.sources ?? []) {
      if (!map.has(s.sourceRefId)) {
        map.set(s.sourceRefId, s);
      }
    }
    return map;
  }, [report]);

  const allReportSources = useMemo(() => {
    if (!report) return [];
    return [
      ...(report.targetRequirements.sources ?? []),
      ...(report.researchResult.sources ?? []),
    ];
  }, [report]);

  const allLimitations = useMemo(() => {
    if (!report) return [];
    return [
      ...(report.researchResult.limitations ?? []),
      ...(report.recommendationResult.overallLimitations ?? []),
    ];
  }, [report]);

  // Banner count is computed strictly in TypeScript from independently verified PMKVY records
  const { verifiedPmkvy, otherOfficialQualifications } = useMemo(
    () => partitionCourseRecommendations(report?.recommendationResult, recordsById),
    [report, recordsById],
  );

  const pmkvyCount = verifiedPmkvy.length;

  async function handleRetryReportCourseResearch() {
    if (!report || retryingResearch) return;
    setRetryingResearch(true);
    setRetryResearchError(null);
    try {
      const profile = report.profileSnapshot ?? sessionProfile;
      const researchRes = await fetch("/api/analysis/research", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          occupationId: report.occupationId ?? undefined,
          targetTitle: report.targetRequirements.targetTitle,
          comparisonReport: report.comparisonReport,
          profile: profile ?? undefined,
          preferredTrainingLocation: report.preferredTrainingLocation ?? undefined,
        }),
      });
      const researchJson = await researchRes.json();
      if (!researchRes.ok) {
        setRetryResearchError(
          researchJson.error?.message ?? "Course matching could not be completed right now.",
        );
        return;
      }

      const patchRes = await fetch(`/api/reports/${report.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          researchResult: researchJson.researchResult,
          recommendationResult: researchJson.recommendationResult,
        }),
      });
      if (!patchRes.ok) {
        const patchErr = await patchRes.json().catch(() => null);
        setRetryResearchError(
          patchErr?.error?.message ?? "Updated course matches could not be persisted.",
        );
        return;
      }

      setReport((prev) =>
        prev
          ? {
              ...prev,
              researchResult: researchJson.researchResult,
              recommendationResult: researchJson.recommendationResult,
            }
          : prev,
      );
    } catch {
      setRetryResearchError("Course matching retry failed. Please try again.");
    } finally {
      setRetryingResearch(false);
    }
  }

  function toggleCourseDetails(sourceRecordId: string) {
    setExpandedCourseIds((prev) => ({
      ...prev,
      [sourceRecordId]: !prev[sourceRecordId],
    }));
  }

  function handleJumpToRequirement(requirementId: string) {
    setBreakdownOpen(true);
    setFocusedRequirementId(requirementId);
    setTimeout(() => {
      const el = document.getElementById(`req-${encodeURIComponent(requirementId)}`);
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 60);
  }

  function renderCourseCard(rec: CourseRecommendationItem, isVerifiedPmkvy: boolean) {
    if (!report) return null;
    const fact = recordsById.get(rec.sourceRecordId);
    if (!fact) return null;

    const isExpanded = Boolean(expandedCourseIds[rec.sourceRecordId]);
    const linkedSources = fact.sourceRefIds
      .map((id) => sourcesById.get(id))
      .filter((s): s is SourceRef => Boolean(s));

    const eligBadge = getEligibilityBadgeMeta(rec.eligibilityStatus);
    const eligibilityAlternatives =
      fact.eligibilityAlternatives && fact.eligibilityAlternatives.length > 0
        ? fact.eligibilityAlternatives
        : fact.eligibility.statedText
          ? fact.eligibility.statedText
              .split(/\s+OR\s+/i)
              .map((s) => s.trim())
              .filter(Boolean)
          : [];

    const shortRationale = getFirstSentence(rec.whyRecommended);

    return (
      <article
        key={rec.sourceRecordId}
        data-testid={isVerifiedPmkvy ? "pmkvy-course-card" : "nqr-course-card"}
        className="flex flex-col justify-between rounded-lg border border-[var(--marg-border)] bg-[var(--marg-surface)] p-5 sm:p-6"
      >
        <div className="space-y-3.5">
          {/* Badges & Official ID */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            {isVerifiedPmkvy ? (
              <Badge variant="evidenced">
                <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                <span>PMKVY 4.0 Verified</span>
              </Badge>
            ) : (
              <Badge variant="navy">
                Official NQR qualification · PMKVY association unconfirmed
              </Badge>
            )}
            <div className="flex flex-wrap items-center gap-2 text-[11px] text-[var(--marg-text-muted)]">
              {fact.officialIdentifier && (
                <span className="font-mono">{fact.officialIdentifier}</span>
              )}
              {fact.qualificationLevel && (
                <>
                  <span>·</span>
                  <span>NSQF {fact.qualificationLevel}</span>
                </>
              )}
            </div>
          </div>

          {/* Official Course Title */}
          <div>
            <Link
              href={`/courses?reportId=${report.id}&recordId=${encodeURIComponent(rec.sourceRecordId)}`}
              className="block text-base font-semibold text-[var(--marg-text)] hover:underline sm:text-lg"
            >
              {fact.officialTitle ?? "Official Qualification"}
            </Link>
          </div>

          {/* Concise Relevance Explanation */}
          <p className="text-xs leading-relaxed text-[var(--marg-text-muted)] sm:text-sm">
            {isExpanded ? rec.whyRecommended : shortRationale}
          </p>

          {/* Top 2-3 Skill Gaps Covered */}
          {rec.gapCoverage.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--marg-text-muted)]">
                Key skill gaps covered
              </p>
              <div className="flex flex-wrap gap-1.5">
                {rec.gapCoverage.slice(0, 3).map((g) => (
                  <span
                    key={`${rec.sourceRecordId}-${g.requirementId}`}
                    title={g.reason}
                    className="inline-flex items-center gap-1 rounded border border-[var(--marg-forest)]/20 bg-[var(--marg-soft-green)] px-2 py-0.5 text-[11px] font-medium text-[var(--marg-text)]"
                  >
                    <span>{deriveShortGapLabel(g.requirementName)}</span>
                    <span className="text-[10px] uppercase text-[var(--marg-text-muted)]">
                      · {g.coverage === "direct" ? "Direct" : "Partial"}
                    </span>
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Progressive Disclosure: Full Curriculum, Learning Outcomes, NOS, Eligibility, Duration, Provenance */}
          {isExpanded && (
            <div
              data-testid={`course-details-${rec.sourceRecordId}`}
              className="space-y-4 border-t border-[var(--marg-border)] pt-4 text-xs"
            >
              <dl className="grid gap-3 sm:grid-cols-2">
                <div className="rounded border border-[var(--marg-border)] bg-[var(--marg-bg)] p-3">
                  <dt className="text-[11px] font-semibold text-[var(--marg-text-muted)]">
                    Official Duration
                  </dt>
                  <dd className="mt-1 font-medium text-[var(--marg-text)]">
                    {fact.duration.numericHours
                      ? `${fact.duration.numericHours} notional hours (Official NQR)`
                      : fact.duration.statedText ?? "Unverified"}
                  </dd>
                  {fact.durationDiscrepancyNote && (
                    <p className="mt-1 text-[11px] text-amber-700 dark:text-amber-300">
                      {fact.durationDiscrepancyNote}
                    </p>
                  )}
                </div>

                <div className="rounded border border-[var(--marg-border)] bg-[var(--marg-bg)] p-3">
                  <dt className="text-[11px] font-semibold text-[var(--marg-text-muted)]">
                    Awarding Body &amp; Scheme
                  </dt>
                  <dd className="mt-1 font-medium text-[var(--marg-text)]">
                    {fact.awardingBody ?? "Verified NQR Body"}
                  </dd>
                  <p className="mt-0.5 text-[11px] text-[var(--marg-text-muted)]">
                    {[
                      fact.sectorName,
                      fact.schemeComponent
                        ? isVerifiedPmkvy
                          ? `PMKVY ${fact.schemeComponent}`
                          : `NQR delivery type: ${fact.schemeComponent} (PMKVY unconfirmed)`
                        : null,
                    ]
                      .filter(Boolean)
                      .join(" · ") || "NSQF Qualification"}
                  </p>
                </div>
              </dl>

              {/* Eligibility Alternatives + Candidate Assessment */}
              <div className="rounded border border-[var(--marg-border)] bg-[var(--marg-bg)] p-3 space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--marg-text-muted)]">
                    Eligibility criteria
                  </p>
                  <Badge variant={eligBadge.variant} className="text-[10px]">
                    {eligBadge.label}
                  </Badge>
                </div>
                {eligibilityAlternatives.length > 0 ? (
                  <ul className="space-y-1 text-[var(--marg-text)]">
                    {eligibilityAlternatives.map((alt, i) => (
                      <li key={i}>
                        {i > 0 && (
                          <span className="mr-1 font-semibold text-[var(--marg-text-muted)]">
                            OR
                          </span>
                        )}
                        {alt}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-[var(--marg-text-muted)]">
                    Eligibility criteria not stated in the retrieved official source.
                  </p>
                )}
                <p className="pt-1 text-[11px] text-[var(--marg-text-muted)]">
                  {rec.eligibilityAssessment}
                </p>
              </div>

              {/* Direct / Partial Gap Coverage Mapping */}
              {rec.gapCoverage.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--marg-text-muted)]">
                    Gap-to-curriculum mapping
                  </p>
                  <ul className="space-y-1.5">
                    {rec.gapCoverage.map((gap) => (
                      <li
                        key={gap.requirementId}
                        className="rounded border border-[var(--marg-border)] bg-[var(--marg-bg)] p-2.5 space-y-1"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-medium text-[var(--marg-text)]">
                            {gap.requirementName}
                          </span>
                          <Badge
                            variant={gap.coverage === "direct" ? "evidenced" : "partial"}
                            className="text-[10px]"
                          >
                            {gap.coverage === "direct"
                              ? "Direct"
                              : gap.coverage === "partial"
                                ? "Partial"
                                : "Not established"}
                          </Badge>
                        </div>
                        {gap.curriculumModuleTitle && (
                          <p className="text-[11px] text-[var(--marg-forest)] dark:text-[var(--marg-lime)]">
                            Module: {gap.curriculumModuleTitle}
                            {gap.nosReference ? ` (NOS ${gap.nosReference})` : ""}
                          </p>
                        )}
                        <p className="text-[var(--marg-text-muted)]">{gap.reason}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Official Curriculum Modules & Exact NOS References */}
              {fact.curriculumModules.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--marg-text-muted)]">
                    Official curriculum ({fact.curriculumModules.length} NOS modules)
                  </p>
                  <ul className="divide-y divide-[var(--marg-border)] rounded border border-[var(--marg-border)] bg-[var(--marg-bg)]">
                    {fact.curriculumModules.map((mod, idx) => (
                      <li
                        key={idx}
                        className="flex flex-wrap items-baseline justify-between gap-2 px-3 py-2"
                      >
                        <span className="text-[var(--marg-text)]">{mod.title}</span>
                        <span className="font-mono text-[10px] text-[var(--marg-text-muted)]">
                          {[mod.moduleCode, mod.evidenceExcerpt].filter(Boolean).join(" · ")}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Verified Learning Outcomes */}
              {fact.learningOutcomes.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--marg-text-muted)]">
                    Verified learning outcomes
                  </p>
                  <ul className="list-disc space-y-1 pl-4 text-[var(--marg-text-muted)]">
                    {fact.learningOutcomes.map((lo, idx) => (
                      <li key={idx}>{lo.outcome}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Source Links & Verification Caveats */}
              {linkedSources.length > 0 && (
                <div className="space-y-1">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--marg-text-muted)]">
                    Official sources
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {linkedSources.map((src) => (
                      <a
                        key={src.url}
                        href={src.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded border border-[var(--marg-border)] bg-[var(--marg-bg)] px-2.5 py-1 text-[11px] font-medium text-[var(--marg-forest)] hover:underline dark:text-[var(--marg-lime)]"
                      >
                        <span>{src.title}</span>
                        <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {rec.limitations.length > 0 && (
                <ul className="list-disc space-y-1 pl-4 text-[11px] text-[var(--marg-text-muted)]">
                  {rec.limitations.map((lim, idx) => (
                    <li key={idx}>{lim}</li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        {/* Compact Action Footer */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--marg-border)] pt-3">
          <button
            type="button"
            onClick={() => toggleCourseDetails(rec.sourceRecordId)}
            aria-expanded={isExpanded}
            className="inline-flex items-center gap-1 text-xs font-medium text-[var(--marg-forest)] hover:underline dark:text-[var(--marg-lime)] cursor-pointer"
          >
            <span>{isExpanded ? "Hide Details" : "View Details"}</span>
            {isExpanded ? (
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>

          <Link
            href={`/courses?reportId=${report.id}&recordId=${encodeURIComponent(rec.sourceRecordId)}`}
            className="inline-flex items-center gap-1 text-xs font-medium text-[var(--marg-text-muted)] hover:text-[var(--marg-text)] hover:underline"
          >
            <span>Open Course Page</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </article>
    );
  }

  return (
    <AppSidebarShell activeSection="skill-map">
      <div className="space-y-8">
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--marg-text-muted)] transition-colors hover:text-[var(--marg-text)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Home</span>
          </Link>

          <div className="flex flex-wrap items-center gap-2.5">
            {reports.length > 1 && (
              <select
                aria-label="Select analysis report"
                value={selectedId ?? ""}
                onChange={(e) => handleSelectReport(e.target.value)}
                className="h-9 rounded-md border border-[var(--marg-border)] bg-[var(--marg-surface)] px-3 text-xs font-medium text-[var(--marg-text)]"
              >
                {reports.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.targetTitle} ({formatDisplayDate(r.createdAt)})
                  </option>
                ))}
              </select>
            )}

            {report && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setSavedToast(true);
                  setTimeout(() => setSavedToast(false), 2500);
                }}
              >
                <BookmarkCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{savedToast ? "Report Saved" : "Save Report"}</span>
              </Button>
            )}

            <Button asChild size="sm">
              <Link href="/analyze">
                <FileSearch className="h-3.5 w-3.5" aria-hidden="true" />
                <span>New Analysis</span>
              </Link>
            </Button>
          </div>
        </div>

        {/* Heading & Metadata */}
        <div className="border-b border-[var(--marg-border)] pb-6">
          <h1 className="text-3xl font-semibold tracking-tight text-[var(--marg-text)] sm:text-4xl">
            Your Skill Map
          </h1>
          {report ? (
            <div className="mt-2.5 flex flex-wrap items-center gap-x-3.5 gap-y-1.5 text-sm text-[var(--marg-text-muted)]">
              <span>
                Target occupation:{" "}
                <strong className="font-medium text-[var(--marg-text)]">
                  {report.targetRequirements.targetTitle}
                </strong>
              </span>
              {report.preferredTrainingLocation?.city &&
                report.preferredTrainingLocation?.stateOrUT && (
                  <>
                    <span>·</span>
                    <Link
                      href={`/training-centres?reportId=${report.id}`}
                      data-testid="skill-map-preferred-location"
                      className="inline-flex items-center gap-1 font-medium text-[var(--marg-forest)] hover:underline dark:text-[var(--marg-lime)]"
                    >
                      <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>
                        {report.preferredTrainingLocation.city},{" "}
                        {report.preferredTrainingLocation.stateOrUT}
                      </span>
                    </Link>
                  </>
                )}
              {report.targetRequirements.nsqfLevel && (
                <>
                  <span>·</span>
                  <span>NSQF {report.targetRequirements.nsqfLevel}</span>
                </>
              )}
              <span>·</span>
              <span>Analyzed {formatDisplayDate(report.createdAt)}</span>
            </div>
          ) : (
            <p className="mt-2 text-sm text-[var(--marg-text-muted)]">
              Compare your confirmed resume profile against an official NSQF occupation to map your
              skills and development gaps.
            </p>
          )}
        </div>

        {error && <Alert variant="error">{error}</Alert>}

        {loading ? (
          <div className="grid gap-6 md:grid-cols-2">
            <div className="h-64 animate-pulse rounded-lg border border-[var(--marg-border)] bg-[var(--marg-surface)]" />
            <div className="h-64 animate-pulse rounded-lg border border-[var(--marg-border)] bg-[var(--marg-surface)]" />
          </div>
        ) : !report ? (
          <div className="rounded-lg border border-[var(--marg-border)] bg-[var(--marg-surface)] p-8 sm:p-10">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--marg-text-muted)]">
              NO SKILL MAP YET
            </p>
            <h2 className="mt-2 text-xl font-semibold text-[var(--marg-text)]">
              Run your first skill-gap analysis
            </h2>
            <p className="mt-2 max-w-lg text-sm leading-relaxed text-[var(--marg-text-muted)]">
              Upload your resume and select an official industry occupation to see your confirmed
              skills, target competencies to build, and evidence-backed PMKVY pathways.
            </p>
            <div className="mt-6">
              <Button asChild>
                <Link href="/analyze">
                  <span>Start New Analysis</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </div>
        ) : (
          <>
            {/* Compact Overview: Skills You Have vs Skills to Build */}
            <div className="grid gap-6 md:grid-cols-2">
              {/* Left: Skills you have (DIRECTLY from candidateProfile.skills, progressive disclosure) */}
              <section
                aria-label="Skills you have"
                className="flex flex-col justify-between rounded-lg border border-[var(--marg-border)] bg-[var(--marg-soft-green)] p-6"
              >
                <div>
                  <div className="flex items-start gap-3">
                    <CheckCircle2
                      className="mt-0.5 h-5 w-5 shrink-0 text-[var(--marg-forest)] dark:text-[var(--marg-lime)]"
                      aria-hidden="true"
                    />
                    <div>
                      <h2 className="text-lg font-semibold text-[var(--marg-text)]">
                        Skills you have
                      </h2>
                      <p className="mt-0.5 text-xs text-[var(--marg-text-muted)]">
                        From your confirmed resume ({totalCandidateSkills}{" "}
                        {totalCandidateSkills === 1 ? "skill" : "skills"})
                      </p>
                    </div>
                  </div>

                  {candidateSkillGroups.length === 0 ? (
                    <p className="mt-5 text-sm text-[var(--marg-text-muted)]">
                      No skills were saved in your candidate profile yet.
                    </p>
                  ) : (
                    <div className="mt-4 space-y-3.5">
                      {visibleSkillGroups.map((group) => (
                        <div key={group.key} className="space-y-1.5">
                          <h3 className="text-[11px] font-semibold uppercase tracking-wide text-[var(--marg-forest)] dark:text-[var(--marg-lime)]">
                            {group.label}
                          </h3>
                          <div className="flex flex-wrap gap-1.5">
                            {group.skills.map((skill) => (
                              <span
                                key={skill.itemId}
                                className="inline-flex items-center gap-1 rounded border border-[var(--marg-forest)]/20 bg-[var(--marg-surface)] px-2.5 py-1 text-xs font-medium text-[var(--marg-text)]"
                              >
                                <span>{skill.name}</span>
                                {skill.proficiency && (
                                  <span className="text-[11px] font-normal text-[var(--marg-text-muted)]">
                                    — {skill.proficiency}
                                  </span>
                                )}
                              </span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {totalCandidateSkills > INITIAL_VISIBLE_SKILLS_LIMIT && (
                  <div className="mt-4 border-t border-[var(--marg-forest)]/15 pt-3">
                    <button
                      type="button"
                      onClick={() => setShowAllCandidateSkills((prev) => !prev)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[var(--marg-forest)] hover:underline dark:text-[var(--marg-lime)] cursor-pointer"
                    >
                      <span>
                        {showAllCandidateSkills
                          ? "Show fewer skills"
                          : `View all skills (${totalCandidateSkills})`}
                      </span>
                      {showAllCandidateSkills ? (
                        <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                )}
              </section>

              {/* Right: Skills to build (Concise 2-4 Word Skill Clusters + Status) */}
              <section
                aria-label="Skills to build"
                className="flex flex-col justify-between rounded-lg border border-[var(--marg-border)] bg-[var(--marg-warm-neutral)] p-6"
              >
                <div>
                  <div className="flex items-start gap-3">
                    <Layers
                      className="mt-0.5 h-5 w-5 shrink-0 text-[var(--marg-text)]"
                      aria-hidden="true"
                    />
                    <div>
                      <h2 className="text-lg font-semibold text-[var(--marg-text)]">
                        Skills to build
                      </h2>
                      <p className="mt-0.5 text-xs text-[var(--marg-text-muted)]">
                        Priority competency clusters for {report.targetRequirements.targetTitle}
                      </p>
                    </div>
                  </div>

                  {skillsToBuild.length === 0 ? (
                    <p className="mt-5 text-sm text-[var(--marg-text-muted)]">
                      All listed official competencies are already evidenced in your profile.
                    </p>
                  ) : (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {skillsToBuild.map((item) => {
                        const label = deriveShortGapLabel(item.requirementName, item.clusterLabel);
                        const statusLabel =
                          item.status === "partially_evidenced"
                            ? "Partial"
                            : item.status === "needs_review"
                              ? "Review"
                              : "Gap";
                        return (
                          <button
                            key={item.requirementId}
                            type="button"
                            onClick={() => handleJumpToRequirement(item.requirementId)}
                            title={item.requirementName}
                            className="inline-flex items-center gap-1.5 rounded border border-[var(--marg-border)] bg-[var(--marg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--marg-text)] transition-colors hover:border-[var(--marg-forest)] cursor-pointer"
                          >
                            <span>{label}</span>
                            <span
                              className={cn(
                                "rounded px-1.5 py-0.5 text-[10px] font-medium",
                                item.status === "partially_evidenced"
                                  ? "bg-amber-500/15 text-amber-800 dark:text-amber-300"
                                  : item.status === "needs_review"
                                    ? "bg-[var(--marg-surface-2)] text-[var(--marg-text-muted)]"
                                    : "bg-red-500/10 text-red-700 dark:text-red-300",
                              )}
                            >
                              {statusLabel}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="mt-5 border-t border-[var(--marg-border)] pt-3.5 text-xs text-[var(--marg-text-muted)]">
                  <p className="leading-relaxed">
                    {report.targetRequirements.requirements.length} official competencies checked:{" "}
                    <strong className="font-medium text-[var(--marg-text)]">
                      {evidencedCompetenciesCount} evidenced
                    </strong>
                    ,{" "}
                    <strong className="font-medium text-[var(--marg-text)]">
                      {skillsToBuild.length} to build or review
                    </strong>
                    . Select any cluster to inspect full evidence below.
                  </p>
                </div>
              </section>
            </div>

            {/* Wide Forest-Green PMKVY Banner — Count Strictly Matches Independently Verified PMKVY Cards */}
            <section className="flex flex-wrap items-center justify-between gap-6 rounded-lg bg-[#193D2E] p-6 text-[#FAF8F2] dark:border dark:border-[var(--marg-border)] dark:bg-[#203C2C] sm:p-8">
              <div className="max-w-xl space-y-1.5">
                <p
                  data-testid="pmkvy-banner-count"
                  className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#C9ED83]"
                >
                  PMKVY PATHWAYS · {pmkvyCount} VERIFIED
                </p>
                <h2 className="text-2xl font-semibold tracking-tight text-white">
                  Relevant PMKVY Courses
                </h2>
                <p className="text-sm text-[#E5EED6]/90">
                  {pmkvyCount > 0
                    ? "Independently verified PMKVY 4.0 programmes mapped to your identified skill gaps."
                    : "No verified PMKVY programme match found yet."}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href={report ? `/training-centres?reportId=${report.id}` : "/training-centres"}
                  className="inline-flex h-10 items-center gap-1.5 rounded-md border border-[#C9ED83]/40 px-4 text-xs font-medium text-[#FAF8F2] transition-colors hover:bg-white/10"
                >
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Training Centres</span>
                </Link>
                <Link
                  href={report ? `/courses?reportId=${report.id}` : "/courses"}
                  className="inline-flex h-10 items-center gap-2 rounded-md bg-[#C9ED83] px-5 text-sm font-medium text-[#151713] transition-opacity hover:opacity-90"
                >
                  <span>Explore Courses</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </section>

            {/* Primary PMKVY Recommendations (0-3 Independently Verified PMKVY Programmes) */}
            {verifiedPmkvy.length > 0 ? (
              <section
                aria-label="Verified PMKVY Recommendations"
                className={cn(
                  "grid gap-5",
                  verifiedPmkvy.length === 1
                    ? "grid-cols-1"
                    : verifiedPmkvy.length === 2
                      ? "md:grid-cols-2"
                      : "lg:grid-cols-3",
                )}
              >
                {verifiedPmkvy.map((rec) => renderCourseCard(rec, true))}
              </section>
            ) : (
              <section className="rounded-lg border border-[var(--marg-border)] bg-[var(--marg-surface)] p-6 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-[var(--marg-text)]">
                      No verified PMKVY programme match found yet.
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-[var(--marg-text-muted)]">
                      {report.recommendationResult.noMatchReason ??
                        "MARG only counts programmes whose PMKVY association is independently verified from official MSDE/PMKVY records."}
                    </p>
                  </div>
                  {report.researchResult.records.length === 0 &&
                    report.researchResult.researchWarnings.length > 0 && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handleRetryReportCourseResearch}
                        disabled={retryingResearch}
                        data-testid="skill-map-retry-research-btn"
                      >
                        {retryingResearch ? (
                          <>
                            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                            <span>Retrying...</span>
                          </>
                        ) : (
                          <span>Retry Course Matching</span>
                        )}
                      </Button>
                    )}
                </div>
                {retryResearchError && <Alert variant="warning">{retryResearchError}</Alert>}
              </section>
            )}

            {/* Separate Non-PMKVY General Learning Guidance (Only when 0 verified PMKVY matches) */}
            {pmkvyCount === 0 &&
              report.recommendationResult.generalLearningGuidance &&
              report.recommendationResult.generalLearningGuidance.length > 0 && (
                <section
                  aria-label="General non-PMKVY learning guidance"
                  data-testid="general-non-pmkvy-guidance"
                  className="rounded-lg border border-[var(--marg-border)] bg-[var(--marg-surface)] p-5 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-sm font-semibold text-[var(--marg-text)]">
                      General Learning Guidance
                    </h2>
                    <Badge variant="unknown">
                      Non-PMKVY guidance · Not an official PMKVY programme
                    </Badge>
                  </div>
                  <ul className="grid gap-2.5 sm:grid-cols-2">
                    {report.recommendationResult.generalLearningGuidance.map((item, idx) => (
                      <li
                        key={idx}
                        className="rounded border border-[var(--marg-border)] bg-[var(--marg-bg)] p-3 text-xs space-y-1"
                      >
                        <p className="font-semibold text-[var(--marg-text)]">{item.topic}</p>
                        <p className="leading-relaxed text-[var(--marg-text-muted)]">
                          {item.suggestion}
                        </p>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

            {/* Connected Phase 3 Training Centres Snapshot for Saved Preferred Location */}
            {report.preferredTrainingLocation?.city &&
              report.preferredTrainingLocation?.stateOrUT && (
                <section
                  aria-label="Training centres for preferred location"
                  data-testid="skill-map-centres-snapshot"
                  className="rounded-lg border border-[var(--marg-border)] bg-[var(--marg-surface)] p-5 space-y-3.5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <MapPin
                          className="h-4 w-4 text-[var(--marg-forest)] dark:text-[var(--marg-lime)]"
                          aria-hidden="true"
                        />
                        <h2 className="text-base font-semibold text-[var(--marg-text)]">
                          Training Centres in {report.preferredTrainingLocation.city},{" "}
                          {report.preferredTrainingLocation.stateOrUT}
                        </h2>
                      </div>
                      <p className="mt-1 text-xs text-[var(--marg-text-muted)]">
                        {report.trainingCentreSnapshot
                          ? report.trainingCentreSnapshot.totalListedCentres > 0
                            ? `${report.trainingCentreSnapshot.totalListedCentres} published PMKVY 4.0 directory ${report.trainingCentreSnapshot.totalListedCentres === 1 ? "listing" : "listings"} in ${report.trainingCentreSnapshot.matchedDistrictCanonical ?? report.preferredTrainingLocation.city} (snapshot ${report.trainingCentreSnapshot.sourceSnapshotDate}).`
                            : report.trainingCentreSnapshot.locationGuidance ??
                              "No matching published PMKVY 4.0 directory listings for this location."
                          : "Open Training Centres to search MARG's audited 4,029-centre PMKVY 4.0 directory for this location."}
                      </p>
                    </div>
                    <Button asChild size="sm" variant="outline">
                      <Link href={`/training-centres?reportId=${report.id}`}>
                        <span>View Full Centre Directory</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </Button>
                  </div>

                  {report.trainingCentreSnapshot &&
                    report.trainingCentreSnapshot.sampleCentres.length > 0 && (
                      <>
                        <div className="grid gap-2.5 sm:grid-cols-2">
                          {report.trainingCentreSnapshot.sampleCentres.slice(0, 4).map((c) => (
                            <div
                              key={`${c.tcId}-${c.sourceRow}`}
                              className="rounded border border-[var(--marg-border)] bg-[var(--marg-bg)] p-3 text-xs space-y-1"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <p className="font-semibold text-[var(--marg-text)]">
                                  {c.centreName}
                                </p>
                                <span className="font-mono text-[10px] text-[var(--marg-text-muted)]">
                                  {c.tcId}
                                </span>
                              </div>
                              <p className="text-[var(--marg-text-muted)]">{c.trainingPartner}</p>
                              <p className="text-[11px] text-[var(--marg-text-muted)]">
                                {c.district}, {c.state} · Listed in source dataset · Current status,
                                batches &amp; course mapping unconfirmed
                              </p>
                            </div>
                          ))}
                        </div>
                        <p className="text-[11px] text-[var(--marg-text-muted)]">
                          Source: {report.trainingCentreSnapshot.sourceFilename} (snapshot{" "}
                          {report.trainingCentreSnapshot.sourceSnapshotDate}). The source directory
                          does not establish which qualifications or live batches are offered at
                          each centre.
                        </p>
                      </>
                    )}
                </section>
              )}

            {/* Separate Section: Other Official Qualifications (Collapsed by Default, Never Counted in PMKVY Banner) */}
            {otherOfficialQualifications.length > 0 && (
              <section
                aria-label="Other Official Qualifications"
                data-testid="other-official-qualifications"
                className="rounded-lg border border-[var(--marg-border)] bg-[var(--marg-surface)]"
              >
                <button
                  type="button"
                  onClick={() => setOtherQualsOpen((prev) => !prev)}
                  aria-expanded={otherQualsOpen}
                  className="flex w-full items-center justify-between gap-4 p-4 sm:px-5 text-left cursor-pointer"
                >
                  <div className="space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-base font-semibold text-[var(--marg-text)]">
                        Other Official Qualifications
                      </h2>
                      <Badge variant="navy" className="text-[10px]">
                        {otherOfficialQualifications.length} NQR-only · PMKVY unconfirmed
                      </Badge>
                    </div>
                    <p className="text-xs text-[var(--marg-text-muted)]">
                      Official NQR qualifications whose PMKVY scheme association is unconfirmed.
                      Not counted in verified PMKVY recommendations above.
                    </p>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-[var(--marg-forest)] dark:text-[var(--marg-lime)]">
                    <span>{otherQualsOpen ? "Hide" : "Show"}</span>
                    {otherQualsOpen ? (
                      <ChevronUp className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="h-4 w-4" aria-hidden="true" />
                    )}
                  </span>
                </button>

                {otherQualsOpen && (
                  <div className="border-t border-[var(--marg-border)] p-4 sm:p-5">
                    <div
                      className={cn(
                        "grid gap-5",
                        otherOfficialQualifications.length === 1
                          ? "grid-cols-1"
                          : otherOfficialQualifications.length === 2
                            ? "md:grid-cols-2"
                            : "lg:grid-cols-3",
                      )}
                    >
                      {otherOfficialQualifications.map((rec) => renderCourseCard(rec, false))}
                    </div>
                  </div>
                )}
              </section>
            )}

            {/* Requirement Breakdown (Collapsed by Default; Individual Cards Also Collapsed by Default) */}
            <section
              aria-label="Occupation Competency Breakdown"
              data-testid="requirement-breakdown-section"
              className="rounded-lg border border-[var(--marg-border)] bg-[var(--marg-surface)]"
            >
              <button
                type="button"
                onClick={() => setBreakdownOpen((prev) => !prev)}
                aria-expanded={breakdownOpen}
                className="flex w-full items-center justify-between gap-4 p-4 sm:px-5 text-left cursor-pointer"
              >
                <div className="space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-base font-semibold text-[var(--marg-text)]">
                      Occupation Competency Breakdown
                    </h2>
                    <Badge variant="default" className="text-[10px]">
                      {report.comparisonReport.items.length} official requirements
                    </Badge>
                  </div>
                  <p className="text-xs text-[var(--marg-text-muted)]">
                    Inspect status explanations, resume evidence, missing areas, and suggested next
                    steps for each requirement.
                  </p>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-[var(--marg-forest)] dark:text-[var(--marg-lime)]">
                  <span>{breakdownOpen ? "Hide breakdown" : "Show breakdown"}</span>
                  {breakdownOpen ? (
                    <ChevronUp className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="h-4 w-4" aria-hidden="true" />
                  )}
                </span>
              </button>

              {breakdownOpen && (
                <div className="space-y-3 border-t border-[var(--marg-border)] p-4 sm:p-5">
                  {report.comparisonReport.items.map((item) => (
                    <div
                      key={item.requirementId}
                      id={`req-${encodeURIComponent(item.requirementId)}`}
                    >
                      <ComparisonCard
                        item={item}
                        targetSources={report.targetRequirements.sources}
                        forceExpanded={focusedRequirementId === item.requirementId}
                      />
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Sources & Verification Details (Collapsed by Default — Zero Internal Source IDs) */}
            <SourcesPanel
              sources={allReportSources}
              retrievedAt={report.researchResult.retrievedAt}
              limitations={allLimitations}
              defaultOpen={false}
            />
          </>
        )}
      </div>
    </AppSidebarShell>
  );
}

export default function SkillMapPage() {
  return (
    <Suspense
      fallback={
        <AppSidebarShell activeSection="skill-map">
          <div className="h-64 animate-pulse rounded-lg border border-[var(--marg-border)] bg-[var(--marg-surface)]" />
        </AppSidebarShell>
      }
    >
      <SkillMapContent />
    </Suspense>
  );
}
