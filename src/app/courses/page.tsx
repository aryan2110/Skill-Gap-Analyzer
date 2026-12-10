"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Clock,
  ExternalLink,
  GraduationCap,
  Layers,
  Monitor,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import type {
  CourseRecommendationItem,
  CourseRecommendationResult,
  SearchResearchResult,
  SourceFactRecord,
  SourceRef,
  TargetRequirements,
} from "@/lib/ai/schemas";
import { AppSidebarShell } from "@/components/layout/app-sidebar-shell";
import { QualificationCatalogueExplorer } from "@/components/courses/qualification-catalogue-explorer";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { partitionCourseRecommendations } from "@/lib/skills/group-candidate-skills";
import { cn, formatDisplayDate } from "@/lib/utils";

interface SavedCourseItem {
  id: string;
  reportId?: string;
  sourceRecordId?: string;
  title: string;
  officialIdentifier: string | null;
  recommendationType: string;
  sourceUrl: string | null;
  sourceDomain: string | null;
  retrievedAt: string;
  savedAt: string;
}

interface ReportDetail {
  id: string;
  targetRequirements: TargetRequirements;
  researchResult: SearchResearchResult;
  recommendationResult: CourseRecommendationResult;
  createdAt: string;
}

function getEligibilityLabel(status?: string): {
  label: string;
  variant: "evidenced" | "gap" | "unknown";
} {
  if (status === "meets") return { label: "Meets eligibility", variant: "evidenced" };
  if (status === "does_not_meet") return { label: "Does not meet", variant: "gap" };
  return { label: "Cannot determine", variant: "unknown" };
}

