import type { ComparisonItem, SourceFactRecord } from "@/lib/ai/schemas";

export interface CompactResearchGap {
  requirementId: string;
  requirementName: string;
  importance: ComparisonItem["importance"];
  status: ComparisonItem["status"];
}

export interface CompactResearchCandidate {
  sourceRecordId: string;
  officialTitle: string | null;
  officialIdentifier: string | null;
  qualificationLevel: string | null;
  pmkvyAssociationState: SourceFactRecord["pmkvyAssociation"]["state"];
  durationHours: number | null;
  durationSummary: string | null;
  deterministicEligibility: {
    status: "meets" | "does_not_meet" | "cannot_determine";
    explanation: string;
  } | null;
  curriculumModules: string[];
  skillsCovered: string[];
  learningOutcomes: string[];
}

export interface CompactResearchPromptContext {
  gaps: CompactResearchGap[];
  candidates: CompactResearchCandidate[];
}

export const RESEARCH_PROMPT_LIMITS = {
  maxCandidatesForPrompt: 6,
  maxGapsForPrompt: 12,
  maxModulesPerCourse: 8,
  maxSkillsPerCourse: 10,
  maxOutcomesPerCourse: 4,
} as const;

const IMPORTANCE_PRIORITY: Record<ComparisonItem["importance"], number> = {
  required: 0,
  preferred: 1,
  unclear: 2,
};

const STATUS_PRIORITY: Record<ComparisonItem["status"], number> = {
  not_evidenced: 0,
  partially_evidenced: 1,
  needs_review: 2,
  evidenced: 3,
};

function tokenizeGapTerms(gaps: ComparisonItem[]): Set<string> {
  const stop = new Set([
    "with",
    "from",
    "that",
    "this",
    "have",
    "using",
    "basic",
    "skills",
    "knowledge",
    "ability",
    "experience",
    "required",
    "preferred",
  ]);
  const tokens = new Set<string>();
  for (const g of gaps) {
    const words = `${g.requirementName} ${g.clusterLabel ?? ""}`
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((w) => w.length >= 3 && !stop.has(w));
    for (const w of words) tokens.add(w);
  }
  return tokens;
}

function selectRelevantModules(
  modules: SourceFactRecord["curriculumModules"],
  gapTokens: Set<string>,
  maxModules: number,
): string[] {
  if (modules.length === 0) return [];
  const scored = modules.map((m, index) => {
    const text = `${m.title} ${m.moduleCode ?? ""}`.toLowerCase();
    let hits = 0;
    for (const tok of gapTokens) {
      if (text.includes(tok)) hits += 1;
    }
    return { m, hits, index };
  });

  scored.sort((a, b) => b.hits - a.hits || a.index - b.index);

  return scored.slice(0, maxModules).map(({ m }) => {
    const title = m.title.trim().slice(0, 110);
    return m.moduleCode ? `${title} [${m.moduleCode}]` : title;
  });
}

/**
 * Deterministically projects verified catalogue / research records and skill gaps into
 * a compact, essential-only structure for the Gemini recommendation prompt.
 *
 * Complete source provenance, URLs, verification breakdowns, and official PMKVY flags
 * remain untouched in the underlying `SearchResearchResult` returned to the client and
 * enforced server-side by `validateAndDowngradeRecommendations()`.
 */
export function buildCompactResearchPromptContext(options: {
  gaps: ComparisonItem[];
  records: SourceFactRecord[];
  eligibilityByRecordId?: Map<
    string,
    { status: "meets" | "does_not_meet" | "cannot_determine"; explanation: string }
  >;
  maxGaps?: number;
  maxCandidates?: number;
}): CompactResearchPromptContext {
  const maxGaps = options.maxGaps ?? RESEARCH_PROMPT_LIMITS.maxGapsForPrompt;
  const maxCandidates = options.maxCandidates ?? RESEARCH_PROMPT_LIMITS.maxCandidatesForPrompt;

  // Prioritize required & not_evidenced gaps deterministically
  const sortedGaps = [...options.gaps].sort(
    (a, b) =>
      IMPORTANCE_PRIORITY[a.importance] - IMPORTANCE_PRIORITY[b.importance] ||
      STATUS_PRIORITY[a.status] - STATUS_PRIORITY[b.status],
  );
  const selectedGaps = sortedGaps.slice(0, maxGaps);
  const gapTokens = tokenizeGapTerms(selectedGaps);

  // Preserve PMKVY-verified records first, then NQR-only official records, capped deterministically
  const pmkvyRecords = options.records.filter((r) => r.pmkvyAssociation.state === "supported");
  const nonPmkvyRecords = options.records.filter((r) => r.pmkvyAssociation.state !== "supported");
  const orderedRecords = [...pmkvyRecords, ...nonPmkvyRecords].slice(0, maxCandidates);

  const gaps: CompactResearchGap[] = selectedGaps.map((g) => ({
    requirementId: g.requirementId,
    requirementName: g.requirementName.slice(0, 140),
    importance: g.importance,
    status: g.status,
  }));

  const candidates: CompactResearchCandidate[] = orderedRecords.map((r) => {
    const elig = options.eligibilityByRecordId?.get(r.sourceRecordId) ?? null;
    return {
      sourceRecordId: r.sourceRecordId,
      officialTitle: r.officialTitle ? r.officialTitle.slice(0, 160) : null,
      officialIdentifier: r.officialIdentifier ?? null,
      qualificationLevel: r.qualificationLevel ?? null,
      pmkvyAssociationState: r.pmkvyAssociation.state,
      durationHours: r.duration.numericHours ?? null,
      durationSummary: r.duration.numericHours
        ? `${r.duration.numericHours} notional hours`
        : r.duration.statedText
          ? r.duration.statedText.slice(0, 80)
          : null,
      deterministicEligibility: elig
        ? {
            status: elig.status,
            explanation: elig.explanation.slice(0, 160),
          }
        : r.eligibility.statedText
          ? {
              status: "cannot_determine",
              explanation: r.eligibility.statedText.slice(0, 160),
            }
          : null,
      curriculumModules: selectRelevantModules(
        r.curriculumModules,
        gapTokens,
        RESEARCH_PROMPT_LIMITS.maxModulesPerCourse,
      ),
      skillsCovered: r.skillsCovered
        .slice(0, RESEARCH_PROMPT_LIMITS.maxSkillsPerCourse)
        .map((s) => s.slice(0, 80)),
      learningOutcomes: r.learningOutcomes
        .slice(0, RESEARCH_PROMPT_LIMITS.maxOutcomesPerCourse)
        .map((lo) => lo.outcome.slice(0, 150)),
    };
  });

  return { gaps, candidates };
}
