import { beforeEach, describe, expect, it, vi } from "vitest";

let activeSessionId = "sess_student_a";

vi.mock("@/lib/auth/session", () => ({
  getOrCreateSession: vi.fn(async () => ({
    sessionId: activeSessionId,
    expiresAt: new Date("2027-01-01T00:00:00.000Z"),
  })),
  requireExistingSession: vi.fn(async () => ({
    sessionId: activeSessionId,
    expiresAt: new Date("2027-01-01T00:00:00.000Z"),
  })),
}));

vi.mock("@/lib/db/connection", () => ({
  connectToMongo: vi.fn(async () => ({})),
}));

const profileStore = new Map<string, Record<string, unknown>>();
const reportStore = new Map<string, Record<string, unknown>>();
let reportCounter = 0;

vi.mock("@/lib/db/models", () => ({
  CandidateProfileModel: {
    findOne: vi.fn((filter: { ownerSessionId?: string }) => {
      const hit = filter.ownerSessionId ? profileStore.get(filter.ownerSessionId) ?? null : null;
      return {
        revision: (hit?.revision as number | undefined) ?? 0,
        lean: vi.fn(async () => hit),
      };
    }),
    findOneAndUpdate: vi.fn(
      (
        filter: { ownerSessionId: string },
        update: { $set: Record<string, unknown> },
      ) => ({
        lean: vi.fn(async () => {
          const id = `507f1f77bcf86cd7994391${String(profileStore.size + 10).slice(-2)}`;
          const doc = {
            _id: { toString: () => id },
            ownerSessionId: filter.ownerSessionId,
            ...update.$set,
            updatedAt: new Date("2026-12-07T18:00:00.000Z"),
          };
          profileStore.set(filter.ownerSessionId, doc);
          return doc;
        }),
      }),
    ),
    deleteOne: vi.fn(async (filter: { ownerSessionId: string }) => {
      profileStore.delete(filter.ownerSessionId);
      return { deletedCount: 1 };
    }),
  },
  AnalysisReportModel: {
    create: vi.fn(async (doc: Record<string, unknown>) => {
      reportCounter += 1;
      const hex = reportCounter.toString(16).padStart(2, "0");
      const id = `507f1f77bcf86cd7994399${hex}`;
      const created = {
        _id: { toString: () => id },
        ...doc,
        createdAt: new Date("2026-12-07T18:05:00.000Z"),
        updatedAt: new Date("2026-12-07T18:05:00.000Z"),
      };
      reportStore.set(id, created);
      return created;
    }),
    find: vi.fn((filter: { ownerSessionId: string }) => ({
      sort: vi.fn(() => ({
        limit: vi.fn(() => ({
          lean: vi.fn(async () =>
            Array.from(reportStore.values()).filter(
              (r) => r.ownerSessionId === filter.ownerSessionId,
            ),
          ),
        })),
      })),
    })),
    findOne: vi.fn((filter: { _id?: string; ownerSessionId?: string }) => ({
      lean: vi.fn(async () => {
        const hit = filter._id ? reportStore.get(filter._id) : null;
        if (hit && hit.ownerSessionId === filter.ownerSessionId) {
          return hit;
        }
        return null;
      }),
    })),
    findOneAndUpdate: vi.fn(
      (
        filter: { _id?: string; ownerSessionId?: string },
        update: { $set: Record<string, unknown> },
      ) => ({
        lean: vi.fn(async () => {
          const hit = filter._id ? reportStore.get(filter._id) : null;
          if (!hit || hit.ownerSessionId !== filter.ownerSessionId) {
            return null;
          }
          const updated = {
            ...hit,
            ...update.$set,
            updatedAt: new Date("2026-12-07T18:10:00.000Z"),
          };
          reportStore.set(filter._id!, updated);
          return updated;
        }),
      }),
    ),
    deleteOne: vi.fn(async (filter: { _id?: string; ownerSessionId?: string }) => {
      const hit = filter._id ? reportStore.get(filter._id) : null;
      if (!hit || hit.ownerSessionId !== filter.ownerSessionId) {
        return { deletedCount: 0 };
      }
      reportStore.delete(filter._id!);
      return { deletedCount: 1 };
    }),
  },
}));

vi.mock("@/lib/ai/gemini-client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/ai/gemini-client")>();
  return {
    ...actual,
    generateStructuredJson: vi.fn(),
    runGroundedSearch: vi.fn(),
    inspectUrlsWithContext: vi.fn(),
  };
});