function CoursesContent() {
  const searchParams = useSearchParams();
  const requestedReportId = searchParams.get("reportId");
  const requestedRecordId = searchParams.get("recordId");

  const [savedItems, setSavedItems] = useState<SavedCourseItem[]>([]);
  const [report, setReport] = useState<ReportDetail | null>(null);
  const [selectedRecordId, setSelectedRecordId] = useState<string | null>(null);
  const [selectedSavedId, setSelectedSavedId] = useState<string | null>(null);
  const [showCurriculum, setShowCurriculum] = useState(false);
  const [showLearningOutcomes, setShowLearningOutcomes] = useState(false);
  const [showEligibilityDetails, setShowEligibilityDetails] = useState(false);
  const [showVerificationDetails, setShowVerificationDetails] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        await fetch("/api/session", { method: "POST" });
        const [savedRes, reportsRes] = await Promise.all([
          fetch("/api/saved"),
          fetch("/api/reports"),
        ]);

        const savedJson = savedRes.ok ? await savedRes.json() : { items: [] };
        const reportsJson = reportsRes.ok ? await reportsRes.json() : { reports: [] };
        if (!active) return;

        const saved: SavedCourseItem[] = savedJson.items ?? [];
        setSavedItems(saved);

        const targetReportId = requestedReportId ?? reportsJson.reports?.[0]?.id ?? null;
        if (targetReportId) {
          const detailRes = await fetch(`/api/reports/${targetReportId}`);
          if (detailRes.ok) {
            const detailJson = await detailRes.json();
            if (!active) return;
            const loadedReport: ReportDetail | null = detailJson.report ?? null;
            setReport(loadedReport);
            const allRecs = [
              ...(loadedReport?.recommendationResult?.recommendations ?? []),
              ...(loadedReport?.recommendationResult?.otherOfficialQualifications ?? []),
            ];
            const matchedRecId =
              requestedRecordId && allRecs.some((r) => r.sourceRecordId === requestedRecordId)
                ? requestedRecordId
                : allRecs[0]?.sourceRecordId ?? null;
            setSelectedRecordId(matchedRecId);
          }
        }
        if (!requestedReportId && saved.length > 0) {
          setSelectedSavedId((prev) => prev ?? saved[0]?.id ?? null);
        }
      } catch {
        if (active) setError("Could not load courses right now.");
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [requestedReportId, requestedRecordId]);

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
    return map;
  }, [report]);

  const { verifiedPmkvy, otherOfficialQualifications } = useMemo(
    () => partitionCourseRecommendations(report?.recommendationResult, recordsById),
    [report, recordsById],
  );

  const allRecommendations = useMemo(
    () => [...verifiedPmkvy, ...otherOfficialQualifications],
    [verifiedPmkvy, otherOfficialQualifications],
  );

  const activeRec: CourseRecommendationItem | null =
    allRecommendations.find((r) => r.sourceRecordId === selectedRecordId) ??
    allRecommendations[0] ??
    null;
  const activeFact: SourceFactRecord | null = activeRec
    ? recordsById.get(activeRec.sourceRecordId) ?? null
    : null;
  const isActivePmkvyVerified = Boolean(
    activeRec &&
      activeFact &&
      activeRec.recommendationType === "pmkvy_association_confirmed" &&
      activeFact.pmkvyAssociation.state === "supported",
  );

  const activeSaved: SavedCourseItem | null =
    !activeRec && savedItems.length > 0
      ? savedItems.find((s) => s.id === selectedSavedId) ?? savedItems[0] ?? null
      : null;

  const isCurrentSaved = Boolean(
    activeRec &&
      savedItems.some(
        (s) =>
          s.sourceRecordId === activeRec.sourceRecordId ||
          (activeFact?.officialTitle && s.title === activeFact.officialTitle),
      ),
  );

  async function handleSaveCurrent() {
    if (!report || !activeRec || !activeFact) return;
    const firstSource = activeFact.sourceRefIds
      .map((id) => sourcesById.get(id))
      .find((s): s is SourceRef => Boolean(s));

    try {
      const res = await fetch("/api/saved", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reportId: report.id,
          sourceRecordId: activeRec.sourceRecordId,
          title: activeFact.officialTitle ?? "PMKVY Course",
          officialIdentifier: activeFact.officialIdentifier,
          recommendationType: activeRec.recommendationType,
          sourceUrl: firstSource?.url ?? null,
          sourceDomain: firstSource?.domain ?? null,
          retrievedAt: report.researchResult.retrievedAt,
        }),
      });
      if (res.ok) {
        const refreshed = await fetch("/api/saved");
        if (refreshed.ok) {
          const json = await refreshed.json();
          setSavedItems(json.items ?? []);
        }
      }
    } catch {
      setError("Could not save this course.");
    }
  }

  async function handleRemoveSaved(id: string) {
    try {
      const res = await fetch(`/api/saved/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed");
      setSavedItems((prev) => prev.filter((item) => item.id !== id));
    } catch {
      setError("Could not remove saved course.");
    }
  }

  const activeSources = activeFact
    ? activeFact.sourceRefIds
        .map((id) => sourcesById.get(id))
        .filter((s): s is SourceRef => Boolean(s))
    : [];

  const eligibilityList = useMemo(() => {
    if (!activeFact) return [];
    if (activeFact.eligibilityAlternatives && activeFact.eligibilityAlternatives.length > 0) {
      return activeFact.eligibilityAlternatives;
    }
    if (activeFact.eligibility.statedText) {
      return activeFact.eligibility.statedText
        .split(/\s+OR\s+|\s*·\s*/i)
        .map((s) => s.trim())
        .filter(Boolean);
    }
    return [];
  }, [activeFact]);

  const eligBadge = getEligibilityLabel(activeRec?.eligibilityStatus);

  return (
    <AppSidebarShell activeSection="courses">
      <div className="space-y-8">
        {/* Top Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            href={report ? `/skill-map?reportId=${report.id}` : "/skill-map"}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--marg-text-muted)] transition-colors hover:text-[var(--marg-text)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Skill Map</span>
          </Link>

          {allRecommendations.length > 1 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-[var(--marg-text-muted)]">Switch course:</span>
              {allRecommendations.map((rec, idx) => {
                const fact = recordsById.get(rec.sourceRecordId);
                const selected = rec.sourceRecordId === activeRec?.sourceRecordId;
                const isPmkvy = rec.recommendationType === "pmkvy_association_confirmed";
                return (
                  <button
                    key={rec.sourceRecordId}
                    type="button"
                    onClick={() => {
                      setSelectedRecordId(rec.sourceRecordId);
                      setSelectedSavedId(null);
                      setShowCurriculum(false);
                      setShowLearningOutcomes(false);
                      setShowEligibilityDetails(false);
                      setShowVerificationDetails(false);
                    }}
                    className={cn(
                      "rounded px-2.5 py-1 text-xs font-medium border transition-colors cursor-pointer",
                      selected
                        ? "border-[var(--marg-forest)] bg-[var(--marg-lime)] text-[var(--marg-lime-fg)]"
                        : "border-[var(--marg-border)] bg-[var(--marg-surface)] text-[var(--marg-text-muted)] hover:text-[var(--marg-text)]",
                    )}
                  >
                    {isPmkvy ? "PMKVY · " : "NQR · "}
                    {fact?.officialTitle
                      ? fact.officialTitle.slice(0, 26) +
                        (fact.officialTitle.length > 26 ? "…" : "")
                      : `Course ${idx + 1}`}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {error && <Alert variant="error">{error}</Alert>}

        {loading ? (
          <div className="space-y-4">
            <div className="h-48 animate-pulse rounded-lg border border-[var(--marg-border)] bg-[var(--marg-surface)]" />
            <div className="h-32 animate-pulse rounded-lg border border-[var(--marg-border)] bg-[var(--marg-surface)]" />
          </div>
        ) : activeRec && activeFact ? (
          <div className="space-y-8">
            {/* 1. TOP: Course Identity */}
            <section className="grid items-start gap-6 border-b border-[var(--marg-border)] pb-8 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-8">
                <div className="flex flex-wrap items-center gap-2">
                  {isActivePmkvyVerified ? (
                    <>
                      <Badge variant="evidenced">
                        <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                        <span>PMKVY 4.0 Verified</span>
                      </Badge>
                      {activeFact.schemeComponent && (
                        <Badge variant="teal">{activeFact.schemeComponent}</Badge>
                      )}
                    </>
                  ) : (
                    <Badge variant="navy">
                      Official NQR qualification · PMKVY association unconfirmed
                    </Badge>
                  )}
                  {activeFact.officialIdentifier && (
                    <span className="text-xs font-mono text-[var(--marg-text-muted)]">
                      {activeFact.officialIdentifier}
                    </span>
                  )}
                </div>

                <h1 className="text-3xl font-semibold leading-tight tracking-tight text-[var(--marg-text)] sm:text-4xl">
                  {activeFact.officialTitle ?? "Official Qualification"}
                </h1>

                <p className="text-xs text-[var(--marg-text-muted)]">
                  {[
                    activeFact.sectorName ? `Sector: ${activeFact.sectorName}` : null,
                    activeFact.awardingBody ? `Awarding body: ${activeFact.awardingBody}` : null,
                    report?.targetRequirements?.targetTitle
                      ? `Mapped to ${report.targetRequirements.targetTitle}`
                      : null,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </p>

                <p className="max-w-2xl text-sm leading-relaxed text-[var(--marg-text-muted)] sm:text-base">
                  {activeRec.whyRecommended}
                </p>

                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <Button asChild size="sm">
                    <Link
                      href={
                        report ? `/training-centres?reportId=${report.id}` : "/training-centres"
                      }
                    >
                      <span>Find Centres</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </Button>
                  <Button
                    type="button"
                    variant={isCurrentSaved ? "secondary" : "outline"}
                    size="sm"
                    onClick={handleSaveCurrent}
                    disabled={isCurrentSaved}
                  >
                    <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{isCurrentSaved ? "Saved" : "Save Course"}</span>
                  </Button>
                  {activeSources.map((src) => (
                    <a
                      key={src.url}
                      href={src.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-8 items-center gap-1.5 rounded border border-[var(--marg-border)] px-3 text-xs font-medium text-[var(--marg-text)] hover:bg-[var(--marg-surface-2)]"
                    >
                      <span>{src.domain}</span>
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-4">
                <div className="overflow-hidden rounded-md border border-[var(--marg-border)] bg-[var(--marg-surface)]">
                  <img
                    src="/images/course-workshop.jpg"
                    alt="Vocational training workshop"
                    className="aspect-[16/10] w-full object-cover"
                  />
                </div>
              </div>
            </section>

            {/* 2. SECOND: Course Facts (Compact 4-block horizontal grid) */}
            <section
              aria-label="Course facts"
              className="grid grid-cols-1 gap-4 border-b border-[var(--marg-border)] pb-8 sm:grid-cols-2 lg:grid-cols-4"
            >
              <div className="rounded-md border border-[var(--marg-border)] bg-[var(--marg-surface)] p-4">
                <div className="flex items-center gap-2 text-xs text-[var(--marg-text-muted)]">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Duration</span>
                </div>
                <p className="mt-2 text-sm font-medium text-[var(--marg-text)]">
                  {activeFact.duration.numericHours
                    ? `${activeFact.duration.numericHours} notional hours (Official NQR)`
                    : activeFact.duration.statedText ?? "Not specified in source"}
                </p>
                {activeFact.durationDiscrepancyNote && (
                  <p className="mt-1.5 text-[11px] leading-snug text-amber-700 dark:text-amber-300">
                    Note: {activeFact.durationDiscrepancyNote}
                  </p>
                )}
              </div>

              <div className="rounded-md border border-[var(--marg-border)] bg-[var(--marg-surface)] p-4">
                <div className="flex items-center gap-2 text-xs text-[var(--marg-text-muted)]">
                  <Monitor className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Delivery Mode</span>
                </div>
                <p className="mt-2 text-sm font-medium text-[var(--marg-text)]">
                  {activeFact.batchDetails?.deliveryMode ?? "Check live batches on SIDH"}
                </p>
                <p className="mt-1 text-[11px] text-[var(--marg-text-muted)]">
                  Live batch availability is unconfirmed locally.
                </p>
              </div>

              <div className="rounded-md border border-[var(--marg-border)] bg-[var(--marg-surface)] p-4">
                <div className="flex items-center justify-between gap-2 text-xs text-[var(--marg-text-muted)]">
                  <span className="inline-flex items-center gap-1.5">
                    <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Eligibility</span>
                  </span>
                  <Badge variant={eligBadge.variant} className="text-[10px]">
                    {eligBadge.label}
                  </Badge>
                </div>
                <p className="mt-2 text-xs font-medium leading-snug text-[var(--marg-text)]">
                  {eligibilityList.length > 0
                    ? eligibilityList[0] +
                      (eligibilityList.length > 1
                        ? ` (+${eligibilityList.length - 1} alternative${eligibilityList.length - 1 === 1 ? "" : "s"})`
                        : "")
                    : "Not specified in source"}
                </p>
              </div>

              <div className="rounded-md border border-[var(--marg-border)] bg-[var(--marg-surface)] p-4">
                <div className="flex items-center gap-2 text-xs text-[var(--marg-text-muted)]">
                  <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>NSQF Level</span>
                </div>
                <p className="mt-2 text-sm font-medium text-[var(--marg-text)]">
                  {activeFact.qualificationLevel
                    ? `NSQF ${activeFact.qualificationLevel}`
                    : "Not specified in source"}
                </p>
                {activeFact.awardingBody && (
                  <p className="mt-1 text-[11px] text-[var(--marg-text-muted)]">
                    {activeFact.awardingBody}
                  </p>
                )}
              </div>
            </section>

            {/* 3. THIRD: Full-Width "How this course addresses your skill gaps" (Responsive 2-col grid) */}
            <section
              aria-label="How this course addresses your skill gaps"
              data-testid="course-gap-coverage-section"
              className="space-y-4 rounded-lg border border-[var(--marg-border)] bg-[var(--marg-soft-green)] p-5 sm:p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Layers
                    className="h-4 w-4 text-[var(--marg-forest)] dark:text-[var(--marg-lime)]"
                    aria-hidden="true"
                  />
                  <h2 className="text-lg font-semibold text-[var(--marg-text)]">
                    How this course addresses your skill gaps
                  </h2>
                </div>
                <span className="text-xs text-[var(--marg-text-muted)]">
                  {activeRec.gapCoverage.length > 0
                    ? `${activeRec.gapCoverage.length} mapped ${activeRec.gapCoverage.length === 1 ? "competency" : "competencies"}`
                    : "Verified qualification alignment"}
                </span>
              </div>

              {activeRec.gapCoverage.length > 0 ? (
                <div
                  data-testid="course-gap-coverage-grid"
                  className={cn(
                    "grid gap-4 md:grid-cols-2",
                    activeRec.gapCoverage.length === 1 && "md:grid-cols-1",
                  )}
                >
                  {activeRec.gapCoverage.map((gap) => (
                    <article
                      key={gap.requirementId}
                      className="flex flex-col justify-between rounded-md border border-[var(--marg-forest)]/20 bg-[var(--marg-surface)] p-4 text-xs space-y-2"
                    >
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <h3 className="text-sm font-semibold text-[var(--marg-text)]">
                            {gap.requirementName}
                          </h3>
                          <Badge
                            variant={gap.coverage === "direct" ? "evidenced" : "partial"}
                            className="shrink-0 text-[10px]"
                          >
                            {gap.coverage === "direct"
                              ? "Direct coverage"
                              : gap.coverage === "partial"
                                ? "Partial coverage"
                                : "Not established"}
                          </Badge>
                        </div>

                        {gap.curriculumModuleTitle && (
                          <p className="text-[11px] font-medium text-[var(--marg-forest)] dark:text-[var(--marg-lime)]">
                            Module: {gap.curriculumModuleTitle}
                            {gap.nosReference ? ` · NOS ${gap.nosReference}` : ""}
                          </p>
                        )}
                      </div>

                      <p className="leading-relaxed text-[var(--marg-text-muted)]">{gap.reason}</p>
                    </article>
                  ))}
                </div>
              ) : activeFact.skillsCovered.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {activeFact.skillsCovered.map((sk) => (
                    <span
                      key={sk}
                      className="inline-flex items-center rounded border border-[var(--marg-forest)]/20 bg-[var(--marg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--marg-text)]"
                    >
                      {sk}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[var(--marg-text-muted)]">
                  Aligns with the target occupation requirements.
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--marg-forest)]/15 pt-3.5 text-xs">
                <p className="text-[var(--marg-text-muted)]">
                  <strong className="font-medium text-[var(--marg-text)]">Eligibility note: </strong>
                  {activeRec.eligibilityAssessment}
                </p>
                <Button asChild size="sm">
                  <Link
                    href={report ? `/training-centres?reportId=${report.id}` : "/training-centres"}
                  >
                    <span>Find Centres</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </Button>
              </div>
            </section>

            {/* 4. FOURTH: Official Curriculum & Expandable Details (All Collapsed by Default, Full Width) */}
            <section aria-label="Official curriculum and provenance" className="space-y-3">
              {/* 4A. Official Curriculum & NOS Modules */}
              <div className="rounded-md border border-[var(--marg-border)] bg-[var(--marg-surface)]">
                <button
                  type="button"
                  onClick={() => setShowCurriculum((prev) => !prev)}
                  aria-expanded={showCurriculum}
                  data-testid="toggle-course-curriculum"
                  className="flex w-full items-center justify-between gap-3 px-5 py-3.5 text-left cursor-pointer"
                >
                  <div>
                    <p className="text-sm font-semibold text-[var(--marg-text)]">
                      Official Curriculum &amp; NOS Modules
                    </p>
                    <p className="mt-0.5 text-xs text-[var(--marg-text-muted)]">
                      {activeFact.curriculumModules.length > 0
                        ? `${activeFact.curriculumModules.length} official NOS modules verified from NQR`
                        : "Detailed module list not published in the retrieved excerpt"}
                    </p>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-[var(--marg-forest)] dark:text-[var(--marg-lime)]">
                    <span>{showCurriculum ? "Hide" : "Expand"}</span>
                    {showCurriculum ? (
                      <ChevronUp className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="h-4 w-4" aria-hidden="true" />
                    )}
                  </span>
                </button>

                {showCurriculum && (
                  <div className="border-t border-[var(--marg-border)] p-4 sm:p-5">
                    {activeFact.curriculumModules.length > 0 ? (
                      <ul className="divide-y divide-[var(--marg-border)] rounded-md border border-[var(--marg-border)] bg-[var(--marg-bg)]">
                        {activeFact.curriculumModules.map((mod, idx) => (
                          <li key={idx} className="p-3.5">
                            <div className="flex flex-wrap items-baseline justify-between gap-2">
                              <p className="text-xs font-medium text-[var(--marg-text)] sm:text-sm">
                                {mod.title}
                              </p>
                              {mod.moduleCode && (
                                <span className="font-mono text-[11px] text-[var(--marg-forest)] dark:text-[var(--marg-lime)]">
                                  {mod.moduleCode}
                                </span>
                              )}
                            </div>
                            {(mod.evidenceExcerpt || mod.topics.length > 0) && (
                              <p className="mt-1 text-[11px] text-[var(--marg-text-muted)]">
                                {[mod.evidenceExcerpt, ...mod.topics]
                                  .filter(Boolean)
                                  .join(" · ")}
                              </p>
                            )}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-xs text-[var(--marg-text-muted)]">
                        Detailed module syllabus was not published in the retrieved source excerpt.
                        Check the official source link above for full curriculum details.
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* 4B. Verified Learning Outcomes */}
              {activeFact.learningOutcomes.length > 0 && (
                <div className="rounded-md border border-[var(--marg-border)] bg-[var(--marg-surface)]">
                  <button
                    type="button"
                    onClick={() => setShowLearningOutcomes((prev) => !prev)}
                    aria-expanded={showLearningOutcomes}
                    data-testid="toggle-learning-outcomes"
                    className="flex w-full items-center justify-between gap-3 px-5 py-3.5 text-left cursor-pointer"
                  >
                    <div>
                      <p className="text-sm font-semibold text-[var(--marg-text)]">
                        Verified Learning Outcomes
                      </p>
                      <p className="mt-0.5 text-xs text-[var(--marg-text-muted)]">
                        {activeFact.learningOutcomes.length} verified{" "}
                        {activeFact.learningOutcomes.length === 1 ? "outcome" : "outcomes"} from
                        official NQR record
                      </p>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-[var(--marg-forest)] dark:text-[var(--marg-lime)]">
                      <span>{showLearningOutcomes ? "Hide" : "Expand"}</span>
                      {showLearningOutcomes ? (
                        <ChevronUp className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="h-4 w-4" aria-hidden="true" />
                      )}
                    </span>
                  </button>

                  {showLearningOutcomes && (
                    <div className="border-t border-[var(--marg-border)] p-4 sm:p-5">
                      <ul className="space-y-2">
                        {activeFact.learningOutcomes.map((lo, idx) => (
                          <li
                            key={idx}
                            className="flex items-start gap-2.5 text-xs leading-relaxed text-[var(--marg-text)] sm:text-sm"
                          >
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--marg-forest)] dark:bg-[var(--marg-lime)]" />
                            <span>{lo.outcome}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              {/* 4C. Eligibility Details (Structured Alternatives + Assessment) */}
              <div className="rounded-md border border-[var(--marg-border)] bg-[var(--marg-surface)]">
                <button
                  type="button"
                  onClick={() => setShowEligibilityDetails((prev) => !prev)}
                  aria-expanded={showEligibilityDetails}
                  data-testid="toggle-eligibility-details"
                  className="flex w-full items-center justify-between gap-3 px-5 py-3.5 text-left cursor-pointer"
                >
                  <div>
                    <p className="text-sm font-semibold text-[var(--marg-text)]">
                      Eligibility Details
                    </p>
                    <p className="mt-0.5 text-xs text-[var(--marg-text-muted)]">
                      {eligibilityList.length > 0
                        ? `${eligibilityList.length} official entry ${eligibilityList.length === 1 ? "criterion" : "alternatives"} · ${eligBadge.label}`
                        : "Eligibility criteria not stated in retrieved source"}
                    </p>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-[var(--marg-forest)] dark:text-[var(--marg-lime)]">
                    <span>{showEligibilityDetails ? "Hide" : "Expand"}</span>
                    {showEligibilityDetails ? (
                      <ChevronUp className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="h-4 w-4" aria-hidden="true" />
                    )}
                  </span>
                </button>

                {showEligibilityDetails && (
                  <div className="space-y-3 border-t border-[var(--marg-border)] p-4 sm:p-5 text-xs">
                    {eligibilityList.length > 0 ? (
                      <ul className="space-y-1.5 rounded border border-[var(--marg-border)] bg-[var(--marg-bg)] p-3.5 text-[var(--marg-text)]">
                        {eligibilityList.map((alt, idx) => (
                          <li key={idx} className="leading-relaxed">
                            {idx > 0 && (
                              <span className="mr-1.5 text-[10px] font-semibold uppercase text-[var(--marg-text-muted)]">
                                OR
                              </span>
                            )}
                            {alt}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-[var(--marg-text-muted)]">
                        Official eligibility criteria were not stated in the retrieved source
                        record.
                      </p>
                    )}
                    <p className="text-[var(--marg-text-muted)]">
                      <strong className="font-medium text-[var(--marg-text)]">Assessment: </strong>
                      {activeRec.eligibilityAssessment}
                    </p>
                  </div>
                )}
              </div>

              {/* 4D. Official Source Provenance & Verification Status */}
              <div className="rounded-md border border-[var(--marg-border)] bg-[var(--marg-surface)]">
                <button
                  type="button"
                  onClick={() => setShowVerificationDetails((prev) => !prev)}
                  aria-expanded={showVerificationDetails}
                  data-testid="toggle-source-provenance"
                  className="flex w-full items-center justify-between gap-3 px-5 py-3.5 text-left cursor-pointer"
                >
                  <div>
                    <p className="text-sm font-semibold text-[var(--marg-text)]">
                      Official Source Provenance &amp; Verification Status
                    </p>
                    <p className="mt-0.5 text-xs text-[var(--marg-text-muted)]">
                      {activeSources.length} official{" "}
                      {activeSources.length === 1 ? "reference" : "references"} · Independent
                      claim verification breakdown
                    </p>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-[var(--marg-forest)] dark:text-[var(--marg-lime)]">
                    <span>{showVerificationDetails ? "Hide" : "Expand"}</span>
                    {showVerificationDetails ? (
                      <ChevronUp className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="h-4 w-4" aria-hidden="true" />
                    )}
                  </span>
                </button>
                {showVerificationDetails && (
                  <div className="space-y-3 border-t border-[var(--marg-border)] p-4 sm:p-5 text-xs">
                    {!isActivePmkvyVerified && activeFact.schemeComponent && (
                      <div className="rounded border border-[var(--marg-border)] bg-[var(--marg-bg)] p-3 text-[11px] text-[var(--marg-text-muted)]">
                        <strong className="font-semibold text-[var(--marg-text)]">
                          Unconfirmed NQR delivery metadata:{" "}
                        </strong>
                        NQR lists delivery classification &ldquo;{activeFact.schemeComponent}&rdquo;
                        (Short Term Training), which describes general NQR training delivery and
                        does not confirm PMKVY 4.0 scheme association.
                      </div>
                    )}

                    {activeFact.durationDiscrepancyNote && (
                      <div className="rounded border border-amber-500/30 bg-amber-500/5 p-3 text-[11px] text-amber-800 dark:text-amber-300">
                        <strong className="font-semibold">Duration provenance note: </strong>
                        {activeFact.durationDiscrepancyNote}
                      </div>
                    )}

                    {activeFact.verificationBreakdown && (
                      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
                        {Object.entries(activeFact.verificationBreakdown).map(([k, v]) => (
                          <div
                            key={k}
                            className="rounded border border-[var(--marg-border)] bg-[var(--marg-bg)] px-2.5 py-2"
                          >
                            <p className="text-[10px] uppercase text-[var(--marg-text-muted)]">
                              {k.replace(/([A-Z])/g, " $1")}
                            </p>
                            <p className="mt-0.5 font-medium capitalize text-[var(--marg-text)]">
                              {v.replaceAll("_", " ")}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="space-y-1.5">
                      <p className="font-medium text-[var(--marg-text)]">
                        Supporting Official Sources
                      </p>
                      {activeSources.map((src) => (
                        <div
                          key={src.url}
                          className="flex flex-wrap items-center justify-between gap-2 rounded border border-[var(--marg-border)] bg-[var(--marg-bg)] px-3 py-2"
                        >
                          <div>
                            <p className="font-medium text-[var(--marg-text)]">{src.title}</p>
                            <p className="text-[11px] text-[var(--marg-text-muted)]">
                              {src.publisher}
                              {src.publicationOrValidityDate
                                ? ` · Date/Validity: ${src.publicationOrValidityDate}`
                                : ""}
                            </p>
                          </div>
                          <a
                            href={src.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-medium text-[var(--marg-forest)] hover:underline dark:text-[var(--marg-lime)]"
                          >
                            <span>Open source</span>
                            <ExternalLink className="h-3 w-3" aria-hidden="true" />
                          </a>
                        </div>
                      ))}
                    </div>

                    {activeRec.limitations.length > 0 && (
                      <ul className="list-disc space-y-1 pl-4 text-[11px] text-[var(--marg-text-muted)]">
                        {activeRec.limitations.map((lim, idx) => (
                          <li key={idx}>{lim}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>
            </section>
          </div>
        ) : activeSaved ? (
          <div className="space-y-6">
            <div className="rounded-lg border border-[var(--marg-border)] bg-[var(--marg-surface)] p-6 sm:p-8">
              <Badge
                variant={
                  activeSaved.recommendationType === "pmkvy_association_confirmed"
                    ? "evidenced"
                    : "navy"
                }
              >
                {activeSaved.recommendationType === "pmkvy_association_confirmed"
                  ? "PMKVY 4.0 Verified"
                  : "Official NQR qualification · PMKVY association unconfirmed"}
              </Badge>
              <h1 className="mt-3 text-2xl font-semibold text-[var(--marg-text)] sm:text-3xl">
                {activeSaved.title}
              </h1>
              <p className="mt-2 text-xs text-[var(--marg-text-muted)]">
                {activeSaved.officialIdentifier ? `ID: ${activeSaved.officialIdentifier} · ` : ""}
                Retrieved {formatDisplayDate(activeSaved.retrievedAt)}
                {activeSaved.sourceDomain ? ` · ${activeSaved.sourceDomain}` : ""}
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                {activeSaved.sourceUrl && (
                  <Button asChild size="sm">
                    <a
                      href={activeSaved.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <span>Open Official Source</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </Button>
                )}
                <Button asChild variant="outline" size="sm">
                  <Link href="/training-centres">
                    <span>Find Centres</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-lg border border-[var(--marg-border)] bg-[var(--marg-surface)] p-8 sm:p-10">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--marg-text-muted)]">
              SAVED &amp; RECOMMENDED COURSES
            </p>
            <h1 className="mt-2 text-2xl font-semibold text-[var(--marg-text)]">
              No course selected yet
            </h1>
            <p className="mt-2 max-w-lg text-sm leading-relaxed text-[var(--marg-text-muted)]">
              Run a skill-gap analysis to discover verified PMKVY and NSQF programmes tailored to
              your missing skills, or bookmark a course from your Skill Map.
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
        )}

        {/* Saved Courses List */}
        {savedItems.length > 0 && (
          <section className="border-t border-[var(--marg-border)] pt-8">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-[var(--marg-text-muted)]">
              Your Saved Courses ({savedItems.length})
            </h2>
            <div className="mt-4 divide-y divide-[var(--marg-border)] rounded-md border border-[var(--marg-border)] bg-[var(--marg-surface)]">
              {savedItems.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-4 p-4"
                >
                  <div>
                    <p className="text-sm font-medium text-[var(--marg-text)]">{item.title}</p>
                    <p className="mt-0.5 text-xs text-[var(--marg-text-muted)]">
                      {item.officialIdentifier ? `${item.officialIdentifier} · ` : ""}
                      Retrieved {formatDisplayDate(item.retrievedAt)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {item.sourceUrl && (
                      <a
                        href={item.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-8 items-center gap-1 rounded border border-[var(--marg-border)] px-2.5 text-xs font-medium text-[var(--marg-text)] hover:bg-[var(--marg-surface-2)]"
                      >
                        <span>Source</span>
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    )}
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      aria-label={`Remove ${item.title}`}
                      onClick={() => handleRemoveSaved(item.id)}
                    >
                      <Trash2 className="h-4 w-4 text-rose-600" aria-hidden="true" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Audited Qualification & Crosswalk Catalogue Explorer (Phases 1 & 2) */}
        <QualificationCatalogueExplorer />
      </div>
    </AppSidebarShell>
  );
}

export default function CoursesPage() {
  return (
    <Suspense
      fallback={
        <AppSidebarShell activeSection="courses">
          <div className="h-64 animate-pulse rounded-lg border border-[var(--marg-border)] bg-[var(--marg-surface)]" />
        </AppSidebarShell>
      }
    >
      <CoursesContent />
    </Suspense>
  );
}
