import type { SourceRef } from "@/lib/ai/schemas";
import { getServerEnv } from "@/lib/env";
import { runGroundedSearch } from "@/lib/ai/gemini-client";
import {
  MAX_OPENAI_CANDIDATE_SOURCES,
  runOpenAIWebSearch,
} from "@/lib/ai/openai-search-client";

export type CentreDiscoveryProviderName = "openai" | "gemini";

export interface CentreSearchProviderOutput {
  provider: CentreDiscoveryProviderName;
  model: string;
  text: string;
  sources: SourceRef[];
  webSearchQueries: string[];
  searchOperationsCount: number;
  openaiSearchCalls: number;
  geminiSearchCalls: number;
  usage?: {
    inputTokens: number;
    outputTokens: number;
    totalTokens: number;
  };
}

/**
 * Provider abstraction for on-demand public training-centre discovery.
 * Dispatches strictly to the single configured CENTRE_DISCOVERY_PROVIDER ("openai" | "gemini").
 * NEVER calls both providers automatically for the same search.
 */
export async function runCentreDiscoverySearch(options: {
  instructions: string;
  queryPrompt: string;
  providerOverride?: CentreDiscoveryProviderName;
}): Promise<CentreSearchProviderOutput> {
  const env = getServerEnv();
  const provider: CentreDiscoveryProviderName =
    options.providerOverride ?? env.CENTRE_DISCOVERY_PROVIDER;

  if (provider === "openai") {
    const res = await runOpenAIWebSearch({
      instructions: options.instructions,
      queryPrompt: options.queryPrompt,
      maxSources: MAX_OPENAI_CANDIDATE_SOURCES,
    });
    return {
      provider: "openai",
      model: res.model,
      text: res.text,
      sources: res.sources,
      webSearchQueries: res.webSearchQueries,
      searchOperationsCount: res.searchOperationsCount,
      openaiSearchCalls: 1,
      geminiSearchCalls: 0,
      usage: res.usage,
    };
  }

  // Fallback configurable provider: Gemini Google Search Grounding
  const grounded = await runGroundedSearch({
    systemInstruction: options.instructions,
    queryPrompt: options.queryPrompt,
    useUrlContext: false,
  });

  const queries = grounded.webSearchQueries ?? [];
  return {
    provider: "gemini",
    model: env.GEMINI_MODEL,
    text: grounded.text,
    sources: grounded.sources.slice(0, MAX_OPENAI_CANDIDATE_SOURCES),
    webSearchQueries: queries,
    searchOperationsCount: Math.max(queries.length, 1),
    openaiSearchCalls: 0,
    geminiSearchCalls: 1,
  };
}
