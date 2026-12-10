import { GoogleGenAI, ThinkingLevel, type GenerateContentConfig } from "@google/genai";
import { z } from "zod";
import { getServerEnv, requireGeminiConfig } from "@/lib/env";
import type { SourceRef } from "@/lib/ai/schemas";
import { classifyPublisherDomain } from "@/lib/source-verification/policy";

export interface GroundedSearchOutput {
  text: string;
  sources: SourceRef[];
  webSearchQueries?: string[];
  resolvedUrlMap?: Record<string, string>;
  urlRetrievalStatuses?: Record<string, string>;
}

async function resolveGroundingRedirectUrl(uri: string): Promise<string> {
  if (!uri.includes("vertexaisearch.cloud.google.com/grounding-api-redirect")) {
    return uri;
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4000);
  try {
    const res = await fetch(uri, {
      method: "HEAD",
      redirect: "follow",
      signal: controller.signal,
    });
    if (res.url && /^https?:\/\//i.test(res.url) && !res.url.includes("vertexaisearch.cloud.google.com")) {
      return res.url;
    }
    const location = res.headers.get("location");
    if (location && /^https?:\/\//i.test(location)) {
      return location;
    }
    return uri;
  } catch {
    return uri;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Explicit allowlist of alternate Gemini models empirically verified against the
 * project's Gemini Developer API via `ai.models.list()`, minimal text generation,
 * and structured JSON + Zod validation (2026-12-07).
 *
 * Verified eligible fallback:
 * - `gemini-3.6-flash` (Free Tier & Paid Standard eligible; 200 OK text & structured JSON + Zod)
 *
 * Excluded from allowlist (not validated for production failover):
 * - `gemini-3.1-flash-lite`, `gemini-3.1-flash-lite-preview`, `gemini-3.7-flash`, `gemini-4-hydrogen` (HTTP 503)
 * - `gemini-3.5-flash`, `gemini-3.8-flash`, `gemini-3-flash-preview` (HTTP 503 / timeout)
 * - `gemini-2.5-flash-lite`, `gemini-2.5-flash` (HTTP 404 unavailable to new users)
 *
 * Never add untested models here without controlled live verification.
 */
export const VERIFIED_GEMINI_FALLBACK_ALLOWLIST = ["gemini-3.6-flash"] as const;
export const DEFAULT_GEMINI_FALLBACK_MODEL = "gemini-3.6-flash" as const;
export const FALLBACK_THINKING_LEVEL: ThinkingLevel =
  ThinkingLevel?.MINIMAL ?? ("MINIMAL" as ThinkingLevel);

export const GEMINI_FAILOVER_POLICY = {
  maxPrimaryAttempts: 2,
  maxFallbackAttempts: 1,
  maxTotalAttempts: 3,
  maxJsonSyntaxRetries: 1,
  baseBackoffMs: 1_000,
  maxJitterMs: 500,
  maxRetryDelayMs: 8_000,
  max429RetryDelayMs: 5_000,
  maxElapsedMsCap: 60_000,
  minAttemptBudgetMs: 1_500,
  retryBudgetWindowMs: 60_000,
  maxExtraAttemptsPerWindow: 12,
  overloadFailureThreshold: 4,
  overloadWindowMs: 30_000,
  overloadCooldownMs: 15_000,
} as const;

export function getModelThinkingConfig(
  targetModel: string,
  isFallbackAttempt: boolean,
): GenerateContentConfig["thinkingConfig"] | undefined {
  if (isFallbackAttempt && targetModel === DEFAULT_GEMINI_FALLBACK_MODEL) {
    return { thinkingLevel: FALLBACK_THINKING_LEVEL };
  }
  return undefined;
}

interface GeminiRuntimeDeps {
  sleep: (ms: number) => Promise<void>;
  now: () => number;
  random: () => number;
}

const defaultRuntimeDeps: GeminiRuntimeDeps = {
  sleep: (ms: number) => new Promise((resolve) => setTimeout(resolve, ms)),
  now: () => Date.now(),
  random: () => Math.random(),
};

let runtimeDeps: GeminiRuntimeDeps = { ...defaultRuntimeDeps };

interface ModelTransientState {
  consecutiveFailures: number;
  lastFailureAt: number;
  cooldownUntil: number;
}

const modelTransientStates = new Map<string, ModelTransientState>();
let extraAttemptTimestamps: number[] = [];

export function resetGeminiFailoverStateForTest(): void {
  modelTransientStates.clear();
  extraAttemptTimestamps = [];
  runtimeDeps = { ...defaultRuntimeDeps };
}

export function setGeminiRuntimeDepsForTest(overrides: Partial<GeminiRuntimeDeps>): void {
  runtimeDeps = { ...runtimeDeps, ...overrides };
}

function pruneRetryBudget(nowMs: number): void {
  const cutoff = nowMs - GEMINI_FAILOVER_POLICY.retryBudgetWindowMs;
  extraAttemptTimestamps = extraAttemptTimestamps.filter((ts) => ts > cutoff);
}

function hasRetryBudget(nowMs: number): boolean {
  pruneRetryBudget(nowMs);
  return extraAttemptTimestamps.length < GEMINI_FAILOVER_POLICY.maxExtraAttemptsPerWindow;
}

function consumeRetryBudget(nowMs: number): boolean {
  pruneRetryBudget(nowMs);
  if (extraAttemptTimestamps.length >= GEMINI_FAILOVER_POLICY.maxExtraAttemptsPerWindow) {
    return false;
  }
  extraAttemptTimestamps.push(nowMs);
  return true;
}

function getModelCooldownRemainingMs(model: string, nowMs: number): number {
  const state = modelTransientStates.get(model);
  if (!state) return 0;
  if (state.cooldownUntil <= nowMs) {
    if (nowMs - state.lastFailureAt > GEMINI_FAILOVER_POLICY.overloadWindowMs) {
      modelTransientStates.delete(model);
    }
    return 0;
  }
  return state.cooldownUntil - nowMs;
}

function recordModelSuccess(model: string): void {
  modelTransientStates.delete(model);
}

function recordModelTransientFailure(model: string, nowMs: number): void {
  const existing = modelTransientStates.get(model);
  const withinWindow =
    existing !== undefined && nowMs - existing.lastFailureAt <= GEMINI_FAILOVER_POLICY.overloadWindowMs;
  const consecutiveFailures = withinWindow ? existing.consecutiveFailures + 1 : 1;
  const cooldownUntil =
    consecutiveFailures >= GEMINI_FAILOVER_POLICY.overloadFailureThreshold
      ? nowMs + GEMINI_FAILOVER_POLICY.overloadCooldownMs
      : 0;
  modelTransientStates.set(model, {
    consecutiveFailures,
    lastFailureAt: nowMs,
    cooldownUntil,
  });
}

export function resolveValidatedFallbackModel(
  primaryModel: string,
  configuredFallback?: string,
): string | null {
  const trimmed = configuredFallback?.trim();
  if (trimmed && /^(none|off|disabled)$/i.test(trimmed)) {
    return null;
  }

  const candidate = trimmed || DEFAULT_GEMINI_FALLBACK_MODEL;
  if (candidate === primaryModel) {
    return null;
  }

  const allowlist: readonly string[] = VERIFIED_GEMINI_FALLBACK_ALLOWLIST;
  if (!allowlist.includes(candidate)) {
    console.warn(
      "[gemini] fallback model ignored (not in verified allowlist)",
      JSON.stringify({
        stage: "fallback_config",
        primaryModel,
        configuredFallback: candidate,
        allowlist,
      }),
    );
    return null;
  }

  return candidate;
}

export class GeminiApiError extends Error {
  readonly statusCode: number;
  readonly code: string;
  readonly retryAfterSeconds?: number;

  constructor(
    code: string,
    message: string,
    statusCode = 502,
    options?: { retryAfterSeconds?: number },
  ) {
    super(message);
    this.name = "GeminiApiError";
    this.code = code;
    this.statusCode = statusCode;
    this.retryAfterSeconds = options?.retryAfterSeconds;
  }
}

function extractProviderStatus(err: unknown): number | null {
  if (err && typeof err === "object") {
    const rec = err as Record<string, unknown>;
    if (typeof rec.status === "number") return rec.status;
    if (typeof rec.statusCode === "number") return rec.statusCode;
  }
  return null;
}

function parseDurationStringMs(raw: unknown): number | null {
  if (typeof raw === "number" && Number.isFinite(raw) && raw >= 0) {
    return Math.ceil(raw * 1000);
  }
  if (typeof raw === "string") {
    const trimmed = raw.trim();
    const match = trimmed.match(/^(\d+(?:\.\d+)?)\s*(ms|s)?$/i);
    if (match) {
      const val = Number(match[1]);
      if (!Number.isFinite(val) || val < 0) return null;
      const unit = (match[2] || "s").toLowerCase();
      return Math.ceil(unit === "ms" ? val : val * 1000);
    }
    return null;
  }
  if (raw && typeof raw === "object") {
    const rec = raw as Record<string, unknown>;
    const seconds = Number(rec.seconds ?? 0);
    const nanos = Number(rec.nanos ?? 0);
    if (Number.isFinite(seconds) && Number.isFinite(nanos) && (seconds > 0 || nanos > 0)) {
      return Math.ceil(seconds * 1000 + nanos / 1_000_000);
    }
  }
  return null;
}

function getHeaderValue(headers: unknown, name: string): string | null {
  if (!headers || typeof headers !== "object") return null;
  const target = name.toLowerCase();
  if (typeof (headers as { get?: unknown }).get === "function") {
    const val = (headers as { get: (k: string) => string | null }).get(name);
    return typeof val === "string" ? val : null;
  }
  for (const [k, v] of Object.entries(headers as Record<string, unknown>)) {
    if (k.toLowerCase() === target && typeof v === "string") {
      return v;
    }
  }
  return null;
}

function parseRetryAfterHeaderMs(rawHeader: string, nowMs: number): number | null {
  const trimmed = rawHeader.trim();
  if (!trimmed) return null;
  if (/^\d+(?:\.\d+)?$/.test(trimmed)) {
    const seconds = Number(trimmed);
    return Number.isFinite(seconds) && seconds >= 0 ? Math.ceil(seconds * 1000) : null;
  }
  const dateMs = Date.parse(trimmed);
  if (!Number.isNaN(dateMs)) {
    return Math.max(0, Math.ceil(dateMs - nowMs));
  }
  return null;
}

function extractRetryDelayFromDetails(details: unknown): number | null {
  if (!Array.isArray(details)) return null;
  for (const item of details) {
    if (!item || typeof item !== "object") continue;
    const rec = item as Record<string, unknown>;
    if (rec.retryDelay !== undefined) {
      const parsed = parseDurationStringMs(rec.retryDelay);
      if (parsed !== null) return parsed;
    }
  }
  return null;
}

export function extractProviderRetryDelayMs(err: unknown): number | null {
  const nowMs = runtimeDeps.now();
  if (err && typeof err === "object") {
    const rec = err as Record<string, unknown>;

    // 1. Direct retryAfterMs / retryDelay properties
    if (typeof rec.retryAfterMs === "number" && Number.isFinite(rec.retryAfterMs) && rec.retryAfterMs >= 0) {
      return Math.ceil(rec.retryAfterMs);
    }
    if (rec.retryDelay !== undefined) {
      const parsed = parseDurationStringMs(rec.retryDelay);
      if (parsed !== null) return parsed;
    }

    // 2. HTTP Retry-After header on error or response
    const headerSources = [
      rec.headers,
      rec.response && typeof rec.response === "object"
        ? (rec.response as Record<string, unknown>).headers
        : null,
    ];
    for (const hdrs of headerSources) {
      const rawRetryAfter = getHeaderValue(hdrs, "retry-after");
      if (rawRetryAfter) {
        const parsed = parseRetryAfterHeaderMs(rawRetryAfter, nowMs);
        if (parsed !== null) return parsed;
      }
    }

    // 3. Google RPC details array on error object
    const fromDetails = extractRetryDelayFromDetails(rec.details);
    if (fromDetails !== null) return fromDetails;
  }

  // 4. Structured JSON or explicit retry text inside error message
  const msg = err instanceof Error ? err.message : typeof err === "string" ? err : "";
  if (msg) {
    const jsonStart = msg.indexOf("{");
    if (jsonStart !== -1) {
      try {
        const parsed = JSON.parse(msg.slice(jsonStart)) as {
          error?: { details?: unknown };
          details?: unknown;
        };
        const fromJson = extractRetryDelayFromDetails(parsed.error?.details ?? parsed.details);
        if (fromJson !== null) return fromJson;
      } catch {
        // Not valid JSON payload; fall through to targeted regex parsing
      }
    }

    const retryDelayJsonMatch = msg.match(/"retryDelay"\s*:\s*"(\d+(?:\.\d+)?)(ms|s)"/i);
    if (retryDelayJsonMatch && retryDelayJsonMatch[1] && retryDelayJsonMatch[2]) {
      const val = Number(retryDelayJsonMatch[1]);
      if (Number.isFinite(val) && val >= 0) {
        return Math.ceil(retryDelayJsonMatch[2].toLowerCase() === "ms" ? val : val * 1000);
      }
    }

    const retryPhraseMatch = msg.match(
      /retry\s+(?:in|after)\s+(\d+(?:\.\d+)?)\s*(ms|milliseconds?|s|sec|seconds?)\b/i,
    );
    if (retryPhraseMatch && retryPhraseMatch[1] && retryPhraseMatch[2]) {
      const val = Number(retryPhraseMatch[1]);
      if (Number.isFinite(val) && val >= 0) {
        const unit = retryPhraseMatch[2].toLowerCase();
        return Math.ceil(unit.startsWith("ms") || unit.startsWith("milli") ? val : val * 1000);
      }
    }
  }

  return null;
}

function isHardQuotaExhaustedMessage(lowerMsg: string): boolean {
  return (
    lowerMsg.includes("limit: 0") ||
    lowerMsg.includes("perday") ||
    lowerMsg.includes("per_day") ||
    lowerMsg.includes("requestsperday") ||
    lowerMsg.includes("daily quota") ||
    lowerMsg.includes("daily limit") ||
    lowerMsg.includes("billing") ||
    lowerMsg.includes("plan and billing")
  );
}

export function computeBackoffWithJitterMs(
  attemptIndex: number,
  providerRetryDelayMs: number | null,
  maxDelayMs: number = GEMINI_FAILOVER_POLICY.maxRetryDelayMs,
): number {
  const exponentialMs = GEMINI_FAILOVER_POLICY.baseBackoffMs * Math.pow(2, attemptIndex);
  const jitterMs = Math.floor(runtimeDeps.random() * (GEMINI_FAILOVER_POLICY.maxJitterMs + 1));
  const computedMs = exponentialMs + jitterMs;
  const effectiveMs =
    providerRetryDelayMs !== null && providerRetryDelayMs > 0
      ? Math.max(computedMs, providerRetryDelayMs)
      : computedMs;
  return Math.min(effectiveMs, maxDelayMs);
}

interface ClassifiedProviderError {
  retryableTransient: boolean;
  fallbackAllowed: boolean;
  isRateLimit429: boolean;
  hardQuotaExhausted: boolean;
  providerRetryDelayMs: number | null;
  providerStatus: number | null;
  mapped: GeminiApiError;
}

function classifyProviderError(
  err: unknown,
  context: "structured" | "grounded_search" | "url_context" = "structured",
): ClassifiedProviderError {
  const errName = err instanceof Error ? err.name : "";
  const msg = err instanceof Error ? err.message : String(err);
  const lower = msg.toLowerCase();
  const providerStatus = extractProviderStatus(err);
  const providerRetryDelayMs = extractProviderRetryDelayMs(err);
  const retryAfterSeconds =
    providerRetryDelayMs !== null && providerRetryDelayMs > 0
      ? Math.ceil(providerRetryDelayMs / 1000)
      : undefined;

  if (
    errName === "AbortError" ||
    (providerStatus === null && (lower.includes("aborted") || lower.includes("timed out")))
  ) {
    return {
      retryableTransient: true,
      fallbackAllowed: true,
      isRateLimit429: false,
      hardQuotaExhausted: false,
      providerRetryDelayMs,
      providerStatus,
      mapped: new GeminiApiError(
        "GEMINI_TIMEOUT",
        "The AI request timed out. Please try again shortly.",
        504,
      ),
    };
  }

  if (
    providerStatus === 401 ||
    lower.includes("401") ||
    lower.includes("api_key_invalid") ||
    lower.includes("unauthenticated")
  ) {
    return {
      retryableTransient: false,
      fallbackAllowed: false,
      isRateLimit429: false,
      hardQuotaExhausted: false,
      providerRetryDelayMs: null,
      providerStatus: providerStatus ?? 401,
      mapped: new GeminiApiError(
        "GEMINI_AUTH_ERROR",
        "Gemini API authentication failed. Verify GEMINI_API_KEY in Google AI Studio.",
        401,
      ),
    };
  }

  if (
    providerStatus === 403 ||
    lower.includes("403") ||
    lower.includes("permission_denied")
  ) {
    return {
      retryableTransient: false,
      fallbackAllowed: false,
      isRateLimit429: false,
      hardQuotaExhausted: false,
      providerRetryDelayMs: null,
      providerStatus: providerStatus ?? 403,
      mapped: new GeminiApiError(
        "GEMINI_AUTH_ERROR",
        "Gemini API authentication or permission failed. Verify GEMINI_API_KEY and project permissions in Google AI Studio.",
        403,
      ),
    };
  }

  if (providerStatus === 404 || lower.includes("404") || lower.includes("not_found")) {
    return {
      retryableTransient: false,
      fallbackAllowed: false,
      isRateLimit429: false,
      hardQuotaExhausted: false,
      providerRetryDelayMs: null,
      providerStatus: providerStatus ?? 404,
      mapped: new GeminiApiError(
        "GEMINI_MODEL_NOT_FOUND",
        "The configured Gemini model ID was not found or is unavailable for this API key.",
        404,
      ),
    };
  }

  if (
    providerStatus === 429 ||
    lower.includes("429") ||
    lower.includes("resource_exhausted") ||
    lower.includes("quota")
  ) {
    const hardQuotaExhausted = isHardQuotaExhaustedMessage(lower);
    if (context === "grounded_search") {
      return {
        retryableTransient: false,
        fallbackAllowed: false,
        isRateLimit429: true,
        hardQuotaExhausted,
        providerRetryDelayMs,
        providerStatus: providerStatus ?? 429,
        mapped: new GeminiApiError(
          "GEMINI_SEARCH_BILLING_OR_QUOTA",
          "Google Search grounding returned 429 (quota/billing limit). Enable Gemini Developer API Paid Tier billing on this project in Google AI Studio (a consumer Google AI Pro subscription does not upgrade API billing), or inspect up to 3 official URLs / use Job Description mode.",
          429,
          { retryAfterSeconds },
        ),
      };
    }
    return {
      retryableTransient: false,
      fallbackAllowed: false,
      isRateLimit429: true,
      hardQuotaExhausted,
      providerRetryDelayMs,
      providerStatus: providerStatus ?? 429,
      mapped: new GeminiApiError(
        "GEMINI_QUOTA_EXCEEDED",
        "AI request quota was reached. Please wait a moment and try again, or verify your Gemini API billing tier.",
        429,
        { retryAfterSeconds },
      ),
    };
  }

  if (
    providerStatus === 400 ||
    lower.includes("400") ||
    lower.includes("invalid_argument") ||
    lower.includes("not supported") ||
    lower.includes("unsupported")
  ) {
    return {
      retryableTransient: false,
      fallbackAllowed: false,
      isRateLimit429: false,
      hardQuotaExhausted: false,
      providerRetryDelayMs: null,
      providerStatus: providerStatus ?? 400,
      mapped: new GeminiApiError(
        "GEMINI_UNSUPPORTED_REQUEST",
        "The requested AI tool or model configuration is not supported on this account tier.",
        400,
      ),
    };
  }

  if (
    providerStatus === 503 ||
    lower.includes("503") ||
    lower.includes("unavailable") ||
    lower.includes("overloaded")
  ) {
    return {
      retryableTransient: true,
      fallbackAllowed: true,
      isRateLimit429: false,
      hardQuotaExhausted: false,
      providerRetryDelayMs,
      providerStatus: providerStatus ?? 503,
      mapped: new GeminiApiError(
        "GEMINI_SERVICE_UNAVAILABLE",
        "The AI service is temporarily busy. Please try again shortly.",
        503,
        { retryAfterSeconds },
      ),
    };
  }

  if (
    providerStatus === 504 ||
    lower.includes("504") ||
    lower.includes("deadline_exceeded") ||
    lower.includes("gateway timeout")
  ) {
    return {
      retryableTransient: true,
      fallbackAllowed: true,
      isRateLimit429: false,
      hardQuotaExhausted: false,
      providerRetryDelayMs,
      providerStatus: providerStatus ?? 504,
      mapped: new GeminiApiError(
        "GEMINI_TIMEOUT",
        "The AI service timed out while processing the request. Please try again shortly.",
        504,
        { retryAfterSeconds },
      ),
    };
  }

  return {
    retryableTransient: false,
    fallbackAllowed: false,
    isRateLimit429: false,
    hardQuotaExhausted: false,
    providerRetryDelayMs: null,
    providerStatus,
    mapped: new GeminiApiError(
      "GEMINI_REQUEST_FAILED",
      "The AI request could not be completed. Your entered data has been preserved.",
      502,
    ),
  };
}

function logGeminiUsage(
  operation: string,
  model: string,
  response: {
    usageMetadata?: {
      promptTokenCount?: number;
      candidatesTokenCount?: number;
      thoughtsTokenCount?: number;
      totalTokenCount?: number;
    };
    candidates?: Array<{
      finishReason?: string;
      groundingMetadata?: {
        webSearchQueries?: string[];
        groundingChunks?: unknown[];
      };
    }>;
  },
  meta?: {
    primaryModel?: string;
    selectedFallback?: string | null;
    retryCount?: number;
    thinkingLevel?: string;
    hasResponseJsonSchema?: boolean;
  },
): void {
  const usage = response.usageMetadata;
  const candidate = response.candidates?.[0];
  const gm = candidate?.groundingMetadata;
  const finishReason = candidate?.finishReason ?? "unknown";
  const searchQueries = gm?.webSearchQueries?.filter(Boolean).length ?? 0;
  const chunkCount = gm?.groundingChunks?.length ?? 0;
  const fallbackSuffix =
    meta && meta.selectedFallback
      ? ` primaryModel=${meta.primaryModel ?? model} selectedFallback=${meta.selectedFallback} retryCount=${meta.retryCount ?? 0}`
      : meta
        ? ` retryCount=${meta.retryCount ?? 0}`
        : "";
  const extraSuffix = meta
    ? `${meta.thinkingLevel ? ` thinkingLevel=${meta.thinkingLevel}` : ""}${
        meta.hasResponseJsonSchema !== undefined
          ? ` schemaMode=${meta.hasResponseJsonSchema ? "provider_json_schema" : "mime_only"}`
          : ""
      }`
    : "";
  const thoughtsSuffix =
    typeof usage?.thoughtsTokenCount === "number"
      ? ` thoughtsTokens=${usage.thoughtsTokenCount}`
      : "";
  console.info(
    `[gemini] op=${operation} model=${model}${fallbackSuffix}${extraSuffix} finishReason=${finishReason} promptTokens=${usage?.promptTokenCount ?? 0} outputTokens=${usage?.candidatesTokenCount ?? 0}${thoughtsSuffix} totalTokens=${usage?.totalTokenCount ?? 0} searchQueries=${searchQueries} groundingChunks=${chunkCount}`,
  );
}

export async function generateStructuredJson<T>(options: {
  systemInstruction: string;
  userPrompt: string;
  schema: z.ZodType<T, z.ZodTypeDef, unknown>;
  responseJsonSchema?: Record<string, unknown>;
  maxOutputTokens?: number;
}): Promise<T> {
  const { apiKey, model: primaryModel, fallbackModel: configuredFallback, timeoutMs } =
    requireGeminiConfig();
  const ai = new GoogleGenAI({ apiKey });
  const fallbackModel = resolveValidatedFallbackModel(primaryModel, configuredFallback);

  const startMs = runtimeDeps.now();
  const maxElapsedMs = Math.min(timeoutMs * 2, GEMINI_FAILOVER_POLICY.maxElapsedMsCap);
  const minAttemptBudgetMs = Math.min(
    GEMINI_FAILOVER_POLICY.minAttemptBudgetMs,
    Math.max(100, Math.floor(timeoutMs * 0.25)),
  );

  let response: Awaited<ReturnType<typeof ai.models.generateContent>> | undefined;
  let lastClassified: ClassifiedProviderError | undefined;
  let usedModel = primaryModel;
  let selectedFallback: string | null = null;
  let retryCount = 0;
  let totalAttempts = 0;
  let shouldAttemptFallback = false;

  const primaryCooldownMs = getModelCooldownRemainingMs(primaryModel, startMs);
  const fallbackCooldownMs = fallbackModel
    ? getModelCooldownRemainingMs(fallbackModel, startMs)
    : Number.POSITIVE_INFINITY;

  // Anti-retry-storm overload guard: if all eligible models are in active overload cooldown,
  // fail fast instead of amplifying upstream traffic.
  if (primaryCooldownMs > 0 && (!fallbackModel || fallbackCooldownMs > 0)) {
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil(
        Math.min(primaryCooldownMs, fallbackModel ? fallbackCooldownMs : primaryCooldownMs) / 1000,
      ),
    );
    console.warn(
      "[gemini] structured_json overload guard short-circuit",
      JSON.stringify({
        stage: "overload_guard",
        model: primaryModel,
        primaryModel,
        selectedFallback: null,
        retryCount: 0,
        errorCategory: "GEMINI_SERVICE_UNAVAILABLE",
        httpStatus: 503,
        retryAfterSeconds,
        geminiReturned: false,
      }),
    );
    throw new GeminiApiError(
      "GEMINI_SERVICE_UNAVAILABLE",
      "The AI service is temporarily busy. Please try again shortly.",
      503,
      { retryAfterSeconds },
    );
  }

  const hasResponseJsonSchema = Boolean(options.responseJsonSchema);

  const runSingleAttempt = async (
    targetModel: string,
    attemptTimeoutMs: number,
    isFallbackAttempt: boolean,
  ) => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), attemptTimeoutMs);
    const thinkingConfig = getModelThinkingConfig(targetModel, isFallbackAttempt);
    const config: GenerateContentConfig = {
      systemInstruction: options.systemInstruction,
      responseMimeType: "application/json",
      ...(options.responseJsonSchema ? { responseJsonSchema: options.responseJsonSchema } : {}),
      ...(thinkingConfig ? { thinkingConfig } : {}),
      maxOutputTokens: options.maxOutputTokens ?? 4096,
      temperature: 0.1,
      abortSignal: controller.signal,
    };

    try {
      return await ai.models.generateContent({
        model: targetModel,
        contents: options.userPrompt,
        config,
      });
    } finally {
      clearTimeout(timer);
    }
  };

  // Phase 1: Primary model (initial attempt + at most 1 bounded retry)
  if (primaryCooldownMs > 0 && fallbackModel) {
    console.info(
      "[gemini] structured_json primary in overload cooldown, routing directly to validated fallback",
      JSON.stringify({
        stage: "overload_guard",
        model: primaryModel,
        primaryModel,
        selectedFallback: fallbackModel,
        retryCount: 0,
        primaryCooldownMs,
      }),
    );
    shouldAttemptFallback = true;
  } else {
    for (
      let primaryAttempt = 0;
      primaryAttempt < GEMINI_FAILOVER_POLICY.maxPrimaryAttempts;
      primaryAttempt += 1
    ) {
      const nowBeforeAttempt = runtimeDeps.now();
      const remainingMs = maxElapsedMs - (nowBeforeAttempt - startMs);
      if (remainingMs < minAttemptBudgetMs) {
        break;
      }

      const attemptTimeoutMs = Math.min(timeoutMs, remainingMs);
      totalAttempts += 1;

      try {
        response = await runSingleAttempt(primaryModel, attemptTimeoutMs, false);
        usedModel = primaryModel;
        recordModelSuccess(primaryModel);
        break;
      } catch (err) {
        const nowAfterError = runtimeDeps.now();
        const elapsedMs = nowAfterError - startMs;
        const remainingAfterError = maxElapsedMs - elapsedMs;
        const classified = classifyProviderError(err, "structured");
        lastClassified = classified;

        if (classified.retryableTransient) {
          recordModelTransientFailure(primaryModel, nowAfterError);
        }

        let willRetry = false;
        let retryDelayMs: number | null = null;

        if (primaryAttempt === 0) {
          if (classified.retryableTransient) {
            const providerDelayExceedsCap =
              classified.providerRetryDelayMs !== null &&
              classified.providerRetryDelayMs > GEMINI_FAILOVER_POLICY.maxRetryDelayMs;
            if (!providerDelayExceedsCap && hasRetryBudget(nowAfterError)) {
              const candidateDelay = computeBackoffWithJitterMs(
                primaryAttempt,
                classified.providerRetryDelayMs,
                GEMINI_FAILOVER_POLICY.maxRetryDelayMs,
              );
              if (remainingAfterError - candidateDelay >= minAttemptBudgetMs) {
                willRetry = true;
                retryDelayMs = candidateDelay;
              }
            }
          } else if (
            classified.isRateLimit429 &&
            !classified.hardQuotaExhausted &&
            classified.providerRetryDelayMs !== null &&
            classified.providerRetryDelayMs > 0 &&
            classified.providerRetryDelayMs <= GEMINI_FAILOVER_POLICY.max429RetryDelayMs &&
            hasRetryBudget(nowAfterError) &&
            remainingAfterError - classified.providerRetryDelayMs >= minAttemptBudgetMs
          ) {
            // Respect short provider retry-delay guidance on transient 429 without fanning out to other models.
            willRetry = true;
            retryDelayMs = classified.providerRetryDelayMs;
          }
        }

        const willFallback =
          !willRetry &&
          classified.fallbackAllowed &&
          fallbackModel !== null &&
          getModelCooldownRemainingMs(fallbackModel, nowAfterError) === 0 &&
          hasRetryBudget(nowAfterError) &&
          remainingAfterError >= minAttemptBudgetMs;

        console.error(
          "[gemini] structured_json provider error",
          JSON.stringify({
            stage: "gemini_api_call",
            model: primaryModel,
            primaryModel,
            selectedFallback: willFallback ? fallbackModel : null,
            isFallbackAttempt: false,
            attempt: primaryAttempt + 1,
            totalAttempt: totalAttempts,
            maxAttempts: GEMINI_FAILOVER_POLICY.maxPrimaryAttempts,
            retryCount,
            errorCategory: classified.mapped.code,
            httpStatus: classified.mapped.statusCode,
            providerStatus: classified.providerStatus,
            errorName: err instanceof Error ? err.name : typeof err,
            retryableTransient: classified.retryableTransient,
            retryDelayMs,
            providerRetryDelayMs: classified.providerRetryDelayMs,
            willRetry,
            willFallback,
            elapsedMs,
            geminiReturned: false,
          }),
        );

        if (willRetry && retryDelayMs !== null) {
          if (consumeRetryBudget(nowAfterError)) {
            retryCount += 1;
            await runtimeDeps.sleep(retryDelayMs);
            continue;
          }
        }

        if (willFallback) {
          shouldAttemptFallback = true;
          break;
        }

        throw classified.mapped;
      }
    }
  }

  // Phase 2: One bounded attempt on a single validated fallback model (only after transient 503/504)
  if (!response && shouldAttemptFallback && fallbackModel) {
    const nowBeforeFallback = runtimeDeps.now();
    const remainingForFallback = maxElapsedMs - (nowBeforeFallback - startMs);
    if (remainingForFallback >= minAttemptBudgetMs && consumeRetryBudget(nowBeforeFallback)) {
      selectedFallback = fallbackModel;
      totalAttempts += 1;

      const fallbackThinking = getModelThinkingConfig(fallbackModel, true);
      console.info(
        "[gemini] structured_json fallback selected",
        JSON.stringify({
          stage: "fallback_selected",
          model: fallbackModel,
          primaryModel,
          selectedFallback: fallbackModel,
          isFallbackAttempt: true,
          thinkingLevel: fallbackThinking?.thinkingLevel ?? "default",
          hasResponseJsonSchema,
          attempt: 1,
          totalAttempt: totalAttempts,
          retryCount,
          elapsedMs: nowBeforeFallback - startMs,
        }),
      );

      try {
        const attemptTimeoutMs = Math.min(timeoutMs, remainingForFallback);
        response = await runSingleAttempt(fallbackModel, attemptTimeoutMs, true);
        usedModel = fallbackModel;
        recordModelSuccess(fallbackModel);
      } catch (err) {
        const nowAfterFallbackErr = runtimeDeps.now();
        const classified = classifyProviderError(err, "structured");
        lastClassified = classified;

        if (classified.retryableTransient) {
          recordModelTransientFailure(fallbackModel, nowAfterFallbackErr);
        }

        console.error(
          "[gemini] structured_json provider error",
          JSON.stringify({
            stage: "gemini_api_call",
            model: fallbackModel,
            primaryModel,
            selectedFallback: fallbackModel,
            isFallbackAttempt: true,
            attempt: 1,
            totalAttempt: totalAttempts,
            maxAttempts: GEMINI_FAILOVER_POLICY.maxFallbackAttempts,
            retryCount,
            errorCategory: classified.mapped.code,
            httpStatus: classified.mapped.statusCode,
            providerStatus: classified.providerStatus,
            errorName: err instanceof Error ? err.name : typeof err,
            retryableTransient: classified.retryableTransient,
            retryDelayMs: null,
            providerRetryDelayMs: classified.providerRetryDelayMs,
            willRetry: false,
            willFallback: false,
            elapsedMs: nowAfterFallbackErr - startMs,
            geminiReturned: false,
          }),
        );

        throw classified.mapped;
      }
    }
  }

  if (!response) {
    throw (
      lastClassified?.mapped ??
      new GeminiApiError(
        "GEMINI_TIMEOUT",
        "The AI request exceeded its maximum elapsed time budget. Please try again shortly.",
        504,
      )
    );
  }

  const usedFallback = selectedFallback !== null;
  const activeThinkingLevel =
    getModelThinkingConfig(usedModel, usedFallback)?.thinkingLevel ?? "default";

  let parsed: unknown;
  let jsonRecoveryAttempts = 0;

  while (true) {
    logGeminiUsage("structured_json", usedModel, response, {
      primaryModel,
      selectedFallback,
      retryCount,
      thinkingLevel: activeThinkingLevel,
      hasResponseJsonSchema,
    });

    const rawText = response.text ?? "";
    try {
      parsed = JSON.parse(rawText);
      break;
    } catch (err) {
      const isSyntaxError = err instanceof SyntaxError;
      const nowAfterParseErr = runtimeDeps.now();
      const remainingAfterParseErr = maxElapsedMs - (nowAfterParseErr - startMs);
      const canRecoverJson =
        isSyntaxError &&
        jsonRecoveryAttempts < GEMINI_FAILOVER_POLICY.maxJsonSyntaxRetries &&
        remainingAfterParseErr >= minAttemptBudgetMs &&
        hasRetryBudget(nowAfterParseErr);

      console.error(
        "[gemini] structured_json parse error",
        JSON.stringify({
          stage: "response_json_parse",
          model: usedModel,
          primaryModel,
          selectedFallback,
          isFallbackAttempt: usedFallback,
          thinkingLevel: activeThinkingLevel,
          hasResponseJsonSchema,
          retryCount,
          jsonRecoveryAttempt: jsonRecoveryAttempts,
          willRecoverJson: canRecoverJson,
          errorCategory: "AI_OUTPUT_VALIDATION_FAILED",
          httpStatus: 422,
          finishReason: response.candidates?.[0]?.finishReason ?? "unknown",
          responseLength: rawText.length,
          errorName: err instanceof Error ? err.name : typeof err,
          geminiReturned: true,
          validationPassed: false,
        }),
      );

      if (canRecoverJson && consumeRetryBudget(nowAfterParseErr)) {
        jsonRecoveryAttempts += 1;
        retryCount += 1;
        totalAttempts += 1;
        const recoveryTimeoutMs = Math.min(timeoutMs, remainingAfterParseErr);

        try {
          response = await runSingleAttempt(usedModel, recoveryTimeoutMs, usedFallback);
          continue;
        } catch (regenErr) {
          const nowAfterRegenErr = runtimeDeps.now();
          const classified = classifyProviderError(regenErr, "structured");
          if (classified.retryableTransient) {
            recordModelTransientFailure(usedModel, nowAfterRegenErr);
          }
          console.error(
            "[gemini] structured_json json recovery provider error",
            JSON.stringify({
              stage: "json_syntax_recovery",
              model: usedModel,
              primaryModel,
              selectedFallback,
              isFallbackAttempt: usedFallback,
              retryCount,
              jsonRecoveryAttempt: jsonRecoveryAttempts,
              errorCategory: classified.mapped.code,
              httpStatus: classified.mapped.statusCode,
              providerStatus: classified.providerStatus,
              errorName: regenErr instanceof Error ? regenErr.name : typeof regenErr,
              elapsedMs: nowAfterRegenErr - startMs,
              geminiReturned: false,
            }),
          );
          throw classified.mapped;
        }
      }

      throw new GeminiApiError(
        "AI_OUTPUT_VALIDATION_FAILED",
        "The AI response did not match the expected structure. Please try again.",
        422,
      );
    }
  }

  try {
    return options.schema.parse(parsed);
  } catch (err) {
    console.error(
      "[gemini] structured_json validation failed",
      JSON.stringify({
        stage: "response_schema_validation",
        model: usedModel,
        primaryModel,
        selectedFallback,
        isFallbackAttempt: usedFallback,
        thinkingLevel: activeThinkingLevel,
        hasResponseJsonSchema,
        retryCount,
        jsonRecoveryAttempts,
        errorCategory: "AI_OUTPUT_VALIDATION_FAILED",
        httpStatus: 422,
        errorName: err instanceof Error ? err.name : typeof err,
        issueCount: err instanceof z.ZodError ? err.issues.length : undefined,
        issuePaths:
          err instanceof z.ZodError
            ? err.issues.slice(0, 5).map((i) => i.path.join(".") || "(root)")
            : undefined,
        geminiReturned: true,
        validationPassed: false,
      }),
    );
    throw new GeminiApiError(
      "AI_OUTPUT_VALIDATION_FAILED",
      "The AI response did not match the expected structure. Please try again.",
      422,
    );
  }
}