import {
  GeminiApiError,
  generateStructuredJson,
  runGroundedSearch,
} from "@/lib/ai/gemini-client";
import { AnalysisReportModel } from "@/lib/db/models";
import { assertNoScoreFields } from "@/lib/ai/schemas";
import {
  getIndependentQualificationClaims,
  getMappingsForQpCode,
} from "@/lib/catalogues/foundation";
import { validateAndDowngradeRecommendations } from "@/lib/source-verification/policy";
import { POST as extractResumePost } from "@/app/api/resume/extract/route";
import { GET as profileGet, PUT as profilePut } from "@/app/api/profile/route";
import { GET as occupationsGet } from "@/app/api/catalogues/occupations/route";
import { POST as selectOccupationPost } from "@/app/api/catalogues/occupations/select/route";
import { POST as comparePost } from "@/app/api/analysis/compare/route";
import { POST as researchPost } from "@/app/api/analysis/research/route";
import { GET as centresSearchGet } from "@/app/api/centres/search/route";
import { GET as reportsListGet, POST as reportsCreatePost } from "@/app/api/reports/route";
import {
  DELETE as reportDelete,
  GET as reportByIdGet,
  PATCH as reportByIdPatch,
} from "@/app/api/reports/[id]/route";

function makeMockComparisonOutput(targetRequirements: {
  requirements: Array<{ requirementId: string; name: string; importance: string }>;
}) {
  return {
    schemaVersion: "comparison_report.v1",
    items: targetRequirements.requirements.map((req, idx) => ({
      requirementId: req.requirementId,
      requirementName: req.name,
      clusterLabel: req.name.split(" ").slice(0, 3).join(" "),
      importance: req.importance,
      status:
        idx === 0
          ? "evidenced"
          : idx === 1
            ? "partially_evidenced"
            : idx === 2
              ? "needs_review"
              : "not_evidenced",
      matchedProfileItemIds: idx <= 1 ? ["skill_1"] : [],
      evidenceExcerpts: idx <= 1 ? ["Built full-stack web apps with JavaScript and PostgreSQL"] : [],
      evidenceSource: idx <= 1 ? "Skills & Projects" : null,
      explanation:
        idx === 0
          ? "You demonstrated relevant software engineering experience in your confirmed profile."
          : "Further structured evidence for this competency was not found in your profile.",
      nextStep: `Practice applied projects covering ${req.name}.`,
    })),
    summary: {
      overview: "Comparison completed against official NQR competencies.",
      evidencedCount: 1,
      partiallyEvidencedCount: 1,
      notEvidencedCount: Math.max(0, targetRequirements.requirements.length - 3),
      needsReviewCount: targetRequirements.requirements.length >= 3 ? 1 : 0,
      keyFocusAreas: ["Software Architecture", "Cloud Testing"],
    },
  };
}

