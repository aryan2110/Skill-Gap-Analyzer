import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const cookieJar = new Map<string, string>();
const sessionStore: Array<{
  _id: { toString: () => string };
  tokenHash: string;
  createdAt: Date;
  lastSeenAt: Date;
  expiresAt: Date;
  revokedAt: Date | null;
  save: ReturnType<typeof vi.fn>;
}> = [];

const sessionCreateMock = vi.fn();
const sessionFindOneMock = vi.fn();
const sessionUpdateOneMock = vi.fn();
const profileCreateMock = vi.fn();
const profileFindOneAndUpdateMock = vi.fn();
const generateContentMock = vi.fn();

vi.mock("next/headers", () => ({
  cookies: vi.fn(async () => ({
    get: (name: string) => {
      const value = cookieJar.get(name);
      return value !== undefined ? { name, value } : undefined;
    },
    set: (name: string, value: string) => {
      cookieJar.set(name, value);
    },
    delete: (name: string) => {
      cookieJar.delete(name);
    },
  })),
}));

vi.mock("@/lib/db/connection", () => ({
  connectToMongo: vi.fn(async () => ({})),
}));

vi.mock("@/lib/db/models", () => ({
  SessionModel: {
    create: (...args: unknown[]) => sessionCreateMock(...args),
    findOne: (...args: unknown[]) => sessionFindOneMock(...args),
    updateOne: (...args: unknown[]) => sessionUpdateOneMock(...args),
  },
  CandidateProfileModel: {
    create: (...args: unknown[]) => profileCreateMock(...args),
    findOneAndUpdate: (...args: unknown[]) => profileFindOneAndUpdateMock(...args),
    deleteMany: vi.fn(async () => ({ deletedCount: 0 })),
  },
  AnalysisReportModel: {
    deleteMany: vi.fn(async () => ({ deletedCount: 0 })),
  },
  SavedOpportunityModel: {
    deleteMany: vi.fn(async () => ({ deletedCount: 0 })),
  },
}));

vi.mock("@google/genai", () => ({
  GoogleGenAI: vi.fn(() => ({
    models: {
      generateContent: generateContentMock,
    },
  })),
  ThinkingLevel: {
    MINIMAL: "MINIMAL",
    LOW: "LOW",
    MEDIUM: "MEDIUM",
    HIGH: "HIGH",
  },
}));

import {
  DEFAULT_GEMINI_FALLBACK_MODEL,
  resetGeminiFailoverStateForTest,
  setGeminiRuntimeDepsForTest,
} from "@/lib/ai/gemini-client";
import { RESUME_PROFILE_RESPONSE_JSON_SCHEMA } from "@/lib/ai/schemas";
import { SESSION_COOKIE_NAME } from "@/lib/auth/session";
import { POST as extractResumePost } from "@/app/api/resume/extract/route";

