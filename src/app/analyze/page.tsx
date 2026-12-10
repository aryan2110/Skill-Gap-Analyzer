"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ExternalLink,
  FileUp,
  Loader2,
  MapPin,
  Search,
  Sparkles,
} from "lucide-react";
import {
  CANDIDATE_PROFILE_SCHEMA_VERSION,
  type CandidateProfileDraft,
  type ComparisonReport,
  type CourseRecommendationResult,
  type ProfileSourceMode,
  type SearchResearchResult,
  type SourceFactRecord,
  type TargetRequirements,
} from "@/lib/ai/schemas";
import type {
  OccupationRecord,
  SectorCatalogueItem,
} from "@/lib/catalogues/schemas";
import type { TrainingCentreReportSnapshot } from "@/lib/db/models";

interface EnrichedOccupationOption extends OccupationRecord {
  foundationVerification?: {
    existsInNqrSnapshot: boolean;
    qpRelationshipStatus: string;
    pmkvySchemeAssociation: string;
    hasVerifiedCompetencyFramework: boolean;
  };
}
import {
  INDIAN_STATES_AND_UTS,
  isValidIndianStateOrUT,
  normalizeStateName,
} from "@/lib/catalogues/location-aliases";
import { extractResumeTextInBrowser } from "@/features/resume/browser-extractor";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { ProfileEditor } from "@/components/profile/profile-editor";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import {
  buildAnalysisCompletionPreview,
  partitionCourseRecommendations,
} from "@/lib/skills/group-candidate-skills";
import { cn } from "@/lib/utils";

const EMPTY_PROFILE: CandidateProfileDraft = {
  schemaVersion: CANDIDATE_PROFILE_SCHEMA_VERSION,
  profileSummary: "",
  skills: [],
  education: [],
  experience: [],
  projects: [],
  certifications: [],
  completedCourses: [],
  relevantCoursework: [],
  languages: [],
  additionalInfo: [],
  extractionWarnings: [],
};

const STAGES = [
  { num: "01", label: "Input" },
  { num: "02", label: "Review" },
  { num: "03", label: "Result" },
];

function toProfileDraft(raw: Record<string, unknown>): CandidateProfileDraft {
  return {
    schemaVersion: CANDIDATE_PROFILE_SCHEMA_VERSION,
    profileSummary: typeof raw.profileSummary === "string" ? raw.profileSummary : "",
    skills: Array.isArray(raw.skills) ? (raw.skills as CandidateProfileDraft["skills"]) : [],
    education: Array.isArray(raw.education)
      ? (raw.education as CandidateProfileDraft["education"])
      : [],
    experience: Array.isArray(raw.experience)
      ? (raw.experience as CandidateProfileDraft["experience"])
      : [],
    projects: Array.isArray(raw.projects)
      ? (raw.projects as CandidateProfileDraft["projects"])
      : [],
    certifications: Array.isArray(raw.certifications)
      ? (raw.certifications as CandidateProfileDraft["certifications"])
      : [],
    completedCourses: Array.isArray(raw.completedCourses)
      ? (raw.completedCourses as CandidateProfileDraft["completedCourses"])
      : [],
    relevantCoursework: Array.isArray(raw.relevantCoursework)
      ? (raw.relevantCoursework as string[])
      : [],
    languages: Array.isArray(raw.languages) ? (raw.languages as string[]) : [],
    additionalInfo: Array.isArray(raw.additionalInfo)
      ? (raw.additionalInfo as string[])
      : [],
    extractionWarnings: Array.isArray(raw.extractionWarnings)
      ? (raw.extractionWarnings as string[])
      : [],
  };
}

