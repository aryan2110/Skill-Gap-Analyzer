import { describe, expect, it, vi, beforeEach } from "vitest";

vi.mock("@/lib/auth/session", () => ({
  getOrCreateSession: vi.fn(async () => ({
    sessionId: "sess_1",
    expiresAt: new Date("2027-01-01T00:00:00.000Z"),
  })),
  requireExistingSession: vi.fn(async () => ({
    sessionId: "sess_1",
    expiresAt: new Date("2027-01-01T00:00:00.000Z"),
  })),
}));

vi.mock("@/lib/db/connection", () => ({
  connectToMongo: vi.fn(async () => ({})),
  checkMongoHealth: vi.fn(async () => ({ configured: false, connected: false })),
}));

const savedReportsStore = new Map<string, Record<string, unknown>>();
const discoveryCacheStore = new Map<string, Record<string, unknown>>();

vi.mock("@/lib/db/models", () => ({
  AnalysisReportModel: {
    create: vi.fn(async (doc: Record<string, unknown>) => {
      const id = "507f1f77bcf86cd799439022";
      const created = {
        _id: { toString: () => id },
        ...doc,
        createdAt: new Date("2026-12-07T00:00:00.000Z"),
      };
      savedReportsStore.set(id, created);
      return created;
    }),
    findOne: vi.fn((filter: { _id?: string; ownerSessionId?: string }) => ({
      lean: vi.fn(async () => {
        const hit = filter._id ? savedReportsStore.get(filter._id) : null;
        if (hit && hit.ownerSessionId === filter.ownerSessionId) {
          return hit;
        }
        return null;
      }),
    })),
  },
  CentreDiscoveryCacheModel: {
    findOne: vi.fn((filter: { cacheKey?: string; expiresAt?: { $gt?: Date } }) => ({
      lean: vi.fn(async () => {
        const hit = filter.cacheKey ? discoveryCacheStore.get(filter.cacheKey) : null;
        if (!hit) return null;
        const exp = hit.expiresAt as Date;
        if (filter.expiresAt?.$gt && exp <= filter.expiresAt.$gt) return null;
        return hit;
      }),
    })),
    updateOne: vi.fn(
      async (filter: { cacheKey: string }, update: { $set: Record<string, unknown> }) => {
        discoveryCacheStore.set(filter.cacheKey, update.$set);
        return { acknowledged: true };
      },
    ),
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

vi.mock("@/lib/ai/openai-search-client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/ai/openai-search-client")>();
  return {
    ...actual,
    runOpenAIWebSearch: vi.fn(),
  };
});

import { getOrCreateSession } from "@/lib/auth/session";
import { normalizeAndValidateCandidateProfile } from "@/lib/ai/normalize-profile";
import { ZodError } from "zod";
import {
  GeminiApiError,
  generateStructuredJson,
  inspectUrlsWithContext,
  runGroundedSearch,
} from "@/lib/ai/gemini-client";
import { OpenAISearchError, runOpenAIWebSearch } from "@/lib/ai/openai-search-client";
import { clearCentreDiscoveryMemoryCacheForTest } from "@/lib/centres/discover-centres";
import { POST as discoverCentresPost } from "@/app/api/centres/discover/route";
import { POST as extractResumePost } from "@/app/api/resume/extract/route";
import { GET as getReportById } from "@/app/api/reports/[id]/route";
import { POST as createReportPost } from "@/app/api/reports/route";
import { GET as searchCentresGet } from "@/app/api/catalogues/centres/route";
import { POST as occupationSearchPost } from "@/app/api/targets/occupations/route";
import { POST as selectOccupationPost } from "@/app/api/catalogues/occupations/select/route";

describe("API Route Integration Tests (Mocked AI & DB)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("rejects resume extraction when consentAccepted is false", async () => {
    const req = new Request("http://localhost:3000/api/resume/extract", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        resumeText: "Fictional Candidate\nSkills: Python, SQL, Excel\nEducation: B.Sc.",
        consentAccepted: false,
      }),
    });

    const res = await extractResumePost(req);
    expect(res.status).toBe(400);
    const json = await res.json();
    expect(json.error.code).toBe("VALIDATION_ERROR");
  });

  it("returns structured CandidateProfileDraft on valid resume extraction", async () => {
    vi.mocked(generateStructuredJson).mockResolvedValueOnce({
      schemaVersion: "candidate_profile.v1",
      profileSummary: "Fictional candidate with Python and SQL skills.",
      skills: [
        {
          itemId: "s1",
          name: "Python",
          category: "Programming",
          evidenceExcerpt: "Skills: Python, SQL",
          resumeSection: "Skills",
          evidenceType: "explicit_skill",
        },
      ],
      education: [],
      experience: [],
      projects: [],
      certifications: [],
      completedCourses: [],
      extractionWarnings: [],
    });

    const req = new Request("http://localhost:3000/api/resume/extract", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        resumeText: "Fictional Candidate\nSkills: Python, SQL, Excel\nEducation: B.Sc.",
        consentAccepted: true,
      }),
    });

    const res = await extractResumePost(req);
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.draft.skills[0].name).toBe("Python");
    expect(json.promptVersion).toBe("resume-profile.v2");
  });

  it("logs safe structured diagnostics on Gemini 503 and does not leak resume content", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(generateStructuredJson).mockRejectedValueOnce(
      new GeminiApiError(
        "GEMINI_SERVICE_UNAVAILABLE",
        "The AI service is temporarily busy. Please try again shortly.",
        503,
      ),
    );

    const secretResumeMarker = "SECRET_RESUME_PII_DO_NOT_LOG_12345";
    const req = new Request("http://localhost:3000/api/resume/extract", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        resumeText: `${secretResumeMarker}\nSkills: Python, SQL, Node.js, TypeScript`,
        consentAccepted: true,
      }),
    });

    const res = await extractResumePost(req);
    expect(res.status).toBe(503);
    const json = await res.json();
    expect(json.error.code).toBe("GEMINI_SERVICE_UNAVAILABLE");

    const logArgs = errorSpy.mock.calls.find((c) => c[0] === "[resume/extract] extraction failed");
    expect(logArgs).toBeDefined();
    const payloadStr = String(logArgs?.[1] ?? "");
    expect(payloadStr).not.toContain(secretResumeMarker);
    const parsed = JSON.parse(payloadStr) as Record<string, unknown>;
    expect(parsed).toMatchObject({
      stage: "gemini_extraction",
      errorCategory: "GEMINI_SERVICE_UNAVAILABLE",
      httpStatus: 503,
      geminiReturned: false,
      validationPassed: false,
      mongoSessionPersisted: true,
    });
    errorSpy.mockRestore();
  });

  it("distinguishes Gemini response validation failure (422) from provider 503", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(generateStructuredJson).mockRejectedValueOnce(
      new GeminiApiError(
        "AI_OUTPUT_VALIDATION_FAILED",
        "The AI response did not match the expected structure. Please try again.",
        422,
      ),
    );

    const req = new Request("http://localhost:3000/api/resume/extract", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        resumeText: "Fictional Candidate\nSkills: Python, SQL, Excel\nEducation: B.Sc.",
        consentAccepted: true,
      }),
    });

    const res = await extractResumePost(req);
    expect(res.status).toBe(422);
    const logArgs = errorSpy.mock.calls.find((c) => c[0] === "[resume/extract] extraction failed");
    const parsed = JSON.parse(String(logArgs?.[1] ?? "{}")) as Record<string, unknown>;
    expect(parsed).toMatchObject({
      stage: "gemini_extraction",
      errorCategory: "AI_OUTPUT_VALIDATION_FAILED",
      httpStatus: 422,
      geminiReturned: true,
      validationPassed: false,
      mongoSessionPersisted: true,
    });
    errorSpy.mockRestore();
  });

  it("distinguishes MongoDB session persistence failure (500) from Gemini 503", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const mongoErr = new Error("Could not connect to any servers in your MongoDB Atlas cluster.");
    mongoErr.name = "MongooseServerSelectionError";
    vi.mocked(getOrCreateSession).mockRejectedValueOnce(mongoErr);

    const req = new Request("http://localhost:3000/api/resume/extract", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        resumeText: "Fictional Candidate\nSkills: Python, SQL, Excel\nEducation: B.Sc.",
        consentAccepted: true,
      }),
    });

    const res = await extractResumePost(req);
    expect(res.status).toBe(500);
    const json = await res.json();
    expect(json.error.code).toBe("REQUEST_FAILED");
    const logArgs = errorSpy.mock.calls.find((c) => c[0] === "[resume/extract] extraction failed");
    const parsed = JSON.parse(String(logArgs?.[1] ?? "{}")) as Record<string, unknown>;
    expect(parsed).toMatchObject({
      stage: "session_persistence",
      errorCategory: "MONGODB_MONGOOSESERVERSELECTIONERROR",
      httpStatus: 500,
      geminiReturned: false,
      validationPassed: false,
      mongoSessionPersisted: false,
    });
    errorSpy.mockRestore();
  });

  it("throws ZodError when normalizeAndValidateCandidateProfile receives non-object JSON", () => {
    expect(() => normalizeAndValidateCandidateProfile(["not", "an", "object"])).toThrow(ZodError);
  });

  it("denies cross-session report access (returns 404 when not owned by session)", async () => {
    const req = new Request("http://localhost:3000/api/reports/507f1f77bcf86cd799439011");
    const res = await getReportById(req, {
      params: Promise.resolve({ id: "507f1f77bcf86cd799439011" }),
    });
    expect(res.status).toBe(404);
  });

  it("handles Software Product Developer occupation search in free mode without googleSearch", async () => {
    const req = new Request("http://localhost:3000/api/targets/occupations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query: "Software Product Developer" }),
    });

    const res = await occupationSearchPost(req);
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.result.fallbackRecommended).toBe(true);
    expect(json.result.warnings.length).toBeGreaterThan(0);
    expect(runGroundedSearch).not.toHaveBeenCalled();
  });

  it("inspects user-supplied official URLs via URL Context for Software Product Developer", async () => {
    vi.mocked(inspectUrlsWithContext).mockResolvedValueOnce({
      text: "Software Product Developer QP/NOS",
      sources: [
        {
          sourceRefId: "src_1",
          title: "nqr.gov.in",
          url: "https://nqr.gov.in/qualifications/software-product-developer",
          domain: "nqr.gov.in",
          publisherType: "nqr",
          publisher: "National Qualifications Register (NQR)",
          providerCitationText: null,
          retrievedAt: "2026-12-04T11:50:00.000Z",
          publicationOrValidityDate: null,
        },
      ],
    });

    vi.mocked(generateStructuredJson).mockResolvedValueOnce({
      query: "Software Product Developer",
      options: [
        {
          optionId: "opt_1",
          title: "Software Product Developer",
          officialIdentifier: "SSC/Q0501",
          nsqfLevel: "NSQF Level 5",
          awardingBodyOrSSC: "NASSCOM",
          sourceBasis: "official_standard",
          summary: "Design and develop software products.",
          sampleCompetencies: ["System Design", "Full-Stack Development"],
          sourceRefIds: ["src_1"],
        },
      ],
      sources: [],
      fallbackRecommended: false,
      warnings: [],
    });

    const req = new Request("http://localhost:3000/api/targets/occupations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        query: "Software Product Developer",
        sourceUrls: ["https://nqr.gov.in/qualifications/software-product-developer"],
      }),
    });

    const res = await occupationSearchPost(req);
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.result.options).toHaveLength(1);
    expect(json.result.sources[0].url).toBe(
      "https://nqr.gov.in/qualifications/software-product-developer",
    );
    expect(runGroundedSearch).not.toHaveBeenCalled();
  });

  it("rejects arbitrary occupation submissions and selects official occupations with zero Gemini calls", async () => {
    const badReq = new Request("http://localhost:3000/api/catalogues/occupations/select", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ occupationId: "Custom Made-Up Astronaut Role" }),
    });
    const badRes = await selectOccupationPost(badReq);
    expect(badRes.status).toBe(400);
    const badJson = await badRes.json();
    expect(badJson.error.code).toBe("INVALID_OCCUPATION_ID");

    const goodReq = new Request("http://localhost:3000/api/catalogues/occupations/select", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ occupationId: "nqr-13568" }),
    });
    const goodRes = await selectOccupationPost(goodReq);
    expect(goodRes.status).toBe(200);
    const goodJson = await goodRes.json();
    expect(goodJson.occupation.jobRoleName).toBe("Software Product Developer");
    expect(goodJson.occupation.qualificationCode).toBe("QG-05-IT-03651-2025-V2-NASSCOM");
    expect(generateStructuredJson).not.toHaveBeenCalled();
    expect(runGroundedSearch).not.toHaveBeenCalled();
    expect(inspectUrlsWithContext).not.toHaveBeenCalled();
  });

  it("enforces required city & state on /api/catalogues/centres and never leaks Punjab records for non-Punjab searches", async () => {
    // Missing city & state -> 400 LOCATION_REQUIRED (never all 22 Punjab records)
    const emptyRes = await searchCentresGet(new Request("http://localhost:3000/api/catalogues/centres"));
    expect(emptyRes.status).toBe(400);
    const emptyJson = await emptyRes.json();
    expect(emptyJson.error.code).toBe("LOCATION_REQUIRED");
    expect(emptyJson.individualCentres).toBeUndefined();

    // Missing state -> 400
    const cityOnlyRes = await searchCentresGet(
      new Request("http://localhost:3000/api/catalogues/centres?city=Kanpur"),
    );
    expect(cityOnlyRes.status).toBe(400);

    // Kanpur, Uttar Pradesh -> 0 Punjab centres, Kanpur Nagar MSDE aggregate (59), no Punjab statewide aggregate
    const kanpurRes = await searchCentresGet(
      new Request("http://localhost:3000/api/catalogues/centres?city=Kanpur&state=Uttar+Pradesh"),
    );
    expect(kanpurRes.status).toBe(200);
    expect(kanpurRes.headers.get("cache-control")).toContain("no-store");
    const kanpurJson = await kanpurRes.json();
    expect(kanpurJson.individualCentres).toHaveLength(0);
    expect(kanpurJson.statewideAggregate).toBeNull();
    expect(kanpurJson.districtAggregates).toHaveLength(1);
    expect(kanpurJson.districtAggregates[0].district).toBe("Kanpur Nagar");
    expect(kanpurJson.districtAggregates[0].pmkvy4CentreCount).toBe(59);

    // Phagwara, Punjab -> ONLY PMKK JITM KAPURTHALA
    const phagwaraRes = await searchCentresGet(
      new Request("http://localhost:3000/api/catalogues/centres?city=Phagwara&state=Punjab"),
    );
    expect(phagwaraRes.status).toBe(200);
    const phagwaraJson = await phagwaraRes.json();
    expect(phagwaraJson.individualCentres).toHaveLength(1);
    expect(phagwaraJson.individualCentres[0].centreName).toBe("PMKK JITM KAPURTHALA");
    expect(phagwaraJson.mapReadyCentres).toHaveLength(0);

    // Zero Gemini calls consumed by centre searches
    expect(generateStructuredJson).not.toHaveBeenCalled();
    expect(runGroundedSearch).not.toHaveBeenCalled();
  });

  it("blocks report creation without preferredTrainingLocation and persists & retrieves location when provided", async () => {
    const basePayload = {
      candidateProfileId: "prof_1",
      profileRevision: 1,
      profileSnapshot: {
        schemaVersion: "candidate_profile.v1",
        profileSummary: "CS student",
        skills: [],
        education: [],
        experience: [],
        projects: [],
        certifications: [],
        completedCourses: [],
        extractionWarnings: [],
      },
      targetRequirements: {
        schemaVersion: "target_requirements.v1",
        mode: "occupation",
        targetTitle: "Software Product Developer",
        targetSummary: "Develop software products",
        sourceBasis: "official_standard",
        qualificationCode: "QG-05-IT-03651-2025-V2-NASSCOM",
        nsqfLevel: "Level 5",
        awardingBody: "NASSCOM",
        sources: [],
        requirements: [
          {
            requirementId: "SSC/N0514",
            name: "Develop and Design Software Products",
            category: "NOS SSC/N0514",
            importance: "required",
            description: "Design software products",
            evidenceExcerpt: "Design software products",
            sourceRefIds: [],
          },
        ],
        optionalGeneralSuggestions: [],
        warnings: [],
      },
      comparisonReport: {
        schemaVersion: "comparison_report.v1",
        items: [
          {
            requirementId: "SSC/N0514",
            requirementName: "Develop and Design Software Products",
            clusterLabel: "Software Product Design",
            importance: "required",
            status: "partially_evidenced",
            matchedProfileItemIds: [],
            evidenceExcerpts: [],
            explanation: "Partial evidence found.",
            nextStep: "Build an end-to-end architecture document.",
          },
        ],
        summary: {
          overview: "1 partially evidenced requirement.",
          evidencedCount: 0,
          partiallyEvidencedCount: 1,
          notEvidencedCount: 0,
          needsReviewCount: 0,
          keyFocusAreas: ["Software Product Design"],
        },
      },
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
        noMatchReason: "No verified PMKVY match found yet.",
        overallLimitations: [],
      },
    };

    // Missing preferredTrainingLocation -> 400 VALIDATION_ERROR
    const missingLocRes = await createReportPost(
      new Request("http://localhost:3000/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(basePayload),
      }),
    );
    expect(missingLocRes.status).toBe(400);

    // Valid preferredTrainingLocation -> 201 and survives GET /api/reports/[id]
    const createRes = await createReportPost(
      new Request("http://localhost:3000/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...basePayload,
          preferredTrainingLocation: {
            city: "Kanpur",
            stateOrUT: "Uttar Pradesh",
          },
        }),
      }),
    );
    expect(createRes.status).toBe(201);
    const createJson = await createRes.json();
    expect(createJson.report.preferredTrainingLocation.city).toBe("Kanpur");
    expect(createJson.report.preferredTrainingLocation.stateOrUT).toBe("Uttar Pradesh");
    expect(createJson.report.preferredTrainingLocation.normalizedDistrict).toBe("Kanpur Nagar");

    const fetchRes = await getReportById(
      new Request(`http://localhost:3000/api/reports/${createJson.report.id}`),
      { params: Promise.resolve({ id: createJson.report.id }) },
    );
    expect(fetchRes.status).toBe(200);
    const fetchJson = await fetchRes.json();
    expect(fetchJson.report.preferredTrainingLocation.city).toBe("Kanpur");
    expect(fetchJson.report.preferredTrainingLocation.stateOrUT).toBe("Uttar Pradesh");
    expect(fetchJson.report.preferredTrainingLocation.normalizedDistrict).toBe("Kanpur Nagar");
    expect(fetchJson.report.qualificationId).toBe("QG-05-IT-03651-2025-V2-NASSCOM");
    expect(fetchJson.report.occupationId).toBe("nqr-13568");
    expect(fetchJson.report.occupationCatalogueVersion).toContain("occupation_catalogue.v1");
    expect(fetchJson.report.courseCatalogueVersion).toContain("curated_verified_courses.v1");
    expect(fetchJson.report.aiModelId).toBeTruthy();
  });

  it("handles /api/centres/discover via single configured provider (OpenAI vs Gemini), errors (429, 403), zero citations, unreadable URLs, cache hit, and cache expiry cleanly", async () => {
    clearCentreDiscoveryMemoryCacheForTest();
    discoveryCacheStore.clear();
    const prevProvider = process.env.CENTRE_DISCOVERY_PROVIDER;
    try {
      // A. OpenAI provider mode: calls ONLY OpenAI web_search, NEVER Gemini runGroundedSearch
      process.env.CENTRE_DISCOVERY_PROVIDER = "openai";

      // 1. OpenAI HTTP 429 -> clean actionable error, zero retries, Gemini NOT called
      vi.mocked(runOpenAIWebSearch).mockRejectedValueOnce(
        new OpenAISearchError("OPENAI_QUOTA_OR_BILLING", "OpenAI HTTP 429 quota reached.", 429),
      );
      const resOai429 = await discoverCentresPost(
        new Request("http://localhost:3000/api/centres/discover", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ city: "Etawah", district: "Etawah", stateOrUT: "Uttar Pradesh" }),
        }),
      );
      expect(resOai429.status).toBe(429);
      const jsonOai429 = await resOai429.json();
      expect(jsonOai429.error.code).toBe("OPENAI_QUOTA_OR_BILLING");
      expect(runOpenAIWebSearch).toHaveBeenCalledTimes(1);
      expect(runGroundedSearch).not.toHaveBeenCalled();

      // 2. OpenAI returns 0 citations -> 0 fabricated centres, cached for 24h
      vi.mocked(runOpenAIWebSearch).mockResolvedValueOnce({
        provider: "openai",
        model: "gpt-4o-mini",
        text: "No public centre citations found",
        sources: [],
        webSearchQueries: ["PMKVY training centres Etawah Uttar Pradesh"],
        searchOperationsCount: 1,
        usage: { inputTokens: 120, outputTokens: 45, totalTokens: 165 },
      });
      const resEmpty = await discoverCentresPost(
        new Request("http://localhost:3000/api/centres/discover", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            city: "Etawah",
            district: "Etawah",
            stateOrUT: "Uttar Pradesh",
            occupation: "Cyber Security Associate",
          }),
        }),
      );
      expect(resEmpty.status).toBe(200);
      const jsonEmpty = await resEmpty.json();
      expect(jsonEmpty.discovery.totalIndividualRecords).toBe(0);
      expect(jsonEmpty.discovery.cached).toBe(false);
      expect(jsonEmpty.discovery.providerUsage.searchProvider).toBe("openai");
      expect(jsonEmpty.discovery.providerUsage.openaiSearchCalls).toBe(1);
      expect(jsonEmpty.discovery.providerUsage.geminiSearchCalls).toBe(0);
      expect(runGroundedSearch).not.toHaveBeenCalled();
      expect(inspectUrlsWithContext).not.toHaveBeenCalled();
      expect(generateStructuredJson).not.toHaveBeenCalled();

      // 3. Cache hit on identical request -> 0 new OpenAI or Gemini calls!
      const callsBeforeCacheHit = vi.mocked(runOpenAIWebSearch).mock.calls.length;
      const resCached = await discoverCentresPost(
        new Request("http://localhost:3000/api/centres/discover", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            city: "Etawah",
            district: "Etawah",
            stateOrUT: "Uttar Pradesh",
            occupation: "Cyber Security Associate",
          }),
        }),
      );
      expect(resCached.status).toBe(200);
      const jsonCached = await resCached.json();
      expect(jsonCached.discovery.cached).toBe(true);
      expect(vi.mocked(runOpenAIWebSearch).mock.calls.length).toBe(callsBeforeCacheHit);

      // 4. Cache expiry -> triggers fresh OpenAI search; unreadable URL marked cleanly
      clearCentreDiscoveryMemoryCacheForTest();
      for (const [k, v] of discoveryCacheStore.entries()) {
        discoveryCacheStore.set(k, { ...v, expiresAt: new Date(Date.now() - 10_000) });
      }

      vi.mocked(runOpenAIWebSearch).mockResolvedValueOnce({
        provider: "openai",
        model: "gpt-4o-mini",
        text: "Found UPSDM page for Etawah",
        sources: [
          {
            sourceRefId: "src_1",
            title: "UPSDM Etawah",
            url: "https://www.upsdm.gov.in/etawah-centres.pdf",
            domain: "upsdm.gov.in",
            publisherType: "government_awarding_body",
            publisher: "Government / Awarding Body",
            providerCitationText: "PMKK Etawah listing",
            retrievedAt: "2026-12-07T00:00:00.000Z",
            publicationOrValidityDate: null,
          },
        ],
        webSearchQueries: ["PMKVY Etawah UPSDM"],
        searchOperationsCount: 1,
        usage: { inputTokens: 150, outputTokens: 80, totalTokens: 230 },
      });
      vi.mocked(inspectUrlsWithContext).mockResolvedValueOnce({
        text: "Could not read PDF",
        sources: [],
        urlRetrievalStatuses: {
          "https://www.upsdm.gov.in/etawah-centres.pdf": "URL_RETRIEVAL_STATUS_ERROR",
        },
      });
      vi.mocked(generateStructuredJson).mockResolvedValueOnce({
        candidates: [],
        extractionNotes: ["PDF content was unreadable."],
      });

      const resAfterExpiry = await discoverCentresPost(
        new Request("http://localhost:3000/api/centres/discover", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            city: "Etawah",
            district: "Etawah",
            stateOrUT: "Uttar Pradesh",
            occupation: "Cyber Security Associate",
          }),
        }),
      );
      expect(resAfterExpiry.status).toBe(200);
      const jsonExpiry = await resAfterExpiry.json();
      expect(jsonExpiry.discovery.cached).toBe(false);
      expect(jsonExpiry.discovery.sources[0].retrievalStatus).toBe("blocked_or_unreadable");
      expect(jsonExpiry.discovery.limitations.join(" ")).toMatch(/Could not retrieve full content/i);

      // B. Fallback Gemini provider mode: calls ONLY Gemini grounded search, NEVER OpenAI
      process.env.CENTRE_DISCOVERY_PROVIDER = "gemini";
      clearCentreDiscoveryMemoryCacheForTest();
      discoveryCacheStore.clear();
      const oaiCountBeforeGemini = vi.mocked(runOpenAIWebSearch).mock.calls.length;

      vi.mocked(runGroundedSearch).mockRejectedValueOnce(
        new GeminiApiError("GEMINI_AUTH_ERROR", "403 raw", 403),
      );
      const resGem403 = await discoverCentresPost(
        new Request("http://localhost:3000/api/centres/discover", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ city: "Kanpur", district: "Kanpur Nagar", stateOrUT: "Uttar Pradesh" }),
        }),
      );
      expect(resGem403.status).toBe(403);
      const jsonGem403 = await resGem403.json();
      expect(jsonGem403.error.message).toMatch(/not permitted|HTTP 403/i);
      expect(vi.mocked(runOpenAIWebSearch).mock.calls.length).toBe(oaiCountBeforeGemini);
    } finally {
      if (prevProvider === undefined) delete process.env.CENTRE_DISCOVERY_PROVIDER;
      else process.env.CENTRE_DISCOVERY_PROVIDER = prevProvider;
    }
  });
});
