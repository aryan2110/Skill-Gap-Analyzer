import type {
  CandidateProfileDraft,
  ComparisonReport,
  CourseRecommendationItem,
  CourseRecommendationResult,
  ProfileSkill,
  SourceFactRecord,
} from "@/lib/ai/schemas";

export type CandidateSkillGroupKey =
  | "programming"
  | "frontend"
  | "backend_data"
  | "tools_platforms"
  | "other";

export interface CandidateSkillGroup {
  key: CandidateSkillGroupKey;
  label: string;
  skills: Array<{
    itemId: string;
    name: string;
    proficiency: string | null;
    category: string;
  }>;
}

const GROUP_ORDER: Array<{ key: CandidateSkillGroupKey; label: string }> = [
  { key: "programming", label: "Programming" },
  { key: "frontend", label: "Frontend" },
  { key: "backend_data", label: "Backend and Data" },
  { key: "tools_platforms", label: "Tools and Platforms" },
  { key: "other", label: "Other relevant skills" },
];

const PROGRAMMING_KEYWORDS =
  /\b(javascript|typescript|java|python|sql|c\+\+|c#|golang|go|rust|php|ruby|kotlin|swift|scala|bash|r\b|dart)\b/i;
const FRONTEND_KEYWORDS =
  /\b(html|html5|css|css3|react|next\.?js|vue|angular|svelte|tailwind|bootstrap|sass|scss|responsive design|ui|ux|redux|vite|webpack|frontend|front-end)\b/i;
const BACKEND_DATA_KEYWORDS =
  /\b(node\.?js|express|express\.?js|rest|restful|api|apis|graphql|mongodb|mongoose|postgresql|postgres|mysql|sqlite|redis|prisma|django|flask|fastapi|spring|backend|back-end|database|dbms|pandas|numpy|data)\b/i;
const TOOLS_KEYWORDS =
  /\b(git|github|gitlab|postman|vs code|vscode|npm|yarn|pnpm|jest|vitest|playwright|cypress|render|vercel|docker|kubernetes|aws|azure|gcp|linux|jira|figma|ci\/cd|jenkins|testing)\b/i;

function classifySkillGroup(skill: ProfileSkill): CandidateSkillGroupKey {
  const cat = (skill.category || "").toLowerCase();
  const name = (skill.name || "").trim();

  if (/\b(programming|language)\b/i.test(cat) || PROGRAMMING_KEYWORDS.test(name)) {
    // Keep SQL in Programming if explicitly listed under Languages, or if matches programming languages
    if (FRONTEND_KEYWORDS.test(name)) return "frontend";
    if (/\b(backend|database|data)\b/i.test(cat) && !/\b(sql|python|java|javascript)\b/i.test(name)) {
      return "backend_data";
    }
    return "programming";
  }

  if (/\b(frontend|front-end|ui)\b/i.test(cat) || FRONTEND_KEYWORDS.test(name)) {
    return "frontend";
  }

  if (/\b(backend|back-end|database|data|server)\b/i.test(cat) || BACKEND_DATA_KEYWORDS.test(name)) {
    return "backend_data";
  }

  if (/\b(tool|platform|devops|cloud|practice|testing)\b/i.test(cat) || TOOLS_KEYWORDS.test(name)) {
    return "tools_platforms";
  }

  // Fallback for older "Framework / Library" category
  if (/framework|library/i.test(cat)) {
    if (BACKEND_DATA_KEYWORDS.test(name)) return "backend_data";
    return "frontend";
  }

  return "other";
}

export function formatStatedProficiency(raw: string | undefined | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed || /^(not specified|unspecified|none|n\/?a|unknown|-)$/i.test(trimmed)) {
    return null;
  }
  return trimmed;
}

/**
 * Groups candidate skills directly from `candidateProfile.skills` into structured sections.
 * Never consumes occupation competencies, NOS titles, or qualification names.
 */
export function groupCandidateSkills(skills: ProfileSkill[]): CandidateSkillGroup[] {
  const buckets = new Map<CandidateSkillGroupKey, CandidateSkillGroup["skills"]>();
  for (const g of GROUP_ORDER) {
    buckets.set(g.key, []);
  }

  const seenNames = new Set<string>();
  for (const skill of skills) {
    const cleanName = skill.name.trim();
    if (!cleanName) continue;
    const key = cleanName.toLowerCase();
    if (seenNames.has(key)) continue;
    seenNames.add(key);

    const groupKey = classifySkillGroup(skill);
    buckets.get(groupKey)!.push({
      itemId: skill.itemId,
      name: cleanName,
      proficiency: formatStatedProficiency(skill.proficiency),
      category: skill.category,
    });
  }

  return GROUP_ORDER.map((g) => ({
    key: g.key,
    label: g.label,
    skills: buckets.get(g.key) ?? [],
  })).filter((g) => g.skills.length > 0);
}

/**
 * Computes verified PMKVY recommendations vs NQR-only qualifications directly from validated
 * records. Never trusts an AI-generated count and never counts an NQR-only qualification as PMKVY.
 */
