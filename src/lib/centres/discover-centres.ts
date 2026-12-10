import {
  generateStructuredJson,
  inspectUrlsWithContext,
} from "@/lib/ai/gemini-client";
import { RUNTIME_PROMPTS } from "@/lib/ai/prompts";
import { RAW_CENTRE_EXTRACTION_RESPONSE_JSON_SCHEMA } from "@/lib/ai/schemas";
import { getServerEnv } from "@/lib/env";
import {
  runCentreDiscoverySearch,
  type CentreDiscoveryProviderName,
} from "@/lib/centres/search-provider";
import {
  normalizeLocationText,
  normalizeStateName,
  resolveLocationAliasForState,
  type IndianStateOrUT,
} from "@/lib/catalogues/location-aliases";
import { connectToMongo } from "@/lib/db/connection";
import { CentreDiscoveryCacheModel } from "@/lib/db/models";
import {
  CentreDiscoveryResponseSchema,
  RawCentreExtractionBundleSchema,
  type CentreDiscoveryRequest,
  type CentreDiscoveryResponse,
  type DiscoveredSourceMeta,
} from "@/lib/centres/discovery-schema";
import {
  MAX_INSPECTED_URLS,
  prioritizeAndSelectUrlsForInspection,
  verifyAndClassifyDiscoveredCentres,
} from "@/lib/centres/verify-discovered-centres";
import { normalizeCacheKey } from "@/lib/search/source-cache";

export const DISCOVERY_CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

interface MemoryCacheItem {
  value: CentreDiscoveryResponse;
  expiresAtMs: number;
}

const memoryDiscoveryCache = new Map<string, MemoryCacheItem>();
const inFlightDiscoveries = new Map<string, Promise<CentreDiscoveryResponse>>();

export function buildCentreDiscoveryCacheKey(input: {
  city?: string;
  district: string;
  stateOrUT: IndianStateOrUT;
  occupation?: string;
  provider?: CentreDiscoveryProviderName;
}): string {
  const provider = input.provider ?? getServerEnv().CENTRE_DISCOVERY_PROVIDER;
  return normalizeCacheKey([
    "centre_discovery_v2",
    provider,
    normalizeLocationText(input.stateOrUT),
    normalizeLocationText(input.district),
    normalizeLocationText(input.city ?? "") || "_",
    normalizeLocationText(input.occupation ?? "") || "_",
  ]);
}

export function clearCentreDiscoveryMemoryCacheForTest(): void {
  memoryDiscoveryCache.clear();
  inFlightDiscoveries.clear();
}

async function readDiscoveryCache(cacheKey: string): Promise<CentreDiscoveryResponse | null> {
  const now = Date.now();
  const mem = memoryDiscoveryCache.get(cacheKey);
  if (mem && mem.expiresAtMs > now) {
    return { ...mem.value, cached: true };
  }
  if (mem && mem.expiresAtMs <= now) {
    memoryDiscoveryCache.delete(cacheKey);
  }

  try {
    await connectToMongo();
    const doc = await CentreDiscoveryCacheModel.findOne({
      cacheKey,
      expiresAt: { $gt: new Date(now) },
    }).lean();
    if (doc?.payload) {
      const parsed = CentreDiscoveryResponseSchema.safeParse(doc.payload);
      if (parsed.success) {
        const expMs = new Date(doc.expiresAt).getTime();
        memoryDiscoveryCache.set(cacheKey, { value: parsed.data, expiresAtMs: expMs });
        return { ...parsed.data, cached: true };
      }
    }
  } catch (err) {
    // Mongo cache miss/unavailable should never break live discovery
    console.warn(
      "[centre-discovery] Mongo cache read skipped:",
      err instanceof Error ? err.message : err,
    );
  }
  return null;
}

