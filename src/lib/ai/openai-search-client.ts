import OpenAI from "openai";
import type { SourceRef } from "@/lib/ai/schemas";
import { requireOpenAISearchConfig } from "@/lib/env";
import { classifyPublisherDomain } from "@/lib/source-verification/policy";
import {
  getSourceAuthorityRank,
  isBlockedOrPrivateUrl,
} from "@/lib/centres/verify-discovered-centres";

export const MAX_OPENAI_CANDIDATE_SOURCES = 5;

export interface OpenAIWebSearchOutput {
  provider: "openai";
  model: string;
  text: string;
  sources: SourceRef[];
  webSearchQueries: string[];
  searchOperationsCount: number;
  usage: {
    inputTokens: number;
    outputTokens: number;
    totalTokens: number;
  };
}

export class OpenAISearchError extends Error {
  readonly statusCode: number;
  readonly code: string;

  constructor(code: string, message: string, statusCode = 502) {
    super(message);
    this.name = "OpenAISearchError";
    this.code = code;
    this.statusCode = statusCode;
  }
}

function classifyOpenAIError(err: unknown): OpenAISearchError {
  if (err instanceof OpenAISearchError) return err;

  const status =
    typeof err === "object" && err !== null && "status" in err
      ? Number((err as { status?: unknown }).status)
      : NaN;
  const msg = err instanceof Error ? err.message : String(err);
  const lower = msg.toLowerCase();

  if (
    status === 401 ||
    status === 403 ||
    lower.includes("401") ||
    lower.includes("403") ||
    lower.includes("invalid_api_key") ||
    lower.includes("incorrect api key") ||
    lower.includes("permission")
  ) {
    return new OpenAISearchError(
      "OPENAI_AUTH_ERROR",
      "OpenAI API authentication or permission failed. Verify OPENAI_API_KEY and project permissions in the OpenAI dashboard.",
      status === 401 ? 401 : 403,
    );
  }

  if (
    status === 429 ||
    lower.includes("429") ||
    lower.includes("rate_limit") ||
    lower.includes("insufficient_quota") ||
    lower.includes("billing") ||
    lower.includes("quota")
  ) {
    return new OpenAISearchError(
      "OPENAI_QUOTA_OR_BILLING",
      "OpenAI web search returned HTTP 429 (quota or billing limit). Check your OpenAI API billing/quota or switch CENTRE_DISCOVERY_PROVIDER=gemini. Local official data remains available.",
      429,
    );
  }

  if (status === 404 || lower.includes("model_not_found") || lower.includes("does not exist")) {
    return new OpenAISearchError(
      "OPENAI_MODEL_NOT_FOUND",
      "The configured OPENAI_SEARCH_MODEL was not found or is unavailable for this OpenAI project.",
      404,
    );
  }

  if (status === 400 || lower.includes("invalid_request") || lower.includes("not supported")) {
    return new OpenAISearchError(
      "OPENAI_UNSUPPORTED_REQUEST",
      "The configured OpenAI model or web_search tool configuration is not supported on this account.",
      400,
    );
  }

  return new OpenAISearchError(
    "OPENAI_SEARCH_FAILED",
    "OpenAI public web search could not be completed right now. Your local directory and district aggregate data have been preserved.",
    502,
  );
}

interface RawCitationCandidate {
  url: string;
  title: string | null;
  snippet: string | null;
  fromUrlCitation: boolean;
}

/**
 * Runs ONE bounded OpenAI Responses API call with the built-in `web_search` tool.
 * Extracts ONLY actual provider-returned URL citation annotations (and web_search_call sources).
 * NEVER accepts plain model-written URLs without provider citation metadata.
 * NEVER retries HTTP 429/401/403/400 errors.
 */
