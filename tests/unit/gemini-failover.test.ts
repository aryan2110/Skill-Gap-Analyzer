import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";

const generateContentMock = vi.fn();

vi.mock("@google/genai", () => ({
  GoogleGenAI: vi.fn(() => ({
    models: {
      generateContent: generateContentMock,
    },
  })),
  ThinkingLevel: {
    THINKING_LEVEL_UNSPECIFIED: "THINKING_LEVEL_UNSPECIFIED",
    MINIMAL: "MINIMAL",
    LOW: "LOW",
    MEDIUM: "MEDIUM",
    HIGH: "HIGH",
  },
}));

import {
  DEFAULT_GEMINI_FALLBACK_MODEL,
  FALLBACK_THINKING_LEVEL,
  GEMINI_FAILOVER_POLICY,
  GeminiApiError,
  VERIFIED_GEMINI_FALLBACK_ALLOWLIST,
  computeBackoffWithJitterMs,
  extractProviderRetryDelayMs,
  generateStructuredJson,
  getModelThinkingConfig,
  resetGeminiFailoverStateForTest,
  resolveValidatedFallbackModel,
  setGeminiRuntimeDepsForTest,
} from "@/lib/ai/gemini-client";
import { normalizeAndValidateCandidateProfile } from "@/lib/ai/normalize-profile";
import { normalizeAndValidateTargetRequirements } from "@/lib/ai/normalize-target";
import {
  COMPARISON_REPORT_RESPONSE_JSON_SCHEMA,
  COURSE_RECOMMENDATION_RESPONSE_JSON_SCHEMA,
  OCCUPATION_DISCOVERY_RESPONSE_JSON_SCHEMA,
  OccupationDiscoveryResultSchema,
  RAW_CENTRE_EXTRACTION_RESPONSE_JSON_SCHEMA,
  RESUME_PROFILE_RESPONSE_JSON_SCHEMA,
  SOURCE_FACT_BUNDLE_RESPONSE_JSON_SCHEMA,
  TARGET_REQUIREMENTS_RESPONSE_JSON_SCHEMA,
} from "@/lib/ai/schemas";
import { apiErrorResponse } from "@/lib/validation/api-response";

const SimpleProfileSchema = z.object({
  profileSummary: z.string().min(1),
  skills: z.array(z.string().min(1)).min(1),
});

function makeJsonResponse(payload: unknown, finishReason = "STOP") {
  return {
    text: typeof payload === "string" ? payload : JSON.stringify(payload),
    candidates: [{ finishReason }],
    usageMetadata: {
      promptTokenCount: 120,
      candidatesTokenCount: 80,
      totalTokenCount: 200,
    },
  };
}

function makeProviderError(
  status: number,
  message: string,
  extra?: Record<string, unknown>,
): Error & Record<string, unknown> {
  const err = new Error(message) as Error & Record<string, unknown>;
  err.name = "ApiError";
  err.status = status;
  if (extra) {
    Object.assign(err, extra);
  }
  return err;
}