export async function runGroundedSearch(options: {
  systemInstruction: string;
  queryPrompt: string;
  useUrlContext?: boolean;
}): Promise<GroundedSearchOutput> {
  const env = getServerEnv();
  if (env.GEMINI_SEARCH_MODE !== "grounded") {
    throw new GeminiApiError(
      "SEARCH_GROUNDING_DISABLED",
      "Automatic Google Search grounding is disabled in free mode (GEMINI_SEARCH_MODE=off).",
      400,
    );
  }

  const { apiKey, model, timeoutMs } = requireGeminiConfig();
  const ai = new GoogleGenAI({ apiKey });

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const tools: Array<Record<string, unknown>> = [{ googleSearch: {} }];
    if (options.useUrlContext) {
      tools.push({ urlContext: {} });
    }

    const response = await ai.models.generateContent({
      model,
      contents: options.queryPrompt,
      config: {
        systemInstruction: options.systemInstruction,
        tools,
        maxOutputTokens: 4096,
        temperature: 0.1,
        abortSignal: controller.signal,
      },
    });

    logGeminiUsage("grounded_search", model, response);
    const retrievedAt = new Date().toISOString();
    const gm = response.candidates?.[0]?.groundingMetadata;
    const chunks = gm?.groundingChunks ?? [];
    const supports = gm?.groundingSupports ?? [];
    const webSearchQueries = gm?.webSearchQueries?.filter(Boolean) ?? [];

    const uniqueRawChunks: Array<{ idx: number; uri: string; title: string | null }> = [];
    const seenRawUris = new Set<string>();
    for (let idx = 0; idx < chunks.length; idx += 1) {
      const chunk = chunks[idx];
      const uri = chunk?.web?.uri;
      if (!uri || seenRawUris.has(uri)) continue;
      seenRawUris.add(uri);
      uniqueRawChunks.push({ idx, uri, title: chunk.web?.title ?? null });
    }

    // Resolve up to 12 Google grounding redirect URIs concurrently (4s timeout each)
    const resolvedEntries = await Promise.all(
      uniqueRawChunks.slice(0, 12).map(async (item) => ({
        ...item,
        resolvedUrl: await resolveGroundingRedirectUrl(item.uri),
      })),
    );

    const seenCanonical = new Set<string>();
    const sources: SourceRef[] = [];
    const resolvedUrlMap: Record<string, string> = {};

    for (const entry of resolvedEntries) {
      const canonicalUrl = entry.resolvedUrl;
      if (seenCanonical.has(canonicalUrl)) continue;
      seenCanonical.add(canonicalUrl);
      resolvedUrlMap[entry.uri] = canonicalUrl;

      // If still a redirect wrapper, classify using title when it looks like a hostname
      const classifyInput =
        canonicalUrl.includes("vertexaisearch.cloud.google.com") && entry.title
          ? entry.title
          : canonicalUrl;
      const classified = classifyPublisherDomain(classifyInput);
      const supportText =
        supports
          .find((s) => s.groundingChunkIndices?.includes(entry.idx))
          ?.segment?.text?.slice(0, 300) ?? null;

      sources.push({
        sourceRefId: `src_${sources.length + 1}`,
        title: entry.title || classified.domain,
        url: canonicalUrl,
        domain: classified.domain,
        publisherType: classified.publisherType,
        publisher: classified.publisher,
        providerCitationText: supportText,
        retrievedAt,
        publicationOrValidityDate: null,
      });
    }

    return {
      text: response.text ?? "",
      sources,
      webSearchQueries,
      resolvedUrlMap,
    };
  } catch (err) {
    console.error("[gemini] grounded_search error:", err instanceof Error ? err.message : err);
    throw classifyProviderError(err, "grounded_search").mapped;
  } finally {
    clearTimeout(timer);
  }
}

