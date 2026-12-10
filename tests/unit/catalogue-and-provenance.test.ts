import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  filterVerifiedCoursesForOccupation,
  getCentresWithVerifiedCoordinates,
  getCourseCatalogue,
  getHistoricalPartners2020,
  getHistoricalSchemeStats2020,
  getOccupationById,
  getOccupationCatalogue,
  getPublicHistoricalPartners2020,
  getStateWiseCentreStats2025,
  getTrainingCentreDirectory,
  occupationToTargetRequirements,
  searchOccupations,
} from "@/lib/catalogues";
import { CourseRecommendationResultSchema, type ComparisonReport } from "@/lib/ai/schemas";

describe("Catalogue Ingestion, Data Quality & Provenance Tests", () => {
  it("parses complete PMKVY course table, preserves 2025-01-23 provenance, Hindi titles, and quality report", () => {
    const catalogue = getCourseCatalogue();
    expect(catalogue.sourceLastUpdated).toBe("2025-01-23");
    expect(catalogue.totalParsedRows).toBe(1243);
    expect(catalogue.retainedRecordCount).toBe(1226);
    expect(catalogue.courses).toHaveLength(1226);

    // Preserves Hindi titles verbatim
    const hindiCourse = catalogue.courses.find((c) => /नौकरी की तैयारी/.test(c.courseTitle));
    expect(hindiCourse).toBeDefined();
    expect(hindiCourse?.sourceLastUpdated).toBe("2025-01-23");

    // Quality report exists and matches exact duplicate + verification counts
    const reportPath = path.join(
      process.cwd(),
      "data/reports/course-catalogue-quality-report.json",
    );
    const report = JSON.parse(fs.readFileSync(reportPath, "utf8"));
    expect(report.totalParsedRows).toBe(1243);
    expect(report.exactDuplicateCount).toBe(17);
    expect(report.retainedRecordCount).toBe(1226);
    expect(report.officiallyVerifiedCount + report.unverifiedCount).toBe(1226);
  });

  it("preserves suspicious duration values verbatim without silent unit conversion", () => {
    const catalogue = getCourseCatalogue();
    const fullStack = catalogue.courses.find(
      (c) => c.courseTitle === "Full Stack Development Course",
    );
    expect(fullStack).toBeDefined();
    expect(fullStack?.durationRaw).toBe("4320.00");
    expect(fullStack?.durationUnitAsProvided).toBe("hours");
    expect(fullStack?.durationSuspiciousFlag).toBe(true);
    expect(fullStack?.durationVerificationStatus).toBe("needs_review");
  });

  it("flags near-duplicates without merging distinct variants", () => {
    const catalogue = getCourseCatalogue();
    const nearDupes = catalogue.courses.filter((c) => c.nearDuplicateFlag);
    expect(nearDupes.length).toBeGreaterThan(0);

    // Job Readiness has two distinct eligibility/duration rows preserved separately
    const jobReadinessRows = catalogue.courses.filter(
      (c) => c.courseTitle === "Job Readiness",
    );
    expect(jobReadinessRows.length).toBe(2);
    expect(jobReadinessRows.every((r) => r.nearDuplicateFlag)).toBe(true);
  });

  it("reconciles state-wise centre counts (sum=17656 vs declared=18432, discrepancy=776) and keeps 2339 separate", () => {
    const stats = getStateWiseCentreStats2025();
    expect(stats.separatePmkvyCentreClaim.reportedCount).toBe(2339);
    expect(stats.separatePmkvyCentreClaim.sourceDate).toBe("2025-08-19");

    const table = stats.combinedMultiSchemeStateTable;
    expect(table.sourceDate).toBe("2025-08-19");
    expect(table.stateRowCount).toBe(38);
    const recomputedSum = table.rows.reduce((sum, r) => sum + r.reportedCount, 0);
    expect(recomputedSum).toBe(17656);
    expect(table.calculatedRowSum).toBe(17656);
    expect(table.declaredGrandTotal).toBe(18432);
    expect(table.discrepancy).toBe(776);
    expect(table.verificationStatus).toBe("needs_reconciliation");
    expect(table.reconciliationFlag).toBe(true);
  });

  it("labels 2020 historical dashboard snapshots and RPL partner archive accurately and hides dummy partners", () => {
    const schemeStats = getHistoricalSchemeStats2020();
    expect(schemeStats.snapshotDate).toBe("2020-10-20");
    expect(schemeStats.recordStatus).toBe("historical_reference_only");
    expect(schemeStats.components.rpl.metrics.trainingCentresRegistered.value).toBe(22550);
    expect(schemeStats.components.stt.metrics.placementPercentage.value).toBe(57.55);
    expect(schemeStats.components.specialProjects.metrics.implementingAgenciesSPIAs.value).toBe(72);

    const partnersAll = getHistoricalPartners2020();
    expect(partnersAll.sourceDate).toBe("2020-10-20");
    expect(partnersAll.recordStatus).toBe("historical_reference_only");
    expect(partnersAll.dummyRecordCount).toBeGreaterThan(0);

    const partnersPublic = getPublicHistoricalPartners2020();
    expect(partnersPublic.records.some((r) => r.isDummyRecord)).toBe(false);
    expect(partnersPublic.records.some((r) => /dummy/i.test(r.trainingPartner))).toBe(false);
  });

  it("loads official NQR occupations including Software Product Developer and rejects arbitrary job titles", () => {
    const occCatalogue = getOccupationCatalogue();
    expect(occCatalogue.occupations.length).toBeGreaterThanOrEqual(50);

    const spd = getOccupationById("nqr-13568");
    expect(spd).not.toBeNull();
    expect(spd?.jobRoleName).toBe("Software Product Developer");
    expect(spd?.sectorId).toBe("it-ites");
    expect(spd?.qualificationCode).toBe("QG-05-IT-03651-2025-V2-NASSCOM");
    expect(spd?.verificationStatus).toBe("officially_verified");
    expect(spd?.officialSourceUrl).toBe("https://www.nqr.gov.in/qualifications/13568");

    // Arbitrary values must NOT resolve to an occupation
    expect(getOccupationById("Arbitrary Custom Role Title")).toBeNull();
    expect(searchOccupations({ sectorId: "it-ites", query: "Nonexistent Unicorn Ninja" })).toHaveLength(0);

    // Deterministic conversion to TargetRequirements preserves provenance
    const targetReq = occupationToTargetRequirements(spd!);
    expect(targetReq.mode).toBe("occupation");
    expect(targetReq.sourceBasis).toBe("official_standard");
    expect(targetReq.requirements.length).toBeGreaterThan(0);
    expect(targetReq.sources[0]?.url).toBe("https://www.nqr.gov.in/qualifications/13568");
  });

  it("excludes all imported_unverified courses during deterministic catalogue filtering", () => {
    const spd = getOccupationById("nqr-13568")!;
    const mockComparison: ComparisonReport = {
      schemaVersion: "comparison_report.v1",
      items: [
        {
          requirementId: "SSC/N0514",
          requirementName: "Develop and Design Software Products and Applications",
          importance: "required",
          status: "partially_evidenced",
          matchedProfileItemIds: ["skill_1"],
          evidenceExcerpts: ["React and Node.js"],
          explanation: "Partial evidence",
          nextStep: "Practice architecture and testing",
        },
      ],
      summary: {
        overview: "1 partially evidenced",
        evidencedCount: 0,
        partiallyEvidencedCount: 1,
        notEvidencedCount: 0,
        needsReviewCount: 0,
        keyFocusAreas: ["Software Design"],
      },
    };

    const filtered = filterVerifiedCoursesForOccupation({
      occupation: spd,
      comparisonReport: mockComparison,
    });

    expect(filtered.excludedUnverifiedCount).toBeGreaterThan(1000);
    expect(filtered.candidates.length).toBeGreaterThan(0);
    expect(
      filtered.candidates.every((c) => c.verificationStatus === "officially_verified"),
    ).toBe(true);
    expect(filtered.candidates.every((c) => c.sectorId === "it-ites")).toBe(true);
  });

  it("enforces max 3 recommendations in Zod schema", () => {
    const fourItems = Array.from({ length: 4 }, (_, i) => ({
      sourceRecordId: `rec_${i + 1}`,
      recommendationType: "official_qualification_only" as const,
      gapCoverage: [],
      whyRecommended: "Relevant",
      eligibilityAssessment: "Eligible",
      limitations: [],
    }));

    expect(() =>
      CourseRecommendationResultSchema.parse({
        schemaVersion: "course_recommendations.v1",
        recommendations: fourItems,
        noMatchReason: null,
        overallLimitations: [],
      }),
    ).toThrow();
  });

  it("never produces map pins without verified numeric coordinates", () => {
    const dir = getTrainingCentreDirectory();
    expect(dir.verificationStatus).toBe("official_historical_listing");
    expect(dir.centres).toHaveLength(22);
    expect(getCentresWithVerifiedCoordinates(dir.centres)).toHaveLength(0);
    expect(dir.officialDistrictAggregateCounts2026.districtRowCount).toBeGreaterThan(500);

    const pins = getCentresWithVerifiedCoordinates([
      {
        centreId: "tc_1",
        centreName: "No Coords Centre",
        trainingPartner: "Example Partner",
        state: "Punjab",
        district: "Ludhiana",
        scheme: "PMKVY 4.0",
        recordType: "PMKK",
        sourceDocument: "Rajya Sabha Q. 1560",
        sourceDate: "2024-12-31",
        currentActiveStatus: "unconfirmed",
        currentCourseAvailability: "unconfirmed",
        currentBatchAvailability: "unconfirmed",
        address: null,
        latitude: null,
        longitude: null,
        associatedSector: "IT-ITeS",
        associatedCourseOrQualification: null,
        schemeComponent: "STT",
        activeStatus: "unknown",
        lastVerifiedDate: "2024-12-31",
        officialSourceUrl: "https://www.skillindiadigital.gov.in/",
        verificationStatus: "official_historical_listing",
      },
    ]);
    expect(pins).toHaveLength(0);
  });
});
