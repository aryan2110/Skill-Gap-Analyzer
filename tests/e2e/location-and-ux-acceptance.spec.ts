import path from "node:path";
import { expect, test } from "@playwright/test";

const SCREENSHOT_DIR =
  process.env.MARG_SCREENSHOT_DIR ||
  path.join(process.cwd(), "test-results", "verification-screenshots");

function buildRealisticReportPayload(preferredTrainingLocation: {
  city: string;
  stateOrUT: string;
}) {
  return {
    candidateProfileId: "e2e_profile_1",
    profileRevision: 1,
    profileSnapshot: {
      schemaVersion: "candidate_profile.v1",
      profileSummary: "Third-year B.Tech Computer Science student building full-stack web applications.",
      skills: [
        {
          itemId: "skill_1",
          name: "JavaScript",
          category: "Programming",
          proficiency: "Intermediate",
          evidenceExcerpt: "JavaScript (Intermediate)",
          resumeSection: "Technical Skills",
          evidenceType: "explicit_skill",
        },
        {
          itemId: "skill_2",
          name: "TypeScript",
          category: "Programming",
          proficiency: "Not specified",
          evidenceExcerpt: "TypeScript",
          resumeSection: "Technical Skills",
          evidenceType: "explicit_skill",
        },
        {
          itemId: "skill_3",
          name: "Python",
          category: "Programming",
          proficiency: "Basic",
          evidenceExcerpt: "Python (Basic)",
          resumeSection: "Technical Skills",
          evidenceType: "explicit_skill",
        },
        {
          itemId: "skill_4",
          name: "SQL",
          category: "Programming",
          proficiency: "Not specified",
          evidenceExcerpt: "SQL",
          resumeSection: "Technical Skills",
          evidenceType: "explicit_skill",
        },
        {
          itemId: "skill_5",
          name: "React",
          category: "Frontend",
          proficiency: "Not specified",
          evidenceExcerpt: "React, Next.js",
          resumeSection: "Technical Skills",
          evidenceType: "explicit_skill",
        },
        {
          itemId: "skill_6",
          name: "Next.js",
          category: "Frontend",
          proficiency: "Not specified",
          evidenceExcerpt: "Next.js",
          resumeSection: "Technical Skills",
          evidenceType: "explicit_skill",
        },
        {
          itemId: "skill_7",
          name: "Tailwind CSS",
          category: "Frontend",
          proficiency: "Not specified",
          evidenceExcerpt: "Tailwind CSS",
          resumeSection: "Technical Skills",
          evidenceType: "explicit_skill",
        },
        {
          itemId: "skill_8",
          name: "Node.js",
          category: "Backend & Data",
          proficiency: "Not specified",
          evidenceExcerpt: "Node.js, Express",
          resumeSection: "Technical Skills",
          evidenceType: "explicit_skill",
        },
        {
          itemId: "skill_9",
          name: "MongoDB",
          category: "Backend & Data",
          proficiency: "Not specified",
          evidenceExcerpt: "MongoDB",
          resumeSection: "Technical Skills",
          evidenceType: "explicit_skill",
        },
        {
          itemId: "skill_10",
          name: "Git",
          category: "Tools & Platforms",
          proficiency: "Not specified",
          evidenceExcerpt: "Git, GitHub",
          resumeSection: "Technical Skills",
          evidenceType: "explicit_skill",
        },
      ],
      education: [
        {
          itemId: "edu_1",
          qualification: "B.Tech, Computer Science and Engineering",
          institution: "Example Institute of Technology",
          field: "Computer Science",
          dates: "2023 – 2027",
          evidenceExcerpt: "Third-year B.Tech CSE, CGPA 7.9/10",
        },
      ],
      experience: [],
      projects: [
        {
          itemId: "proj_1",
          name: "Campus Placement Portal",
          description: "Full-stack portal built with Next.js, Node.js, and MongoDB.",
          technologies: ["Next.js", "Node.js", "MongoDB"],
          evidenceExcerpt: "Built Campus Placement Portal using Next.js and MongoDB",
        },
      ],
      certifications: [],
      completedCourses: [],
      relevantCoursework: ["Data Structures", "DBMS"],
      languages: ["English", "Hindi"],
      additionalInfo: [],
      extractionWarnings: [],
    },
    preferredTrainingLocation,
    targetRequirements: {
      schemaVersion: "target_requirements.v1",
      mode: "occupation",
      targetTitle: "Software Product Developer",
      targetSummary:
        "Design, develop, test, package, and monitor software products across their full engineering lifecycle.",
      sourceBasis: "official_standard",
      qualificationCode: "QG-05-IT-03651-2025-V2-NASSCOM",
      nsqfLevel: "Level 5",
      awardingBody: "IT-ITeS Sector Skill Council NASSCOM",
      sources: [
        {
          sourceRefId: "src_occ_1",
          title: "Software Product Developer (QG-05-IT-03651-2025-V2-NASSCOM)",
          url: "https://www.nqr.gov.in/qualifications/13568",
          domain: "nqr.gov.in",
          publisherType: "nqr",
          publisher: "National Qualifications Register (NQR)",
          providerCitationText: "Official NQR qualification record",
          retrievedAt: "2026-12-06T17:00:00.000Z",
          publicationOrValidityDate: "2028-05-29",
        },
      ],
      requirements: [
        {
          requirementId: "SSC/N0514",
          name: "Develop and Design Software Products and Applications",
          category: "NOS SSC/N0514",
          importance: "required",
          description: "Official NOS SSC/N0514. Estimated size: 120 notional hours.",
          evidenceExcerpt: "Software product design and architecture.",
          sourceRefIds: ["src_occ_1"],
        },
        {
          requirementId: "SSC/N0502",
          name: "Develop Software Code to Specification",
          category: "NOS SSC/N0502",
          importance: "required",
          description: "Official NOS SSC/N0502. Estimated size: 120 notional hours.",
          evidenceExcerpt: "Implement clean modular software code.",
          sourceRefIds: ["src_occ_1"],
        },
        {
          requirementId: "SSC/N8301",
          name: "Monitor and Manage Cloud Infrastructure and Deployment Pipelines",
          category: "NOS SSC/N8301",
          importance: "required",
          description: "Official NOS SSC/N8301. Estimated size: 90 notional hours.",
          evidenceExcerpt: "Cloud monitoring and automated deployment pipelines.",
          sourceRefIds: ["src_occ_1"],
        },
      ],
      optionalGeneralSuggestions: [],
      warnings: [],
    },
    comparisonReport: {
      schemaVersion: "comparison_report.v1",
      items: [
        {
          requirementId: "SSC/N0502",
          requirementName: "Develop Software Code to Specification",
          clusterLabel: "Code Implementation",
          importance: "required",
          status: "evidenced",
          matchedProfileItemIds: ["skill_1", "skill_5", "proj_1"],
          evidenceExcerpts: ["Built Campus Placement Portal using Next.js and MongoDB"],
          evidenceSource: "Technical Skills & Projects",
          explanation:
            "You have demonstrated full-stack application development in JavaScript, React, Next.js, and Node.js. Your Campus Placement Portal project directly evidences structured software implementation.",
          nextStep: "Document automated unit tests alongside your existing project repositories.",
        },
        {
          requirementId: "SSC/N0514",
          requirementName: "Develop and Design Software Products and Applications",
          clusterLabel: "Software Product Design",
          importance: "required",
          status: "partially_evidenced",
          matchedProfileItemIds: ["proj_1"],
          evidenceExcerpts: ["Full-stack portal built with Next.js, Node.js, and MongoDB."],
          evidenceSource: "Projects",
          explanation:
            "Your projects show web application building, but formal software architecture specifications and product-lifecycle design artefacts are not yet documented.",
          nextStep: "Create an architecture specification and API contract for one end-to-end project.",
        },
        {
          requirementId: "SSC/N8301",
          requirementName: "Monitor and Manage Cloud Infrastructure and Deployment Pipelines",
          clusterLabel: "Cloud Monitoring",
          importance: "required",
          status: "not_evidenced",
          matchedProfileItemIds: [],
          evidenceExcerpts: [],
          evidenceSource: null,
          explanation:
            "No cloud monitoring, CI/CD pipeline configuration, or infrastructure management evidence was found in your confirmed profile.",
          nextStep:
            "Set up an automated CI/CD workflow with health-check monitoring for a sample web service.",
        },
      ],
      summary: {
        overview:
          "You show strong coding foundations across JavaScript, Next.js, and Node.js, while formal product design and cloud monitoring are priority areas to build.",
        evidencedCount: 1,
        partiallyEvidencedCount: 1,
        notEvidencedCount: 1,
        needsReviewCount: 0,
        keyFocusAreas: ["Software Product Design", "Cloud Monitoring"],
      },
    },
    researchResult: {
      schemaVersion: "source_fact_bundle.v1",
      queriesExecuted: ["Local curated verified catalogue filter for Software Product Developer"],
      sources: [
        {
          sourceRefId: "src_cat_1",
          title: "Application Developer - Web & Mobile (QG-04-IT-00353-2023-V1.1-NASSCOM)",
          url: "https://www.nqr.gov.in/qualifications/12500",
          domain: "nqr.gov.in",
          publisherType: "nqr",
          publisher: "National Qualifications Register (NQR)",
          providerCitationText: "Official NQR qualification record",
          retrievedAt: "2026-12-06T17:00:00.000Z",
          publicationOrValidityDate: "2027-12-31",
        },
        {
          sourceRefId: "src_cat_2",
          title: "MSDE Parliamentary Record — PMKVY 4.0 Job Roles",
          url: "https://www.msde.gov.in/pmkvy-4-job-roles",
          domain: "msde.gov.in",
          publisherType: "msde_pmkvy",
          publisher: "Ministry of Skill Development and Entrepreneurship (MSDE)",
          providerCitationText: "Official PMKVY 4.0 listing",
          retrievedAt: "2026-12-06T17:00:00.000Z",
          publicationOrValidityDate: "2025-03-12",
        },
        {
          sourceRefId: "src_cat_3",
          title: "Cloud Infrastructure Analyst (QG-05-IT-04120-2024-V1-NASSCOM)",
          url: "https://www.nqr.gov.in/qualifications/14120",
          domain: "nqr.gov.in",
          publisherType: "nqr",
          publisher: "National Qualifications Register (NQR)",
          providerCitationText: "Official NQR qualification record",
          retrievedAt: "2026-12-06T17:00:00.000Z",
          publicationOrValidityDate: "2028-03-31",
        },
      ],
      records: [
        {
          sourceRecordId: "pmkvy_row_0083",
          recordType: "pmkvy_programme",
          officialTitle: "Application Developer - Web & Mobile",
          officialIdentifier: "QG-04-IT-00353-2023-V1.1-NASSCOM",
          qualificationLevel: "Level 4",
          awardingBody: "IT-ITeS Sector Skill Council NASSCOM",
          sectorName: "IT-ITeS",
          schemeComponent: "STT",
          qpNosReferences: ["SSC/N0501", "SSC/N0502"],
          eligibilityAlternatives: [
            "Completed 2nd year of 3-year/4-year UG",
            "12th grade pass with 1.5 years relevant experience",
          ],
          durationDiscrepancyNote:
            "Official NQR states 540 notional hours; secondary catalogue table listed 1.00 hours (unverified).",
          verificationBreakdown: {
            qualification: "verified",
            pmkvyAssociation: "verified",
            curriculum: "verified",
            eligibility: "verified",
            duration: "needs_review",
            availability: "unavailable",
          },
          curriculumModules: [
            {
              title: "Contribute to the design of software products and applications",
              moduleCode: "SSC/N0501",
              topics: ["NOS SSC/N0501"],
              evidenceExcerpt: "180 notional hours",
              sourceRefIds: ["src_cat_1"],
            },
            {
              title: "Develop software code to specification",
              moduleCode: "SSC/N0502",
              topics: ["NOS SSC/N0502"],
              evidenceExcerpt: "180 notional hours",
              sourceRefIds: ["src_cat_1"],
            },
          ],
          skillsCovered: ["Software Design", "Web & Mobile Engineering"],
          learningOutcomes: [
            {
              outcome: "Design modular software specifications aligned with user requirements.",
              evidenceExcerpt: null,
              sourceRefIds: ["src_cat_1"],
            },
          ],
          duration: {
            statedText: "540 notional hours (Official NQR)",
            numericHours: 540,
            verificationState: "partially_supported",
            evidenceExcerpt: "Official NQR notional hours: 540",
            sourceRefIds: ["src_cat_1"],
          },
          eligibility: {
            statedText:
              "Completed 2nd year of 3-year/4-year UG OR 12th grade pass with 1.5 years relevant experience",
            verificationState: "supported",
            evidenceExcerpt: "Completed 2nd year of 3-year/4-year UG",
            sourceRefIds: ["src_cat_1"],
          },
          qualificationExistence: {
            state: "supported",
            summary: "Officially listed on NQR.",
            evidenceExcerpt: "https://www.nqr.gov.in/qualifications/12500",
            sourceRefIds: ["src_cat_1"],
          },
          pmkvyAssociation: {
            state: "supported",
            summary: "PMKVY 4.0 association independently verified via MSDE record.",
            evidenceExcerpt: "MSDE Parliamentary Record — PMKVY 4.0 Job Roles",
            sourceRefIds: ["src_cat_2"],
          },
          centreAvailability: {
            state: "unavailable",
            summary: "Verify active centres on Skill India Digital Hub.",
            evidenceExcerpt: null,
            sourceRefIds: [],
          },
          centreDetails: null,
          batchAvailability: {
            state: "unavailable",
            summary: "Verify live batches on Skill India Digital Hub.",
            evidenceExcerpt: null,
            sourceRefIds: [],
          },
          batchDetails: null,
          sourceRefIds: ["src_cat_1", "src_cat_2"],
        },
        {
          sourceRecordId: "nqr_only_cloud_1",
          recordType: "qualification",
          officialTitle: "Cloud Infrastructure Analyst",
          officialIdentifier: "QG-05-IT-04120-2024-V1-NASSCOM",
          qualificationLevel: "Level 5",
          awardingBody: "IT-ITeS Sector Skill Council NASSCOM",
          sectorName: "IT-ITeS",
          schemeComponent: null,
          qpNosReferences: ["SSC/N8301"],
          eligibilityAlternatives: ["Completed 2nd year of 3-year/4-year UG"],
          durationDiscrepancyNote: null,
          verificationBreakdown: {
            qualification: "verified",
            pmkvyAssociation: "unverified",
            curriculum: "verified",
            eligibility: "verified",
            duration: "verified",
            availability: "unavailable",
          },
          curriculumModules: [
            {
              title: "Monitor and manage cloud infrastructure",
              moduleCode: "SSC/N8301",
              topics: ["NOS SSC/N8301"],
              evidenceExcerpt: "150 notional hours",
              sourceRefIds: ["src_cat_3"],
            },
          ],
          skillsCovered: ["Cloud Monitoring"],
          learningOutcomes: [
            {
              outcome: "Configure observability alerts and manage cloud deployments.",
              evidenceExcerpt: null,
              sourceRefIds: ["src_cat_3"],
            },
          ],
          duration: {
            statedText: "450 notional hours (Official NQR)",
            numericHours: 450,
            verificationState: "supported",
            evidenceExcerpt: "Official NQR notional hours: 450",
            sourceRefIds: ["src_cat_3"],
          },
          eligibility: {
            statedText: "Completed 2nd year of 3-year/4-year UG",
            verificationState: "supported",
            evidenceExcerpt: "Completed 2nd year of 3-year/4-year UG",
            sourceRefIds: ["src_cat_3"],
          },
          qualificationExistence: {
            state: "supported",
            summary: "Officially listed on NQR.",
            evidenceExcerpt: "https://www.nqr.gov.in/qualifications/14120",
            sourceRefIds: ["src_cat_3"],
          },
          pmkvyAssociation: {
            state: "not_found",
            summary: "Official NQR qualification only — PMKVY association unconfirmed.",
            evidenceExcerpt: null,
            sourceRefIds: [],
          },
          centreAvailability: {
            state: "unavailable",
            summary: "Verify on Skill India Digital Hub.",
            evidenceExcerpt: null,
            sourceRefIds: [],
          },
          centreDetails: null,
          batchAvailability: {
            state: "unavailable",
            summary: "Verify on Skill India Digital Hub.",
            evidenceExcerpt: null,
            sourceRefIds: [],
          },
          batchDetails: null,
          sourceRefIds: ["src_cat_3"],
        },
      ],
      researchWarnings: [],
      limitations: [
        "Current live batches and course-to-centre availability must be verified on skillindiadigital.gov.in.",
      ],
      retrievedAt: "2026-12-06T17:00:00.000Z",
    },
    recommendationResult: {
      schemaVersion: "course_recommendations.v1",
      recommendations: [
        {
          sourceRecordId: "pmkvy_row_0083",
          recommendationType: "pmkvy_association_confirmed",
          gapCoverage: [
            {
              requirementId: "SSC/N0514",
              requirementName: "Develop and Design Software Products and Applications",
              curriculumModuleTitle:
                "Contribute to the design of software products and applications",
              nosReference: "SSC/N0501",
              coverage: "direct",
              reason:
                "Official module SSC/N0501 directly teaches structured software product design specifications.",
            },
          ],
          whyRecommended:
            "This verified PMKVY 4.0 programme directly addresses your Software Product Design gap through module SSC/N0501.",
          eligibilityStatus: "meets",
          eligibilityAssessment:
            "Your confirmed third-year B.Tech status meets the completed 2nd-year UG alternative.",
          limitations: ["Current open batches must be verified on Skill India Digital Hub."],
        },
      ],
      otherOfficialQualifications: [
        {
          sourceRecordId: "nqr_only_cloud_1",
          recommendationType: "official_qualification_only",
          gapCoverage: [
            {
              requirementId: "SSC/N8301",
              requirementName: "Monitor and Manage Cloud Infrastructure and Deployment Pipelines",
              curriculumModuleTitle: "Monitor and manage cloud infrastructure",
              nosReference: "SSC/N8301",
              coverage: "direct",
              reason: "Covers cloud monitoring and deployment operations under NOS SSC/N8301.",
            },
          ],
          whyRecommended:
            "Covers your Cloud Monitoring gap via official NQR module SSC/N8301 (PMKVY scheme association unconfirmed).",
          eligibilityStatus: "meets",
          eligibilityAssessment: "Meets completed 2nd-year UG alternative.",
          limitations: ["PMKVY 4.0 scheme association is not confirmed for this qualification."],
        },
      ],
      noMatchReason: null,
      overallLimitations: ["Live batches and active centres must be confirmed on SIDH."],
    },
  };
}

