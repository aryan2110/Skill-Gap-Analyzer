import {
  COMPARISON_REPORT_SCHEMA_VERSION,
  assertNoScoreFields,
  type CandidateProfileDraft,
  type ComparisonItem,
  type ComparisonReport,
  type ComparisonStatus,
  type TargetRequirements,
} from "@/lib/ai/schemas";

function normalizeTokens(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9+#.\s]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length >= 2);
}

interface ProfileEvidenceItem {
  itemId: string;
  label: string;
  searchableText: string;
  excerpt: string;
}

function collectProfileEvidence(profile: CandidateProfileDraft): ProfileEvidenceItem[] {
  const items: ProfileEvidenceItem[] = [];

  for (const s of profile.skills) {
    items.push({
      itemId: s.itemId,
      label: s.name,
      searchableText: `${s.name} ${s.category} ${s.evidenceExcerpt}`.toLowerCase(),
      excerpt: s.evidenceExcerpt || `Skill: ${s.name}`,
    });
  }

  for (const exp of profile.experience) {
    items.push({
      itemId: exp.itemId,
      label: exp.role,
      searchableText: `${exp.role} ${exp.organization} ${exp.responsibilities.join(" ")} ${exp.evidenceExcerpt}`.toLowerCase(),
      excerpt: exp.evidenceExcerpt || `${exp.role} at ${exp.organization}`,
    });
  }

  for (const proj of profile.projects) {
    items.push({
      itemId: proj.itemId,
      label: proj.name,
      searchableText: `${proj.name} ${proj.description} ${proj.technologies.join(" ")} ${proj.evidenceExcerpt}`.toLowerCase(),
      excerpt: proj.evidenceExcerpt || `Project: ${proj.name}`,
    });
  }

  for (const edu of profile.education) {
    items.push({
      itemId: edu.itemId,
      label: edu.qualification,
      searchableText: `${edu.qualification} ${edu.field} ${edu.institution} ${edu.evidenceExcerpt}`.toLowerCase(),
      excerpt: edu.evidenceExcerpt || `${edu.qualification} (${edu.field})`,
    });
  }

  for (const cert of profile.certifications) {
    items.push({
      itemId: cert.itemId,
      label: cert.name,
      searchableText: `${cert.name} ${cert.issuer} ${cert.evidenceExcerpt}`.toLowerCase(),
      excerpt: cert.evidenceExcerpt || `Certification: ${cert.name}`,
    });
  }

  for (const course of profile.completedCourses) {
    items.push({
      itemId: course.itemId,
      label: course.name,
      searchableText: `${course.name} ${course.provider} ${course.evidenceExcerpt}`.toLowerCase(),
      excerpt: course.evidenceExcerpt || `Course: ${course.name}`,
    });
  }

  return items;
}

export function compareProfileDeterministically(
  profile: CandidateProfileDraft,
  target: TargetRequirements,
): ComparisonReport {
  const evidencePool = collectProfileEvidence(profile);

  const items: ComparisonItem[] = target.requirements.map((req) => {
    const reqNameLower = req.name.toLowerCase().trim();
    const reqTokens = normalizeTokens(`${req.name} ${req.description}`);
    const significantTokens = reqTokens.filter((t) => t.length >= 3);

    const exactMatches: ProfileEvidenceItem[] = [];
    const partialMatches: ProfileEvidenceItem[] = [];

    for (const ev of evidencePool) {
      if (ev.searchableText.includes(reqNameLower)) {
        exactMatches.push(ev);
        continue;
      }
      if (significantTokens.length > 0) {
        const hits = significantTokens.filter((tok) => ev.searchableText.includes(tok));
        if (hits.length >= Math.min(2, significantTokens.length)) {
          partialMatches.push(ev);
        }
      }
    }

    let status: ComparisonStatus;
    let explanation: string;
    let nextStep: string;
    let matched: ProfileEvidenceItem[] = [];

    if (req.importance === "unclear" && exactMatches.length === 0) {
      status = "needs_review";
      matched = partialMatches.slice(0, 3);
      explanation =
        "The target requirement wording is broad or unclear, so manual review is recommended.";
      nextStep = `Clarify expectations for "${req.name}" and add specific project or coursework evidence if applicable.`;
    } else if (exactMatches.length > 0) {
      status = "evidenced";
      matched = exactMatches.slice(0, 3);
      explanation = `Directly evidenced in ${matched.length} profile ${matched.length === 1 ? "entry" : "entries"} (${matched.map((m) => m.label).join(", ")}).`;
      nextStep = `Keep "${req.name}" highlighted with concrete outcomes when applying.`;
    } else if (partialMatches.length > 0) {
      status = "partially_evidenced";
      matched = partialMatches.slice(0, 3);
      explanation = `Related terms appear in your profile (${matched.map((m) => m.label).join(", ")}), but full coverage of "${req.name}" is not explicitly shown.`;
      nextStep = `Strengthen evidence for "${req.name}" through targeted practice or a short module.`;
    } else {
      status = "not_evidenced";
      explanation = `No explicit evidence for "${req.name}" was found in your submitted profile. This does not mean you lack the skill—only that it was not demonstrated.`;
      nextStep = `Consider building a small project or exploring a PMKVY/NSQF module covering "${req.name}".`;
    }

    return {
      requirementId: req.requirementId,
      requirementName: req.name,
      importance: req.importance,
      status,
      matchedProfileItemIds: matched.map((m) => m.itemId),
      evidenceExcerpts: matched.map((m) => m.excerpt).filter(Boolean),
      explanation,
      nextStep,
    };
  });

  const evidencedCount = items.filter((i) => i.status === "evidenced").length;
  const partiallyEvidencedCount = items.filter((i) => i.status === "partially_evidenced").length;
  const notEvidencedCount = items.filter((i) => i.status === "not_evidenced").length;
  const needsReviewCount = items.filter((i) => i.status === "needs_review").length;

  const keyFocusAreas = items
    .filter((i) => i.status === "not_evidenced" || i.status === "partially_evidenced")
    .slice(0, 5)
    .map((i) => i.requirementName);

  const report: ComparisonReport = {
    schemaVersion: COMPARISON_REPORT_SCHEMA_VERSION,
    items,
    summary: {
      overview: `Reviewed ${items.length} requirements for ${target.targetTitle}: ${evidencedCount} evidenced, ${partiallyEvidencedCount} partially evidenced, ${notEvidencedCount} not evidenced, and ${needsReviewCount} needing review.`,
      evidencedCount,
      partiallyEvidencedCount,
      notEvidencedCount,
      needsReviewCount,
      keyFocusAreas,
    },
  };

  assertNoScoreFields(report);
  return report;
}