export default function AnalyzePage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const inFlightRef = useRef(false);

  const [step, setStep] = useState(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  // Step 1: Resume & consent
  const [resumeText, setResumeText] = useState("");
  const [consentGiven, setConsentGiven] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);

  // Step 2: Profile
  const [profile, setProfile] = useState<CandidateProfileDraft>(EMPTY_PROFILE);
  const [profileSourceMode, setProfileSourceMode] = useState<ProfileSourceMode>("manual");
  const [savedProfileId, setSavedProfileId] = useState<string | null>(null);
  const [savedRevision, setSavedRevision] = useState<number>(1);

  // Step 3: Official Occupation Catalogue selection (Sector -> Official Job Role)
  const [sectors, setSectors] = useState<SectorCatalogueItem[]>([]);
  const [catalogueOccupations, setCatalogueOccupations] = useState<EnrichedOccupationOption[]>([]);
  const [selectedSectorId, setSelectedSectorId] = useState<string>("it-ites");
  const [roleSearchQuery, setRoleSearchQuery] = useState("");
  const [selectedOccupationId, setSelectedOccupationId] = useState<string | null>(null);
  const [targetRequirements, setTargetRequirements] = useState<TargetRequirements | null>(null);

  // Step 4 & 5: Compulsory Preferred Training Location + Concise Completion Results
  const [preferredCity, setPreferredCity] = useState("");
  const [preferredState, setPreferredState] = useState("");
  const [locationTouched, setLocationTouched] = useState({ city: false, state: false });
  const [suggestedCitiesByState, setSuggestedCitiesByState] = useState<Record<string, string[]>>(
    {},
  );
  const [comparison, setComparison] = useState<ComparisonReport | null>(null);
  const [research, setResearch] = useState<SearchResearchResult | null>(null);
  const [recommendations, setRecommendations] = useState<CourseRecommendationResult | null>(null);
  const [centreSnapshot, setCentreSnapshot] = useState<TrainingCentreReportSnapshot | null>(null);
  const [savedReportId, setSavedReportId] = useState<string | null>(null);
  const [analysisStageLabel, setAnalysisStageLabel] = useState<string>("Building skill map...");
  const [researchError, setResearchError] = useState<string | null>(null);
  const [retryingResearch, setRetryingResearch] = useState(false);

  const activeStageIndex = step === 1 ? 0 : step >= 5 ? 2 : 1;

  function goToStep(nextStep: number) {
    setError(null);
    setStep(nextStep);
  }

  useEffect(() => {
    async function initSessionAndProfile() {
      try {
        await fetch("/api/session", { method: "POST" });
        const [profileRes, catalogueRes, centreMetaRes] = await Promise.all([
          fetch("/api/profile"),
          fetch("/api/catalogues/occupations"),
          fetch("/api/catalogues/centres?meta=1", { cache: "no-store" }),
        ]);
        if (profileRes.ok) {
          const json = await profileRes.json();
          if (json.profile) {
            setProfile(toProfileDraft(json.profile));
            setSavedProfileId(json.profile.id ?? null);
            setSavedRevision(json.profile.revision ?? 1);
            if (json.profile.extractionMeta?.sourceMode) {
              setProfileSourceMode(json.profile.extractionMeta.sourceMode);
            }
          }
        }
        if (catalogueRes.ok) {
          const catJson = await catalogueRes.json();
          setSectors(catJson.sectors ?? []);
          setCatalogueOccupations(catJson.occupations ?? []);
        }
        if (centreMetaRes.ok) {
          const metaJson = await centreMetaRes.json();
          setSuggestedCitiesByState(metaJson.suggestedCitiesByState ?? {});
        }
      } catch {
        // Ignore initial load error
      }
    }
    initSessionAndProfile();
  }, []);

  const filteredSectorRoles = useMemo(() => {
    const q = roleSearchQuery.trim().toLowerCase();
    return catalogueOccupations.filter((occ) => {
      if (selectedSectorId && occ.sectorId !== selectedSectorId) return false;
      if (!q) return true;
      const hay = [
        occ.jobRoleName,
        occ.qualificationCode,
        occ.QPCode,
        occ.NSQFLevel,
        occ.awardingBody,
        occ.roleSummary,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [catalogueOccupations, selectedSectorId, roleSearchQuery]);

  const selectedOccupation = useMemo(
    () => catalogueOccupations.find((o) => o.occupationId === selectedOccupationId) ?? null,
    [catalogueOccupations, selectedOccupationId],
  );

  async function processFile(file: File) {
    setError(null);
    setFileName(file.name);
    const extracted = await extractResumeTextInBrowser(file);
    if (!extracted.ok) {
      setError(extracted.message);
      return;
    }
    setResumeText(extracted.text);
  }

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    await processFile(file);
  }

  async function handleDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (!file) return;
    await processFile(file);
  }

  async function handleExtractResume() {
    if (inFlightRef.current) return;
    if (!consentGiven) {
      setError("Please confirm consent to send extracted resume text to the AI provider.");
      return;
    }
    if (resumeText.trim().length < 30) {
      setError("Please upload a valid resume or paste at least a short resume summary.");
      return;
    }
    inFlightRef.current = true;
    setBusy(true);
    setError(null);
    setResearchError(null);
    // Clear any stale previous analysis state before executing a fresh run
    setComparison(null);
    setResearch(null);
    setRecommendations(null);
    setSavedReportId(null);
    try {
      const res = await fetch("/api/resume/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resumeText, consentAccepted: true }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error?.message ?? "Resume extraction failed.");
      }
      setProfile(json.draft);
      setProfileSourceMode("resume_ai");
      setStep(2);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Resume extraction failed.");
    } finally {
      inFlightRef.current = false;
      setBusy(false);
    }
  }

  async function handleConfirmProfile() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profile, sourceMode: profileSourceMode }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error?.message ?? "Could not save profile.");
      }
      setProfile(toProfileDraft(json.profile));
      setSavedProfileId(json.profile.id);
      setSavedRevision(json.profile.revision ?? 1);
      setStep(3);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save profile.");
    } finally {
      setBusy(false);
    }
  }

  async function handleConfirmSelectedOccupation() {
    if (!selectedOccupationId) {
      setError("Please select an official job role from the catalogue to continue.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/catalogues/occupations/select", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ occupationId: selectedOccupationId }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error?.message ?? "Could not load official occupation requirements.");
      }
      setTargetRequirements(json.targetRequirements);
      setStep(4);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load official occupation requirements.",
      );
    } finally {
      setBusy(false);
    }
  }

  const trimmedPreferredCity = preferredCity.trim();
  const canonicalPreferredState = normalizeStateName(preferredState);
  const isCityValid = trimmedPreferredCity.length > 0;
  const isStateValid = Boolean(canonicalPreferredState && isValidIndianStateOrUT(preferredState));
  const isLocationValid = isCityValid && isStateValid;

  const suggestedCitiesForState = useMemo(() => {
    if (!canonicalPreferredState) return [];
    return suggestedCitiesByState[canonicalPreferredState] ?? [];
  }, [suggestedCitiesByState, canonicalPreferredState]);

  async function handleRunFullAnalysis() {
    if (!targetRequirements || inFlightRef.current) return;
    setLocationTouched({ city: true, state: true });
    if (!isLocationValid || !canonicalPreferredState) {
      setError(
        !isCityValid && !isStateValid
          ? "Please enter your preferred city/district and select a State or Union Territory."
          : !isCityValid
            ? "Please enter your preferred city or district before building your skill map."
            : "Please select a valid State or Union Territory before building your skill map.",
      );
      return;
    }

    const preferredTrainingLocation = {
      city: trimmedPreferredCity,
      stateOrUT: canonicalPreferredState,
    };

    inFlightRef.current = true;
    setBusy(true);
    setError(null);
    setResearchError(null);
    // Clear any stale previous analysis state before executing a fresh run
    setComparison(null);
    setResearch(null);
    setRecommendations(null);
    setCentreSnapshot(null);
    setSavedReportId(null);
    setAnalysisStageLabel("Comparing skills against official requirements...");
    try {
      const compareRes = await fetch("/api/analysis/compare", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profile, targetRequirements }),
      });
      const compareJson = await compareRes.json();
      if (!compareRes.ok) {
        throw new Error(compareJson.error?.message ?? "Skill comparison failed.");
      }
      const compReport: ComparisonReport = compareJson.comparisonReport;
      setComparison(compReport);

      let resolvedResearch: SearchResearchResult;
      let resolvedRecs: CourseRecommendationResult;

      setAnalysisStageLabel("Matching verified courses...");
      const candidateEducationSummary = [
        profile.profileSummary,
        ...profile.education.map((e) =>
          [e.qualification, e.field, e.institution, e.dates].filter(Boolean).join(" — "),
        ),
      ]
        .filter(Boolean)
        .join(" | ")
        .slice(0, 750);

      const researchRes = await fetch("/api/analysis/research", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          occupationId: selectedOccupation?.occupationId,
          sectorId: selectedOccupation?.sectorId ?? selectedSectorId,
          targetTitle: targetRequirements.targetTitle,
          comparisonReport: compReport,
          profile,
          candidateEducationSummary,
          preferredTrainingLocation,
          locationPreference: `${preferredTrainingLocation.city}, ${preferredTrainingLocation.stateOrUT}`,
        }),
      });
      const researchJson = await researchRes.json();
      if (!researchRes.ok) {
        const researchErrMsg =
          researchJson.error?.message ?? "PMKVY source research could not be completed.";
        setResearchError(researchErrMsg);
        const now = new Date().toISOString();
        resolvedResearch = {
          schemaVersion: "source_fact_bundle.v1",
          queriesExecuted: [],
          sources: [],
          records: [],
          researchWarnings: [researchErrMsg],
          limitations: [
            "Live PMKVY source research did not complete. No PMKVY courses were fabricated.",
          ],
          retrievedAt: now,
        };
        resolvedRecs = {
          schemaVersion: "course_recommendations.v1",
          recommendations: [],
          otherOfficialQualifications: [],
          noMatchReason: researchErrMsg,
          overallLimitations: [
            "PMKVY programme recommendations could not be verified because live search returned an error.",
          ],
        };
      } else {
        setResearchError(null);
        resolvedResearch = researchJson.researchResult;
        resolvedRecs = researchJson.recommendationResult;
      }

      setResearch(resolvedResearch);
      setRecommendations(resolvedRecs);

      setAnalysisStageLabel("Saving report & centre snapshot...");
      const saveRes = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          candidateProfileId: savedProfileId ?? "session-profile",
          profileRevision: savedRevision,
          occupationId: selectedOccupation?.occupationId ?? null,
          profileSnapshot: profile,
          preferredTrainingLocation,
          targetRequirements,
          comparisonReport: compReport,
          researchResult: resolvedResearch,
          recommendationResult: resolvedRecs,
        }),
      });
      if (saveRes.ok) {
        const saveJson = await saveRes.json();
        setSavedReportId(saveJson.report?.id ?? null);
        setCentreSnapshot(saveJson.report?.trainingCentreSnapshot ?? null);
      } else {
        const saveErr = await saveRes.json().catch(() => null);
        throw new Error(saveErr?.error?.message ?? "Could not save analysis report.");
      }

      setError(null);
      setStep(5);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Analysis failed.");
    } finally {
      inFlightRef.current = false;
      setBusy(false);
    }
  }

  async function handleRetryCourseResearch() {
    if (!targetRequirements || !comparison || !canonicalPreferredState || retryingResearch) return;
    const preferredTrainingLocation = {
      city: trimmedPreferredCity,
      stateOrUT: canonicalPreferredState,
    };
    setRetryingResearch(true);
    try {
      const candidateEducationSummary = [
        profile.profileSummary,
        ...profile.education.map((e) =>
          [e.qualification, e.field, e.institution, e.dates].filter(Boolean).join(" — "),
        ),
      ]
        .filter(Boolean)
        .join(" | ")
        .slice(0, 750);

      const researchRes = await fetch("/api/analysis/research", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          occupationId: selectedOccupation?.occupationId,
          sectorId: selectedOccupation?.sectorId ?? selectedSectorId,
          targetTitle: targetRequirements.targetTitle,
          comparisonReport: comparison,
          profile,
          candidateEducationSummary,
          preferredTrainingLocation,
          locationPreference: `${preferredTrainingLocation.city}, ${preferredTrainingLocation.stateOrUT}`,
        }),
      });
      const researchJson = await researchRes.json();
      if (!researchRes.ok) {
        setResearchError(
          researchJson.error?.message ?? "PMKVY source research could not be completed.",
        );
        return;
      }

      const resolvedResearch: SearchResearchResult = researchJson.researchResult;
      const resolvedRecs: CourseRecommendationResult = researchJson.recommendationResult;
      setResearch(resolvedResearch);
      setRecommendations(resolvedRecs);
      setResearchError(null);

      // Update the existing saved report in-place (avoiding duplicate reports on retry)
      if (savedReportId) {
        const patchRes = await fetch(`/api/reports/${savedReportId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            researchResult: resolvedResearch,
            recommendationResult: resolvedRecs,
          }),
        });
        if (!patchRes.ok) {
          const patchErr = await patchRes.json().catch(() => null);
          setResearchError(
            patchErr?.error?.message ??
              "Course matching succeeded, but updating the saved report failed.",
          );
        }
      } else {
        const saveRes = await fetch("/api/reports", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            candidateProfileId: savedProfileId ?? "session-profile",
            profileRevision: savedRevision,
            occupationId: selectedOccupation?.occupationId ?? null,
            profileSnapshot: profile,
            preferredTrainingLocation,
            targetRequirements,
            comparisonReport: comparison,
            researchResult: resolvedResearch,
            recommendationResult: resolvedRecs,
          }),
        });
        if (saveRes.ok) {
          const saveJson = await saveRes.json();
          setSavedReportId(saveJson.report?.id ?? null);
          setCentreSnapshot(saveJson.report?.trainingCentreSnapshot ?? null);
        } else {
          const saveErr = await saveRes.json().catch(() => null);
          setResearchError(
            saveErr?.error?.message ??
              "Course matching succeeded, but saving the report failed.",
          );
        }
      }
    } catch (err) {
      setResearchError(
        err instanceof Error ? err.message : "PMKVY source research could not be completed.",
      );
    } finally {
      setRetryingResearch(false);
    }
  }

  const recordsById = useMemo(() => {
    const map = new Map<string, SourceFactRecord>();
    for (const r of research?.records ?? []) {
      map.set(r.sourceRecordId, r);
    }
    return map;
  }, [research]);

  const { verifiedPmkvy, otherOfficialQualifications } = useMemo(
    () => partitionCourseRecommendations(recommendations, recordsById),
    [recommendations, recordsById],
  );

  const completionPreview = useMemo(
    () => (comparison ? buildAnalysisCompletionPreview(profile, comparison) : null),
    [profile, comparison],
  );

  return (
    <div className="min-h-screen bg-[var(--marg-bg)] text-[var(--marg-text)]">
      {/* Top Area */}
      <header className="border-b border-[var(--marg-border)] bg-[var(--marg-bg)]">
        <div className="mx-auto flex h-16 max-w-[1360px] items-center justify-between gap-4 px-5 sm:px-8 lg:px-12">
          <Link
            href="/"
            className="text-xl font-bold tracking-tight text-[var(--marg-text)]"
          >
            MARG.
          </Link>

          {/* Compact 3-stage progress indicator */}
          <nav aria-label="Analysis progress" className="flex items-center gap-3 sm:gap-6">
            {STAGES.map((stage, idx) => {
              const isCurrent = idx === activeStageIndex;
              const isDone = idx < activeStageIndex;
              return (
                <div key={stage.num} className="flex items-center gap-2">
                  <span
                    className={cn(
                      "inline-flex h-6 items-center gap-1.5 rounded px-2 text-xs font-medium transition-colors",
                      isCurrent
                        ? "bg-[var(--marg-lime)] text-[var(--marg-lime-fg)]"
                        : isDone
                          ? "bg-[var(--marg-soft-green)] text-[var(--marg-forest)] dark:text-[var(--marg-lime)]"
                          : "text-[var(--marg-text-muted)]",
                    )}
                  >
                    <span className="font-mono text-[11px]">{stage.num}</span>
                    <span>{stage.label}</span>
                  </span>
                  {idx < STAGES.length - 1 && (
                    <span className="hidden h-px w-6 bg-[var(--marg-border)] sm:block" />
                  )}
                </div>
              );
            })}
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              href="/skill-map"
              className="hidden text-xs font-medium text-[var(--marg-text-muted)] hover:text-[var(--marg-text)] sm:inline-block"
            >
              Skill Map
            </Link>
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Main Split Layout */}
      <main className="mx-auto max-w-[1360px] px-5 py-10 sm:px-8 lg:px-12 lg:py-12">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Left Column */}
          <div className="flex flex-col justify-between lg:col-span-5">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--marg-text-muted)]">
                NEW ANALYSIS
              </p>
              <h1 className="mt-3 text-3xl font-semibold leading-[1.1] tracking-[-0.02em] text-[var(--marg-text)] sm:text-4xl">
                Let&apos;s build your{" "}
                <span className="font-editorial font-normal italic">
                  skill map.
                </span>
              </h1>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-[var(--marg-text-muted)] sm:text-base">
                Upload your resume and tell us the role you&apos;re aiming for.
              </p>
            </div>

            <div className="mt-8 hidden overflow-hidden rounded-md border border-[var(--marg-border)] bg-[var(--marg-surface)] lg:block">
              <img
                src="/images/editorial-architecture.jpg"
                alt="Architectural study"
                className="aspect-[4/3] w-full object-cover grayscale contrast-110"
              />
            </div>
          </div>

          {/* Right Column */}
          <div className="lg:col-span-7">
            {error && (
              <Alert variant="error" className="mb-6">
                {error}
              </Alert>
            )}

            {/* STEP 1: Input (Resume Upload) */}
            {step === 1 && (
              <div className="space-y-8 rounded-lg border border-[var(--marg-border)] bg-[var(--marg-surface)] p-6 sm:p-8">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--marg-text-muted)]">
                    STAGE 01 · UPLOAD RESUME
                  </p>
                  <h2 className="mt-1 text-base font-semibold text-[var(--marg-text)]">
                    Upload your resume to extract your skills
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--marg-text-muted)]">
                    After reviewing your profile, you will choose an industry sector and an
                    official NQR-verified job role to map your skill gaps and PMKVY courses.
                  </p>
                </div>

                {/* Drag-and-drop Resume Upload */}
                <div className="space-y-4">
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDragging(true);
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={handleDrop}
                    className={cn(
                      "rounded-md border border-dashed p-8 text-center transition-colors",
                      isDragging
                        ? "border-[var(--marg-forest)] bg-[var(--marg-soft-green)]"
                        : "border-[var(--marg-border)] bg-[var(--marg-bg)]",
                    )}
                  >
                    <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-md border border-[var(--marg-border)] bg-[var(--marg-surface)] text-[var(--marg-text)]">
                      <FileUp className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <p className="mt-4 text-sm font-medium text-[var(--marg-text)]">
                      {fileName
                        ? `Selected: ${fileName}`
                        : "Drag & drop your resume here"}
                    </p>
                    <p className="mt-1 text-xs text-[var(--marg-text-muted)]">
                      Supported formats: PDF and DOCX (max 8 MB) · Parsed locally in your browser
                    </p>

                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                      onChange={handleFileChange}
                      aria-label="Upload resume PDF or DOCX"
                      className="sr-only"
                    />
                    <div className="mt-4">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => fileInputRef.current?.click()}
                      >
                        Browse Files
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="resume-text"
                      className="text-xs font-medium text-[var(--marg-text-muted)]"
                    >
                      Or paste resume text directly (transient, not stored)
                    </label>
                    <Textarea
                      id="resume-text"
                      value={resumeText}
                      onChange={(e) => setResumeText(e.target.value)}
                      placeholder="Extracted resume text will appear here, or paste your resume summary..."
                      className="min-h-[120px]"
                    />
                  </div>

                  <label className="flex items-start gap-2.5 rounded-md border border-[var(--marg-border)] bg-[var(--marg-bg)] p-3.5 text-xs text-[var(--marg-text-muted)] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={consentGiven}
                      onChange={(e) => setConsentGiven(e.target.checked)}
                      className="mt-0.5 h-4 w-4 rounded border-[var(--marg-border)] accent-[var(--marg-forest)]"
                    />
                    <span>
                      I consent to sending the resume text above to Gemini for structured skill
                      extraction. Personal contact details are excluded from the saved profile.
                    </span>
                  </label>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--marg-border)] pt-5">
                  <button
                    type="button"
                    onClick={() => {
                      setProfileSourceMode("manual");
                      goToStep(2);
                    }}
                    className="text-xs font-medium text-[var(--marg-text-muted)] underline-offset-4 hover:text-[var(--marg-text)] hover:underline cursor-pointer"
                  >
                    Skip to manual profile entry
                  </button>

                  <Button type="button" onClick={handleExtractResume} disabled={busy}>
                    {busy ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        <span>Extracting profile...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-4 w-4" aria-hidden="true" />
                        <span>Continue</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </>
                    )}
                  </Button>
                </div>
              </div>
            )}

            {/* STEP 2: Review & Confirm Profile */}
            {step === 2 && (
              <div className="space-y-6 rounded-lg border border-[var(--marg-border)] bg-[var(--marg-surface)] p-6 sm:p-8">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--marg-text-muted)]">
                      STAGE 02 · REVIEW PROFILE
                    </p>
                    <h2 className="mt-1 text-lg font-semibold text-[var(--marg-text)]">
                      Review &amp; confirm your profile
                    </h2>
                    <p className="mt-1 text-sm text-[var(--marg-text-muted)]">
                      Edit any skills, education, experience, or certifications before saving to
                      your session.
                    </p>
                  </div>
                  <Badge variant={profileSourceMode === "manual" ? "default" : "navy"}>
                    {profileSourceMode === "resume_ai"
                      ? "AI-extracted draft"
                      : profileSourceMode === "resume_ai_edited"
                        ? "AI-extracted · User-edited"
                        : "Manual profile entry"}
                  </Badge>
                </div>

                <ProfileEditor
                  value={profile}
                  onChange={(next) => {
                    setProfile(next);
                    if (profileSourceMode === "resume_ai") {
                      setProfileSourceMode("resume_ai_edited");
                    }
                  }}
                />

                <div className="flex items-center justify-between border-t border-[var(--marg-border)] pt-5">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => goToStep(1)}
                    disabled={busy}
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    <span>Back</span>
                  </Button>
                  <Button type="button" onClick={handleConfirmProfile} disabled={busy}>
                    <span>{busy ? "Saving..." : "Confirm & Continue"}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </div>
              </div>
            )}

            {/* STEP 3: Select Sector -> Search & Select Official Job Role */}
            {step === 3 && (
              <div className="space-y-6 rounded-lg border border-[var(--marg-border)] bg-[var(--marg-surface)] p-6 sm:p-8">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--marg-text-muted)]">
                    STAGE 02 · OFFICIAL OCCUPATION CATALOGUE
                  </p>
                  <h2 className="mt-1 text-lg font-semibold text-[var(--marg-text)]">
                    Select sector and official job role
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--marg-text-muted)]">
                    Filter official NSQF job roles imported from the National Qualifications
                    Register (NQR). Only verified catalogue roles can be selected.
                  </p>
                </div>

                {/* 1. Sector selector + 2. Searchable job-role filter */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="sector-select"
                      className="text-xs font-medium text-[var(--marg-text)]"
                    >
                      1. Industry Sector
                    </label>
                    <select
                      id="sector-select"
                      aria-label="Select industry sector"
                      value={selectedSectorId}
                      onChange={(e) => {
                        setSelectedSectorId(e.target.value);
                        setSelectedOccupationId(null);
                        setError(null);
                      }}
                      className="h-10 w-full rounded-md border border-[var(--marg-border)] bg-[var(--marg-bg)] px-3 text-sm text-[var(--marg-text)]"
                    >
                      {sectors.map((sec) => (
                        <option key={sec.sectorId} value={sec.sectorId}>
                          {sec.sectorName} ({sec.roleCount} roles)
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="role-search"
                      className="text-xs font-medium text-[var(--marg-text)]"
                    >
                      2. Search Official Job Roles
                    </label>
                    <div className="relative">
                      <Search
                        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--marg-text-muted)]"
                        aria-hidden="true"
                      />
                      <Input
                        id="role-search"
                        aria-label="Filter official job roles"
                        value={roleSearchQuery}
                        onChange={(e) => setRoleSearchQuery(e.target.value)}
                        placeholder="Filter e.g. Software Product Developer..."
                        className="pl-9"
                      />
                    </div>
                  </div>
                </div>

                {/* Filtered official role options */}
                <div className="space-y-2">
                  <p className="text-xs font-medium text-[var(--marg-text-muted)]">
                    Showing {filteredSectorRoles.length} official job{" "}
                    {filteredSectorRoles.length === 1 ? "role" : "roles"}
                  </p>

                  {filteredSectorRoles.length === 0 ? (
                    <Alert variant="info">
                      No official job role in this sector matches &ldquo;{roleSearchQuery}&rdquo;.
                      Clear the filter or choose another sector. Arbitrary job titles cannot be
                      submitted.
                    </Alert>
                  ) : (
                    <div
                      role="listbox"
                      aria-label="Official job roles"
                      className="max-h-72 space-y-2 overflow-y-auto pr-1"
                    >
                      {filteredSectorRoles.map((occ) => {
                        const isSelected = occ.occupationId === selectedOccupationId;
                        return (
                          <button
                            key={occ.occupationId}
                            type="button"
                            role="option"
                            aria-selected={isSelected}
                            onClick={() => {
                              setSelectedOccupationId(occ.occupationId);
                              setError(null);
                            }}
                            className={cn(
                              "flex w-full items-start justify-between gap-3 rounded-md border p-3.5 text-left transition-colors cursor-pointer",
                              isSelected
                                ? "border-[var(--marg-forest)] bg-[var(--marg-soft-green)]"
                                : "border-[var(--marg-border)] bg-[var(--marg-bg)] hover:bg-[var(--marg-surface-2)]",
                            )}
                          >
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-sm font-semibold text-[var(--marg-text)]">
                                  {occ.jobRoleName}
                                </span>
                                {occ.NSQFLevel && (
                                  <Badge variant="evidenced">{occ.NSQFLevel}</Badge>
                                )}
                              </div>
                              <p className="text-[11px] font-mono text-[var(--marg-text-muted)]">
                                {occ.qualificationCode ?? occ.occupationId}
                                {occ.awardingBody ? ` · ${occ.awardingBody}` : ""}
                              </p>
                              <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                                <Badge variant="navy" className="text-[10px]">
                                  NQR competencies verified
                                </Badge>
                                {occ.foundationVerification?.qpRelationshipStatus !== "confirmed" && (
                                  <Badge variant="unknown" className="text-[10px]">
                                    QP crosswalk unconfirmed
                                  </Badge>
                                )}
                              </div>
                            </div>
                            {isSelected && (
                              <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--marg-lime)] text-[var(--marg-lime-fg)]">
                                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* 3. Selected role summary */}
                {selectedOccupation && (
                  <div className="rounded-md border border-[var(--marg-forest)]/30 bg-[var(--marg-soft-green)] p-4 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--marg-forest)] dark:text-[var(--marg-lime)]">
                        SELECTED OFFICIAL ROLE
                      </p>
                      <a
                        href={selectedOccupation.officialSourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium text-[var(--marg-forest)] hover:underline dark:text-[var(--marg-lime)]"
                      >
                        <span>Official NQR Record</span>
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    </div>

                    <h3 className="text-base font-semibold text-[var(--marg-text)]">
                      {selectedOccupation.jobRoleName}
                    </h3>

                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[var(--marg-text-muted)]">
                      <span>Sector: {selectedOccupation.sectorName}</span>
                      {selectedOccupation.qualificationCode && (
                        <span>Code: {selectedOccupation.qualificationCode}</span>
                      )}
                      {selectedOccupation.NSQFLevel && (
                        <span>NSQF: {selectedOccupation.NSQFLevel}</span>
                      )}
                      {selectedOccupation.notionalHours && (
                        <span>Notional Hours: {selectedOccupation.notionalHours}</span>
                      )}
                      <span>
                        Competencies: {selectedOccupation.competencyRequirements.length}
                      </span>
                    </div>

                    {selectedOccupation.roleSummary && (
                      <p className="text-xs leading-relaxed text-[var(--marg-text)]">
                        {selectedOccupation.roleSummary}
                      </p>
                    )}
                  </div>
                )}

                {/* 4. Back & Continue */}
                <div className="flex items-center justify-between border-t border-[var(--marg-border)] pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => goToStep(2)}
                    disabled={busy}
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    <span>Back</span>
                  </Button>
                  <Button
                    type="button"
                    onClick={handleConfirmSelectedOccupation}
                    disabled={busy || !selectedOccupationId}
                  >
                    <span>{busy ? "Loading requirements..." : "Continue"}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </div>
              </div>
            )}

            {/* STEP 4: Confirm Target Requirements & Run */}
            {step === 4 && targetRequirements && (
              <div className="space-y-6 rounded-lg border border-[var(--marg-border)] bg-[var(--marg-surface)] p-6 sm:p-8">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--marg-text-muted)]">
                    STAGE 02 · CONFIRM TARGET
                  </p>
                  <h2 className="mt-1 text-lg font-semibold text-[var(--marg-text)]">
                    {targetRequirements.targetTitle}
                  </h2>
                  <p className="mt-1 text-sm text-[var(--marg-text-muted)]">
                    {targetRequirements.targetSummary}
                  </p>
                </div>

                <ul className="space-y-2">
                  {targetRequirements.requirements.map((req) => (
                    <li
                      key={req.requirementId}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-[var(--marg-border)] bg-[var(--marg-bg)] px-3.5 py-2.5 text-sm"
                    >
                      <span className="font-medium text-[var(--marg-text)]">{req.name}</span>
                      <Badge variant={req.importance === "required" ? "navy" : "default"}>
                        {req.importance}
                      </Badge>
                    </li>
                  ))}
                </ul>

                {/* Compulsory Preferred Training Location */}
                <div className="space-y-3 rounded-md border border-[var(--marg-border)] bg-[var(--marg-bg)] p-4">
                  <div>
                    <h3 className="text-sm font-semibold text-[var(--marg-text)]">
                      Preferred training location <span className="text-red-600">*</span>
                    </h3>
                    <p className="mt-0.5 text-xs text-[var(--marg-text-muted)]">
                      Required so MARG can scope PMKVY training-centre lookups to your city/district
                      and state.
                    </p>
                  </div>

                  <div className="grid gap-3.5 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="preferred-city-input"
                        className="block text-xs font-medium text-[var(--marg-text)]"
                      >
                        City / District <span className="text-red-600">*</span>
                      </label>
                      <Input
                        id="preferred-city-input"
                        list="analyze-city-suggestions"
                        required
                        aria-required="true"
                        aria-invalid={locationTouched.city && !isCityValid}
                        value={preferredCity}
                        onChange={(e) => {
                          setPreferredCity(e.target.value);
                          setLocationTouched((prev) => ({ ...prev, city: true }));
                          if (error) setError(null);
                        }}
                        onBlur={() => setLocationTouched((prev) => ({ ...prev, city: true }))}
                        placeholder="e.g., Phagwara, Kanpur, Ludhiana"
                      />
                      <datalist id="analyze-city-suggestions">
                        {suggestedCitiesForState.map((suggestion) => (
                          <option key={suggestion} value={suggestion} />
                        ))}
                      </datalist>
                      {!isCityValid && (
                        <p
                          data-testid="city-validation-error"
                          className={cn(
                            "text-[11px]",
                            locationTouched.city
                              ? "font-medium text-red-600"
                              : "text-[var(--marg-text-muted)]",
                          )}
                        >
                          Enter your preferred city or district.
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="preferred-state-select"
                        className="block text-xs font-medium text-[var(--marg-text)]"
                      >
                        State / Union Territory <span className="text-red-600">*</span>
                      </label>
                      <select
                        id="preferred-state-select"
                        required
                        aria-required="true"
                        aria-invalid={locationTouched.state && !isStateValid}
                        value={preferredState}
                        onChange={(e) => {
                          setPreferredState(e.target.value);
                          setLocationTouched((prev) => ({ ...prev, state: true }));
                          if (error) setError(null);
                        }}
                        onBlur={() => setLocationTouched((prev) => ({ ...prev, state: true }))}
                        className="h-10 w-full rounded-md border border-[var(--marg-border)] bg-[var(--marg-surface)] px-3 text-sm text-[var(--marg-text)]"
                      >
                        <option value="">Select State / Union Territory</option>
                        {INDIAN_STATES_AND_UTS.map((stateName) => (
                          <option key={stateName} value={stateName}>
                            {stateName}
                          </option>
                        ))}
                      </select>
                      {!isStateValid && (
                        <p
                          data-testid="state-validation-error"
                          className={cn(
                            "text-[11px]",
                            locationTouched.state
                              ? "font-medium text-red-600"
                              : "text-[var(--marg-text-muted)]",
                          )}
                        >
                          Select a State or Union Territory.
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-[var(--marg-border)] pt-5">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => goToStep(3)}
                    disabled={busy}
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    <span>Back</span>
                  </Button>
                  <Button
                    type="button"
                    onClick={handleRunFullAnalysis}
                    disabled={busy || !isLocationValid}
                  >
                    {busy ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        <span>{analysisStageLabel}</span>
                      </>
                    ) : (
                      <>
                        <span>Build Skill Map</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </>
                    )}
                  </Button>
                </div>
              </div>
            )}

            {/* STEP 5: Concise Completion State (Full Report Lives on /skill-map) */}
            {step === 5 && comparison && research && recommendations && (
              <div
                data-testid="analysis-complete-card"
                className="space-y-6 rounded-lg border border-[var(--marg-border)] bg-[var(--marg-surface)] p-6 sm:p-8"
              >
                <div className="space-y-2">
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--marg-forest)] dark:text-[var(--marg-lime)]">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>STAGE 03 · SKILL MAP READY</span>
                  </div>
                  <h2 className="text-2xl font-semibold tracking-tight text-[var(--marg-text)]">
                    {targetRequirements?.targetTitle}
                  </h2>
                  <p className="inline-flex items-center gap-1.5 text-xs text-[var(--marg-text-muted)]">
                    <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      Preferred training location:{" "}
                      <strong className="font-medium text-[var(--marg-text)]">
                        {trimmedPreferredCity}, {canonicalPreferredState}
                      </strong>
                    </span>
                  </p>
                </div>

                {/* Compact Personalized Preview (Deterministic from Existing Report Data — Zero Extra AI Calls) */}
                {completionPreview && (
                  <div
                    data-testid="completion-personalized-preview"
                    className="grid gap-4 rounded-md border border-[var(--marg-border)] bg-[var(--marg-bg)] p-4 sm:grid-cols-2"
                  >
                    <div className="space-y-1.5">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--marg-forest)] dark:text-[var(--marg-lime)]">
                        Strongest relevant capabilities
                      </p>
                      <p className="text-xs leading-relaxed text-[var(--marg-text)]">
                        {completionPreview.strongestCapabilities}
                      </p>
                    </div>

                    <div className="space-y-1.5">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--marg-text-muted)]">
                        Top areas to develop
                      </p>
                      {completionPreview.topAreasToDevelop.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5 pt-0.5">
                          {completionPreview.topAreasToDevelop.map((area) => (
                            <span
                              key={area.requirementId}
                              className="inline-flex items-center gap-1 rounded border border-[var(--marg-border)] bg-[var(--marg-surface)] px-2.5 py-1 text-xs font-medium text-[var(--marg-text)]"
                            >
                              <span>{area.label}</span>
                              <span className="text-[10px] text-[var(--marg-text-muted)]">
                                ·{" "}
                                {area.status === "partially_evidenced"
                                  ? "Partial"
                                  : area.status === "needs_review"
                                    ? "Review"
                                    : "To build"}
                              </span>
                            </span>
                          ))}
                        </div>
                      ) : (
                        <p className="text-xs text-[var(--marg-text-muted)]">
                          All listed competencies are evidenced in your confirmed profile.
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {/* Compact Actual Counts (Never a Percentage or Score) */}
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div className="rounded-md border border-[var(--marg-border)] bg-[var(--marg-bg)] p-3">
                    <p className="text-[11px] text-[var(--marg-text-muted)]">Evidenced</p>
                    <p className="mt-1 text-xl font-semibold text-[var(--marg-text)]">
                      {comparison.summary.evidencedCount}
                    </p>
                  </div>
                  <div className="rounded-md border border-[var(--marg-border)] bg-[var(--marg-bg)] p-3">
                    <p className="text-[11px] text-[var(--marg-text-muted)]">Partial</p>
                    <p className="mt-1 text-xl font-semibold text-[var(--marg-text)]">
                      {comparison.summary.partiallyEvidencedCount}
                    </p>
                  </div>
                  <div className="rounded-md border border-[var(--marg-border)] bg-[var(--marg-bg)] p-3">
                    <p className="text-[11px] text-[var(--marg-text-muted)]">Skills to build</p>
                    <p className="mt-1 text-xl font-semibold text-[var(--marg-text)]">
                      {comparison.summary.notEvidencedCount + comparison.summary.needsReviewCount}
                    </p>
                  </div>
                  <div className="rounded-md border border-[var(--marg-border)] bg-[var(--marg-soft-green)] p-3">
                    <p className="text-[11px] text-[var(--marg-forest)] dark:text-[var(--marg-lime)]">
                      PMKVY verified
                    </p>
                    <p className="mt-1 text-xl font-semibold text-[var(--marg-text)]">
                      {verifiedPmkvy.length}
                    </p>
                  </div>
                </div>

                {researchError && (
                  <Alert
                    variant="warning"
                    data-testid="research-partial-error"
                    className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="space-y-0.5 text-xs">
                      <p className="font-semibold">
                        Your skill map is ready, but PMKVY course matching could not complete.
                      </p>
                      <p className="opacity-90">
                        {researchError} No PMKVY courses were fabricated.
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleRetryCourseResearch}
                      disabled={retryingResearch}
                      className="shrink-0"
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
                  </Alert>
                )}

                {centreSnapshot && (
                  <p
                    data-testid="completion-centre-snapshot"
                    className="rounded-md border border-[var(--marg-border)] bg-[var(--marg-bg)] px-3.5 py-2.5 text-xs text-[var(--marg-text-muted)]"
                  >
                    <strong className="font-medium text-[var(--marg-text)]">
                      Training centres ({trimmedPreferredCity}, {canonicalPreferredState}):{" "}
                    </strong>
                    {centreSnapshot.totalListedCentres > 0
                      ? `${centreSnapshot.totalListedCentres} source-listed PMKVY 4.0 ${centreSnapshot.totalListedCentres === 1 ? "centre" : "centres"} in ${centreSnapshot.matchedDistrictCanonical ?? trimmedPreferredCity} (snapshot ${centreSnapshot.sourceSnapshotDate}; current status, batches & course offerings unconfirmed).`
                      : centreSnapshot.locationGuidance ??
                        `No source-listed PMKVY 4.0 centres matched ${trimmedPreferredCity}, ${canonicalPreferredState}.`}
                  </p>
                )}

                {otherOfficialQualifications.length > 0 && (
                  <p className="text-xs text-[var(--marg-text-muted)]">
                    Plus {otherOfficialQualifications.length} separate NQR qualification{" "}
                    {otherOfficialQualifications.length === 1 ? "option" : "options"} (PMKVY
                    association unconfirmed) available inside your Skill Map.
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-3 border-t border-[var(--marg-border)] pt-5">
                  <Button
                    type="button"
                    size="lg"
                    onClick={() =>
                      router.push(
                        savedReportId
                          ? `/skill-map?reportId=${savedReportId}`
                          : "/skill-map",
                      )
                    }
                  >
                    <span>Open Skill Map</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Button>

                  <Button asChild variant="outline" size="sm">
                    <Link
                      href={
                        savedReportId
                          ? `/training-centres?reportId=${savedReportId}`
                          : "/training-centres"
                      }
                    >
                      <span>View Training Centres</span>
                    </Link>
                  </Button>

                  <Button asChild variant="ghost" size="sm">
                    <Link href={savedReportId ? `/courses?reportId=${savedReportId}` : "/courses"}>
                      <span>Explore Courses</span>
                    </Link>
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