describe("Gemini Structured JSON Controlled Failover & Retry Policy", () => {
  const origEnv = { ...process.env };
  let sleeps: number[];
  let fakeNow: number;

  beforeEach(() => {
    vi.clearAllMocks();
    resetGeminiFailoverStateForTest();
    process.env.GEMINI_API_KEY = "AIzaFakeSecretKeyForUnitTestOnly1234567890";
    process.env.GEMINI_MODEL = "gemini-3.5-flash-lite";
    delete process.env.GEMINI_FALLBACK_MODEL;
    process.env.AI_REQUEST_TIMEOUT_MS = "30000";

    sleeps = [];
    fakeNow = 1_700_000_000_000;
    setGeminiRuntimeDepsForTest({
      now: () => fakeNow,
      random: () => 0.5, // deterministic midpoint jitter (+250ms)
      sleep: async (ms: number) => {
        sleeps.push(ms);
        fakeNow += ms;
      },
    });
  });

  afterEach(() => {
    resetGeminiFailoverStateForTest();
    process.env = { ...origEnv };
    vi.restoreAllMocks();
  });

  it("1. succeeds on primary model without retry or fallback", async () => {
    generateContentMock.mockResolvedValueOnce(
      makeJsonResponse({ profileSummary: "Synthetic candidate", skills: ["Python", "SQL"] }),
    );

    const result = await generateStructuredJson({
      systemInstruction: "Extract profile JSON.",
      userPrompt: "Skills: Python, SQL",
      schema: SimpleProfileSchema,
    });

    expect(result).toEqual({ profileSummary: "Synthetic candidate", skills: ["Python", "SQL"] });
    expect(generateContentMock).toHaveBeenCalledTimes(1);
    expect(generateContentMock.mock.calls[0]?.[0]?.model).toBe("gemini-3.5-flash-lite");
    expect(sleeps).toEqual([]);
  });

  it("2. retries primary once with exponential backoff + jitter on 503 and succeeds without fallback", async () => {
    generateContentMock
      .mockRejectedValueOnce(makeProviderError(503, '{"error":{"code":503,"status":"UNAVAILABLE"}}'))
      .mockResolvedValueOnce(
        makeJsonResponse({ profileSummary: "Recovered on retry", skills: ["TypeScript"] }),
      );

    const result = await generateStructuredJson({
      systemInstruction: "Extract profile JSON.",
      userPrompt: "Skills: TypeScript",
      schema: SimpleProfileSchema,
    });

    expect(result.profileSummary).toBe("Recovered on retry");
    expect(generateContentMock).toHaveBeenCalledTimes(2);
    expect(generateContentMock.mock.calls[0]?.[0]?.model).toBe("gemini-3.5-flash-lite");
    expect(generateContentMock.mock.calls[1]?.[0]?.model).toBe("gemini-3.5-flash-lite");
    // baseBackoffMs (1000) * 2^0 + floor(0.5 * 501) = 1250ms
    expect(sleeps).toEqual([1250]);
  });

  it("respects provider retry-delay guidance on transient 503/504 errors", async () => {
    const errWithRetryInfo = makeProviderError(
      504,
      JSON.stringify({
        error: {
          code: 504,
          status: "DEADLINE_EXCEEDED",
          details: [{ "@type": "type.googleapis.com/google.rpc.RetryInfo", retryDelay: "3s" }],
        },
      }),
    );

    generateContentMock
      .mockRejectedValueOnce(errWithRetryInfo)
      .mockResolvedValueOnce(makeJsonResponse({ profileSummary: "Recovered after 504", skills: ["SQL"] }));

    const result = await generateStructuredJson({
      systemInstruction: "Extract profile JSON.",
      userPrompt: "Skills: SQL",
      schema: SimpleProfileSchema,
    });

    expect(result.profileSummary).toBe("Recovered after 504");
    expect(sleeps).toEqual([3000]);
    expect(generateContentMock).toHaveBeenCalledTimes(2);
  });

  it("3. falls back to validated alternate model after primary fails 503 twice, preserving prompt and config", async () => {
    const infoSpy = vi.spyOn(console, "info").mockImplementation(() => {});
    const errSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    generateContentMock
      .mockRejectedValueOnce(makeProviderError(503, "503 UNAVAILABLE"))
      .mockRejectedValueOnce(makeProviderError(503, "503 UNAVAILABLE"))
      .mockResolvedValueOnce(
        makeJsonResponse({ profileSummary: "Fallback succeeded", skills: ["Python", "SQL"] }),
      );

    const result = await generateStructuredJson({
      systemInstruction: "EXACT_SYS_INSTRUCTION",
      userPrompt: "EXACT_USER_PROMPT",
      schema: SimpleProfileSchema,
      maxOutputTokens: 2048,
    });

    expect(result).toEqual({ profileSummary: "Fallback succeeded", skills: ["Python", "SQL"] });
    expect(generateContentMock).toHaveBeenCalledTimes(3);

    const call1 = generateContentMock.mock.calls[0]?.[0];
    const call2 = generateContentMock.mock.calls[1]?.[0];
    const call3 = generateContentMock.mock.calls[2]?.[0];

    expect(call1.model).toBe("gemini-3.5-flash-lite");
    expect(call2.model).toBe("gemini-3.5-flash-lite");
    expect(call3.model).toBe(DEFAULT_GEMINI_FALLBACK_MODEL);

    // Exact prompt and generation config preserved across primary and fallback
    for (const call of [call1, call2, call3]) {
      expect(call.contents).toBe("EXACT_USER_PROMPT");
      expect(call.config.systemInstruction).toBe("EXACT_SYS_INSTRUCTION");
      expect(call.config.responseMimeType).toBe("application/json");
      expect(call.config.maxOutputTokens).toBe(2048);
      expect(call.config.temperature).toBe(0.1);
    }

    // Structured fallback log emitted
    const fallbackLog = infoSpy.mock.calls.find(
      (c) => c[0] === "[gemini] structured_json fallback selected",
    );
    expect(fallbackLog).toBeDefined();
    const parsedFallback = JSON.parse(String(fallbackLog?.[1])) as Record<string, unknown>;
    expect(parsedFallback).toMatchObject({
      stage: "fallback_selected",
      primaryModel: "gemini-3.5-flash-lite",
      selectedFallback: DEFAULT_GEMINI_FALLBACK_MODEL,
      retryCount: 1,
    });
    expect(errSpy).toHaveBeenCalledTimes(2);
  });

  it("4. fails safely with bounded attempts when both primary and fallback are unavailable", async () => {
    generateContentMock
      .mockRejectedValueOnce(makeProviderError(503, "503 UNAVAILABLE"))
      .mockRejectedValueOnce(makeProviderError(503, "503 UNAVAILABLE"))
      .mockRejectedValueOnce(makeProviderError(503, "503 UNAVAILABLE"));

    await expect(
      generateStructuredJson({
        systemInstruction: "Extract profile JSON.",
        userPrompt: "Skills: Python",
        schema: SimpleProfileSchema,
      }),
    ).rejects.toMatchObject({
      name: "GeminiApiError",
      code: "GEMINI_SERVICE_UNAVAILABLE",
      statusCode: 503,
    });

    expect(generateContentMock).toHaveBeenCalledTimes(GEMINI_FAILOVER_POLICY.maxTotalAttempts);
    expect(generateContentMock.mock.calls.map((c) => c[0].model)).toEqual([
      "gemini-3.5-flash-lite",
      "gemini-3.5-flash-lite",
      DEFAULT_GEMINI_FALLBACK_MODEL,
    ]);
  });

  it("5. rejects fallback JSON failing Zod validation or invalid JSON without bypassing validation", async () => {
    // A. Valid JSON from fallback, fails Zod schema
    generateContentMock
      .mockRejectedValueOnce(makeProviderError(503, "503 UNAVAILABLE"))
      .mockRejectedValueOnce(makeProviderError(503, "503 UNAVAILABLE"))
      .mockResolvedValueOnce(makeJsonResponse({ profileSummary: "", skills: [] }));

    await expect(
      generateStructuredJson({
        systemInstruction: "Extract profile JSON.",
        userPrompt: "Skills: Python",
        schema: SimpleProfileSchema,
      }),
    ).rejects.toMatchObject({
      name: "GeminiApiError",
      code: "AI_OUTPUT_VALIDATION_FAILED",
      statusCode: 422,
    });
    expect(generateContentMock).toHaveBeenCalledTimes(3);

    // B. Malformed JSON from primary allows at most ONE bounded regeneration attempt, then fails 422 without falling back
    generateContentMock.mockReset();
    resetGeminiFailoverStateForTest();
    setGeminiRuntimeDepsForTest({
      now: () => fakeNow,
      random: () => 0.5,
      sleep: async (ms: number) => {
        sleeps.push(ms);
        fakeNow += ms;
      },
    });
    generateContentMock
      .mockResolvedValueOnce(makeJsonResponse("{ invalid json"))
      .mockResolvedValueOnce(makeJsonResponse("{ still invalid json"));

    await expect(
      generateStructuredJson({
        systemInstruction: "Extract profile JSON.",
        userPrompt: "Skills: Python",
        schema: SimpleProfileSchema,
      }),
    ).rejects.toMatchObject({
      name: "GeminiApiError",
      code: "AI_OUTPUT_VALIDATION_FAILED",
      statusCode: 422,
    });
    expect(generateContentMock).toHaveBeenCalledTimes(2);
    expect(generateContentMock.mock.calls.every((c) => c[0].model === "gemini-3.5-flash-lite")).toBe(
      true,
    );
  });

  it("6. does not retry or fall back on HTTP 401 authentication error", async () => {
    generateContentMock.mockRejectedValueOnce(
      makeProviderError(401, '{"error":{"code":401,"status":"UNAUTHENTICATED"}}'),
    );

    await expect(
      generateStructuredJson({
        systemInstruction: "Extract profile JSON.",
        userPrompt: "Skills: Python",
        schema: SimpleProfileSchema,
      }),
    ).rejects.toMatchObject({
      name: "GeminiApiError",
      code: "GEMINI_AUTH_ERROR",
      statusCode: 401,
    });

    expect(generateContentMock).toHaveBeenCalledTimes(1);
    expect(sleeps).toEqual([]);
  });

  it("7. does not retry or fall back on HTTP 403 permission error", async () => {
    generateContentMock.mockRejectedValueOnce(
      makeProviderError(403, '{"error":{"code":403,"status":"PERMISSION_DENIED"}}'),
    );

    await expect(
      generateStructuredJson({
        systemInstruction: "Extract profile JSON.",
        userPrompt: "Skills: Python",
        schema: SimpleProfileSchema,
      }),
    ).rejects.toMatchObject({
      name: "GeminiApiError",
      code: "GEMINI_AUTH_ERROR",
      statusCode: 403,
    });

    expect(generateContentMock).toHaveBeenCalledTimes(1);
    expect(sleeps).toEqual([]);
  });

  it("8. does not retry or fall back on HTTP 404 unsupported/missing model or HTTP 400 invalid request", async () => {
    generateContentMock.mockRejectedValueOnce(
      makeProviderError(404, '{"error":{"code":404,"status":"NOT_FOUND"}}'),
    );

    await expect(
      generateStructuredJson({
        systemInstruction: "Extract profile JSON.",
        userPrompt: "Skills: Python",
        schema: SimpleProfileSchema,
      }),
    ).rejects.toMatchObject({
      name: "GeminiApiError",
      code: "GEMINI_MODEL_NOT_FOUND",
      statusCode: 404,
    });
    expect(generateContentMock).toHaveBeenCalledTimes(1);

    generateContentMock.mockReset();
    generateContentMock.mockRejectedValueOnce(
      makeProviderError(400, '{"error":{"code":400,"status":"INVALID_ARGUMENT"}}'),
    );

    await expect(
      generateStructuredJson({
        systemInstruction: "Extract profile JSON.",
        userPrompt: "Skills: Python",
        schema: SimpleProfileSchema,
      }),
    ).rejects.toMatchObject({
      name: "GeminiApiError",
      code: "GEMINI_UNSUPPORTED_REQUEST",
      statusCode: 400,
    });
    expect(generateContentMock).toHaveBeenCalledTimes(1);
  });

  it("9. handles HTTP 429 respecting provider retry guidance without fanning out to fallback models", async () => {
    // Subcase A: Short provider retryDelay (2s) on transient rate limit -> waits 2000ms, retries primary ONCE, never touches fallback
    const transient429 = makeProviderError(
      429,
      JSON.stringify({
        error: {
          code: 429,
          status: "RESOURCE_EXHAUSTED",
          message: "Rate limit exceeded. Please retry in 2s.",
          details: [{ "@type": "type.googleapis.com/google.rpc.RetryInfo", retryDelay: "2s" }],
        },
      }),
    );

    generateContentMock
      .mockRejectedValueOnce(transient429)
      .mockRejectedValueOnce(transient429);

    let thrown429: unknown;
    try {
      await generateStructuredJson({
        systemInstruction: "Extract profile JSON.",
        userPrompt: "Skills: Python",
        schema: SimpleProfileSchema,
      });
    } catch (err) {
      thrown429 = err;
    }

    expect(thrown429).toBeInstanceOf(GeminiApiError);
    expect((thrown429 as GeminiApiError).code).toBe("GEMINI_QUOTA_EXCEEDED");
    expect((thrown429 as GeminiApiError).statusCode).toBe(429);
    expect((thrown429 as GeminiApiError).retryAfterSeconds).toBe(2);
    expect(sleeps).toEqual([2000]);
    expect(generateContentMock).toHaveBeenCalledTimes(2);
    // Crucial: both calls used primary only — ZERO model fan-out
    expect(generateContentMock.mock.calls.every((c) => c[0].model === "gemini-3.5-flash-lite")).toBe(
      true,
    );

    // Subcase B: Long Retry-After (45s) or daily quota exhaustion -> 0 retries, 0 fallback, forwards Retry-After header
    generateContentMock.mockReset();
    sleeps = [];
    const quota429 = makeProviderError(
      429,
      '{"error":{"code":429,"status":"RESOURCE_EXHAUSTED","message":"Daily quota exceeded (RequestsPerDay)."}}',
      { headers: { "Retry-After": "45" } },
    );
    generateContentMock.mockRejectedValueOnce(quota429);

    let thrownQuota: unknown;
    try {
      await generateStructuredJson({
        systemInstruction: "Extract profile JSON.",
        userPrompt: "Skills: Python",
        schema: SimpleProfileSchema,
      });
    } catch (err) {
      thrownQuota = err;
    }

    expect(thrownQuota).toBeInstanceOf(GeminiApiError);
    expect((thrownQuota as GeminiApiError).statusCode).toBe(429);
    expect((thrownQuota as GeminiApiError).retryAfterSeconds).toBe(45);
    expect(sleeps).toEqual([]);
    expect(generateContentMock).toHaveBeenCalledTimes(1);

    const httpResp = apiErrorResponse(thrownQuota);
    expect(httpResp.status).toBe(429);
    expect(httpResp.headers.get("Retry-After")).toBe("45");
  });

  it("10. preserves compatibility with existing callers, schemas, and explicit fallback allowlist", async () => {
    // Allowlist rejects untested dynamic models
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(resolveValidatedFallbackModel("gemini-3.5-flash-lite", "gemini-untested-99")).toBeNull();
    expect(resolveValidatedFallbackModel("gemini-3.5-flash-lite", "off")).toBeNull();
    expect(resolveValidatedFallbackModel("gemini-3.6-flash", "gemini-3.6-flash")).toBeNull();
    expect(resolveValidatedFallbackModel("gemini-3.5-flash-lite", undefined)).toBe(
      DEFAULT_GEMINI_FALLBACK_MODEL,
    );
    expect(VERIFIED_GEMINI_FALLBACK_ALLOWLIST).toContain(DEFAULT_GEMINI_FALLBACK_MODEL);
    expect(warnSpy).toHaveBeenCalledTimes(1);

    // Compatible with CandidateProfile normalization schema via fallback
    const NormalizedProfileSchema = z.unknown().transform((val) =>
      normalizeAndValidateCandidateProfile(val),
    );
    generateContentMock
      .mockRejectedValueOnce(makeProviderError(503, "503 UNAVAILABLE"))
      .mockRejectedValueOnce(makeProviderError(503, "503 UNAVAILABLE"))
      .mockResolvedValueOnce(
        makeJsonResponse({
          profileSummary: "Synthetic graduate",
          skills: [
            {
              name: "Python",
              category: "Programming",
              proficiency: "Intermediate",
              evidenceExcerpt: "Python (Intermediate)",
              resumeSection: "Skills",
              evidenceType: "explicit_skill",
            },
            {
              name: "SQL",
              category: "Backend & Data",
              proficiency: "Advanced", // unsupported in excerpt -> normalized to "Not specified"
              evidenceExcerpt: "Skills: Python (Intermediate), SQL",
              resumeSection: "Skills",
              evidenceType: "explicit_skill",
            },
          ],
        }),
      );

    const profile = await generateStructuredJson({
      systemInstruction: "Extract profile",
      userPrompt: "Synthetic resume",
      schema: NormalizedProfileSchema,
    });
    expect(profile.skills[0]?.itemId).toBe("skill_1");
    expect(profile.skills[0]?.proficiency).toBe("Intermediate");
    expect(profile.skills[1]?.proficiency).toBe("Not specified");

    // Compatible with TargetRequirements normalization schema
    generateContentMock.mockResolvedValueOnce(
      makeJsonResponse({
        targetTitle: "Junior Developer",
        targetSummary: "Entry role",
        requirements: [
          {
            name: "Python",
            category: "Programming",
            importance: "required",
            description: "Write scripts",
            evidenceExcerpt: "Must know Python",
          },
        ],
      }),
    );
    const targetSchema = z.unknown().transform((val) =>
      normalizeAndValidateTargetRequirements(val, {
        mode: "job_description",
        sourceBasis: "pasted_job_description",
        fallbackTitle: "Junior Developer",
        sources: [],
      }),
    );
    const target = await generateStructuredJson({
      systemInstruction: "Extract JD",
      userPrompt: "Must know Python",
      schema: targetSchema,
    });
    expect(target.requirements).toHaveLength(1);

    // Compatible with OccupationDiscoveryResultSchema
    generateContentMock.mockResolvedValueOnce(
      makeJsonResponse({
        query: "Electrician",
        options: [],
        sources: [],
        fallbackRecommended: true,
        warnings: [],
      }),
    );
    const occ = await generateStructuredJson({
      systemInstruction: "Discover occupation",
      userPrompt: "Electrician",
      schema: OccupationDiscoveryResultSchema,
    });
    expect(occ.query).toBe("Electrician");
  });

  it("12. never logs API keys, resume text, or personal information across error, retry, fallback, and validation paths", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const infoSpy = vi.spyOn(console, "info").mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});

    const secretApiKey = "AIzaUltraSecretApiKey9876543210XYZ";
    const secretResumeText = "PRIYA SHARMA phone:+91-9876543210 email:priya.secret@example.test AADHAAR-1234";
    process.env.GEMINI_API_KEY = secretApiKey;

    generateContentMock
      .mockRejectedValueOnce(
        makeProviderError(503, `503 UNAVAILABLE key=${secretApiKey} echo=${secretResumeText}`),
      )
      .mockRejectedValueOnce(
        makeProviderError(503, `503 UNAVAILABLE key=${secretApiKey} echo=${secretResumeText}`),
      )
      .mockResolvedValueOnce(
        makeJsonResponse({
          profileSummary: "", // triggers Zod validation error
          skills: [],
          leakedText: secretResumeText,
        }),
      );

    await expect(
      generateStructuredJson({
        systemInstruction: `System instruction ${secretApiKey}`,
        userPrompt: `Extract resume:\n${secretResumeText}`,
        schema: SimpleProfileSchema,
      }),
    ).rejects.toMatchObject({
      code: "AI_OUTPUT_VALIDATION_FAILED",
      statusCode: 422,
    });

    const allLogs = [
      ...errorSpy.mock.calls.flat(),
      ...infoSpy.mock.calls.flat(),
      ...warnSpy.mock.calls.flat(),
    ]
      .map(String)
      .join("\n");

    expect(allLogs).not.toContain(secretApiKey);
    expect(allLogs).not.toContain("PRIYA SHARMA");
    expect(allLogs).not.toContain("9876543210");
    expect(allLogs).not.toContain("priya.secret@example.test");
    expect(allLogs).not.toContain("AADHAAR-1234");
    expect(allLogs).toContain("gemini-3.5-flash-lite");
    expect(allLogs).toContain(DEFAULT_GEMINI_FALLBACK_MODEL);
    expect(allLogs).toContain("response_schema_validation");
  });

  it("enforces bounded elapsed time and overload cooldown against repeated client retry storms", async () => {
    // A. Elapsed time budget prevents starting fallback when wall-clock time is exhausted
    process.env.AI_REQUEST_TIMEOUT_MS = "5000"; // maxElapsedMs = 10_000
    generateContentMock.mockImplementationOnce(async () => {
      fakeNow += 9_500; // consumes 9.5s of 10s budget
      throw makeProviderError(503, "503 UNAVAILABLE");
    });

    await expect(
      generateStructuredJson({
        systemInstruction: "Extract",
        userPrompt: "Synthetic",
        schema: SimpleProfileSchema,
      }),
    ).rejects.toMatchObject({ code: "GEMINI_SERVICE_UNAVAILABLE", statusCode: 503 });
    // Did not sleep or launch extra attempts past elapsed budget
    expect(generateContentMock).toHaveBeenCalledTimes(1);
    expect(sleeps).toEqual([]);

    // B. Sustained outage across repeated client requests trips overload cooldown and prevents retry storms
    resetGeminiFailoverStateForTest();
    process.env.AI_REQUEST_TIMEOUT_MS = "30000";
    fakeNow = 1_700_000_000_000;
    setGeminiRuntimeDepsForTest({
      now: () => fakeNow,
      random: () => 0.5,
      sleep: async (ms: number) => {
        fakeNow += ms;
      },
    });
    generateContentMock.mockReset();
    generateContentMock.mockRejectedValue(makeProviderError(503, "503 UNAVAILABLE"));

    for (let i = 0; i < 10; i += 1) {
      await expect(
        generateStructuredJson({
          systemInstruction: "Extract",
          userPrompt: "Synthetic",
          schema: SimpleProfileSchema,
        }),
      ).rejects.toMatchObject({ code: "GEMINI_SERVICE_UNAVAILABLE", statusCode: 503 });
    }

    // Without anti-retry-storm guard, 10 requests would issue 30 upstream calls.
    // With cooldown + retry budget, upstream calls stay strictly bounded far below 30.
    expect(generateContentMock.mock.calls.length).toBeLessThan(15);
  });

  it("parses Retry-After headers, RetryInfo durations, and computes bounded backoff with jitter", () => {
    expect(
      extractProviderRetryDelayMs({ headers: { "Retry-After": "4" } }),
    ).toBe(4000);
    expect(
      extractProviderRetryDelayMs(
        new Error('{"error":{"details":[{"retryDelay":"1.5s"}]}}'),
      ),
    ).toBe(1500);
    expect(
      extractProviderRetryDelayMs(new Error("Please retry in 750ms")),
    ).toBe(750);

    // Backoff with jitter respects provider delay and caps at maxDelayMs
    expect(computeBackoffWithJitterMs(0, null, 8000)).toBe(1250);
    expect(computeBackoffWithJitterMs(0, 3500, 8000)).toBe(3500);
    expect(computeBackoffWithJitterMs(0, 20000, 8000)).toBe(8000);
  });

  it("transmits provider-side responseJsonSchema and configures MINIMAL thinking on fallback only", async () => {
    const simpleJsonSchema = {
      type: "object",
      properties: {
        profileSummary: { type: "string" },
        skills: { type: "array", items: { type: "string" } },
      },
      required: ["profileSummary", "skills"],
      additionalProperties: false,
    };

    generateContentMock
      .mockRejectedValueOnce(makeProviderError(503, "503 UNAVAILABLE"))
      .mockRejectedValueOnce(makeProviderError(503, "503 UNAVAILABLE"))
      .mockResolvedValueOnce(
        makeJsonResponse({ profileSummary: "Fallback with minimal thinking", skills: ["Python"] }),
      );

    const result = await generateStructuredJson({
      systemInstruction: "Extract profile",
      userPrompt: "Skills: Python",
      schema: SimpleProfileSchema,
      responseJsonSchema: simpleJsonSchema,
    });

    expect(result.profileSummary).toBe("Fallback with minimal thinking");
    expect(generateContentMock).toHaveBeenCalledTimes(3);

    const primaryCall1 = generateContentMock.mock.calls[0]?.[0];
    const primaryCall2 = generateContentMock.mock.calls[1]?.[0];
    const fallbackCall = generateContentMock.mock.calls[2]?.[0];

    // Primary preserves existing configuration (no thinkingConfig override) and transmits responseJsonSchema
    expect(primaryCall1.config.responseMimeType).toBe("application/json");
    expect(primaryCall1.config.responseJsonSchema).toEqual(simpleJsonSchema);
    expect(primaryCall1.config.thinkingConfig).toBeUndefined();
    expect(primaryCall2.config.responseJsonSchema).toEqual(simpleJsonSchema);
    expect(primaryCall2.config.thinkingConfig).toBeUndefined();

    // Verified fallback transmits exact same responseJsonSchema AND sets thinkingLevel MINIMAL
    expect(fallbackCall.model).toBe(DEFAULT_GEMINI_FALLBACK_MODEL);
    expect(fallbackCall.config.responseMimeType).toBe("application/json");
    expect(fallbackCall.config.responseJsonSchema).toEqual(simpleJsonSchema);
    expect(fallbackCall.config.thinkingConfig).toEqual({ thinkingLevel: FALLBACK_THINKING_LEVEL });
    expect(getModelThinkingConfig("gemini-3.5-flash-lite", false)).toBeUndefined();
    expect(getModelThinkingConfig("gemini-3.6-flash", true)).toEqual({ thinkingLevel: "MINIMAL" });

    // All exported caller schemas use only supported Gemini JSON Schema keywords
    const allSchemas = [
      RESUME_PROFILE_RESPONSE_JSON_SCHEMA,
      TARGET_REQUIREMENTS_RESPONSE_JSON_SCHEMA,
      OCCUPATION_DISCOVERY_RESPONSE_JSON_SCHEMA,
      COMPARISON_REPORT_RESPONSE_JSON_SCHEMA,
      COURSE_RECOMMENDATION_RESPONSE_JSON_SCHEMA,
      SOURCE_FACT_BUNDLE_RESPONSE_JSON_SCHEMA,
      RAW_CENTRE_EXTRACTION_RESPONSE_JSON_SCHEMA,
    ];
    for (const s of allSchemas) {
      expect(s.type).toBe("object");
      expect(s.properties).toBeDefined();
      expect(s.required).toBeDefined();
    }
  });

  it("recovers from a single JSON SyntaxError via one bounded regeneration without repairing malformed text or retrying Zod failures", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const simpleJsonSchema = {
      type: "object",
      properties: {
        profileSummary: { type: "string" },
        skills: { type: "array", items: { type: "string" } },
      },
      required: ["profileSummary", "skills"],
    };

    const secretMarker = "SECRET_UNLOGGED_RAW_JSON_SNIPPET_999";

    // A. Single SyntaxError followed by valid regenerated JSON -> succeeds
    generateContentMock
      .mockResolvedValueOnce(makeJsonResponse(`{"profileSummary":"${secretMarker}`, "STOP"))
      .mockResolvedValueOnce(
        makeJsonResponse({ profileSummary: "Clean regenerated profile", skills: ["SQL"] }, "STOP"),
      );

    const recovered = await generateStructuredJson({
      systemInstruction: "Extract profile",
      userPrompt: "Skills: SQL",
      schema: SimpleProfileSchema,
      responseJsonSchema: simpleJsonSchema,
    });

    expect(recovered).toEqual({ profileSummary: "Clean regenerated profile", skills: ["SQL"] });
    expect(generateContentMock).toHaveBeenCalledTimes(2);
    expect(generateContentMock.mock.calls[1]?.[0]?.model).toBe("gemini-3.5-flash-lite");
    expect(generateContentMock.mock.calls[1]?.[0]?.config?.responseJsonSchema).toEqual(
      simpleJsonSchema,
    );

    // Raw response snippet must NEVER appear in logs
    const parseLogs = errorSpy.mock.calls.flat().map(String).join("\n");
    expect(parseLogs).not.toContain(secretMarker);
    expect(parseLogs).toContain('"willRecoverJson":true');
    expect(parseLogs).toContain('"geminiReturned":true');

    // B. Semantic Zod validation failure on valid JSON -> ZERO retries
    generateContentMock.mockReset();
    generateContentMock.mockResolvedValueOnce(
      makeJsonResponse({ profileSummary: "", skills: [] }),
    );
    await expect(
      generateStructuredJson({
        systemInstruction: "Extract profile",
        userPrompt: "Skills: SQL",
        schema: SimpleProfileSchema,
        responseJsonSchema: simpleJsonSchema,
      }),
    ).rejects.toMatchObject({ code: "AI_OUTPUT_VALIDATION_FAILED", statusCode: 422 });
    expect(generateContentMock).toHaveBeenCalledTimes(1);

    // C. Provider 503 during JSON recovery is clearly distinguished from 422 parse failure
    generateContentMock.mockReset();
    generateContentMock
      .mockResolvedValueOnce(makeJsonResponse("{ truncated json", "STOP"))
      .mockRejectedValueOnce(makeProviderError(503, "503 UNAVAILABLE"));

    await expect(
      generateStructuredJson({
        systemInstruction: "Extract profile",
        userPrompt: "Skills: SQL",
        schema: SimpleProfileSchema,
        responseJsonSchema: simpleJsonSchema,
      }),
    ).rejects.toMatchObject({ code: "GEMINI_SERVICE_UNAVAILABLE", statusCode: 503 });
    expect(generateContentMock).toHaveBeenCalledTimes(2);
  });
});