describe("Resume Extraction Anonymous Session Reuse & Failover Regression Tests", () => {
  const origEnv = { ...process.env };
  let sessionCounter = 0;

  beforeEach(() => {
    vi.clearAllMocks();
    cookieJar.clear();
    sessionStore.length = 0;
    sessionCounter = 0;
    resetGeminiFailoverStateForTest();

    process.env.GEMINI_API_KEY = "AIzaSessionReuseTestKey1234567890";
    process.env.GEMINI_MODEL = "gemini-3.5-flash-lite";
    delete process.env.GEMINI_FALLBACK_MODEL;
    process.env.AI_REQUEST_TIMEOUT_MS = "30000";

    setGeminiRuntimeDepsForTest({
      sleep: async () => {},
      random: () => 0.5,
    });

    sessionCreateMock.mockImplementation(async (doc: Record<string, unknown>) => {
      sessionCounter += 1;
      const id = `sess_${sessionCounter}`;
      const record = {
        _id: { toString: () => id },
        tokenHash: String(doc.tokenHash),
        createdAt: doc.createdAt as Date,
        lastSeenAt: doc.lastSeenAt as Date,
        expiresAt: doc.expiresAt as Date,
        revokedAt: (doc.revokedAt as Date | null) ?? null,
        save: vi.fn(async () => {}),
      };
      sessionStore.push(record);
      return record;
    });

    sessionFindOneMock.mockImplementation(
      async (filter: { tokenHash: string; revokedAt: null; expiresAt: { $gt: Date } }) => {
        return (
          sessionStore.find(
            (s) =>
              s.tokenHash === filter.tokenHash &&
              s.revokedAt === null &&
              s.expiresAt > filter.expiresAt.$gt,
          ) ?? null
        );
      },
    );
  });

  afterEach(() => {
    resetGeminiFailoverStateForTest();
    process.env = { ...origEnv };
    vi.restoreAllMocks();
  });

  it("11. reuses existing anonymous session across repeated 503 failures and fallback recovery without creating duplicate sessions or orphaned profiles", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const infoSpy = vi.spyOn(console, "info").mockImplementation(() => {});

    const err503 = Object.assign(new Error('{"error":{"code":503,"status":"UNAVAILABLE"}}'), {
      name: "ApiError",
      status: 503,
    });

    const makeExtractRequest = () =>
      new Request("http://localhost:3000/api/resume/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resumeText:
            "Synthetic Candidate\nEducation: B.Sc. Computer Science\nSkills: Python (intermediate), SQL\nProject: Inventory CLI",
          consentAccepted: true,
        }),
      });

    // Attempt 1 (cold anonymous client): primary 503 x2 + fallback 503 -> 503 response
    generateContentMock
      .mockRejectedValueOnce(err503)
      .mockRejectedValueOnce(err503)
      .mockRejectedValueOnce(err503);

    const res1 = await extractResumePost(makeExtractRequest());
    expect(res1.status).toBe(503);
    expect(cookieJar.has(SESSION_COOKIE_NAME)).toBe(true);
    expect(sessionCreateMock).toHaveBeenCalledTimes(1);
    expect(sessionStore).toHaveLength(1);
    expect(sessionStore[0]?.revokedAt).toBeNull();
    expect(profileCreateMock).not.toHaveBeenCalled();
    expect(profileFindOneAndUpdateMock).not.toHaveBeenCalled();

    const firstToken = cookieJar.get(SESSION_COOKIE_NAME);

    // Attempt 2 (same client retries, still 503): MUST reuse exact existing session
    generateContentMock
      .mockRejectedValueOnce(err503)
      .mockRejectedValueOnce(err503)
      .mockRejectedValueOnce(err503);

    const res2 = await extractResumePost(makeExtractRequest());
    expect(res2.status).toBe(503);
    expect(cookieJar.get(SESSION_COOKIE_NAME)).toBe(firstToken);
    expect(sessionCreateMock).toHaveBeenCalledTimes(1); // NO duplicate session
    expect(sessionStore).toHaveLength(1);
    expect(sessionStore[0]?.save).toHaveBeenCalledTimes(1); // lastSeenAt refreshed
    expect(sessionStore[0]?.revokedAt).toBeNull(); // existing session preserved
    expect(sessionUpdateOneMock).not.toHaveBeenCalled();
    expect(profileCreateMock).not.toHaveBeenCalled();
    expect(profileFindOneAndUpdateMock).not.toHaveBeenCalled();

    // Attempt 3 (same client retries; primary cooldown/503 routes to validated fallback which succeeds)
    generateContentMock.mockResolvedValueOnce({
      text: JSON.stringify({
        schemaVersion: "candidate_profile.v1",
        profileSummary: "B.Sc. Computer Science candidate with Python and SQL.",
        skills: [
          {
            name: "Python",
            category: "Programming",
            proficiency: "Intermediate",
            evidenceExcerpt: "Skills: Python (intermediate), SQL",
            resumeSection: "Skills",
            evidenceType: "explicit_skill",
          },
          {
            name: "SQL",
            category: "Backend & Data",
            proficiency: "Not specified",
            evidenceExcerpt: "Skills: Python (intermediate), SQL",
            resumeSection: "Skills",
            evidenceType: "explicit_skill",
          },
        ],
        education: [
          {
            qualification: "B.Sc. Computer Science",
            institution: "",
            field: "Computer Science",
            dates: "",
            evidenceExcerpt: "Education: B.Sc. Computer Science",
          },
        ],
        experience: [],
        projects: [],
        certifications: [],
        completedCourses: [],
        extractionWarnings: [],
      }),
      candidates: [{ finishReason: "STOP" }],
      usageMetadata: { promptTokenCount: 150, candidatesTokenCount: 140, totalTokenCount: 290 },
    });

    const res3 = await extractResumePost(makeExtractRequest());
    expect(res3.status).toBe(200);
    const json3 = await res3.json();
    expect(json3.draft.skills).toHaveLength(2);
    expect(json3.draft.skills[0]).toMatchObject({
      itemId: "skill_1",
      name: "Python",
      proficiency: "Intermediate",
    });
    expect(json3.draft.skills[1]).toMatchObject({
      itemId: "skill_2",
      name: "SQL",
      proficiency: "Not specified",
    });

    // Session still uniquely reused; no orphaned candidate profiles written during extraction
    expect(sessionCreateMock).toHaveBeenCalledTimes(1);
    expect(sessionStore).toHaveLength(1);
    expect(sessionStore[0]?.save).toHaveBeenCalledTimes(2);
    expect(profileCreateMock).not.toHaveBeenCalled();
    expect(profileFindOneAndUpdateMock).not.toHaveBeenCalled();

    // Verify fallback model, provider-side responseJsonSchema, and MINIMAL thinking were used on recovery
    const lastCall = generateContentMock.mock.calls.at(-1)?.[0];
    expect(lastCall?.model).toBe(DEFAULT_GEMINI_FALLBACK_MODEL);
    expect(lastCall?.config?.responseJsonSchema).toEqual(RESUME_PROFILE_RESPONSE_JSON_SCHEMA);
    expect(lastCall?.config?.thinkingConfig).toEqual({ thinkingLevel: "MINIMAL" });

    // Ensure no API key or resume PII leaked into logs
    const combinedLogs = [...errorSpy.mock.calls.flat(), ...infoSpy.mock.calls.flat()]
      .map(String)
      .join("\n");
    expect(combinedLogs).not.toContain("AIzaSessionReuseTestKey1234567890");
    expect(combinedLogs).not.toContain("Inventory CLI");
  });
});
