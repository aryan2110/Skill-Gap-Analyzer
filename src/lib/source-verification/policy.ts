import type {
  CourseRecommendationItem,
  CourseRecommendationResult,
  SearchResearchResult,
  SourceFactRecord,
  SourcePublisherType,
  SourceRef,
} from "@/lib/ai/schemas";
import { sanitizeDomain } from "@/lib/utils";

export function classifyPublisherDomain(domainOrUrl: string): {
  domain: string;
  publisherType: SourcePublisherType;
  publisher: string;
} {
  const domain = domainOrUrl.includes("://")
    ? sanitizeDomain(domainOrUrl)
    : domainOrUrl.replace(/^www\./, "").toLowerCase();

  if (domain.includes("skillindiadigital.gov.in")) {
    return { domain, publisherType: "skill_india_digital", publisher: "Skill India Digital Hub" };
  }
  if (
    domain.includes("pmkvyofficial.org") ||
    domain.includes("msde.gov.in") ||
    domain.includes("sansad.in") ||
    domain.includes("pib.gov.in")
  ) {
    return { domain, publisherType: "msde_pmkvy", publisher: "MSDE / PMKVY / Parliament of India" };
  }
  if (domain.includes("nqr.gov.in")) {
    return { domain, publisherType: "nqr", publisher: "National Qualifications Register (NQR)" };
  }
  if (domain.includes("nsdcindia.org")) {
    return { domain, publisherType: "nsdc_ssc", publisher: "NSDC / Sector Skill Council" };
  }
  if (domain.endsWith(".gov.in") || domain.endsWith(".nic.in")) {
    return { domain, publisherType: "government_awarding_body", publisher: "Government / Awarding Body" };
  }
  return { domain, publisherType: "other_public", publisher: domain };
}

export function validateAndSanitizeResearchBundle(
  bundle: SearchResearchResult,
  canonicalSources: SourceRef[],
): SearchResearchResult {
  const validSourceIds = new Set(canonicalSources.map((s) => s.sourceRefId));

  const sanitizedRecords: SourceFactRecord[] = bundle.records
    .map((rec) => {
      const filteredRefs = rec.sourceRefIds.filter((id) => validSourceIds.has(id));
      if (filteredRefs.length === 0) return null;
      return {
        ...rec,
        sourceRefIds: filteredRefs,
      };
    })
    .filter((r): r is SourceFactRecord => r !== null);

  return {
    ...bundle,
    sources: canonicalSources,
    records: sanitizedRecords,
  };
}

function getAllowedNosCodes(fact: SourceFactRecord): Set<string> {
  const allowed = new Set<string>();
  for (const code of fact.qpNosReferences ?? []) {
    const cleaned = code.trim().toUpperCase();
    if (cleaned) allowed.add(cleaned);
  }
  for (const mod of fact.curriculumModules ?? []) {
    if (mod.moduleCode) {
      allowed.add(mod.moduleCode.trim().toUpperCase());
    }
    for (const topic of mod.topics ?? []) {
      const match = topic.match(/\b([A-Z]{2,6}\/[A-Z0-9\/-]{3,20})\b/i);
      if (match?.[1]) allowed.add(match[1].trim().toUpperCase());
    }
  }
  return allowed;
}

function matchVerifiedCurriculumModule(
  fact: SourceFactRecord,
  claimedTitle: string | null | undefined,
  verifiedNos: string | null,
): string | null {
  const mods = fact.curriculumModules ?? [];
  if (mods.length === 0) return null;

  if (verifiedNos) {
    const byNos = mods.find(
      (m) =>
        m.moduleCode?.trim().toUpperCase() === verifiedNos ||
        m.topics.some((t) => t.toUpperCase().includes(verifiedNos)),
    );
    if (byNos) return byNos.title;
  }

  if (claimedTitle && claimedTitle.trim()) {
    const needle = claimedTitle.trim().toLowerCase();
    const exact = mods.find((m) => m.title.toLowerCase() === needle);
    if (exact) return exact.title;
    const partial = mods.find(
      (m) =>
        m.title.toLowerCase().includes(needle) || needle.includes(m.title.toLowerCase()),
    );
    if (partial) return partial.title;
  }

  return null;
}

export interface ValidateRecommendationsOptions {
  /** Valid requirement IDs from ComparisonReport; unknown requirementIds in gapCoverage are removed. */
  validRequirementIds?: Set<string>;
  /** Deterministic eligibility overrides keyed by sourceRecordId. */
  eligibilityByRecordId?: Map<
    string,
    { status: "meets" | "does_not_meet" | "cannot_determine"; explanation: string }
  >;
  /**
   * When true, separates verified PMKVY recommendations (`pmkvy_association_confirmed`) into
   * `recommendations[]` (0–3) and NQR-only official qualifications (`official_qualification_only`)
   * into `otherOfficialQualifications[]` (0–3).
   */
  splitUnconfirmedPmkvy?: boolean;
}