async function writeDiscoveryCache(
  cacheKey: string,
  response: CentreDiscoveryResponse,
  expiresAt: Date,
): Promise<void> {
  memoryDiscoveryCache.set(cacheKey, {
    value: response,
    expiresAtMs: expiresAt.getTime(),
  });

  try {
    await connectToMongo();
    await CentreDiscoveryCacheModel.updateOne(
      { cacheKey },
      {
        $set: {
          cacheKey,
          payload: response,
          retrievedAt: new Date(response.retrievedAt),
          expiresAt,
        },
      },
      { upsert: true },
    );
  } catch (err) {
    console.warn(
      "[centre-discovery] Mongo cache write skipped:",
      err instanceof Error ? err.message : err,
    );
  }
}

/**
 * Builds a strictly PII-free grounded search prompt using ONLY location, occupation title, and scheme name.
 */
export function buildGroundedDiscoveryPrompt(input: {
  city: string;
  district: string;
  stateOrUT: IndianStateOrUT;
  occupation: string;
  pmkvyCourseContext: string;
}): string {
  const locationLine =
    input.city && normalizeLocationText(input.city) !== normalizeLocationText(input.district)
      ? `${input.city} (${input.district} district), ${input.stateOrUT}`
      : `${input.district}, ${input.stateOrUT}`;

  return [
    `Location: ${locationLine}, India.`,
    input.occupation
      ? `Contextual occupation of interest: ${input.occupation} (context only — do NOT claim a centre offers this occupation unless explicitly stated in the source).`
      : null,
    input.pmkvyCourseContext
      ? `Contextual PMKVY programme: ${input.pmkvyCourseContext} (context only).`
      : null,
    `Scheme of interest: PMKVY 4.0 / PMKK (Pradhan Mantri Kaushal Vikas Yojana / Pradhan Mantri Kaushal Kendra).`,
    ``,
    `Task:`,
    `Find publicly documented individual PMKVY training centres or PMKK listings specifically in ${locationLine}.`,
    `Prioritise official Skill India Digital Hub (skillindiadigital.gov.in), MSDE (msde.gov.in), NSDC (nsdcindia.org, pmkvyofficial.org), Parliament annexures (sansad.in, pib.gov.in), and state skill-development departments.`,
    `Distinguish current operational listings from historical/parliamentary listings.`,
    `Include centre name, centre ID (if published), training partner, district/state, full address (if published), source date, and exact evidence for every individual centre.`,
    `Do NOT list centres from other states or treat district-wide centre counts as individual named centres.`,
  ]
    .filter((line) => line !== null)
    .join("\n");
}

