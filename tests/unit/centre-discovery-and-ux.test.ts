import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  CentreDiscoveryRequestSchema,
  DiscoveredCentreRecordSchema,
  type DiscoveredSourceMeta,
  type RawExtractedCentreCandidate,
} from "@/lib/centres/discovery-schema";
import {
  MAX_DISCOVERED_CENTRES,
  prioritizeAndSelectUrlsForInspection,
  verifyAndClassifyDiscoveredCentres,
} from "@/lib/centres/verify-discovered-centres";
import {
  buildCentreDiscoveryCacheKey,
  buildGroundedDiscoveryPrompt,
} from "@/lib/centres/discover-centres";
import { buildAnalysisCompletionPreview, groupCandidateSkills } from "@/lib/skills/group-candidate-skills";
import {
  buildResearchBundleFromCatalogueCourses,
  filterVerifiedCoursesForOccupation,
  getCuratedVerifiedCourses,
  getOccupationById,
  occupationToTargetRequirements,
  searchTrainingCentresByLocation,
} from "@/lib/catalogues";
import { assertNoScoreFields, type CandidateProfileDraft, type ComparisonReport } from "@/lib/ai/schemas";

describe("On-Demand Centre Discovery, Verification & UX Refinement Tests", () => {
  it("prioritizes official public URLs, caps at 3, and skips private/authenticated URLs", () => {
    const sources: DiscoveredSourceMeta[] = [
      {
        sourceRefId: "src_1",
        title: "Justdial Training Listings",
        url: "https://www.justdial.com/Kanpur/PMKVY-Centres",
        resolvedUrl: "https://www.justdial.com/Kanpur/PMKVY-Centres",
        domain: "justdial.com",
        publisherType: "other_public",
        publisher: "justdial.com",
        providerCitationText: null,
        inspected: false,
        retrievalStatus: "not_inspected",
        retrievedAt: "2026-12-07T00:00:00.000Z",
      },
      {
        sourceRefId: "src_2",
        title: "SIDH Login Dashboard",
        url: "https://www.skillindiadigital.gov.in/login?next=/dashboard",
        resolvedUrl: "https://www.skillindiadigital.gov.in/login?next=/dashboard",
        domain: "skillindiadigital.gov.in",
        publisherType: "skill_india_digital",
        publisher: "Skill India Digital Hub",
        providerCitationText: null,
        inspected: false,
        retrievalStatus: "not_inspected",
        retrievedAt: "2026-12-07T00:00:00.000Z",
      },
      {
        sourceRefId: "src_3",
        title: "UPSDM Centres Uttar Pradesh",
        url: "https://www.upsdm.gov.in/centres/etawah",
        resolvedUrl: "https://www.upsdm.gov.in/centres/etawah",
        domain: "upsdm.gov.in",
        publisherType: "government_awarding_body",
        publisher: "Government / Awarding Body",
        providerCitationText: null,
        inspected: false,
        retrievalStatus: "not_inspected",
        retrievedAt: "2026-12-07T00:00:00.000Z",
      },
      {
        sourceRefId: "src_4",
        title: "MSDE PMKVY 4.0 Centres",
        url: "https://www.msde.gov.in/pmkvy-centres-up",
        resolvedUrl: "https://www.msde.gov.in/pmkvy-centres-up",
        domain: "msde.gov.in",
        publisherType: "msde_pmkvy",
        publisher: "MSDE / PMKVY / Parliament of India",
        providerCitationText: null,
        inspected: false,
        retrievalStatus: "not_inspected",
        retrievedAt: "2026-12-07T00:00:00.000Z",
      },
      {
        sourceRefId: "src_5",
        title: "SIDH Public Skill Centres",
        url: "https://www.skillindiadigital.gov.in/skill-centres",
        resolvedUrl: "https://www.skillindiadigital.gov.in/skill-centres",
        domain: "skillindiadigital.gov.in",
        publisherType: "skill_india_digital",
        publisher: "Skill India Digital Hub",
        providerCitationText: null,
        inspected: false,
        retrievalStatus: "not_inspected",
        retrievedAt: "2026-12-07T00:00:00.000Z",
      },
      {
        sourceRefId: "src_6",
        title: "NSDC Training Partners",
        url: "https://nsdcindia.org/training-centres",
        resolvedUrl: "https://nsdcindia.org/training-centres",
        domain: "nsdcindia.org",
        publisherType: "nsdc_ssc",
        publisher: "NSDC / Sector Skill Council",
        providerCitationText: null,
        inspected: false,
        retrievalStatus: "not_inspected",
        retrievedAt: "2026-12-07T00:00:00.000Z",
      },
    ];

    const { selected, skippedPrivate } = prioritizeAndSelectUrlsForInspection(sources, 3);
    expect(skippedPrivate).toHaveLength(1);
    expect(skippedPrivate[0]?.sourceRefId).toBe("src_2");
    expect(selected).toHaveLength(3);
    // Ordered strictly by official priority: SIDH public > MSDE > NSDC
    expect(selected.map((s) => s.sourceRefId)).toEqual(["src_5", "src_4", "src_6"]);
  });

  it("classifies official_current, official_historical, secondary_source, rejects aggregates & wrong states, and deduplicates multi-source records", () => {
    const sources: DiscoveredSourceMeta[] = [
      {
        sourceRefId: "src_official_current",
        title: "MSDE Active PMKVY 4.0 Directory 2026",
        url: "https://www.msde.gov.in/pmkvy4-active-centres-up",
        resolvedUrl: "https://www.msde.gov.in/pmkvy4-active-centres-up",
        domain: "msde.gov.in",
        publisherType: "msde_pmkvy",
        publisher: "MSDE / PMKVY / Parliament of India",
        providerCitationText: "PMKK Kanpur Nagar active training centre 2026",
        inspected: true,
        retrievalStatus: "success",
        retrievedAt: "2026-12-07T00:00:00.000Z",
      },
      {
        sourceRefId: "src_official_hist",
        title: "Rajya Sabha Unstarred Question Annexure — PMKK List 2023",
        url: "https://sansad.in/getFile/annex/260/AU123.pdf",
        resolvedUrl: "https://sansad.in/getFile/annex/260/AU123.pdf",
        domain: "sansad.in",
        publisherType: "msde_pmkvy",
        publisher: "MSDE / PMKVY / Parliament of India",
        providerCitationText: "PMKK Etawah historical listing",
        inspected: true,
        retrievalStatus: "success",
        retrievedAt: "2026-12-07T00:00:00.000Z",
      },
      {
        sourceRefId: "src_secondary",
        title: "Local Skills Directory Kanpur",
        url: "https://www.example-directory.in/kanpur-pmkvy",
        resolvedUrl: "https://www.example-directory.in/kanpur-pmkvy",
        domain: "example-directory.in",
        publisherType: "other_public",
        publisher: "example-directory.in",
        providerCitationText: "Kanpur skill institute listing",
        inspected: true,
        retrievalStatus: "success",
        retrievedAt: "2026-12-07T00:00:00.000Z",
      },
      {
        sourceRefId: "src_unreadable",
        title: "Blocked PDF",
        url: "https://www.upsdm.gov.in/blocked.pdf",
        resolvedUrl: "https://www.upsdm.gov.in/blocked.pdf",
        domain: "upsdm.gov.in",
        publisherType: "government_awarding_body",
        publisher: "Government / Awarding Body",
        providerCitationText: null,
        inspected: true,
        retrievalStatus: "blocked_or_unreadable",
        retrievedAt: "2026-12-07T00:00:00.000Z",
      },
    ];

    const rawCandidates: RawExtractedCentreCandidate[] = [
      // 1. Genuine official_current (official domain + PMKVY + active + 2026 + concrete street address)
      {
        centreName: "PMKK Kanpur Skill Academy",
        centreId: "TC_UP_101",
        trainingPartner: "Example Skills Foundation",
        city: "Kanpur",
        district: "Kanpur Nagar",
        stateOrUT: "Uttar Pradesh",
        address: "Plot 14, Mall Road, Civil Lines, Kanpur Nagar 208001",
        centreType: "PMKK",
        schemeName: "PMKVY 4.0",
        claimsExplicitPmkvyAssociation: true,
        claimsCurrentOperationalStatus: "active",
        isAggregateCountOnly: false,
        explicitCourseMappings: ["Cyber Security Associate", "Unmentioned Aviation Course"],
        sourceRefId: "src_official_current",
        sourceDate: "2026-03-10",
        supportingEvidence:
          "PMKK Kanpur Skill Academy (TC_UP_101) is listed as a currently active PMKVY 4.0 training centre in Kanpur Nagar offering Cyber Security Associate.",
      },
      // 2. Duplicate of #1 from secondary source -> should merge and add to additionalSourceUrls, NOT duplicate!
      {
        centreName: "PMKK Kanpur Skill Academy",
        centreId: "TC_UP_101",
        trainingPartner: "Example Skills Foundation",
        city: "Kanpur",
        district: "Kanpur Nagar",
        stateOrUT: "Uttar Pradesh",
        address: null,
        centreType: "PMKK",
        schemeName: "PMKVY 4.0",
        claimsExplicitPmkvyAssociation: true,
        claimsCurrentOperationalStatus: "active",
        isAggregateCountOnly: false,
        explicitCourseMappings: [],
        sourceRefId: "src_secondary",
        sourceDate: "2026-01-01",
        supportingEvidence: "PMKK Kanpur Skill Academy in Kanpur Nagar listed on directory.",
      },
      // 3. Official historical listing (2023 parliamentary annexure -> MUST NOT become official_current)
      {
        centreName: "PMKK Kalyanpur Heritage Centre",
        centreId: null,
        trainingPartner: "Historic Partner Ltd",
        city: "Kanpur",
        district: "Kanpur Nagar",
        stateOrUT: "Uttar Pradesh",
        address: null,
        centreType: "PMKK",
        schemeName: "PMKVY 3.0",
        claimsExplicitPmkvyAssociation: true,
        claimsCurrentOperationalStatus: "active", // AI overclaimed active — deterministic verifier MUST downgrade!
        isAggregateCountOnly: false,
        explicitCourseMappings: [],
        sourceRefId: "src_official_hist",
        sourceDate: "2023-12-31",
        supportingEvidence:
          "Rajya Sabha annexure lists PMKK Kalyanpur Heritage Centre in Kanpur Nagar under PMKVY as on 31-12-2023.",
      },
      // 4. Secondary source lead -> MUST be secondary_source, PMKVY unconfirmed, active unconfirmed
      {
        centreName: "Bright Future Tech Institute Kanpur",
        centreId: null,
        trainingPartner: null,
        city: "Kanpur",
        district: "Kanpur Nagar",
        stateOrUT: "Uttar Pradesh",
        address: "Near Barra Bypass, Kanpur Nagar",
        centreType: "Training Centre",
        schemeName: "PMKVY",
        claimsExplicitPmkvyAssociation: true,
        claimsCurrentOperationalStatus: "active",
        isAggregateCountOnly: false,
        explicitCourseMappings: [],
        sourceRefId: "src_secondary",
        sourceDate: "2026-02-01",
        supportingEvidence:
          "Bright Future Tech Institute Kanpur advertises PMKVY computer courses in Kanpur Nagar.",
      },
      // 5. Aggregate count -> MUST be rejected as aggregate_only
      {
        centreName: "59 PMKVY Centres in Kanpur Nagar",
        centreId: null,
        trainingPartner: null,
        city: "Kanpur",
        district: "Kanpur Nagar",
        stateOrUT: "Uttar Pradesh",
        address: null,
        centreType: null,
        schemeName: "PMKVY 4.0",
        claimsExplicitPmkvyAssociation: true,
        claimsCurrentOperationalStatus: "historical_or_unconfirmed",
        isAggregateCountOnly: true,
        explicitCourseMappings: [],
        sourceRefId: "src_official_current",
        sourceDate: "2026-03-16",
        supportingEvidence: "Total 59 PMKVY centres reported in Kanpur Nagar district.",
      },
      // 6. Wrong state (Punjab record in Uttar Pradesh query) -> MUST be rejected!
      {
        centreName: "PMKK Ludhiana",
        centreId: null,
        trainingPartner: "Punjab Partner",
        city: "Ludhiana",
        district: "Ludhiana",
        stateOrUT: "Punjab",
        address: null,
        centreType: "PMKK",
        schemeName: "PMKVY 4.0",
        claimsExplicitPmkvyAssociation: true,
        claimsCurrentOperationalStatus: "historical_or_unconfirmed",
        isAggregateCountOnly: false,
        explicitCourseMappings: [],
        sourceRefId: "src_official_hist",
        sourceDate: "2024-12-31",
        supportingEvidence: "PMKK Ludhiana in Punjab.",
      },
      // 7. Fabricated sourceRefId -> MUST be rejected!
      {
        centreName: "Hallucinated Centre Kanpur",
        centreId: null,
        trainingPartner: null,
        city: "Kanpur",
        district: "Kanpur Nagar",
        stateOrUT: "Uttar Pradesh",
        address: null,
        centreType: null,
        schemeName: "PMKVY",
        claimsExplicitPmkvyAssociation: true,
        claimsCurrentOperationalStatus: "active",
        isAggregateCountOnly: false,
        explicitCourseMappings: [],
        sourceRefId: "src_fake_999",
        sourceDate: "2026-01-01",
        supportingEvidence: "Invented source.",
      },
      // 8. Unreadable official PDF -> CANNOT be classified official_current
      {
        centreName: "Unverified PDF Centre Kanpur",
        centreId: null,
        trainingPartner: null,
        city: "Kanpur",
        district: "Kanpur Nagar",
        stateOrUT: "Uttar Pradesh",
        address: null,
        centreType: "PMKK",
        schemeName: "PMKVY 4.0",
        claimsExplicitPmkvyAssociation: true,
        claimsCurrentOperationalStatus: "active",
        isAggregateCountOnly: false,
        explicitCourseMappings: [],
        sourceRefId: "src_unreadable",
        sourceDate: "2026-01-01",
        supportingEvidence: "Currently active PMKVY centre in Kanpur Nagar.",
      },
    ];

    const result = verifyAndClassifyDiscoveredCentres({
      rawCandidates,
      canonicalSources: sources,
      targetState: "Uttar Pradesh",
      targetDistrict: "Kanpur Nagar",
      targetCity: "Kanpur",
      queriedOccupation: "Cyber Security Associate",
      retrievedAt: "2026-12-07T00:00:00.000Z",
    });

    // Official current: only #1, deduplicated with #2, keeping only evidence-supported courseMapping!
    expect(result.officialCurrent).toHaveLength(1);
    const current = result.officialCurrent[0]!;
    expect(current.centreName).toBe("PMKK Kanpur Skill Academy");
    expect(current.schemeAssociationStatus).toBe("confirmed");
    expect(current.activeStatus).toBe("confirmed_active");
    expect(current.locationVerificationStatus).toBe("official_address");
    expect(current.latitude).toBeNull();
    expect(current.longitude).toBeNull();
    expect(current.courseMappings).toEqual(["Cyber Security Associate"]);
    expect(current.additionalSourceUrls).toContain("https://www.example-directory.in/kanpur-pmkvy");

    // Official historical: #3 (2023 annexure) + #8 (unreadable PDF downgraded from current!)
    expect(result.officialHistorical).toHaveLength(2);
    expect(
      result.officialHistorical.every((r) => r.activeStatus === "unconfirmed"),
    ).toBe(true);

    // Secondary leads: only #4 (never confirmed PMKVY, never confirmed active)
    expect(result.potentialLeads).toHaveLength(1);
    expect(result.potentialLeads[0]?.centreName).toBe("Bright Future Tech Institute Kanpur");
    expect(result.potentialLeads[0]?.schemeAssociationStatus).toBe("unconfirmed");
    expect(result.potentialLeads[0]?.activeStatus).toBe("unconfirmed");
    expect(result.potentialLeads[0]?.listingStatus).toBe("secondary_source");

    // Aggregate rejected & wrong-state/fake-source rejected
    expect(result.excludedAggregateCount).toBe(1);
    expect(result.rejectedUnverifiableCount).toBe(2);

    // Zero Punjab records anywhere!
    const allReturned = [
      ...result.officialCurrent,
      ...result.officialHistorical,
      ...result.potentialLeads,
    ];
    expect(allReturned.every((r) => r.stateOrUT === "Uttar Pradesh")).toBe(true);
    expect(allReturned.every((r) => DiscoveredCentreRecordSchema.safeParse(r).success)).toBe(true);
  });

  it("caps discovered individual centres at MAX_DISCOVERED_CENTRES (10)", () => {
    const src: DiscoveredSourceMeta = {
      sourceRefId: "src_1",
      title: "State Skill Portal",
      url: "https://www.upsdm.gov.in/etawah",
      resolvedUrl: "https://www.upsdm.gov.in/etawah",
      domain: "upsdm.gov.in",
      publisherType: "government_awarding_body",
      publisher: "Government / Awarding Body",
      providerCitationText: null,
      inspected: true,
      retrievalStatus: "success",
      retrievedAt: "2026-12-07T00:00:00.000Z",
    };

    const manyCandidates: RawExtractedCentreCandidate[] = Array.from({ length: 16 }, (_, i) => ({
      centreName: `Etawah Skill Centre #${i + 1}`,
      centreId: `TC_${i + 1}`,
      trainingPartner: `Partner ${i + 1}`,
      city: "Etawah",
      district: "Etawah",
      stateOrUT: "Uttar Pradesh",
      address: null,
      centreType: "PMKK",
      schemeName: "PMKVY",
      claimsExplicitPmkvyAssociation: true,
      claimsCurrentOperationalStatus: "historical_or_unconfirmed",
      isAggregateCountOnly: false,
      explicitCourseMappings: [],
      sourceRefId: "src_1",
      sourceDate: "2024-12-31",
      supportingEvidence: `Etawah Skill Centre #${i + 1} listed in Etawah, Uttar Pradesh under PMKVY.`,
    }));

    const res = verifyAndClassifyDiscoveredCentres({
      rawCandidates: manyCandidates,
      canonicalSources: [src],
      targetState: "Uttar Pradesh",
      targetDistrict: "Etawah",
      targetCity: "Etawah",
      retrievedAt: "2026-12-07T00:00:00.000Z",
    });

    const total =
      res.officialCurrent.length + res.officialHistorical.length + res.potentialLeads.length;
    expect(total).toBe(MAX_DISCOVERED_CENTRES);
    expect(total).toBe(10);
  });

  it("builds cache keys with normalized city, district, state, and occupation, and keeps prompts strictly PII-free", () => {
    const k1 = buildCentreDiscoveryCacheKey({
      city: "Kanpur",
      district: "Kanpur Nagar",
      stateOrUT: "Uttar Pradesh",
      occupation: "Cyber Security Associate",
    });
    const k2 = buildCentreDiscoveryCacheKey({
      city: "kanpur",
      district: "Kanpur Nagar",
      stateOrUT: "Uttar Pradesh",
      occupation: "Software Product Developer",
    });
    expect(k1).toContain("uttar pradesh");
    expect(k1).toContain("kanpur nagar");
    expect(k1).toContain("kanpur");
    expect(k1).toContain("cyber security associate");
    expect(k1).not.toBe(k2);

    // Request schema validates stateOrUT strictly
    expect(() =>
      CentreDiscoveryRequestSchema.parse({ district: "Etawah", stateOrUT: "NotAState" }),
    ).toThrow();

    // Prompt contains strictly location, occupation, scheme — zero resume text or PII
    const prompt = buildGroundedDiscoveryPrompt({
      city: "Etawah",
      district: "Etawah",
      stateOrUT: "Uttar Pradesh",
      occupation: "Cyber Security Associate",
      pmkvyCourseContext: "Security Analyst",
    });
    expect(prompt).toContain("Etawah, Uttar Pradesh");
    expect(prompt).toContain("Cyber Security Associate");
    expect(prompt).toContain("PMKVY 4.0");
    expect(prompt).not.toMatch(/@|phone|resume|aadhaar|otp/i);
  });

  it("generates deterministic analysis completion preview with strongest capabilities, top areas to develop, and zero scores", () => {
    const profile: Pick<CandidateProfileDraft, "skills" | "projects"> = {
      skills: [
        {
          itemId: "skill_1",
          name: "JavaScript",
          category: "Programming",
          proficiency: "Intermediate",
          evidenceExcerpt: "JavaScript",
          resumeSection: "Skills",
          evidenceType: "explicit_skill",
        },
        {
          itemId: "skill_2",
          name: "React",
          category: "Frontend",
          proficiency: "Not specified",
          evidenceExcerpt: "React",
          resumeSection: "Skills",
          evidenceType: "explicit_skill",
        },
      ],
      projects: [],
    };

    const comparison: ComparisonReport = {
      schemaVersion: "comparison_report.v1",
      items: [
        {
          requirementId: "SSC/N0502",
          requirementName: "Develop Software Code to Specification",
          clusterLabel: "Code Implementation",
          importance: "required",
          status: "evidenced",
          matchedProfileItemIds: ["skill_1"],
          evidenceExcerpts: ["JavaScript"],
          explanation: "Evidenced via your projects.",
          nextStep: "Add automated tests.",
        },
        {
          requirementId: "SSC/N8301",
          requirementName: "Monitor Cloud Infrastructure",
          clusterLabel: "Cloud Monitoring",
          importance: "required",
          status: "not_evidenced",
          matchedProfileItemIds: [],
          evidenceExcerpts: [],
          explanation: "Not evidenced.",
          nextStep: "Practice observability.",
        },
        {
          requirementId: "SSC/N0514",
          requirementName: "Develop Software Product Architecture",
          clusterLabel: "Software Product Design",
          importance: "required",
          status: "partially_evidenced",
          matchedProfileItemIds: ["skill_2"],
          evidenceExcerpts: ["React"],
          explanation: "Partial.",
          nextStep: "Document architecture.",
        },
      ],
      summary: {
        overview: "Strong coding base; develop cloud monitoring and product design.",
        evidencedCount: 1,
        partiallyEvidencedCount: 1,
        notEvidencedCount: 1,
        needsReviewCount: 0,
        keyFocusAreas: ["Cloud Monitoring", "Software Product Design"],
      },
    };

    const preview = buildAnalysisCompletionPreview(profile, comparison);
    expect(() => assertNoScoreFields(preview)).not.toThrow();
    expect(preview.strongestCapabilities).toContain("Code Implementation");
    expect(preview.strongestCapabilities).toContain("JavaScript");
    expect(preview.topAreasToDevelop).toHaveLength(2);
    expect(preview.topAreasToDevelop[0]?.label).toBe("Cloud Monitoring");
    expect(preview.topAreasToDevelop[1]?.label).toBe("Software Product Design");
  });

  it("verifies full-width 2-col gap-coverage grid on /courses and deterministic preview on /analyze without extra AI calls", () => {
    const coursesSource = fs.readFileSync(
      path.join(process.cwd(), "src/app/courses/page.tsx"),
      "utf8",
    );
    const analyzeSource = fs.readFileSync(
      path.join(process.cwd(), "src/app/analyze/page.tsx"),
      "utf8",
    );

    expect(coursesSource).toContain("How this course addresses your skill gaps");
    expect(coursesSource).toContain('data-testid="course-gap-coverage-grid"');
    expect(coursesSource).toContain("grid gap-4 md:grid-cols-2");
    expect(coursesSource).toContain("const [showCurriculum, setShowCurriculum] = useState(false)");
    expect(coursesSource).toContain(
      "const [showEligibilityDetails, setShowEligibilityDetails] = useState(false)",
    );

    expect(analyzeSource).toContain("buildAnalysisCompletionPreview");
    expect(analyzeSource).toContain('data-testid="completion-personalized-preview"');
    // Normal /analyze pipeline still calls only /api/resume/extract, /api/analysis/compare, /api/analysis/research
    expect(analyzeSource).not.toContain("/api/centres/discover");
    // Unconfirmed NQR qualifications must NOT show a bare STT badge alongside unconfirmed PMKVY status
    expect(coursesSource).toContain("Unconfirmed NQR delivery metadata:");
  });

  it("audits Cloud Computing Associate vs Cyber Security Associate PMKVY verification accurately", () => {
    const pilot = getCuratedVerifiedCourses();
    const cloud = pilot.courses.find(
      (c) => c.qualificationId === "QG-4.5-IT-00355-2023-V1-NIELIT",
    );
    const cyber = pilot.courses.find(
      (c) => c.qualificationId === "QG-4.5-IT-00352-2023-V1-NIELIT",
    );

    expect(cloud).toBeDefined();
    expect(cloud?.courseTitle).toBe("Cloud Computing Associate");
    expect(cloud?.qualificationVerificationStatus).toBe("verified");
    expect(cloud?.pmkvyAssociationStatus).toBe("unverified");
    expect(cloud?.supportingSourceUrls).toHaveLength(1);
    expect(cloud?.supportingSourceUrls[0]?.url).toContain("nqr.gov.in/qualifications/4131");

    expect(cyber).toBeDefined();
    expect(cyber?.courseTitle).toBe("Cyber Security Associate");
    expect(cyber?.qualificationVerificationStatus).toBe("verified");
    expect(cyber?.pmkvyAssociationStatus).toBe("verified");
    expect(
      cyber?.supportingSourceUrls.some((s) =>
        s.url.includes("sansad.in/getFile/annex/270/AU4266"),
      ),
    ).toBe(true);
  });

  it("keeps role-level requirements, candidate skills, and PMKVY verification invariant when only preferred location changes, while distinct occupations produce distinct requirement sets", () => {
    const cloudOcc = getOccupationById("nqr-4131")!;
    const cyberOcc = getOccupationById("nqr-4140")!;
    expect(cloudOcc.jobRoleName).toBe("Cloud Computing Associate");
    expect(cyberOcc.jobRoleName).toBe("Cyber Security Associate");

    const cloudTarget = occupationToTargetRequirements(cloudOcc);
    const cyberTarget = occupationToTargetRequirements(cyberOcc);
    // Distinct occupations produce distinct requirement sets (10 vs 8)
    expect(cloudTarget.requirements).toHaveLength(10);
    expect(cyberTarget.requirements).toHaveLength(8);
    expect(cloudTarget.requirements.map((r) => r.requirementId)).not.toEqual(
      cyberTarget.requirements.map((r) => r.requirementId),
    );

    const confirmedProfile: CandidateProfileDraft = {
      schemaVersion: "candidate_profile.v1",
      profileSummary: "Third-year B.Tech Computer Science student.",
      skills: [
        {
          itemId: "skill_1",
          name: "JavaScript",
          category: "Programming",
          proficiency: "Intermediate",
          evidenceExcerpt: "JavaScript",
          resumeSection: "Skills",
          evidenceType: "explicit_skill",
        },
        {
          itemId: "skill_2",
          name: "Linux",
          category: "Tools & Platforms",
          proficiency: "Basic",
          evidenceExcerpt: "Linux",
          resumeSection: "Skills",
          evidenceType: "explicit_skill",
        },
      ],
      education: [
        {
          itemId: "edu_1",
          qualification: "B.Tech, Computer Science and Engineering",
          institution: "Example University",
          field: "Computer Science",
          dates: "2023 – 2027",
          evidenceExcerpt: "Third-year B.Tech CSE",
        },
      ],
      experience: [],
      projects: [],
      certifications: [],
      completedCourses: [],
      relevantCoursework: [],
      languages: [],
      additionalInfo: [],
      extractionWarnings: [],
    };

    const fixedComparison: ComparisonReport = {
      schemaVersion: "comparison_report.v1",
      items: cyberTarget.requirements.map((r, idx) => ({
        requirementId: r.requirementId,
        requirementName: r.name,
        importance: r.importance,
        status: idx < 2 ? "evidenced" : idx === 2 ? "partially_evidenced" : "not_evidenced",
        matchedProfileItemIds: idx < 2 ? ["skill_1"] : [],
        evidenceExcerpts: idx < 2 ? ["JavaScript"] : [],
        explanation: "Fixture explanation.",
        nextStep: "Fixture next step.",
      })),
      summary: {
        overview: "Fixture comparison.",
        evidencedCount: 2,
        partiallyEvidencedCount: 1,
        notEvidencedCount: 5,
        needsReviewCount: 0,
        keyFocusAreas: ["Network Security"],
      },
    };

    // Run role-level evaluation for Kanpur UP vs Etawah UP vs Phagwara Punjab
    const runRoleEvaluation = () => {
      const target = occupationToTargetRequirements(cyberOcc);
      const skills = groupCandidateSkills(confirmedProfile.skills);
      const filtered = filterVerifiedCoursesForOccupation({
        occupation: cyberOcc,
        comparisonReport: fixedComparison,
        profile: confirmedProfile,
      });
      const bundle = buildResearchBundleFromCatalogueCourses(filtered.candidates, "test");
      const pmkvyConfirmedCount = bundle.records.filter(
        (r) => r.pmkvyAssociation.state === "supported",
      ).length;
      return {
        requirementIds: target.requirements.map((r) => r.requirementId),
        skillNames: skills.flatMap((g) => g.skills.map((s) => s.name)),
        pmkvyConfirmedCount,
        candidateIds: filtered.candidates.map((c) => c.courseId),
      };
    };

    const runA = runRoleEvaluation();
    const runB = runRoleEvaluation();
    expect(runA).toEqual(runB);
    expect(runA.pmkvyConfirmedCount).toBeGreaterThan(0);

    // Only training-centre search results change when location changes
    const kanpurCentres = searchTrainingCentresByLocation({
      city: "Kanpur",
      stateOrUT: "Uttar Pradesh",
    });
    const etawahCentres = searchTrainingCentresByLocation({
      city: "Etawah",
      stateOrUT: "Uttar Pradesh",
    });
    const phagwaraCentres = searchTrainingCentresByLocation({
      city: "Phagwara",
      stateOrUT: "Punjab",
    });

    expect(kanpurCentres.districtAggregates[0]?.pmkvy4CentreCount).toBe(59);
    expect(etawahCentres.districtAggregates[0]?.pmkvy4CentreCount).toBe(20);
    expect(phagwaraCentres.individualCentres).toHaveLength(1);
    expect(kanpurCentres.individualCentres).toHaveLength(0);
    expect(etawahCentres.individualCentres).toHaveLength(0);
  });
});