export function validateAndDowngradeRecommendations(
  result: CourseRecommendationResult,
  bundle: SearchResearchResult,
  options?: ValidateRecommendationsOptions,
): CourseRecommendationResult {
  const recordsById = new Map(bundle.records.map((r) => [r.sourceRecordId, r]));
  const seenRecordIds = new Set<string>();
  const seenIdentityKeys = new Set<string>();
  const extraLimitations: string[] = [];

  const combinedInput: CourseRecommendationItem[] = [
    ...(result.recommendations ?? []),
    ...(result.otherOfficialQualifications ?? []),
  ];

  const sanitizedAll: CourseRecommendationItem[] = [];

  for (const rec of combinedInput) {
    if (!recordsById.has(rec.sourceRecordId)) continue;
    if (seenRecordIds.has(rec.sourceRecordId)) continue;
    if (rec.recommendationType === "related_learning_option") {
      extraLimitations.push(
        "Excluded non-PMKVY general learning option from PMKVY recommendations.",
      );
      continue;
    }

    const fact = recordsById.get(rec.sourceRecordId)!;
    const identityKey = (
      fact.officialIdentifier ||
      fact.officialTitle ||
      rec.sourceRecordId
    )
      .trim()
      .toLowerCase();
    if (seenIdentityKeys.has(identityKey)) continue;

    seenRecordIds.add(rec.sourceRecordId);
    seenIdentityKeys.add(identityKey);

    let recommendationType = rec.recommendationType;

    // Enforce: PMKVY association cannot be confirmed unless pmkvyAssociation.state === "supported"
    if (
      recommendationType === "pmkvy_association_confirmed" &&
      fact.pmkvyAssociation.state !== "supported"
    ) {
      recommendationType =
        fact.qualificationExistence.state === "supported"
          ? "official_qualification_only"
          : "unverified_candidate";
    } else if (
      recommendationType === "official_qualification_only" &&
      fact.qualificationExistence.state !== "supported"
    ) {
      recommendationType = "unverified_candidate";
    }

    // Validate every gapCoverage entry against supplied curriculum & NOS codes
    const allowedNos = getAllowedNosCodes(fact);
    const validatedGapCoverage = (rec.gapCoverage ?? [])
      .filter((g) =>
        options?.validRequirementIds
          ? options.validRequirementIds.has(g.requirementId)
          : true,
      )
      .map((g) => {
        const rawNos = g.nosReference?.trim() || null;
        const normalizedNos = rawNos
          ? rawNos.replace(/^NOS\s+/i, "").trim().toUpperCase()
          : null;
        const verifiedNos =
          normalizedNos && allowedNos.has(normalizedNos) ? normalizedNos : null;

        const verifiedModuleTitle = matchVerifiedCurriculumModule(
          fact,
          g.curriculumModuleTitle,
          verifiedNos,
        );

        // Rule: Do not permit `direct` coverage without explicit verified curriculum module evidence
        let coverage = g.coverage;
        if (coverage === "direct" && !verifiedModuleTitle) {
          coverage = fact.curriculumModules.length > 0 ? "partial" : "not_established";
        }

        return {
          ...g,
          curriculumModuleTitle: verifiedModuleTitle,
          nosReference: verifiedNos,
          coverage,
        };
      });

    // Enforce deterministic eligibility consistency when profile evaluation is supplied
    const detElig = options?.eligibilityByRecordId?.get(rec.sourceRecordId);
    const eligibilityStatus = detElig?.status ?? rec.eligibilityStatus ?? "cannot_determine";
    const eligibilityAssessment = detElig
      ? detElig.explanation
      : rec.eligibilityAssessment;

    sanitizedAll.push({
      ...rec,
      recommendationType,
      gapCoverage: validatedGapCoverage,
      eligibilityStatus,
      eligibilityAssessment,
    });
  }

  if (options?.splitUnconfirmedPmkvy) {
    const primaryPmkvy = sanitizedAll
      .filter((r) => r.recommendationType === "pmkvy_association_confirmed")
      .slice(0, 3);
    const otherOfficial = sanitizedAll
      .filter((r) => r.recommendationType === "official_qualification_only")
      .slice(0, 3);

    return {
      ...result,
      recommendations: primaryPmkvy,
      otherOfficialQualifications: otherOfficial,
      overallLimitations: Array.from(
        new Set([...(result.overallLimitations ?? []), ...extraLimitations]),
      ),
      noMatchReason:
        primaryPmkvy.length === 0
          ? result.noMatchReason ??
            "No verified PMKVY match found for this analysis yet."
          : null,
    };
  }

  const validated = sanitizedAll.slice(0, 3);
  return {
    ...result,
    recommendations: validated,
    otherOfficialQualifications: [],
    overallLimitations: Array.from(
      new Set([...(result.overallLimitations ?? []), ...extraLimitations]),
    ),
    noMatchReason:
      validated.length === 0
        ? result.noMatchReason ??
          "No verified PMKVY or official qualification match was found in the retrieved sources."
        : result.noMatchReason,
  };
}