export async function runOpenAIWebSearch(options: {
  instructions: string;
  queryPrompt: string;
  maxSources?: number;
}): Promise<OpenAIWebSearchOutput> {
  const { apiKey, model, timeoutMs } = requireOpenAISearchConfig();

  // maxRetries: 0 strictly prevents automatic retry loops on HTTP 429 / 401 / 403
  const client = new OpenAI({
    apiKey,
    timeout: timeoutMs,
    maxRetries: 0,
  });

  try {
    const response = await client.responses.create({
      model,
      instructions: options.instructions,
      input: options.queryPrompt,
      tools: [
        {
          type: "web_search",
          user_location: {
            type: "approximate",
            country: "IN",
          },
        },
      ],
      include: ["web_search_call.action.sources"],
      max_output_tokens: 4096,
    });

    const retrievedAt = new Date().toISOString();
    const outputItems = Array.isArray(response.output) ? response.output : [];

    let searchOperationsCount = 0;
    const webSearchQueries: string[] = [];
    const rawCandidates: RawCitationCandidate[] = [];

    for (const item of outputItems) {
      if (!item || typeof item !== "object") continue;

      if (item.type === "web_search_call") {
        searchOperationsCount += 1;
        const action = (
          item as {
            action?: {
              query?: string;
              queries?: string[];
              sources?: Array<{ url?: string; title?: string }>;
            };
          }
        ).action;

        if (action?.query && typeof action.query === "string") {
          webSearchQueries.push(action.query);
        }
        if (Array.isArray(action?.queries)) {
          for (const q of action.queries) {
            if (typeof q === "string" && q.trim()) webSearchQueries.push(q.trim());
          }
        }
        if (Array.isArray(action?.sources)) {
          for (const src of action.sources) {
            if (src?.url && typeof src.url === "string") {
              rawCandidates.push({
                url: src.url,
                title: typeof src.title === "string" ? src.title : null,
                snippet: null,
                fromUrlCitation: false,
              });
            }
          }
        }
      }

      if (item.type === "message") {
        const contentList = (
          item as {
            content?: Array<{
              type?: string;
              text?: string;
              annotations?: Array<{
                type?: string;
                url?: string;
                title?: string;
                start_index?: number;
                end_index?: number;
              }>;
            }>;
          }
        ).content;

        if (Array.isArray(contentList)) {
          for (const block of contentList) {
            if (block?.type !== "output_text" || !Array.isArray(block.annotations)) continue;
            const blockText = typeof block.text === "string" ? block.text : "";

            for (const ann of block.annotations) {
              if (ann?.type === "url_citation" && typeof ann.url === "string" && ann.url.trim()) {
                let snippet: string | null = null;
                if (
                  blockText &&
                  typeof ann.start_index === "number" &&
                  typeof ann.end_index === "number"
                ) {
                  const start = Math.max(0, ann.start_index - 120);
                  const end = Math.min(blockText.length, ann.end_index + 80);
                  snippet = blockText.slice(start, end).replace(/\s+/g, " ").trim().slice(0, 300);
                }
                rawCandidates.push({
                  url: ann.url.trim(),
                  title: typeof ann.title === "string" && ann.title.trim() ? ann.title.trim() : null,
                  snippet,
                  fromUrlCitation: true,
                });
              }
            }
          }
        }
      }
    }

    // Deduplicate provider-returned citations, filter private URLs, prioritize official citations & url_citation annotations
    const dedupedByUrl = new Map<string, RawCitationCandidate>();
    for (const cand of rawCandidates) {
      if (isBlockedOrPrivateUrl(cand.url)) continue;
      const key = cand.url.trim().toLowerCase();
      const existing = dedupedByUrl.get(key);
      if (!existing) {
        dedupedByUrl.set(key, cand);
      } else if (cand.fromUrlCitation && !existing.fromUrlCitation) {
        dedupedByUrl.set(key, {
          url: cand.url,
          title: cand.title ?? existing.title,
          snippet: cand.snippet ?? existing.snippet,
          fromUrlCitation: true,
        });
      }
    }

    const maxSources = Math.min(
      options.maxSources ?? MAX_OPENAI_CANDIDATE_SOURCES,
      MAX_OPENAI_CANDIDATE_SOURCES,
    );

    const ranked = Array.from(dedupedByUrl.values())
      .sort((a, b) => {
        // Prefer actual inline url_citation annotations, then highest official authority rank
        const citeDiff = Number(b.fromUrlCitation) - Number(a.fromUrlCitation);
        if (citeDiff !== 0) return citeDiff;
        return getSourceAuthorityRank(b.url) - getSourceAuthorityRank(a.url);
      })
      .slice(0, maxSources);

    const sources: SourceRef[] = ranked.map((cand, idx) => {
      const classified = classifyPublisherDomain(cand.url);
      return {
        sourceRefId: `src_${idx + 1}`,
        title: cand.title || classified.domain,
        url: cand.url,
        domain: classified.domain,
        publisherType: classified.publisherType,
        publisher: classified.publisher,
        providerCitationText: cand.snippet,
        retrievedAt,
        publicationOrValidityDate: null,
      };
    });

    const uniqueQueries = Array.from(new Set(webSearchQueries));
    const usage = {
      inputTokens: response.usage?.input_tokens ?? 0,
      outputTokens: response.usage?.output_tokens ?? 0,
      totalTokens: response.usage?.total_tokens ?? 0,
    };

    console.info(
      `[openai] op=web_search model=${model} inputTokens=${usage.inputTokens} outputTokens=${usage.outputTokens} totalTokens=${usage.totalTokens} searchCalls=${searchOperationsCount} citations=${sources.length}`,
    );

    return {
      provider: "openai",
      model,
      text: response.output_text ?? "",
      sources,
      webSearchQueries: uniqueQueries,
      searchOperationsCount: Math.max(searchOperationsCount, uniqueQueries.length > 0 ? 1 : 0),
      usage,
    };
  } catch (err) {
    // Log strictly sanitized message — never log API keys or secrets
    console.error(
      "[openai] web_search error:",
      err instanceof Error ? err.message.replace(/sk-[a-zA-Z0-9_-]+/g, "[REDACTED]") : "request failed",
    );
    throw classifyOpenAIError(err);
  }
}