test.describe("MARG Cross-State Location Search & Results UX Acceptance Suite", () => {
  test("Cases 1-6, 8 & 9 (without report): strict cross-state location filtering, state changes, and zero Punjab fallback", async ({
    page,
  }) => {
    // Case 9a: Direct /training-centres without a report -> MUST require city & state, NO Punjab default list
    await page.goto("/training-centres");
    await expect(page.getByRole("heading", { name: "Training Centres" })).toBeVisible({
      timeout: 15_000,
    });
    await expect(page.getByText(/PREFERRED LOCATION REQUIRED/i)).toBeVisible({ timeout: 15_000 });
    await expect(page.getByText("PMKK SBS Nagar")).toHaveCount(0);
    await expect(page.getByText(/Showing 22 of 22/i)).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Search Centres" })).toBeDisabled();

    // Case 1: Phagwara, Punjab -> PMKK JITM KAPURTHALA, district-level historical match, zero pins
    await page.getByLabel("Preferred city or district").fill("Phagwara");
    await page.getByLabel("State or Union Territory").selectOption("Punjab");
    await page.getByRole("button", { name: "Search Centres" }).click();

    await expect(page.getByTestId("search-location-summary")).toContainText("Phagwara, Punjab");
    await expect(page.getByTestId("search-location-summary")).toContainText("Kapurthala");
    await expect(page.getByTestId("individual-centres-list")).toContainText(
      "PMKK JITM KAPURTHALA",
    );
    await expect(page.getByTestId("individual-centres-list")).toContainText(
      "Jitm Skills Private Limited",
    );
    await expect(page.getByTestId("individual-centres-list")).toContainText(
      "District-level historical match",
    );
    await expect(page.getByTestId("map-unavailable-panel")).toContainText(
      "Map unavailable for these historical listings",
    );
    await expect(page.getByTestId("map-unavailable-panel")).toContainText(
      "Verified street addresses and coordinates are not provided in the source record.",
    );
    await expect(page.getByText("PMKK SBS Nagar")).toHaveCount(0);

    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "training-centres-phagwara-punjab.png"),
      fullPage: true,
    });

    // Case 8 + Case 4: Change location from Phagwara, Punjab -> Kanpur, Uttar Pradesh
    // Previous Punjab record MUST disappear; ZERO Punjab records; Kanpur Nagar MSDE aggregate (59) separate!
    await page.getByLabel("Preferred city or district").fill("Kanpur");
    await page.getByLabel("State or Union Territory").selectOption("Uttar Pradesh");
    await page.getByRole("button", { name: "Search Centres" }).click();

    await expect(page.getByTestId("search-location-summary")).toContainText(
      "Kanpur, Uttar Pradesh",
    );
    await expect(page.getByTestId("search-location-summary")).toContainText("Kanpur Nagar");
    await expect(page.getByTestId("no-individual-centres")).toBeVisible();
    await expect(page.getByText("PMKK JITM KAPURTHALA")).toHaveCount(0);
    await expect(page.getByText("PMKK SBS Nagar")).toHaveCount(0);
    await expect(page.getByText("619 reported PMKVY")).toHaveCount(0);
    await expect(page.getByTestId("district-aggregate-section")).toContainText("Kanpur Nagar");
    await expect(page.getByTestId("district-aggregate-section")).toContainText("59");
    await expect(
      page.getByRole("link", { name: /Check live PMKVY batches on Skill India Digital Hub/i }).first(),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: /External search results — not verified PMKVY centres/i }).first(),
    ).toBeVisible();

    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "training-centres-kanpur-up.png"),
      fullPage: true,
    });

    // Case 2: Ludhiana, Punjab -> Ludhiana records only
    await page.getByLabel("Preferred city or district").fill("Ludhiana");
    await page.getByLabel("State or Union Territory").selectOption("Punjab");
    await page.getByRole("button", { name: "Search Centres" }).click();

    await expect(page.getByTestId("individual-centres-list")).toContainText("PMKK Ludhiana");
    await expect(page.getByTestId("individual-centres-list")).toContainText("31 Dec 2024");
    await expect(page.getByText("PMKK Jalandhar")).toHaveCount(0);
    await expect(page.getByTestId("district-aggregate-section")).toContainText("57");

    // Case 3: Jalandhar, Punjab -> Jalandhar records only
    await page.getByLabel("Preferred city or district").fill("Jalandhar");
    await page.getByLabel("State or Union Territory").selectOption("Punjab");
    await page.getByRole("button", { name: "Search Centres" }).click();

    await expect(page.getByTestId("individual-centres-list")).toContainText("PMKK Jalandhar");
    await expect(page.getByTestId("individual-centres-list")).toContainText(
      "Dreamweavers Edutrack Private Limited",
    );
    await expect(page.getByText("PMKK Ludhiana")).toHaveCount(0);

    // Case 5: Chandigarh, Chandigarh -> Chandigarh MSDE aggregate (10) only, ZERO Punjab fallback
    await page.getByLabel("Preferred city or district").fill("Chandigarh");
    await page.getByLabel("State or Union Territory").selectOption("Chandigarh");
    await page.getByRole("button", { name: "Search Centres" }).click();

    await expect(page.getByTestId("search-location-summary")).toContainText(
      "Chandigarh, Chandigarh",
    );
    await expect(page.getByTestId("no-individual-centres")).toBeVisible();
    await expect(page.getByTestId("district-aggregate-section")).toContainText("Chandigarh");
    await expect(page.getByTestId("district-aggregate-section")).toContainText("10");
    await expect(page.getByText("PMKK Jalandhar")).toHaveCount(0);
    await expect(page.getByText("619 reported PMKVY")).toHaveCount(0);

    // Case 6: Unknown location -> No unrelated records, clear no-match state
    await page.getByLabel("Preferred city or district").fill("Unknownville");
    await page.getByLabel("State or Union Territory").selectOption("Uttar Pradesh");
    await page.getByRole("button", { name: "Search Centres" }).click();

    await expect(page.getByTestId("no-individual-centres")).toBeVisible();
    await expect(page.getByTestId("district-aggregate-section")).toContainText(
      "No matching district row found",
    );
    await expect(page.getByText("PMKK SBS Nagar")).toHaveCount(0);
  });

  test("Case 7: /analyze Step 4 requires both City/District and State/UT and blocks incomplete submission", async ({
    page,
  }) => {
    await page.goto("/analyze");
    await page.getByRole("button", { name: /Skip to manual profile entry/i }).click();
    await page.getByRole("button", { name: /Confirm & Continue/i }).click();

    // Select an official occupation from IT-ITeS catalogue (0 Gemini calls)
    const roleList = page.getByRole("listbox", { name: "Official job roles" });
    await expect(roleList).toBeVisible({ timeout: 15_000 });
    await roleList.getByRole("option").first().click();
    await page.getByRole("button", { name: /^Continue$/ }).click();

    // Step 4: Confirm target & mandatory Preferred training location
    await expect(page.getByText("Preferred training location")).toBeVisible();
    const buildBtn = page.getByRole("button", { name: /Build Skill Map/i });

    // Both missing -> blocked
    await expect(buildBtn).toBeDisabled();
    await expect(page.getByTestId("city-validation-error")).toBeVisible();
    await expect(page.getByTestId("state-validation-error")).toBeVisible();
    // State dropdown MUST NOT default to Punjab
    await expect(page.getByLabel(/State \/ Union Territory/i)).toHaveValue("");

    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "analyze-step4-required-location.png"),
      fullPage: true,
    });

    // City entered without state -> still blocked
    await page.getByLabel(/City \/ District/i).fill("Kanpur");
    await expect(buildBtn).toBeDisabled();
    await expect(page.getByTestId("state-validation-error")).toBeVisible();

    // State selected without city -> still blocked
    await page.getByLabel(/City \/ District/i).fill("");
    await page.getByLabel(/State \/ Union Territory/i).selectOption("Uttar Pradesh");
    await expect(buildBtn).toBeDisabled();
    await expect(page.getByTestId("city-validation-error")).toBeVisible();

    // Both valid -> enabled!
    await page.getByLabel(/City \/ District/i).fill("Kanpur");
    await expect(buildBtn).toBeEnabled();
  });

  test("Case 9b + Results UX: MongoDB report with Kanpur, UP prefills /training-centres and renders concise progressive-disclosure /skill-map & /courses", async ({
    page,
  }) => {
    test.setTimeout(60_000);
    // Seed a real MongoDB report inside the browser session cookie (0 Gemini calls!)
    await page.goto("/");
    const createdReportId = await page.evaluate(async (payload) => {
      await fetch("/api/session", { method: "POST" });
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const text = await res.text();
        throw new Error(`POST /api/reports failed (${res.status}): ${text}`);
      }
      const json = await res.json();
      return json.report.id as string;
    }, buildRealisticReportPayload({ city: "Kanpur", stateOrUT: "Uttar Pradesh" }));

    expect(createdReportId).toBeTruthy();

    // 1. Verify /skill-map layout, progressive disclosure, candidate skills, PMKVY count, and zero internal IDs
    await page.goto(`/skill-map?reportId=${createdReportId}`);
    await expect(page.getByRole("heading", { name: "Your Skill Map" })).toBeVisible({
      timeout: 15_000,
    });
    await expect(page.getByTestId("skill-map-preferred-location")).toContainText(
      "Kanpur, Uttar Pradesh",
      { timeout: 15_000 },
    );

    // Candidate skills from candidateProfile.skills, truncated initially with "View all skills (10)"
    await expect(page.getByText("JavaScript")).toBeVisible();
    await expect(page.getByRole("button", { name: /View all skills \(10\)/i })).toBeVisible();

    // PMKVY banner strictly matches verified PMKVY count (1), NOT counting NQR-only (1)
    await expect(page.getByTestId("pmkvy-banner-count")).toContainText("1 VERIFIED");
    await expect(page.getByTestId("pmkvy-course-card")).toHaveCount(1);

    // Other Official Qualifications collapsed by default
    await expect(page.getByTestId("other-official-qualifications")).toBeVisible();
    await expect(page.getByText("Cloud Infrastructure Analyst")).toHaveCount(0);

    // Requirement breakdown collapsed by default
    await expect(page.getByTestId("requirement-breakdown-section")).toBeVisible();
    await expect(page.getByText("Develop and Design Software Products and Applications")).toHaveCount(
      0,
    );

    // Sources panel collapsed by default and shows human-readable count
    await expect(page.getByTestId("sources-panel")).toContainText("4 official references used");

    // NEVER leak internal source IDs
    const bodyText = await page.locator("body").innerText();
    expect(bodyText).not.toMatch(/\bsrc_occ_1\b/);
    expect(bodyText).not.toMatch(/\bsrc_cat_1\b/);

    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "skill-map-default-compact.png"),
      fullPage: true,
    });

    // Expand PMKVY card View Details -> curriculum, NOS, eligibility & duration appear
    await page.getByTestId("pmkvy-course-card").getByRole("button", { name: "View Details" }).click();
    await expect(page.getByTestId("course-details-pmkvy_row_0083")).toContainText("540 notional hours");
    await expect(page.getByTestId("course-details-pmkvy_row_0083")).toContainText("SSC/N0501");

    // Expand Requirement Breakdown -> individual ComparisonCards are STILL collapsed by default!
    await page.getByTestId("requirement-breakdown-section").getByRole("button").first().click();
    await expect(page.getByText("Code Implementation")).toBeVisible();
    await expect(page.getByText("Official Requirement", { exact: true })).toHaveCount(0);

    // Expand one ComparisonCard -> full official requirement, evidence & next step appear
    const reqCard = page.locator('[id="req-SSC%2FN0514"]');
    await reqCard.getByRole("button", { name: "View details" }).click();
    await expect(reqCard).toContainText(
      "Develop and Design Software Products and Applications",
    );
    await expect(reqCard).toContainText("Suggested next step");

    // 2. Verify /courses page balanced full-width layout & progressive disclosure
    await page.goto(`/courses?reportId=${createdReportId}`);
    await expect(
      page.getByRole("heading", { name: "Application Developer - Web & Mobile" }),
    ).toBeVisible({ timeout: 15_000 });
    await expect(page.getByText("540 notional hours (Official NQR)")).toBeVisible();
    await expect(page.getByTestId("course-gap-coverage-section")).toContainText(
      "How this course addresses your skill gaps",
    );
    await expect(page.getByTestId("course-gap-coverage-grid")).toBeVisible();
    await expect(page.getByTestId("toggle-course-curriculum")).toHaveAttribute(
      "aria-expanded",
      "false",
    );
    await expect(page.getByTestId("toggle-learning-outcomes")).toHaveAttribute(
      "aria-expanded",
      "false",
    );
    await expect(page.getByTestId("toggle-eligibility-details")).toHaveAttribute(
      "aria-expanded",
      "false",
    );
    await expect(page.getByTestId("toggle-source-provenance")).toHaveAttribute(
      "aria-expanded",
      "false",
    );

    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "courses-detail-fullwidth.png"),
      fullPage: true,
    });

    // 3. Case 9b: Navigate from report to /training-centres?reportId=...
    // MUST prefill Kanpur + Uttar Pradesh, show ONLY Kanpur Nagar MSDE aggregate (59), ZERO Punjab records!
    await page.goto(`/training-centres?reportId=${createdReportId}`);
    await expect(page.getByTestId("search-location-summary")).toContainText(
      "Kanpur, Uttar Pradesh",
      { timeout: 15_000 },
    );
    await expect(page.getByLabel("Preferred city or district")).toHaveValue("Kanpur");
    await expect(page.getByLabel("State or Union Territory")).toHaveValue("Uttar Pradesh");
    await expect(page.getByTestId("no-individual-centres")).toBeVisible();
    await expect(page.getByTestId("district-aggregate-section")).toContainText("Kanpur Nagar");
    await expect(page.getByTestId("district-aggregate-section")).toContainText("59");
    await expect(page.getByText("PMKK SBS Nagar")).toHaveCount(0);
  });
});
