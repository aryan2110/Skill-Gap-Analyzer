import { describe, expect, it } from "vitest";
import {
  assertNoScoreFields,
  CandidateProfileDraftSchema,
  ComparisonReportSchema,
  TargetRequirementsSchema,
  type SearchResearchResult,
} from "@/lib/ai/schemas";
import {
  classifyPublisherDomain,
  validateAndDowngradeRecommendations,
  validateAndSanitizeResearchBundle,
} from "@/lib/source-verification/policy";

describe("Schema & Policy Unit Tests", () => {
  it("validates CandidateProfileDraft and rejects unknown extra fields", () => {
    const valid = CandidateProfileDraftSchema.parse({
      profileSummary: "Fresher with SQL and Python coursework.",
      skills: [
        {
          itemId: "s1",
          name: "SQL",
          category: "Data",
          evidenceExcerpt: "Built SQL queries in college project",
          resumeSection: "Projects",
          evidenceType: "project_usage",
        },
      ],
    });
    expect(valid.skills).toHaveLength(1);

    expect(() =>
      CandidateProfileDraftSchema.parse({
        profileSummary: "Test",
        phone: "9999999999",
      }),
    ).toThrow();
  });

  it("validates TargetRequirements for both occupation and job_description modes", () => {
    const jdTarget = TargetRequirementsSchema.parse({
      mode: "job_description",
      targetTitle: "Junior Data Analyst",
      targetSummary: "Entry-level analytics role",
      sourceBasis: "pasted_job_description",
      requirements: [
        {
          requirementId: "req_1",
          name: "SQL Querying",
          category: "Technical",
          importance: "required",
          description: "Write SELECT and JOIN queries",
          evidenceExcerpt: "Must know SQL JOINs",
          sourceRefIds: [],
        },
      ],
    });
    expect(jdTarget.mode).toBe("job_description");
  });

  it("rejects any numerical score fields in ComparisonReport", () => {
    const validComparison = ComparisonReportSchema.parse({
      items: [
        {
          requirementId: "req_1",
          requirementName: "SQL Querying",
          importance: "required",
          status: "evidenced",
          matchedProfileItemIds: ["s1"],
          evidenceExcerpts: ["Built SQL queries"],
          explanation: "Demonstrated in college project.",
          nextStep: "Practice window functions.",
        },
      ],
      summary: {
        overview: "1 requirement evidenced.",
        evidencedCount: 1,
        partiallyEvidencedCount: 0,
        notEvidencedCount: 0,
        needsReviewCount: 0,
        keyFocusAreas: [],
      },
    });
    expect(() => assertNoScoreFields(validComparison)).not.toThrow();

    expect(() =>
      assertNoScoreFields({ ...validComparison, overallScore: 85 }),
    ).toThrow(/Forbidden numerical score field/);
  });

  it("classifies official Indian skill domains accurately", () => {
    expect(classifyPublisherDomain("https://www.skillindiadigital.gov.in/courses").publisherType).toBe(
      "skill_india_digital",
    );
    expect(classifyPublisherDomain("https://nqr.gov.in/qualifications/123").publisherType).toBe(
      "nqr",
    );
    expect(classifyPublisherDomain("https://nsdcindia.org/qp").publisherType).toBe("nsdc_ssc");
  });

  it("strips records with unknown sourceRefIds and downgrades unconfirmed PMKVY claims", () => {
    const sources = [
      {
        sourceRefId: "src_1",
        title: "NQR Qualification",
        url: "https://nqr.gov.in/qual/1",
        domain: "nqr.gov.in",
        publisherType: "nqr" as const,
        publisher: "NQR",
        providerCitationText: null,
        retrievedAt: "2026-12-04T00:00:00.000Z",
        publicationOrValidityDate: null,
      },
    ];

    const rawBundle: SearchResearchResult = {
      schemaVersion: "source_fact_bundle.v1",
      queriesExecuted: ["Data Analyst PMKVY"],
      sources,
      records: [
        {
          sourceRecordId: "rec_1",
          recordType: "qualification",
          officialTitle: "Junior Data Analyst",
          officialIdentifier: "SSC/Q0101",
          qualificationLevel: "NSQF Level 4",
          awardingBody: "NSDC",
          curriculumModules: [],
          skillsCovered: ["SQL"],
          learningOutcomes: [],
          duration: {
            statedText: "400 hours",
            numericHours: 400,
            verificationState: "supported",
            evidenceExcerpt: "400 notional hours",
            sourceRefIds: ["src_1"],
          },
          eligibility: {
            statedText: "12th Pass",
            verificationState: "supported",
            evidenceExcerpt: "12th Pass",
            sourceRefIds: ["src_1"],
          },
          qualificationExistence: {
            state: "supported",
            summary: "Listed on NQR",
            evidenceExcerpt: "NQR record",
            sourceRefIds: ["src_1"],
          },
          pmkvyAssociation: {
            state: "not_found",
            summary: "NQR listing alone does not confirm PMKVY.",
            evidenceExcerpt: null,
            sourceRefIds: [],
          },
          centreAvailability: {
            state: "not_found",
            summary: "No centre listed",
            evidenceExcerpt: null,
            sourceRefIds: [],
          },
          centreDetails: null,
          batchAvailability: {
            state: "not_found",
            summary: "No batch info",
            evidenceExcerpt: null,
            sourceRefIds: [],
          },
          batchDetails: null,
          sourceRefIds: ["src_1"],
        },
        {
          sourceRecordId: "rec_fake",
          recordType: "course",
          officialTitle: "Hallucinated Course",
          officialIdentifier: null,
          qualificationLevel: null,
          awardingBody: null,
          curriculumModules: [],
          skillsCovered: [],
          learningOutcomes: [],
          duration: {
            statedText: null,
            numericHours: null,
            verificationState: "not_found",
            evidenceExcerpt: null,
            sourceRefIds: [],
          },
          eligibility: {
            statedText: null,
            verificationState: "not_found",
            evidenceExcerpt: null,
            sourceRefIds: [],
          },
          qualificationExistence: {
            state: "not_found",
            summary: "Missing",
            evidenceExcerpt: null,
            sourceRefIds: [],
          },
          pmkvyAssociation: {
            state: "not_found",
            summary: "Missing",
            evidenceExcerpt: null,
            sourceRefIds: [],
          },
          centreAvailability: {
            state: "not_found",
            summary: "Missing",
            evidenceExcerpt: null,
            sourceRefIds: [],
          },
          centreDetails: null,
          batchAvailability: {
            state: "not_found",
            summary: "Missing",
            evidenceExcerpt: null,
            sourceRefIds: [],
          },
          batchDetails: null,
          sourceRefIds: ["src_unknown"],
        },
      ],
      researchWarnings: [],
      limitations: [],
      retrievedAt: "2026-12-04T00:00:00.000Z",
    };

    const sanitized = validateAndSanitizeResearchBundle(rawBundle, sources);
    expect(sanitized.records).toHaveLength(1);
    expect(sanitized.records[0]?.sourceRecordId).toBe("rec_1");

    const downgraded = validateAndDowngradeRecommendations(
      {
        schemaVersion: "course_recommendations.v1",
        recommendations: [
          {
            sourceRecordId: "rec_1",
            recommendationType: "pmkvy_association_confirmed",
            gapCoverage: [],
            whyRecommended: "Covers SQL.",
            eligibilityAssessment: "12th pass required.",
            limitations: [],
          },
          {
            sourceRecordId: "rec_invented",
            recommendationType: "pmkvy_association_confirmed",
            gapCoverage: [],
            whyRecommended: "Invented.",
            eligibilityAssessment: "Unknown.",
            limitations: [],
          },
        ],
        noMatchReason: null,
        overallLimitations: [],
      },
      sanitized,
    );

    expect(downgraded.recommendations).toHaveLength(1);
    expect(downgraded.recommendations[0]?.recommendationType).toBe("official_qualification_only");
  });

  it("enforces hard max-3 recommendation cap and excludes related_learning_option", () => {
    const sources = [
      {
        sourceRefId: "src_1",
        title: "Skill India",
        url: "https://skillindiadigital.gov.in/pmkvy",
        domain: "skillindiadigital.gov.in",
        publisherType: "skill_india_digital" as const,
        publisher: "Skill India Digital Hub",
        providerCitationText: null,
        retrievedAt: "2026-12-06T00:00:00.000Z",
        publicationOrValidityDate: null,
      },
    ];
    const makeRecord = (id: string, title: string, pmkvy: boolean) => ({
      sourceRecordId: id,
      recordType: "pmkvy_programme" as const,
      officialTitle: title,
      officialIdentifier: `SSC/Q0${id}`,
      qualificationLevel: "NSQF Level 5",
      awardingBody: "IT-ITeS SSC NASSCOM",
      curriculumModules: [],
      skillsCovered: ["Testing"],
      learningOutcomes: [],
      duration: {
        statedText: "400 hours",
        numericHours: 400,
        verificationState: "supported" as const,
        evidenceExcerpt: "400 hours",
        sourceRefIds: ["src_1"],
      },
      eligibility: {
        statedText: "Graduate",
        verificationState: "supported" as const,
        evidenceExcerpt: "Graduate",
        sourceRefIds: ["src_1"],
      },
      qualificationExistence: {
        state: "supported" as const,
        summary: "Official",
        evidenceExcerpt: "Official",
        sourceRefIds: ["src_1"],
      },
      pmkvyAssociation: {
        state: pmkvy ? ("supported" as const) : ("not_found" as const),
        summary: pmkvy ? "PMKVY 4.0" : "Not confirmed",
        evidenceExcerpt: null,
        sourceRefIds: pmkvy ? ["src_1"] : [],
      },
      centreAvailability: {
        state: "not_found" as const,
        summary: "Unverified",
        evidenceExcerpt: null,
        sourceRefIds: [],
      },
      centreDetails: null,
      batchAvailability: {
        state: "not_found" as const,
        summary: "Unverified",
        evidenceExcerpt: null,
        sourceRefIds: [],
      },
      batchDetails: null,
      sourceRefIds: ["src_1"],
    });

    const bundle: SearchResearchResult = {
      schemaVersion: "source_fact_bundle.v1",
      queriesExecuted: ["PMKVY Software"],
      sources,
      records: [
        makeRecord("1", "Course A", true),
        makeRecord("2", "Course B", true),
        makeRecord("3", "Course C", true),
        makeRecord("4", "Course D", true),
        makeRecord("5", "Generic MOOC", false),
      ],
      researchWarnings: [],
      limitations: [],
      retrievedAt: "2026-12-06T00:00:00.000Z",
    };

    const validated = validateAndDowngradeRecommendations(
      {
        schemaVersion: "course_recommendations.v1",
        recommendations: [
          {
            sourceRecordId: "5",
            recommendationType: "related_learning_option",
            gapCoverage: [],
            whyRecommended: "General online course",
            eligibilityAssessment: "Open",
            limitations: [],
          },
          {
            sourceRecordId: "1",
            recommendationType: "pmkvy_association_confirmed",
            gapCoverage: [],
            whyRecommended: "Matches gap 1",
            eligibilityAssessment: "Eligible",
            limitations: [],
          },
          {
            sourceRecordId: "2",
            recommendationType: "pmkvy_association_confirmed",
            gapCoverage: [],
            whyRecommended: "Matches gap 2",
            eligibilityAssessment: "Eligible",
            limitations: [],
          },
          {
            sourceRecordId: "3",
            recommendationType: "pmkvy_association_confirmed",
            gapCoverage: [],
            whyRecommended: "Matches gap 3",
            eligibilityAssessment: "Eligible",
            limitations: [],
          },
          {
            sourceRecordId: "4",
            recommendationType: "pmkvy_association_confirmed",
            gapCoverage: [],
            whyRecommended: "Matches gap 4",
            eligibilityAssessment: "Eligible",
            limitations: [],
          },
        ],
        noMatchReason: null,
        overallLimitations: [],
      },
      bundle,
    );

    expect(validated.recommendations).toHaveLength(3);
    expect(validated.recommendations.map((r) => r.sourceRecordId)).toEqual(["1", "2", "3"]);
  });
});
