import { z } from "zod";
import {
  CANDIDATE_PROFILE_SCHEMA_VERSION,
  CandidateProfileDraftSchema,
  type CandidateProfileDraft,
} from "@/lib/ai/schemas/candidate-profile";

function asArray(value: unknown): Record<string, unknown>[] {
  if (!Array.isArray(value)) return [];
  return value.filter(
    (item): item is Record<string, unknown> => item !== null && typeof item === "object",
  );
}

function asStringArray(value: unknown, maxLen: number): string[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of value) {
    if (typeof item !== "string") continue;
    const trimmed = item.trim().slice(0, maxLen);
    if (!trimmed) continue;
    const key = trimmed.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(trimmed);
  }
  return out;
}

function boundExcerpt(value: unknown, maxLen: number, fieldLabel: string): string {
  if (typeof value !== "string") return "";
  const trimmed = value.trim();
  if (trimmed.length <= maxLen) return trimmed;

  const limit = maxLen - 3;
  const slice = trimmed.slice(0, limit);
  const lastSpace = slice.lastIndexOf(" ");
  const cut = lastSpace > Math.floor(limit * 0.6) ? slice.slice(0, lastSpace) : slice;
  const bounded = `${cut.trimEnd()}...`;

  console.warn(
    `[normalize-profile] Truncated ${fieldLabel} from ${trimmed.length} to ${bounded.length} chars`,
  );
  return bounded;
}

const EXPLICIT_PROFICIENCY_REGEX =
  /\b(basic|beginner|introductory|elementary|familiar|intermediate|proficient|advanced|expert|working knowledge|hands-on|native|conversational|professional working)\b/i;

const SKILL_NAME_SYNONYMS: Record<string, string> = {
  js: "JavaScript",
  "java script": "JavaScript",
  ts: "TypeScript",
  "type script": "TypeScript",
  py: "Python",
  "node js": "Node.js",
  nodejs: "Node.js",
  "react js": "React",
  reactjs: "React",
  "next js": "Next.js",
  nextjs: "Next.js",
  postgres: "PostgreSQL",
  "mongo db": "MongoDB",
  "ms excel": "Microsoft Excel",
  "ms word": "Microsoft Word",
  "ms office": "Microsoft Office",
  k8s: "Kubernetes",
  "html 5": "HTML5",
  "css 3": "CSS3",
};

/**
 * Deterministically normalizes unambiguous skill name aliases/casing while
 * preserving the original resume wording in `evidenceExcerpt`.
 */
