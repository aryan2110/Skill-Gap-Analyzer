import { describe, expect, it } from "vitest";
import {
  buildResearchBundleFromCatalogueCourses,
  evaluateCandidateEligibility,
  filterVerifiedCoursesForOccupation,
  getCentresWithVerifiedCoordinates,
  getCourseCatalogue,
  getCuratedVerifiedCourses,
  getHistoricalSchemeStats2020,
  getOccupationById,
  getStateWiseCentreStats2025,
  getTrainingCentreDirectory,
  searchTrainingCentres,
} from "@/lib/catalogues";
import {
  normalizeAndValidateCandidateProfile,
  normalizeSkillProficiency,
} from "@/lib/ai/normalize-profile";
import {
  groupCandidateSkills,
  partitionCourseRecommendations,
} from "@/lib/skills/group-candidate-skills";
import { validateAndDowngradeRecommendations } from "@/lib/source-verification/policy";
import type {
  CandidateProfileDraft,
  ComparisonReport,
  CourseRecommendationResult,
  ProfileSkill,
  SourceFactRecord,
} from "@/lib/ai/schemas";

describe("MARG Final Product Refinement Regression Suite", () => {
  // Tests 1 & 2: Candidate skills come from candidateProfile.skills, NEVER occupation competencies
  it("groups candidate skills strictly from candidateProfile.skills and never from occupation competencies", () => {
    const aaravSkills: ProfileSkill[] = [
      {
        itemId: "skill_1",
        name: "JavaScript",
        category: "Programming",
        proficiency: "Intermediate",
        evidenceExcerpt: "JavaScript (intermediate)",
        resumeSection: "TECHNICAL SKILLS",
        evidenceType: "explicit_skill",
      },
      {
        itemId: "skill_2",
        name: "Python",
        category: "Programming",
        proficiency: "Basic",
        evidenceExcerpt: "Python (basic)",
        resumeSection: "TECHNICAL SKILLS",
        evidenceType: "explicit_skill",
      },
      {
        itemId: "skill_3",
        name: "React",
        category: "Frontend",
        proficiency: "Not specified",
        evidenceExcerpt: "React, Next.js",
        resumeSection: "TECHNICAL SKILLS",
        evidenceType: "explicit_skill",
      },
      {
        itemId: "skill_4",
        name: "MongoDB",
        category: "Backend & Data",
        proficiency: "Not specified",
        evidenceExcerpt: "MongoDB, Mongoose",
        resumeSection: "TECHNICAL SKILLS",
        evidenceType: "explicit_skill",
      },
      {
        itemId: "skill_5",
        name: "Git",
        category: "Tools & Platforms",
        proficiency: "Not specified",
        evidenceExcerpt: "Git, GitHub",
        resumeSection: "TECHNICAL SKILLS",
        evidenceType: "explicit_skill",
      },
    ];

    const grouped = groupCandidateSkills(aaravSkills);
    const flatNames = grouped.flatMap((g) => g.skills.map((s) => s.name));

    expect(grouped.map((g) => g.label)).toEqual([
      "Programming",
      "Frontend",
      "Backend and Data",
      "Tools and Platforms",
    ]);
    expect(flatNames).toEqual(["JavaScript", "Python", "React", "MongoDB", "Git"]);
    expect(flatNames).not.toContain("Employability Skills (60 Hours)");

    const reactSkill = grouped
      .find((g) => g.key === "frontend")
      ?.skills.find((s) => s.name === "React");
    expect(reactSkill?.proficiency).toBeNull(); // "Not specified" is hidden cleanly

    const jsSkill = grouped
      .find((g) => g.key === "programming")
      ?.skills.find((s) => s.name === "JavaScript");
    expect(jsSkill?.proficiency).toBe("Intermediate");
  });

  // Test 3: Skill proficiency is not invented
  it("never invents skill proficiency when not explicitly supported by the resume", () => {
    expect(
      normalizeSkillProficiency("Intermediate", "JavaScript (intermediate), Java (intermediate)", "JavaScript"),
    ).toBe("Intermediate");
    expect(
      normalizeSkillProficiency("Advanced", "HTML5, CSS3, React, Next.js", "React"),
    ).toBe("Not specified");
    expect(
      normalizeSkillProficiency(undefined, "Git, GitHub, Postman", "Git"),
    ).toBe("Not specified");

    const normalized = normalizeAndValidateCandidateProfile({
      profileSummary: "CS undergraduate",
      skills: [
        {
          itemId: "ai_fabricated_id_99",
          name: "React",
          category: "Frontend",
          proficiency: "Advanced",
          evidenceExcerpt: "Frontend: HTML5, CSS3, React, Next.js",
          resumeSection: "Skills",
          evidenceType: "explicit_skill",
        },
        {
          name: "Python",
          category: "Programming",
          proficiency: "Basic",
          evidenceExcerpt: "Python (basic), SQL (basic)",
          resumeSection: "Skills",
          evidenceType: "explicit_skill",
        },
      ],
    });

    // Deterministic server IDs replace AI IDs
    expect(normalized.skills[0]?.itemId).toBe("skill_1");
    expect(normalized.skills[0]?.proficiency).toBe("Not specified");
    expect(normalized.skills[1]?.itemId).toBe("skill_2");
    expect(normalized.skills[1]?.proficiency).toBe("Basic");
  });

  // Tests 6 & 7: PMKVY verification is independent of NQR; banner count equals actual PMKVY-confirmed cards
  it("tracks PMKVY association independently of NQR verification and never counts NQR-only records in PMKVY banner", () => {
    const pilot = getCuratedVerifiedCourses();
    expect(pilot.totalCuratedCount).toBeGreaterThanOrEqual(20);
    expect(pilot.pmkvyVerifiedCount).toBeGreaterThan(0);
    expect(pilot.nqrOnlyUnconfirmedPmkvyCount).toBeGreaterThan(0);

    // Every pilot record has all 6 independent verification fields
    for (const c of pilot.courses) {
      expect(c.qualificationVerificationStatus).toBe("verified");
      expect(["verified", "unverified"]).toContain(c.pmkvyAssociationStatus);
      expect(["verified", "unverified", "unavailable", "needs_review", "not_applicable"]).toContain(
        c.curriculumVerificationStatus,
      );
      expect(["verified", "unverified", "unavailable", "needs_review", "not_applicable"]).toContain(
        c.eligibilityVerificationStatus,
      );
      expect(["verified", "unverified", "unavailable", "needs_review", "not_applicable"]).toContain(
        c.durationVerificationStatus,
      );
      expect(c.availabilityVerificationStatus).toBe("unavailable");
    }

    // Partitioning guarantees banner count strictly matches independently verified PMKVY cards
    const pmkvyCourse = pilot.courses.find((c) => c.pmkvyAssociationStatus === "verified")!;
    const nqrOnlyCourse = pilot.courses.find((c) => c.pmkvyAssociationStatus === "unverified")!;
    const bundle = buildResearchBundleFromCatalogueCourses([pmkvyCourse, nqrOnlyCourse], "test");
    const recordsById = new Map<string, SourceFactRecord>(
      bundle.records.map((r) => [r.sourceRecordId, r]),
    );

    // Even if AI wrongly claims both are pmkvy_association_confirmed, partition separates them!
    const rawRecs: CourseRecommendationResult = {
      schemaVersion: "course_recommendations.v1",
      recommendations: [
        {
          sourceRecordId: pmkvyCourse.courseId,
          recommendationType: "pmkvy_association_confirmed",
          gapCoverage: [],
          whyRecommended: "Verified PMKVY match",
          eligibilityStatus: "meets",
          eligibilityAssessment: "Meets criteria",
          limitations: [],
        },
        {
          sourceRecordId: nqrOnlyCourse.courseId,
          recommendationType: "pmkvy_association_confirmed", // deliberately false claim
          gapCoverage: [],
          whyRecommended: "NQR only match",
          eligibilityStatus: "meets",
          eligibilityAssessment: "Meets criteria",
          limitations: [],
        },
      ],
      otherOfficialQualifications: [],
      noMatchReason: null,
      overallLimitations: [],
    };

    const validated = validateAndDowngradeRecommendations(rawRecs, bundle, {
      splitUnconfirmedPmkvy: true,
    });
    expect(validated.recommendations).toHaveLength(1);
    expect(validated.recommendations[0]?.sourceRecordId).toBe(pmkvyCourse.courseId);
    expect(validated.otherOfficialQualifications).toHaveLength(1);
    expect(validated.otherOfficialQualifications?.[0]?.sourceRecordId).toBe(nqrOnlyCourse.courseId);
    expect(validated.otherOfficialQualifications?.[0]?.recommendationType).toBe(
      "official_qualification_only",
    );

    const partitioned = partitionCourseRecommendations(rawRecs, recordsById);
    expect(partitioned.verifiedPmkvy).toHaveLength(1);
    expect(partitioned.otherOfficialQualifications).toHaveLength(1);
  });

  // Test 8 & 9: Recommendation count 0–3, NOS references must exist in official supplied curriculum records
  it("strips fabricated NOS references and blocks direct coverage claims without matching official modules", () => {
    const pilot = getCuratedVerifiedCourses();
    const appDev = pilot.courses.find((c) => c.courseId === "pmkvy_row_0083")!;
    const bundle = buildResearchBundleFromCatalogueCourses([appDev], "test");
    const validNos = appDev.qpNosReferences[0]!;
    const validModuleTitle = appDev.curriculum.find((m) => m.moduleCode === validNos)!.title;

    const validated = validateAndDowngradeRecommendations(
      {
        schemaVersion: "course_recommendations.v1",
        recommendations: [
          {
            sourceRecordId: appDev.courseId,
            recommendationType: "pmkvy_association_confirmed",
            gapCoverage: [
              {
                requirementId: "SSC/N0514",
                requirementName: "Develop and Design Software Products",
                curriculumModuleTitle: validModuleTitle,
                nosReference: validNos,
                coverage: "direct",
                reason: "Directly covered by official module.",
              },
              {
                requirementId: "SSC/N0502",
                requirementName: "Develop Software Code",
                curriculumModuleTitle: "Invented Nonexistent Module",
                nosReference: "FAKE/N9999",
                coverage: "direct",
                reason: "Hallucinated NOS claim.",
              },
            ],
            whyRecommended: "Covers software design gaps.",
            eligibilityStatus: "meets",
            eligibilityAssessment: "Eligible.",
            limitations: [],
          },
        ],
        otherOfficialQualifications: [],
        noMatchReason: null,
        overallLimitations: [],
      },
      bundle,
      { splitUnconfirmedPmkvy: true },
    );

    const gaps = validated.recommendations[0]!.gapCoverage;
    expect(gaps[0]?.nosReference).toBe(validNos.toUpperCase());
    expect(gaps[0]?.coverage).toBe("direct");
    expect(gaps[1]?.nosReference).toBeNull(); // Fabricated NOS stripped!
    expect(gaps[1]?.coverage).toBe("partial"); // Downgraded from unsupported direct!
    expect(validated.recommendations.length).toBeGreaterThanOrEqual(0);
    expect(validated.recommendations.length).toBeLessThanOrEqual(3);
  });

  // Tests 10 & 11: Course durations preserve original values/units and flag conflicts with NQR
  it("preserves raw duration values/units and flags conflicting secondary vs NQR durations", () => {
    const catalogue = getCourseCatalogue();
    const appDev = catalogue.courses.find((c) => c.courseId === "pmkvy_row_0083")!;
    expect(appDev.durationRaw).toBe("1.00");
    expect(appDev.durationUnitAsProvided).toBe("hours");
    expect(appDev.officialNotionalHours).toBe(540);
    expect(appDev.durationConflictFlag).toBe(true);
    expect(appDev.durationVerificationStatus).toBe("needs_review");
    expect(appDev.durationDiscrepancyNote).toContain("540");
    expect(appDev.durationDiscrepancyNote).toContain("1.00");
  });

  // Test 12: Eligibility is never inferred from missing profile fields
  it("never infers eligibility from missing profile fields and evaluates confirmed student profiles accurately", () => {
    const pilot = getCuratedVerifiedCourses();
    const appDev = pilot.courses.find((c) => c.courseId === "pmkvy_row_0083")!;
    const aiDba = pilot.courses.find((c) => c.courseId === "pmkvy_row_0078")!;

    const emptyProfile: CandidateProfileDraft = {
      schemaVersion: "candidate_profile.v1",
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
    expect(evaluateCandidateEligibility(appDev, emptyProfile).status).toBe("cannot_determine");

    const aaravProfile: CandidateProfileDraft = {
      ...emptyProfile,
      profileSummary: "Third-year B.Tech Computer Science student.",
      education: [
        {
          itemId: "edu_1",
          qualification: "B.Tech, Computer Science and Engineering",
          institution: "Example Institute of Technology",
          field: "Computer Science",
          dates: "2023 – 2027",
          evidenceExcerpt: "CGPA: 7.8/10",
        },
      ],
    };

    // Aarav completed 2nd year of B.Tech -> meets Application Developer (Completed 2nd year UG)
    expect(evaluateCandidateEligibility(appDev, aaravProfile).status).toBe("meets");
    // AI - Database Administrator requires UG 4th year Completed OR UG 3rd year + 1.5 yrs experience -> Aarav does_not_meet
    expect(evaluateCandidateEligibility(aiDba, aaravProfile).status).toBe("does_not_meet");
  });

  // Tests 13, 14, 15, 16, 17, 18: All 22 Punjab PMKK rows, Phagwara -> Kapurthala alias, other districts, no active claim, no fabricated pins, PIB 619 statewide aggregate
  it("imports all 22 Punjab PMKK rows, resolves Phagwara to Kapurthala alias, supports other Punjab districts, and labels PIB 619 as statewide", () => {
    const dir = getTrainingCentreDirectory();
    expect(dir.centres).toHaveLength(22);

    // Every historical centre is marked official_historical_listing and unconfirmed active/batches
    for (const c of dir.centres) {
      expect(c.state).toBe("Punjab");
      expect(c.scheme).toBe("PMKVY 4.0");
      expect(c.sourceDate).toBe("2024-12-31");
      expect(c.verificationStatus).toBe("official_historical_listing");
      expect(c.currentActiveStatus).toBe("unconfirmed");
      expect(c.currentBatchAvailability).toBe("unconfirmed");
      expect(c.latitude).toBeNull();
      expect(c.longitude).toBeNull();
    }

    // Aggregate statistics NEVER generate map pins
    expect(getCentresWithVerifiedCoordinates(dir.centres)).toHaveLength(0);

    // Phagwara -> Kapurthala explicit alias
    const phagwara = searchTrainingCentres("Phagwara, Punjab");
    expect(phagwara.appliedAlias?.canonicalDistrict).toBe("Kapurthala");
    expect(phagwara.appliedAlias?.isCityToDistrictAlias).toBe(true);
    expect(phagwara.matches).toHaveLength(1);
    expect(phagwara.matches[0]?.centreName).toBe("PMKK JITM KAPURTHALA");
    expect(phagwara.matches[0]?.trainingPartner).toBe("Jitm Skills Private Limited");
    expect(phagwara.matches[0]?.district).toBe("Kapurthala");

    // Other Punjab districts searchable
    expect(searchTrainingCentres("Ludhiana, Punjab").matches[0]?.centreName).toBe("PMKK Ludhiana");
    expect(searchTrainingCentres("Jalandhar, Punjab").matches[0]?.centreName).toBe("PMKK Jalandhar");
    expect(searchTrainingCentres("Amritsar, Punjab").matches[0]?.centreName).toBe(
      "Youth Welfare Council of India",
    );
    expect(searchTrainingCentres("Patiala, Punjab").matches[0]?.centreName).toBe("PMKK Patiala");
    expect(searchTrainingCentres("Kapurthala, Punjab").matches[0]?.centreName).toBe(
      "PMKK JITM KAPURTHALA",
    );
    expect(searchTrainingCentres("Mohali, Punjab").matches).toHaveLength(2);
    expect(searchTrainingCentres("Moga").matches[0]?.centreName).toBe("PMKK MOGA");

    // PIB 619 Punjab statewide aggregate dated 30 June 2026
    expect(dir.punjabStatewideAggregate2026.reportedPmkvyCentreCount).toBe(619);
    expect(dir.punjabStatewideAggregate2026.referenceDate).toBe("2026-06-30");
    expect(dir.punjabStatewideAggregate2026.displayLabel).toBe(
      "619 reported PMKVY training centres across Punjab — 30 June 2026",
    );
    expect(dir.punjabStatewideAggregate2026.recordScope).toBe("statewide_aggregate");
    expect(dir.punjabStatewideAggregate2026.sourceUrl).toBe(
      "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2289890&lang=1&reg=3",
    );
  });

  // Tests 19, 20, 21: 2025 discrepancy, 2020 footnotes, and valid HTTPS external links
  it("preserves 2025 state discrepancy, 2020 footnotes, and valid HTTPS official source URLs", () => {
    const stats2025 = getStateWiseCentreStats2025();
    expect(stats2025.combinedMultiSchemeStateTable.calculatedRowSum).toBe(17656);
    expect(stats2025.combinedMultiSchemeStateTable.declaredGrandTotal).toBe(18432);
    expect(stats2025.combinedMultiSchemeStateTable.discrepancy).toBe(776);
    expect(stats2025.separatePmkvyCentreClaim.verificationStatus).toBe(
      "secondary_source_unverified",
    );

    const stats2020 = getHistoricalSchemeStats2020();
    expect(stats2020.snapshotDate).toBe("2020-10-20");
    expect(stats2020.qualificationsAndCaveats.join(" ")).toMatch(/SDMS/i);
    expect(stats2020.qualificationsAndCaveats.join(" ")).toMatch(/Training Partners/i);
    expect(stats2020.qualificationsAndCaveats.join(" ")).toMatch(/20 October 2020/i);
    expect(stats2020.qualificationsAndCaveats.join(" ")).toMatch(/Placement percentage/i);

    // All external links in curated pilot and training centre directory use valid https:// URLs
    const pilot = getCuratedVerifiedCourses();
    for (const c of pilot.courses) {
      expect(c.officialCourseUrl).toMatch(/^https:\/\//);
      for (const s of c.supportingSourceUrls) {
        expect(s.url).toMatch(/^https:\/\//);
      }
    }
    const dir = getTrainingCentreDirectory();
    expect(dir.officialPortalLinks.skillIndiaDigitalCentres).toMatch(/^https:\/\//);
    expect(dir.punjabStatewideAggregate2026.sourceUrl).toMatch(/^https:\/\//);
    for (const c of dir.centres) {
      expect(c.officialSourceUrl).toMatch(/^https:\/\//);
    }
  });

  // Test 5: Deterministic filtering separates PMKVY-verified vs NQR-only with zero Gemini calls
  it("filters IT-ITeS verified courses deterministically with zero Gemini calls", () => {
    const spd = getOccupationById("nqr-13568")!;
    const mockComp: ComparisonReport = {
      schemaVersion: "comparison_report.v1",
      items: [
        {
          requirementId: "SSC/N0514",
          requirementName: "Develop and Design Software Products and Applications",
          clusterLabel: "Software Product Design",
          importance: "required",
          status: "partially_evidenced",
          matchedProfileItemIds: ["skill_1"],
          evidenceExcerpts: ["Built web application in Next.js"],
          explanation: "Partial evidence",
          nextStep: "Practice full lifecycle architecture",
        },
      ],
      summary: {
        overview: "1 partially evidenced",
        evidencedCount: 0,
        partiallyEvidencedCount: 1,
        notEvidencedCount: 0,
        needsReviewCount: 0,
        keyFocusAreas: ["Software Product Design"],
      },
    };

    const filtered = filterVerifiedCoursesForOccupation({
      occupation: spd,
      comparisonReport: mockComp,
    });
    expect(filtered.pmkvyVerifiedCandidates.length).toBeGreaterThan(0);
    expect(filtered.nqrOnlyCandidates.length).toBeGreaterThan(0);
    expect(
      filtered.pmkvyVerifiedCandidates.every((c) => c.pmkvyAssociationStatus === "verified"),
    ).toBe(true);
    expect(
      filtered.nqrOnlyCandidates.every((c) => c.pmkvyAssociationStatus === "unverified"),
    ).toBe(true);
  });
});