export async function inspectUrlsWithContext(options: {
  urls: string[];
  systemInstruction: string;
  prompt: string;
}): Promise<GroundedSearchOutput> {
  const cappedUrls = options.urls.slice(0, 3);
  if (cappedUrls.length === 0) {
    return { text: "", sources: [] };
  }

  const { apiKey, model, timeoutMs } = requireGeminiConfig();
  const ai = new GoogleGenAI({ apiKey });
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await ai.models.generateContent({
      model,
      contents: `${options.prompt}\n\nInspect ONLY these URLs:\n${cappedUrls.join("\n")}`,
      config: {
        systemInstruction: options.systemInstruction,
        tools: [{ urlContext: {} }],
        maxOutputTokens: 4096,
        temperature: 0.1,
        abortSignal: controller.signal,
      },
    });

    logGeminiUsage("url_context", model, response);
    const retrievedAt = new Date().toISOString();
    const urlMeta =
      (
        response.candidates?.[0] as
          | {
              urlContextMetadata?: {
                urlMetadata?: Array<{
                  retrievedUrl?: string;
                  urlRetrievalStatus?: string;
                }>;
              };
            }
          | undefined
      )?.urlContextMetadata?.urlMetadata ?? [];

    const urlRetrievalStatuses: Record<string, string> = {};
    for (const m of urlMeta) {
      if (m.retrievedUrl && m.urlRetrievalStatus) {
        urlRetrievalStatuses[m.retrievedUrl] = m.urlRetrievalStatus;
      }
    }

    const verifiedUrls =
      urlMeta.length > 0
        ? cappedUrls.filter((uri) => {
            const match = urlMeta.find((m) => m.retrievedUrl === uri);
            if (!match) return true;
            const ok = match.urlRetrievalStatus === "URL_RETRIEVAL_STATUS_SUCCESS";
            if (!ok) {
              console.warn(
                `[gemini] url_context could not retrieve ${uri}: ${match.urlRetrievalStatus}`,
              );
            }
            return ok;
          })
        : cappedUrls;

    const sources: SourceRef[] = verifiedUrls.map((uri, idx) => {
      const classified = classifyPublisherDomain(uri);
      return {
        sourceRefId: `src_${idx + 1}`,
        title: classified.domain,
        url: uri,
        domain: classified.domain,
        publisherType: classified.publisherType,
        publisher: classified.publisher,
        providerCitationText: null,
        retrievedAt,
        publicationOrValidityDate: null,
      };
    });

    return {
      text: response.text ?? "",
      sources,
      urlRetrievalStatuses,
    };
  } catch (err) {
    console.error("[gemini] url_context error:", err instanceof Error ? err.message : err);
    throw classifyProviderError(err, "url_context").mapped;
  } finally {
    clearTimeout(timer);
  }
}