export async function discoverPublicTrainingCentres(
  rawRequest: CentreDiscoveryRequest,
): Promise<CentreDiscoveryResponse> {
  const canonicalState = normalizeStateName(rawRequest.stateOrUT);
  if (!canonicalState) {
    throw new Error("A valid Indian State or Union Territory is required for centre discovery.");
  }

  const inputCity = (rawRequest.city ?? "").trim();
  const rawDistrict = rawRequest.district.trim();
  const alias = resolveLocationAliasForState(inputCity || rawDistrict, canonicalState);
  const resolvedDistrict = alias ? alias.canonicalDistrict : rawDistrict;
  const occupation = (rawRequest.occupation ?? "").trim();
  const pmkvyCourseContext = (rawRequest.pmkvyCourseContext ?? "").trim();

  const activeProvider = getServerEnv().CENTRE_DISCOVERY_PROVIDER;
  const cacheKey = buildCentreDiscoveryCacheKey({
    city: inputCity,
    district: resolvedDistrict,
    stateOrUT: canonicalState,
    occupation,
    provider: activeProvider,
  });

  // 1. Check 24h cache (memory + MongoDB TTL)
  const cachedHit = await readDiscoveryCache(cacheKey);
  if (cachedHit) {
    return cachedHit;
  }

  // Deduplicate concurrent identical discovery clicks
  const existingFlight = inFlightDiscoveries.get(cacheKey);
  if (existingFlight) {
    return existingFlight;
  }

  const task = (async (): Promise<CentreDiscoveryResponse> => {
    const warnings: string[] = [];
    const limitations: string[] = [];
    let urlContextCalls = 0;
    let structuredExtractionCalls = 0;
    let inspectedUrlCount = 0;

    // 2. ONE bounded search request via single configured provider (OpenAI Responses web_search OR Gemini grounded search)
    const searchPrompt = buildGroundedDiscoveryPrompt({
      city: inputCity,
      district: resolvedDistrict,
      stateOrUT: canonicalState,
      occupation,
      pmkvyCourseContext,
    });

    const grounded = await runCentreDiscoverySearch({
      instructions: RUNTIME_PROMPTS.CENTRE_DISCOVERY.systemInstruction,
      queryPrompt: searchPrompt,
      providerOverride: activeProvider,
    });

    const groundedSearchCalls = grounded.openaiSearchCalls + grounded.geminiSearchCalls;
    const retrievedAt = new Date().toISOString();
    const searchQueriesUsed = grounded.webSearchQueries ?? [];

    // Build canonical source metadata strictly from actual provider-returned citations (up to 5)
    const canonicalSources: DiscoveredSourceMeta[] = grounded.sources.slice(0, 5).map((src) => ({
      sourceRefId: src.sourceRefId,
      title: src.title,
      url: src.url,
      resolvedUrl: src.url,
      domain: src.domain,
      publisherType: src.publisherType,
      publisher: src.publisher,
      providerCitationText: src.providerCitationText,
      inspected: false,
      retrievalStatus: "not_inspected",
      retrievedAt: src.retrievedAt || retrievedAt,
    }));

    // If provider returned ZERO actual citations, NEVER fabricate centres from model text
    if (canonicalSources.length === 0) {
      limitations.push(
        "Web search returned no verifiable public source citations for this location. No training centres were fabricated from model memory.",
      );
      limitations.push(
        "Live PMKVY batches and accredited training centres must be confirmed directly on Skill India Digital Hub (skillindiadigital.gov.in).",
      );
      const expiresAt = new Date(Date.now() + DISCOVERY_CACHE_TTL_MS);
      const emptyResponse = CentreDiscoveryResponseSchema.parse({
        schemaVersion: "centre_discovery.v1",
        queryContext: {
          city: inputCity,
          district: resolvedDistrict,
          stateOrUT: canonicalState,
          occupation: occupation || null,
          pmkvyCourseContext: pmkvyCourseContext || null,
        },
        cacheKey,
        cached: false,
        retrievedAt,
        cacheExpiresAt: expiresAt.toISOString(),
        officialCurrent: [],
        officialHistorical: [],
        potentialLeads: [],
        totalIndividualRecords: 0,
        excludedAggregateCount: 0,
        sources: [],
        searchQueriesUsed,
        warnings,
        limitations,
        providerUsage: {
          searchProvider: grounded.provider,
          searchModel: grounded.model,
          openaiSearchCalls: grounded.openaiSearchCalls,
          geminiSearchCalls: grounded.geminiSearchCalls,
          groundedSearchCalls,
          urlContextCalls,
          structuredExtractionCalls,
          inspectedUrlCount,
          webSearchQueryCount: searchQueriesUsed.length,
          searchInputTokens: grounded.usage?.inputTokens,
          searchOutputTokens: grounded.usage?.outputTokens,
        },
      });
      await writeDiscoveryCache(cacheKey, emptyResponse, expiresAt);
      return emptyResponse;
    }

    // 3. Deduplicate, prioritize official URLs, and inspect up to 3 public URLs using Gemini URL Context
    const { selected: urlsToInspect, skippedPrivate } = prioritizeAndSelectUrlsForInspection(
      canonicalSources,
      MAX_INSPECTED_URLS,
    );

    for (const skipped of skippedPrivate) {
      skipped.retrievalStatus = "skipped_private";
    }
    if (skippedPrivate.length > 0) {
      limitations.push(
        `Skipped ${skippedPrivate.length} private or authenticated URL(s) (MARG never scrapes restricted dashboards or login-gated portals).`,
      );
    }

    let urlInspectionNotes = "";
    const inspectableUrls = urlsToInspect.map((s) => s.resolvedUrl ?? s.url);

    if (inspectableUrls.length > 0) {
      try {
        urlContextCalls += 1;
        inspectedUrlCount = inspectableUrls.length;
        const inspected = await inspectUrlsWithContext({
          urls: inspectableUrls,
          systemInstruction: RUNTIME_PROMPTS.CENTRE_DISCOVERY.systemInstruction,
          prompt: `Inspect these public URLs for individual PMKVY / PMKK training centre records in ${resolvedDistrict}, ${canonicalState}. Extract ONLY centre names, centre IDs, training partners, addresses, explicit scheme mentions, explicit course mentions, and publication/listing dates actually present in the retrieved page or table. If a page or PDF cannot be read or does not list individual centres for ${resolvedDistrict}, ${canonicalState}, state that clearly.`,
        });

        urlInspectionNotes = inspected.text;
        const statuses = inspected.urlRetrievalStatuses ?? {};
        const succeededUrlSet = new Set(inspected.sources.map((s) => s.url));

        for (const srcMeta of urlsToInspect) {
          srcMeta.inspected = true;
          const targetUrl = srcMeta.resolvedUrl ?? srcMeta.url;
          const providerStatus = statuses[targetUrl];
          if (providerStatus && providerStatus !== "URL_RETRIEVAL_STATUS_SUCCESS") {
            srcMeta.retrievalStatus = "blocked_or_unreadable";
            limitations.push(
              `Could not retrieve full content from ${srcMeta.domain} (${providerStatus.replace("URL_RETRIEVAL_STATUS_", "").toLowerCase()}).`,
            );
          } else if (succeededUrlSet.has(targetUrl)) {
            srcMeta.retrievalStatus = "success";
          } else {
            srcMeta.retrievalStatus = "failed";
            limitations.push(`Could not confirm readable content from ${srcMeta.domain}.`);
          }
        }
      } catch (urlErr) {
        // Non-fatal: mark inspected sources as failed and continue with grounded citation evidence only
        const msg =
          urlErr instanceof Error ? urlErr.message : "URL context inspection was unavailable.";
        warnings.push(`Direct URL inspection could not complete (${msg}); relying only on retrieved search citations.`);
        for (const srcMeta of urlsToInspect) {
          srcMeta.inspected = true;
          srcMeta.retrievalStatus = "failed";
        }
      }
    }

    // 4. Structured extraction bound strictly to canonical provider-returned sourceRefIds
    structuredExtractionCalls += 1;
    const rawExtraction = await generateStructuredJson({
      systemInstruction: RUNTIME_PROMPTS.CENTRE_DISCOVERY.systemInstruction,
      userPrompt: `Target geographic constraint: District="${resolvedDistrict}", City="${inputCity || resolvedDistrict}", State/UT="${canonicalState}".
${occupation ? `Contextual occupation (do NOT invent courseMappings unless explicitly written in the source for that centre): ${occupation}` : ""}

CANONICAL PROVIDER-RETURNED CITATIONS (every candidate MUST use one of these exact sourceRefIds; NEVER invent URLs):
${JSON.stringify(
  canonicalSources.map((s) => ({
    sourceRefId: s.sourceRefId,
    title: s.title,
    url: s.resolvedUrl ?? s.url,
    domain: s.domain,
    publisherType: s.publisherType,
    retrievalStatus: s.retrievalStatus,
    providerCitationText: s.providerCitationText,
  })),
)}

GROUNDED SEARCH NOTES:
${grounded.text.slice(0, 8000)}

${urlInspectionNotes ? `INSPECTED PUBLIC URL CONTENT:\n${urlInspectionNotes.slice(0, 8000)}` : ""}

Extract ONLY genuinely named individual training centres located in ${resolvedDistrict}, ${canonicalState} (up to 15 raw observations; server will deduplicate, cap at 10, and deterministically classify).
Return JSON matching:
{
  "candidates": [
    {
      "centreName": string,
      "centreId": string | null,
      "trainingPartner": string | null,
      "city": string | null,
      "district": string | null,
      "stateOrUT": string | null,
      "address": string | null,
      "centreType": string | null,
      "schemeName": string | null,
      "claimsExplicitPmkvyAssociation": boolean,
      "claimsCurrentOperationalStatus": "active" | "inactive" | "historical_or_unconfirmed",
      "isAggregateCountOnly": boolean,
      "explicitCourseMappings": string[],
      "sourceRefId": string (MUST match one of the canonical sourceRefIds above),
      "sourceDate": string | null,
      "supportingEvidence": string (exact factual snippet from retrieved content, <= 650 chars)
    }
  ],
  "extractionNotes": string[]
}`,
      schema: RawCentreExtractionBundleSchema,
      responseJsonSchema: RAW_CENTRE_EXTRACTION_RESPONSE_JSON_SCHEMA,
      maxOutputTokens: 4096,
    });

    // 5. Deterministic verification, state-scoping, deduplication & classification
    const verified = verifyAndClassifyDiscoveredCentres({
      rawCandidates: rawExtraction.candidates,
      canonicalSources,
      targetState: canonicalState,
      targetDistrict: resolvedDistrict,
      targetCity: inputCity,
      queriedOccupation: occupation,
      retrievedAt,
    });

    const totalIndividualRecords =
      verified.officialCurrent.length +
      verified.officialHistorical.length +
      verified.potentialLeads.length;

    const allLimitations = Array.from(
      new Set([
        ...limitations,
        ...verified.verificationNotes,
        ...(rawExtraction.extractionNotes ?? []).slice(0, 3),
        "Public web discovery cannot verify authenticated SIDH batch schedules, open seats, or live centre-to-course mappings. Confirm live availability on skillindiadigital.gov.in.",
      ]),
    );

    const expiresAt = new Date(Date.now() + DISCOVERY_CACHE_TTL_MS);
    const validatedResponse = CentreDiscoveryResponseSchema.parse({
      schemaVersion: "centre_discovery.v1",
      queryContext: {
        city: inputCity,
        district: resolvedDistrict,
        stateOrUT: canonicalState,
        occupation: occupation || null,
        pmkvyCourseContext: pmkvyCourseContext || null,
      },
      cacheKey,
      cached: false,
      retrievedAt,
      cacheExpiresAt: expiresAt.toISOString(),
      officialCurrent: verified.officialCurrent,
      officialHistorical: verified.officialHistorical,
      potentialLeads: verified.potentialLeads,
      totalIndividualRecords,
      excludedAggregateCount: verified.excludedAggregateCount,
      sources: canonicalSources,
      searchQueriesUsed,
      warnings,
      limitations: allLimitations,
      providerUsage: {
        searchProvider: grounded.provider,
        searchModel: grounded.model,
        openaiSearchCalls: grounded.openaiSearchCalls,
        geminiSearchCalls: grounded.geminiSearchCalls,
        groundedSearchCalls,
        urlContextCalls,
        structuredExtractionCalls,
        inspectedUrlCount,
        webSearchQueryCount: searchQueriesUsed.length,
        searchInputTokens: grounded.usage?.inputTokens,
        searchOutputTokens: grounded.usage?.outputTokens,
      },
    });

    await writeDiscoveryCache(cacheKey, validatedResponse, expiresAt);
    return validatedResponse;
  })();

  inFlightDiscoveries.set(cacheKey, task);
  try {
    return await task;
  } finally {
    inFlightDiscoveries.delete(cacheKey);
  }
}