export function normalizeCanonicalSkillName(rawName: string): string {
  const collapsed = rawName.replace(/\s+/g, " ").trim();
  if (!collapsed) return "";
  const key = collapsed
    .toLowerCase()
    .replace(/[._-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return SKILL_NAME_SYNONYMS[key] ?? collapsed;
}

/**
 * Only keeps a stated proficiency when explicitly supported in the resume/evidence excerpt.
 * Missing or unsupported proficiency becomes "Not specified" — never invented.
 */
export function normalizeSkillProficiency(
  rawProficiency: unknown,
  evidenceExcerpt: string,
  skillName: string,
): string {
  const cleaned = typeof rawProficiency === "string" ? rawProficiency.trim() : "";
  if (
    !cleaned ||
    /^(not specified|unspecified|none|n\/?a|unknown|-)$/i.test(cleaned)
  ) {
    return "Not specified";
  }

  // If evidence excerpt explicitly mentions this proficiency level (or skill + level), keep it.
  const excerptLower = evidenceExcerpt.toLowerCase();
  const profLower = cleaned.toLowerCase();
  const escapedSkill = skillName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  // Check if proficiency word itself appears in the evidence excerpt near the skill
  const profWords = profLower
    .split(/[^a-z]+/)
    .filter((w) => w.length >= 4 && EXPLICIT_PROFICIENCY_REGEX.test(w));

  if (profWords.length === 0) {
    // Non-standard label — only accept if verbatim in excerpt
    return excerptLower.includes(profLower) ? cleaned.slice(0, 60) : "Not specified";
  }

  // Check if the proficiency keyword appears in the evidenceExcerpt directly associated with the skill
  // e.g. "JavaScript (intermediate)" or "basic PostgreSQL" or "basic Jest testing" or "familiar with Render"
  for (const word of profWords) {
    const nearPattern = new RegExp(
      `(${escapedSkill}[^,;\\n]{0,24}\\b${word}\\b|\\b${word}\\b[^,;\\n]{0,24}${escapedSkill})`,
      "i",
    );
    if (nearPattern.test(evidenceExcerpt)) {
      // Capitalize nicely
      return cleaned.charAt(0).toUpperCase() + cleaned.slice(1).slice(0, 59);
    }
  }

  // If the excerpt is a single-skill snippet containing the exact proficiency word
  if (
    evidenceExcerpt.length <= 60 &&
    profWords.some((w) => new RegExp(`\\b${w}\\b`, "i").test(evidenceExcerpt))
  ) {
    return cleaned.charAt(0).toUpperCase() + cleaned.slice(1).slice(0, 59);
  }

  return "Not specified";
}

/**
 * Normalizes raw Gemini JSON output into the canonical CandidateProfileDraft shape
 * before strict Zod validation:
 * - Maps common alias keys (`summary` -> `profileSummary`, `courses` -> `completedCourses`)
 * - Always generates deterministic server-side `itemId`s in TypeScript
 * - Deduplicates skills by normalized name and ensures valid `category`
 * - Enforces explicit-only skill proficiency ("Not specified" when unsupported)
 */
export function normalizeAndValidateCandidateProfile(raw: unknown): CandidateProfileDraft {
  if (raw === null || typeof raw !== "object" || Array.isArray(raw)) {
    throw new z.ZodError([
      {
        code: "custom",
        path: [],
        message: "AI output must be a JSON object.",
      },
    ]);
  }

  const obj = { ...(raw as Record<string, unknown>) };

  if (obj.profileSummary === undefined && typeof obj.summary === "string") {
    obj.profileSummary = obj.summary;
  }
  delete obj.summary;

  if (obj.completedCourses === undefined && Array.isArray(obj.courses)) {
    obj.completedCourses = obj.courses;
  }
  delete obj.courses;

  if (obj.schemaVersion === undefined) {
    obj.schemaVersion = CANDIDATE_PROFILE_SCHEMA_VERSION;
  }

  // Normalize skills with deterministic TypeScript IDs, valid category, explicit-only proficiency, and deduplication
  const seenSkills = new Set<string>();
  const normalizedSkills: Record<string, unknown>[] = [];
  for (const [idx, skill] of asArray(obj.skills).entries()) {
    const rawName = typeof skill.name === "string" ? skill.name.trim() : "";
    const name = normalizeCanonicalSkillName(rawName);
    if (!name) continue;
    const dedupeKey = name.toLowerCase();
    if (seenSkills.has(dedupeKey)) continue;
    seenSkills.add(dedupeKey);

    const evidenceExcerpt = boundExcerpt(
      skill.evidenceExcerpt,
      400,
      `skills[${idx}].evidenceExcerpt`,
    );

    normalizedSkills.push({
      ...skill,
      itemId: `skill_${normalizedSkills.length + 1}`,
      name,
      category:
        typeof skill.category === "string" && skill.category.trim().length > 0
          ? skill.category.trim()
          : "Other",
      proficiency: normalizeSkillProficiency(skill.proficiency, evidenceExcerpt, rawName || name),
      evidenceExcerpt,
    });
  }
  obj.skills = normalizedSkills;

  obj.education = asArray(obj.education).map((edu, idx) => ({
    ...edu,
    itemId: `edu_${idx + 1}`,
    evidenceExcerpt: boundExcerpt(edu.evidenceExcerpt, 400, `education[${idx}].evidenceExcerpt`),
  }));

  obj.experience = asArray(obj.experience).map((exp, idx) => ({
    ...exp,
    itemId: `exp_${idx + 1}`,
    evidenceExcerpt: boundExcerpt(exp.evidenceExcerpt, 500, `experience[${idx}].evidenceExcerpt`),
  }));

  obj.projects = asArray(obj.projects).map((proj, idx) => ({
    ...proj,
    itemId: `proj_${idx + 1}`,
    evidenceExcerpt: boundExcerpt(proj.evidenceExcerpt, 500, `projects[${idx}].evidenceExcerpt`),
  }));

  obj.certifications = asArray(obj.certifications).map((cert, idx) => ({
    ...cert,
    itemId: `cert_${idx + 1}`,
    evidenceExcerpt: boundExcerpt(
      cert.evidenceExcerpt,
      400,
      `certifications[${idx}].evidenceExcerpt`,
    ),
  }));

  obj.completedCourses = asArray(obj.completedCourses).map((course, idx) => ({
    ...course,
    itemId: `course_${idx + 1}`,
    evidenceExcerpt: boundExcerpt(
      course.evidenceExcerpt,
      400,
      `completedCourses[${idx}].evidenceExcerpt`,
    ),
  }));

  if (obj.relevantCoursework !== undefined) {
    obj.relevantCoursework = asStringArray(obj.relevantCoursework, 120);
  }
  if (obj.languages !== undefined) {
    obj.languages = asStringArray(obj.languages, 80);
  }
  if (obj.additionalInfo !== undefined) {
    obj.additionalInfo = asStringArray(obj.additionalInfo, 240);
  }

  return CandidateProfileDraftSchema.parse(obj);
}