export function partitionCourseRecommendations(
  recommendationResult: CourseRecommendationResult | null | undefined,
  recordsById: Map<string, SourceFactRecord>,
): {
  verifiedPmkvy: CourseRecommendationItem[];
  otherOfficialQualifications: CourseRecommendationItem[];
} {
  if (!recommendationResult) {
    return { verifiedPmkvy: [], otherOfficialQualifications: [] };
  }

  const seenIds = new Set<string>();
  const verifiedPmkvy: CourseRecommendationItem[] = [];
  const otherOfficialQualifications: CourseRecommendationItem[] = [];

  const allItems = [
    ...(recommendationResult.recommendations ?? []),
    ...(recommendationResult.otherOfficialQualifications ?? []),
  ];

  for (const rec of allItems) {
    if (seenIds.has(rec.sourceRecordId)) continue;
    const fact = recordsById.get(rec.sourceRecordId);
    if (!fact) continue;
    seenIds.add(rec.sourceRecordId);

    const isIndependentlyVerifiedPmkvy =
      rec.recommendationType === "pmkvy_association_confirmed" &&
      fact.pmkvyAssociation.state === "supported";

    if (isIndependentlyVerifiedPmkvy) {
      if (verifiedPmkvy.length < 3) {
        verifiedPmkvy.push(rec);
      }
    } else if (
      fact.qualificationExistence.state === "supported" &&
      (rec.recommendationType === "official_qualification_only" ||
        rec.recommendationType === "pmkvy_association_confirmed")
    ) {
      if (otherOfficialQualifications.length < 3) {
        otherOfficialQualifications.push({
          ...rec,
          recommendationType: "official_qualification_only",
        });
      }
    }
  }

  return { verifiedPmkvy, otherOfficialQualifications };
}

function shortLabelForComparisonItem(name: string, clusterLabel?: string): string {
  if (clusterLabel && clusterLabel.trim()) return clusterLabel.trim();
  const cleaned = name
    .replace(/\(\s*\d+\s*hours?\s*\)/gi, "")
    .replace(
      /^(develop and design|monitor and manage|package software for|migrate|implement|design and develop|maintain and manage|create and maintain)\s+/i,
      "",
    )
    .replace(/\s+/g, " ")
    .trim();
  const words = cleaned.split(" ").filter(Boolean);
  return words.length <= 4 ? cleaned : words.slice(0, 4).join(" ");
}

export interface AnalysisCompletionPreview {
  strongestCapabilities: string;
  topAreasToDevelop: Array<{
    requirementId: string;
    label: string;
    status: "partially_evidenced" | "not_evidenced" | "needs_review";
  }>;
}

/**
 * Deterministic personalized preview for the Analysis Completion card.
 * Built strictly from existing confirmed profile skills and ComparisonReport — ZERO extra AI calls,
 * ZERO numerical compatibility scores.
 */
export function buildAnalysisCompletionPreview(
  profile: Pick<CandidateProfileDraft, "skills" | "projects"> | null,
  comparisonReport: ComparisonReport,
): AnalysisCompletionPreview {
  const evidencedLabels = comparisonReport.items
    .filter((i) => i.status === "evidenced")
    .map((i) => shortLabelForComparisonItem(i.requirementName, i.clusterLabel))
    .slice(0, 3);

  const groupedSkills = groupCandidateSkills(profile?.skills ?? []);
  const topSkillNames = groupedSkills
    .flatMap((g) => g.skills.map((s) => s.name))
    .slice(0, 4);

  let strongestCapabilities: string;
  if (evidencedLabels.length > 0 && topSkillNames.length > 0) {
    strongestCapabilities = `You show strongest alignment in ${evidencedLabels.join(", ")}, supported by your confirmed skills in ${topSkillNames.join(", ")}.`;
  } else if (evidencedLabels.length > 0) {
    strongestCapabilities = `You show strongest evidence in ${evidencedLabels.join(", ")} based on your confirmed profile.`;
  } else if (topSkillNames.length > 0) {
    strongestCapabilities = `Your confirmed profile highlights foundations in ${topSkillNames.join(", ")}; expand your Skill Map to see how they map to each competency.`;
  } else {
    strongestCapabilities = comparisonReport.summary.overview;
  }

  // Prioritize required not_evidenced, then required partially_evidenced, then remaining gaps (top 3 max)
  const gapItems = comparisonReport.items
    .filter(
      (i): i is typeof i & {
        status: "partially_evidenced" | "not_evidenced" | "needs_review";
      } =>
        i.status === "not_evidenced" ||
        i.status === "partially_evidenced" ||
        i.status === "needs_review",
    )
    .sort((a, b) => {
      const statusWeight = (s: string) =>
        s === "not_evidenced" ? 0 : s === "partially_evidenced" ? 1 : 2;
      const impWeight = (imp: string) => (imp === "required" ? 0 : 1);
      return statusWeight(a.status) - statusWeight(b.status) || impWeight(a.importance) - impWeight(b.importance);
    });

  const seenLabels = new Set<string>();
  const topAreasToDevelop: AnalysisCompletionPreview["topAreasToDevelop"] = [];
  for (const item of gapItems) {
    const label = shortLabelForComparisonItem(item.requirementName, item.clusterLabel);
    const key = label.toLowerCase();
    if (seenLabels.has(key)) continue;
    seenLabels.add(key);
    topAreasToDevelop.push({
      requirementId: item.requirementId,
      label,
      status: item.status,
    });
    if (topAreasToDevelop.length >= 3) break;
  }

  return {
    strongestCapabilities,
    topAreasToDevelop,
  };
}