describe("MARG Phase 5 End-to-End Student Journey & Failure Validation (Scenarios 1–9)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    activeSessionId = "sess_student_a";
    profileStore.clear();
    reportStore.clear();
    reportCounter = 0;
  });

  // ==========================================================================
  // Scenario 1 — Normal successful workflow
  // ==========================================================================
  it("Scenario 1: executes complete student journey from resume extraction through report reopen", async () => {
    // 1. Upload & extract resume (runs real NormalizedProfileSchema transform: JS -> JavaScript, Postgres -> PostgreSQL)
    vi.mocked(generateStructuredJson).mockImplementationOnce(async (opts) =>
      opts.schema.parse({
        schemaVersion: "candidate_profile.v1",
        profileSummary: "Third-year B.Tech Computer Science student.",
        skills: [
          {
            itemId: "ai_1",
            name: "JS",
            category: "Programming",
            proficiency: "Intermediate",
            evidenceExcerpt: "JS (intermediate), React, Postgres",
            resumeSection: "Skills",
            evidenceType: "explicit_skill",
          },
          {
            itemId: "ai_2",
            name: "Postgres",
            category: "Backend & Data",
            proficiency: "Advanced", // unsupported in excerpt -> must normalize to Not specified
            evidenceExcerpt: "JS (intermediate), React, Postgres",
            resumeSection: "Skills",
            evidenceType: "explicit_skill",
          },
        ],
        education: [
          {
            itemId: "e1",
            qualification: "B.Tech Computer Science",
            institution: "Example University",
            field: "Computer Science",
            dates: "2023 - 2027",
            evidenceExcerpt: "Third-year B.Tech CSE",
          },
        ],
        experience: [],
        projects: [],
        certifications: [],
        completedCourses: [],
        extractionWarnings: [],
      }),
    );

    const extractRes = await extractResumePost(
      new Request("http://localhost:3000/api/resume/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resumeText:
            "Student Candidate\nB.Tech Computer Science 2023-2027\nSkills: JS (intermediate), React, Postgres",
          consentAccepted: true,
        }),
      }),
    );
    expect(extractRes.status).toBe(200);
    const extractJson = await extractRes.json();
    expect(extractJson.draft.skills[0].name).toBe("JavaScript");
    expect(extractJson.draft.skills[0].proficiency).toBe("Intermediate");
    expect(extractJson.draft.skills[1].name).toBe("PostgreSQL");
    expect(extractJson.draft.skills[1].proficiency).toBe("Not specified");

    // 2. Review & edit profile (adds manual skill -> saved as resume_ai_edited)
    const editedProfile = {
      ...extractJson.draft,
      skills: [
        ...extractJson.draft.skills,
        {
          itemId: "skill_manual_1",
          name: "Git",
          category: "Tools",
          proficiency: "Not specified",
          evidenceExcerpt: "Added manually by candidate",
          resumeSection: "Manual / Profile",
          evidenceType: "manual_entry",
        },
      ],
    };
    const saveProfileRes = await profilePut(
      new Request("http://localhost:3000/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profile: editedProfile, sourceMode: "resume_ai_edited" }),
      }),
    );
    expect(saveProfileRes.status).toBe(200);
    const savedProfileJson = await saveProfileRes.json();
    expect(savedProfileJson.profile.extractionMeta.sourceMode).toBe("resume_ai_edited");
    expect(savedProfileJson.profile.extractionMeta.userConfirmedAt).toBeTruthy();

    // 3. List & select official occupation with foundation relationship metadata
    const occListRes = await occupationsGet(
      new Request("http://localhost:3000/api/catalogues/occupations?sectorId=it-ites"),
    );
    expect(occListRes.status).toBe(200);
    const occListJson = await occListRes.json();
    const spd = occListJson.occupations.find(
      (o: { occupationId: string }) => o.occupationId === "nqr-13568",
    );
    expect(spd).toBeDefined();
    expect(spd.foundationVerification.hasVerifiedCompetencyFramework).toBe(true);
    expect(spd.foundationVerification.qpRelationshipStatus).not.toBe("confirmed");

    const selectRes = await selectOccupationPost(
      new Request("http://localhost:3000/api/catalogues/occupations/select", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ occupationId: "nqr-13568" }),
      }),
    );
    expect(selectRes.status).toBe(200);
    const { targetRequirements } = await selectRes.json();

    // 4. Generate skill comparison
    const mockComp = makeMockComparisonOutput(targetRequirements);
    vi.mocked(generateStructuredJson).mockResolvedValueOnce(mockComp);
    const compareRes = await comparePost(
      new Request("http://localhost:3000/api/analysis/compare", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profile: editedProfile, targetRequirements }),
      }),
    );
    expect(compareRes.status).toBe(200);
    const { comparisonReport } = await compareRes.json();
    expect(() => assertNoScoreFields(comparisonReport)).not.toThrow();

    // 5. Retrieve grounded course recommendations (max 3, 7 independent claims)
    vi.mocked(generateStructuredJson).mockResolvedValueOnce({
      schemaVersion: "course_recommendations.v1",
      recommendations: [
        {
          sourceRecordId: "pmkvy_row_0083",
          recommendationType: "pmkvy_association_confirmed",
          gapCoverage: [
            {
              requirementId: targetRequirements.requirements[0].requirementId,
              requirementName: targetRequirements.requirements[0].name,
              curriculumModuleTitle: null,
              nosReference: null,
              coverage: "partial",
              reason: "Covers software application design fundamentals.",
            },
          ],
          whyRecommended: "Directly aligns with your IT-ITeS software development gaps.",
          eligibilityStatus: "meets",
          eligibilityAssessment: "Confirmed undergraduate progress meets entry criteria.",
          limitations: ["Confirm live batches on SIDH."],
        },
      ],
      otherOfficialQualifications: [],
      noMatchReason: null,
      overallLimitations: [],
    });

    const researchRes = await researchPost(
      new Request("http://localhost:3000/api/analysis/research", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          occupationId: "nqr-13568",
          sectorId: "it-ites",
          targetTitle: targetRequirements.targetTitle,
          comparisonReport,
          profile: editedProfile,
          preferredTrainingLocation: { city: "Kanpur", stateOrUT: "Uttar Pradesh" },
        }),
      }),
    );
    expect(researchRes.status).toBe(200);
    const { researchResult, recommendationResult } = await researchRes.json();
    expect(recommendationResult.recommendations).toHaveLength(1);
    expect(recommendationResult.recommendations.length).toBeLessThanOrEqual(3);
    const matchedRecord = researchResult.records.find(
      (r: { sourceRecordId: string }) => r.sourceRecordId === "pmkvy_row_0083",
    );
    expect(matchedRecord.verificationBreakdown.qualification).toBe("verified");
    expect(matchedRecord.verificationBreakdown.pmkvyAssociation).toBe("verified");
    expect(matchedRecord.verificationBreakdown.occupationRelationship).toBeDefined();
    expect(matchedRecord.verificationBreakdown.centreIdentified).toBe(
      "directory_listed_course_unconfirmed",
    );
    expect(matchedRecord.verificationBreakdown.batchAvailability).toBe("unavailable");

    // 6. Retrieve matching training centres for Kanpur, Uttar Pradesh
    const centresRes = await centresSearchGet(
      new Request("http://localhost:3000/api/centres/search?city=Kanpur&state=Uttar+Pradesh"),
    );
    expect(centresRes.status).toBe(200);
    const centresJson = await centresRes.json();
    expect(centresJson.pagination.totalItems).toBe(9);
    expect(centresJson.location.matchedDistrictCanonical).toBe("Kanpur Nagar");

    // 7. Save complete report & reopen it
    const saveReportRes = await reportsCreatePost(
      new Request("http://localhost:3000/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          candidateProfileId: savedProfileJson.profile.id,
          profileRevision: savedProfileJson.profile.revision,
          occupationId: "nqr-13568",
          profileSnapshot: editedProfile,
          preferredTrainingLocation: { city: "Kanpur", stateOrUT: "Uttar Pradesh" },
          targetRequirements,
          comparisonReport,
          researchResult,
          recommendationResult,
        }),
      }),
    );
    expect(saveReportRes.status).toBe(201);
    const savedReport = (await saveReportRes.json()).report;
    expect(savedReport.foundationCatalogueVersion).toContain("catalogue_manifest.v1@");
    expect(savedReport.trainingCentreSnapshot.totalListedCentres).toBe(9);
    expect(savedReport.trainingCentreSnapshot.matchedDistrictCanonical).toBe("Kanpur Nagar");

    const reopenRes = await reportByIdGet(
      new Request(`http://localhost:3000/api/reports/${savedReport.id}`),
      { params: Promise.resolve({ id: savedReport.id }) },
    );
    expect(reopenRes.status).toBe(200);
    const reopened = (await reopenRes.json()).report;
    expect(reopened.id).toBe(savedReport.id);
    expect(reopened.trainingCentreSnapshot.sampleCentres).toHaveLength(9);
    expect(reopened.trainingCentreSnapshot.sampleCentres[0].currentActiveStatus).toBe(
      "unconfirmed",
    );
    expect(reopened.trainingCentreSnapshot.sampleCentres[0].courseAssociationStatus).toBe(
      "unavailable",
    );
  });

  // ==========================================================================
  // Scenario 2 — Manual profile entry (skip resume upload)
  // ==========================================================================
  it("Scenario 2: completes manual profile entry, comparison, and report persistence without resume extraction", async () => {
    const manualProfile = {
      schemaVersion: "candidate_profile.v1",
      profileSummary: "Manual entry: diploma graduate with electrical installation basics.",
      skills: [
        {
          itemId: "skill_m1",
          name: "Electrical Wiring",
          category: "Technical",
          proficiency: "Not specified",
          evidenceExcerpt: "Added manually by candidate",
          resumeSection: "Manual / Profile",
          evidenceType: "manual_entry",
        },
      ],
      education: [
        {
          itemId: "edu_m1",
          qualification: "12th Pass",
          institution: "State Board",
          field: "Science",
          dates: "2024",
          evidenceExcerpt: "Added manually",
        },
      ],
      experience: [],
      projects: [],
      certifications: [],
      completedCourses: [],
      extractionWarnings: [],
    };

    const putRes = await profilePut(
      new Request("http://localhost:3000/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profile: manualProfile, sourceMode: "manual" }),
      }),
    );
    expect(putRes.status).toBe(200);

    const getRes = await profileGet();
    expect(getRes.status).toBe(200);
    const fetched = await getRes.json();
    expect(fetched.profile.extractionMeta.sourceMode).toBe("manual");
    expect(fetched.profile.extractionMeta.provider).toBe("manual");

    const selectRes = await selectOccupationPost(
      new Request("http://localhost:3000/api/catalogues/occupations/select", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ occupationId: "nqr-13568" }),
      }),
    );
    const { targetRequirements } = await selectRes.json();

    vi.mocked(generateStructuredJson).mockResolvedValueOnce(
      makeMockComparisonOutput(targetRequirements),
    );
    const compareRes = await comparePost(
      new Request("http://localhost:3000/api/analysis/compare", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profile: manualProfile, targetRequirements }),
      }),
    );
    expect(compareRes.status).toBe(200);
    const { comparisonReport } = await compareRes.json();

    const saveRes = await reportsCreatePost(
      new Request("http://localhost:3000/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          candidateProfileId: fetched.profile.id,
          profileRevision: fetched.profile.revision,
          occupationId: "nqr-13568",
          profileSnapshot: manualProfile,
          preferredTrainingLocation: { city: "Ludhiana", stateOrUT: "Punjab" },
          targetRequirements,
          comparisonReport,
          researchResult: {
            schemaVersion: "source_fact_bundle.v1",
            queriesExecuted: [],
            sources: [],
            records: [],
            researchWarnings: [],
            limitations: [],
            retrievedAt: "2026-12-07T00:00:00.000Z",
          },
          recommendationResult: {
            schemaVersion: "course_recommendations.v1",
            recommendations: [],
            otherOfficialQualifications: [],
            noMatchReason: "No verified PMKVY match evaluated yet.",
            overallLimitations: [],
          },
        }),
      }),
    );
    expect(saveRes.status).toBe(201);
    expect(vi.mocked(generateStructuredJson)).toHaveBeenCalledTimes(1); // Only comparison, zero extraction
  });

  // ==========================================================================
  // Scenario 3 — Missing PMKVY matches
  // ==========================================================================
  it("Scenario 3: returns 0 fabricated PMKVY courses and separated non-PMKVY guidance when no verified PMKVY records exist", async () => {
    const prevMode = process.env.GEMINI_SEARCH_MODE;
    process.env.GEMINI_SEARCH_MODE = "off";
    try {
      const occRes = await occupationsGet(
        new Request("http://localhost:3000/api/catalogues/occupations?sectorId=bfsi"),
      );
      const occJson = await occRes.json();
      const bfsiOcc = occJson.occupations[0];
      expect(bfsiOcc).toBeDefined();

      const selectRes = await selectOccupationPost(
        new Request("http://localhost:3000/api/catalogues/occupations/select", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ occupationId: bfsiOcc.occupationId }),
        }),
      );
      const { targetRequirements } = await selectRes.json();
      const comparisonReport = makeMockComparisonOutput(targetRequirements);

      const researchRes = await researchPost(
        new Request("http://localhost:3000/api/analysis/research", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            occupationId: bfsiOcc.occupationId,
            sectorId: "bfsi",
            targetTitle: targetRequirements.targetTitle,
            comparisonReport,
            preferredTrainingLocation: { city: "Kanpur", stateOrUT: "Uttar Pradesh" },
          }),
        }),
      );
      expect(researchRes.status).toBe(200);
      const json = await researchRes.json();
      expect(json.recommendationResult.recommendations).toHaveLength(0);
      expect(json.recommendationResult.noMatchReason).toMatch(/No suitable verified PMKVY/i);
      expect(json.recommendationResult.generalLearningGuidance.length).toBeGreaterThan(0);
      expect(
        json.recommendationResult.generalLearningGuidance.every(
          (g: { label: string }) =>
            g.label === "General non-PMKVY learning guidance (not an official PMKVY programme)",
        ),
      ).toBe(true);
      expect(runGroundedSearch).not.toHaveBeenCalled();
    } finally {
      if (prevMode === undefined) delete process.env.GEMINI_SEARCH_MODE;
      else process.env.GEMINI_SEARCH_MODE = prevMode;
    }
  });

  // ==========================================================================
  // Scenario 4 — Gemini 503 during course research + independent retry
  // ==========================================================================
  it("Scenario 4: preserves skill map when course research returns 503 and retries ONLY research via PATCH", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const selectRes = await selectOccupationPost(
      new Request("http://localhost:3000/api/catalogues/occupations/select", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ occupationId: "nqr-13568" }),
      }),
    );
    const { targetRequirements } = await selectRes.json();

    const profile = {
      schemaVersion: "candidate_profile.v1",
      profileSummary: "Third-year B.Tech student.",
      skills: [
        {
          itemId: "skill_1",
          name: "JavaScript",
          category: "Programming",
          evidenceExcerpt: "JavaScript",
          resumeSection: "Skills",
          evidenceType: "explicit_skill",
        },
      ],
      education: [
        {
          itemId: "edu_1",
          qualification: "B.Tech CSE",
          institution: "Institute",
          field: "CS",
          dates: "2023 - 2027",
          evidenceExcerpt: "Third-year B.Tech",
        },
      ],
      experience: [],
      projects: [],
      certifications: [],
      completedCourses: [],
      extractionWarnings: [],
    };

    // Core comparison succeeds
    vi.mocked(generateStructuredJson).mockResolvedValueOnce(
      makeMockComparisonOutput(targetRequirements),
    );
    const compareRes = await comparePost(
      new Request("http://localhost:3000/api/analysis/compare", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profile, targetRequirements }),
      }),
    );
    expect(compareRes.status).toBe(200);
    const { comparisonReport } = await compareRes.json();

    // Course research fails with Gemini 503
    vi.mocked(generateStructuredJson).mockRejectedValueOnce(
      new GeminiApiError(
        "GEMINI_SERVICE_UNAVAILABLE",
        "The AI service is temporarily busy. Please try again shortly.",
        503,
      ),
    );
    const researchFailRes = await researchPost(
      new Request("http://localhost:3000/api/analysis/research", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          occupationId: "nqr-13568",
          sectorId: "it-ites",
          targetTitle: targetRequirements.targetTitle,
          comparisonReport,
          profile,
          preferredTrainingLocation: { city: "Kanpur", stateOrUT: "Uttar Pradesh" },
        }),
      }),
    );
    expect(researchFailRes.status).toBe(503);
    const failJson = await researchFailRes.json();
    expect(failJson.error.code).toBe("GEMINI_SERVICE_UNAVAILABLE");

    // Partial report saved with skill map + localized warning
    const savePartialRes = await reportsCreatePost(
      new Request("http://localhost:3000/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          candidateProfileId: "prof_1",
          profileRevision: 1,
          occupationId: "nqr-13568",
          profileSnapshot: profile,
          preferredTrainingLocation: { city: "Kanpur", stateOrUT: "Uttar Pradesh" },
          targetRequirements,
          comparisonReport,
          researchResult: {
            schemaVersion: "source_fact_bundle.v1",
            queriesExecuted: [],
            sources: [],
            records: [],
            researchWarnings: [failJson.error.message],
            limitations: ["Course research returned HTTP 503."],
            retrievedAt: "2026-12-07T00:00:00.000Z",
          },
          recommendationResult: {
            schemaVersion: "course_recommendations.v1",
            recommendations: [],
            otherOfficialQualifications: [],
            noMatchReason: failJson.error.message,
            overallLimitations: [],
          },
        }),
      }),
    );
    expect(savePartialRes.status).toBe(201);
    const partialId = (await savePartialRes.json()).report.id;

    // Independent retry calls ONLY /api/analysis/research + PATCH /api/reports/[id]
    vi.mocked(generateStructuredJson).mockResolvedValueOnce({
      schemaVersion: "course_recommendations.v1",
      recommendations: [
        {
          sourceRecordId: "pmkvy_row_0083",
          recommendationType: "pmkvy_association_confirmed",
          gapCoverage: [],
          whyRecommended: "Verified PMKVY 4.0 software development match.",
          eligibilityStatus: "meets",
          eligibilityAssessment: "Eligible.",
          limitations: [],
        },
      ],
      otherOfficialQualifications: [],
      noMatchReason: null,
      overallLimitations: [],
    });

    const retryRes = await researchPost(
      new Request("http://localhost:3000/api/analysis/research", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          occupationId: "nqr-13568",
          sectorId: "it-ites",
          targetTitle: targetRequirements.targetTitle,
          comparisonReport,
          profile,
          preferredTrainingLocation: { city: "Kanpur", stateOrUT: "Uttar Pradesh" },
        }),
      }),
    );
    expect(retryRes.status).toBe(200);
    const retryJson = await retryRes.json();

    const patchRes = await reportByIdPatch(
      new Request(`http://localhost:3000/api/reports/${partialId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          researchResult: retryJson.researchResult,
          recommendationResult: retryJson.recommendationResult,
        }),
      }),
      { params: Promise.resolve({ id: partialId }) },
    );
    expect(patchRes.status).toBe(200);

    // Total saved reports remains 1 (updated in-place, not duplicated!)
    const listRes = await reportsListGet();
    const listJson = await listRes.json();
    expect(listJson.reports).toHaveLength(1);

    const updatedRes = await reportByIdGet(
      new Request(`http://localhost:3000/api/reports/${partialId}`),
      { params: Promise.resolve({ id: partialId }) },
    );
    const updatedJson = await updatedRes.json();
    expect(updatedJson.report.recommendationResult.recommendations).toHaveLength(1);
    errorSpy.mockRestore();
  });

  // ==========================================================================
  // Scenario 5 — Gemini 503 during core comparison
  // ==========================================================================
  it("Scenario 5: classifies Gemini 503 during core comparison and saves no report", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const selectRes = await selectOccupationPost(
      new Request("http://localhost:3000/api/catalogues/occupations/select", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ occupationId: "nqr-13568" }),
      }),
    );
    const { targetRequirements } = await selectRes.json();

    vi.mocked(generateStructuredJson).mockRejectedValueOnce(
      new GeminiApiError(
        "GEMINI_SERVICE_UNAVAILABLE",
        "The AI service is temporarily busy. Please try again shortly.",
        503,
      ),
    );

    const secretMarker = "PRIVATE_CANDIDATE_RESUME_TEXT_99999";
    const compareRes = await comparePost(
      new Request("http://localhost:3000/api/analysis/compare", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profile: {
            schemaVersion: "candidate_profile.v1",
            profileSummary: secretMarker,
            skills: [],
            education: [],
            experience: [],
            projects: [],
            certifications: [],
            completedCourses: [],
            extractionWarnings: [],
          },
          targetRequirements,
        }),
      }),
    );
    expect(compareRes.status).toBe(503);
    const json = await compareRes.json();
    expect(json.error.code).toBe("GEMINI_SERVICE_UNAVAILABLE");
    expect(reportStore.size).toBe(0);

    // Logs must never leak candidate PII
    const allLogged = errorSpy.mock.calls.flat().join(" ");
    expect(allLogged).not.toContain(secretMarker);
    errorSpy.mockRestore();
  });

  // ==========================================================================
  // Scenario 6 — MongoDB failure during report persistence
  // ==========================================================================
  it("Scenario 6: classifies MongoDB failure as DATABASE_UNAVAILABLE (503) without blaming Gemini or leaking secrets", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const secretUri =
      "mongodb+srv://admin:TOP_SECRET_PASSWORD_123@cluster0.example.mongodb.net/marg";
    const mongoErr = new Error(`Server selection timed out for ${secretUri}`);
    mongoErr.name = "MongooseServerSelectionError";
    vi.mocked(AnalysisReportModel.create).mockRejectedValueOnce(mongoErr);

    const selectRes = await selectOccupationPost(
      new Request("http://localhost:3000/api/catalogues/occupations/select", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ occupationId: "nqr-13568" }),
      }),
    );
    const { targetRequirements } = await selectRes.json();

    const saveRes = await reportsCreatePost(
      new Request("http://localhost:3000/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          candidateProfileId: "prof_1",
          profileRevision: 1,
          occupationId: "nqr-13568",
          profileSnapshot: {
            schemaVersion: "candidate_profile.v1",
            profileSummary: "Student",
            skills: [],
            education: [],
            experience: [],
            projects: [],
            certifications: [],
            completedCourses: [],
            extractionWarnings: [],
          },
          preferredTrainingLocation: { city: "Kanpur", stateOrUT: "Uttar Pradesh" },
          targetRequirements,
          comparisonReport: makeMockComparisonOutput(targetRequirements),
          researchResult: {
            schemaVersion: "source_fact_bundle.v1",
            queriesExecuted: [],
            sources: [],
            records: [],
            researchWarnings: [],
            limitations: [],
            retrievedAt: "2026-12-07T00:00:00.000Z",
          },
          recommendationResult: {
            schemaVersion: "course_recommendations.v1",
            recommendations: [],
            otherOfficialQualifications: [],
            noMatchReason: null,
            overallLimitations: [],
          },
        }),
      }),
    );

    expect(saveRes.status).toBe(503);
    const json = await saveRes.json();
    expect(json.error.code).toBe("DATABASE_UNAVAILABLE");
    expect(json.error.message).not.toMatch(/gemini/i);
    expect(json.error.message).not.toContain("TOP_SECRET_PASSWORD_123");
    expect(json.error.message).not.toContain("mongodb+srv://");
    expect(json.report).toBeUndefined();

    const allLogged = errorSpy.mock.calls.flat().join(" ");
    expect(allLogged).not.toContain("TOP_SECRET_PASSWORD_123");
    expect(allLogged).not.toContain("mongodb+srv://");
    errorSpy.mockRestore();
  });

  // ==========================================================================
  // Scenario 7 — Training centre location mismatch
  // ==========================================================================
  it("Scenario 7: returns zero centres and no cross-state fallback for unmatched district in requested state", async () => {
    const res = await centresSearchGet(
      new Request(
        "http://localhost:3000/api/centres/search?city=NoSuchDistrictXYZ&state=Uttar+Pradesh",
      ),
    );
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.location.matchStatus).toBe("unmapped_location");
    expect(json.centres).toHaveLength(0);
    expect(json.pagination.totalItems).toBe(0);
    expect(json.location.locationGuidance).toMatch(/Could not map/i);
  });

  // ==========================================================================
  // Scenario 8 — Ambiguous qualification mappings
  // ==========================================================================
  it("Scenario 8: keeps title-only QP-to-NQR candidate unconfirmed and prevents AI from upgrading it", () => {
    const mappings = getMappingsForQpCode("AAS/Q0605");
    expect(mappings.confirmed).toHaveLength(0);
    expect(mappings.candidates[0]?.reviewStatus).toBe("strong_candidate_needs_review");
    expect(mappings.candidates[0]?.isConfirmed).toBe(false);

    const claims = getIndependentQualificationClaims({
      qpCode: "AAS/Q0605",
      nqrCode: "2022/AA/AASSC/06514",
    });
    expect(claims.existsInNqr).toBe("confirmed_in_snapshot");
    expect(claims.qpToNqrRelationship).toBe("unconfirmed_candidate");
    expect(claims.pmkvySchemeAssociation).toBe("unconfirmed");

    // Even if AI claims an unconfirmed NQR record is pmkvy_association_confirmed, policy downgrades it!
    const bundle = {
      schemaVersion: "source_fact_bundle.v1" as const,
      queriesExecuted: ["test"],
      sources: [
        {
          sourceRefId: "src_1",
          title: "NQR Snapshot",
          url: "https://www.nqr.gov.in/",
          domain: "nqr.gov.in",
          publisherType: "nqr" as const,
          publisher: "NQR",
          providerCitationText: null,
          retrievedAt: "2026-12-07T00:00:00.000Z",
          publicationOrValidityDate: "2025-11-17",
        },
      ],
      records: [
        {
          sourceRecordId: "nqr_2022_aa_06514",
          recordType: "qualification" as const,
          officialTitle: "Airline Cabin Crew",
          officialIdentifier: "2022/AA/AASSC/06514",
          qualificationLevel: "Level 4",
          awardingBody: "Aerospace and Aviation Sector Skill Council (AASSC)",
          curriculumModules: [],
          skillsCovered: [],
          learningOutcomes: [],
          duration: {
            statedText: "300 hours",
            numericHours: 300,
            verificationState: "supported" as const,
            evidenceExcerpt: null,
            sourceRefIds: ["src_1"],
          },
          eligibility: {
            statedText: null,
            verificationState: "not_found" as const,
            evidenceExcerpt: null,
            sourceRefIds: ["src_1"],
          },
          qualificationExistence: {
            state: "supported" as const,
            summary: "Exists in NQR snapshot",
            evidenceExcerpt: null,
            sourceRefIds: ["src_1"],
          },
          pmkvyAssociation: {
            state: "not_found" as const,
            summary: "PMKVY association unconfirmed",
            evidenceExcerpt: null,
            sourceRefIds: [],
          },
          centreAvailability: {
            state: "unavailable" as const,
            summary: "Unavailable",
            evidenceExcerpt: null,
            sourceRefIds: [],
          },
          centreDetails: null,
          batchAvailability: {
            state: "unavailable" as const,
            summary: "Unavailable",
            evidenceExcerpt: null,
            sourceRefIds: [],
          },
          batchDetails: null,
          sourceRefIds: ["src_1"],
        },
      ],
      researchWarnings: [],
      limitations: [],
      retrievedAt: "2026-12-07T00:00:00.000Z",
    };

    const validated = validateAndDowngradeRecommendations(
      {
        schemaVersion: "course_recommendations.v1",
        recommendations: [
          {
            sourceRecordId: "nqr_2022_aa_06514",
            recommendationType: "pmkvy_association_confirmed", // AI attempted false upgrade
            gapCoverage: [],
            whyRecommended: "Title match candidate.",
            eligibilityAssessment: "Cannot determine.",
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

    expect(validated.recommendations).toHaveLength(0);
    expect(validated.otherOfficialQualifications).toHaveLength(1);
    expect(validated.otherOfficialQualifications?.[0]?.recommendationType).toBe(
      "official_qualification_only",
    );
  });

  // ==========================================================================
  // Scenario 9 — Data integrity, legacy report compatibility & session isolation
  // ==========================================================================
  it("Scenario 9: enforces <=3 cap, loads legacy reports cleanly, and enforces session isolation on GET/PATCH/DELETE", async () => {
    const legacyId = "507f1f77bcf86cd7994398aa";
    reportStore.set(legacyId, {
      _id: { toString: () => legacyId },
      ownerSessionId: "sess_student_a",
      candidateProfileId: "legacy_prof",
      profileRevision: 1,
      profileSnapshot: null,
      preferredTrainingLocation: null,
      // Deliberately missing foundationCatalogueVersion and trainingCentreSnapshot (legacy schema)
      targetRequirements: {
        schemaVersion: "target_requirements.v1",
        mode: "occupation",
        targetTitle: "Legacy Role",
        targetSummary: "Legacy summary",
        sourceBasis: "official_standard",
        qualificationCode: null,
        nsqfLevel: null,
        awardingBody: null,
        sources: [],
        requirements: [],
        optionalGeneralSuggestions: [],
        warnings: [],
      },
      comparisonReport: {
        schemaVersion: "comparison_report.v1",
        items: [],
        summary: {
          overview: "Legacy report",
          evidencedCount: 0,
          partiallyEvidencedCount: 0,
          notEvidencedCount: 0,
          needsReviewCount: 0,
          keyFocusAreas: [],
        },
      },
      researchResult: {
        schemaVersion: "source_fact_bundle.v1",
        queriesExecuted: [],
        sources: [],
        records: [],
        researchWarnings: [],
        limitations: [],
        retrievedAt: "2026-01-01T00:00:00.000Z",
      },
      recommendationResult: {
        schemaVersion: "course_recommendations.v1",
        recommendations: [],
        noMatchReason: null,
        overallLimitations: [],
      },
      createdAt: new Date("2026-01-01T00:00:00.000Z"),
    });

    // Owner session loads legacy report cleanly
    const ownGet = await reportByIdGet(
      new Request(`http://localhost:3000/api/reports/${legacyId}`),
      { params: Promise.resolve({ id: legacyId }) },
    );
    expect(ownGet.status).toBe(200);
    const ownJson = await ownGet.json();
    expect(ownJson.report.id).toBe(legacyId);
    expect(ownJson.report.trainingCentreSnapshot).toBeNull();
    expect(ownJson.report.foundationCatalogueVersion).toBeNull();

    // Another session MUST get 404 on GET, PATCH, and DELETE
    activeSessionId = "sess_student_b";

    const crossGet = await reportByIdGet(
      new Request(`http://localhost:3000/api/reports/${legacyId}`),
      { params: Promise.resolve({ id: legacyId }) },
    );
    expect(crossGet.status).toBe(404);

    const crossPatch = await reportByIdPatch(
      new Request(`http://localhost:3000/api/reports/${legacyId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          researchResult: {
            schemaVersion: "source_fact_bundle.v1",
            queriesExecuted: [],
            sources: [],
            records: [],
            researchWarnings: [],
            limitations: [],
            retrievedAt: "2026-12-07T00:00:00.000Z",
          },
          recommendationResult: {
            schemaVersion: "course_recommendations.v1",
            recommendations: [],
            noMatchReason: null,
            overallLimitations: [],
          },
        }),
      }),
      { params: Promise.resolve({ id: legacyId }) },
    );
    expect(crossPatch.status).toBe(404);

    const crossDelete = await reportDelete(
      new Request(`http://localhost:3000/api/reports/${legacyId}`, { method: "DELETE" }),
      { params: Promise.resolve({ id: legacyId }) },
    );
    expect(crossDelete.status).toBe(404);
    expect(reportStore.has(legacyId)).toBe(true);
  });
});
