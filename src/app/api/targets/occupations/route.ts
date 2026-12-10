import { NextResponse } from "next/server";
import { z } from "zod";
import { getOrCreateSession } from "@/lib/auth/session";
import { getServerEnv } from "@/lib/env";
import {
  generateStructuredJson,
  inspectUrlsWithContext,
  runGroundedSearch,
} from "@/lib/ai/gemini-client";
import { RUNTIME_PROMPTS } from "@/lib/ai/prompts";
import {
  OCCUPATION_DISCOVERY_RESPONSE_JSON_SCHEMA,
  OccupationDiscoveryResultSchema,
} from "@/lib/ai/schemas";
import {
  normalizeCacheKey,
  validateAndCapSourceUrls,
  withSourceCacheAndDedupe,
} from "@/lib/search/source-cache";
import { apiErrorResponse } from "@/lib/validation/api-response";
import { checkRateLimit } from "@/lib/validation/rate-limit";

const OccupationSearchRequestSchema = z.object({
  query: z.string().trim().min(2).max(120),
  sourceUrls: z.array(z.string()).max(10).optional(),
});

export async function POST(req: Request) {
  try {
    const session = await getOrCreateSession();
    const rate = checkRateLimit(`occ:${session.sessionId}`, 15, 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: { code: "RATE_LIMITED", message: "Too many search requests." } },
        { status: 429 },
      );
    }

    const { query, sourceUrls = [] } = OccupationSearchRequestSchema.parse(await req.json());
    const cappedUrls = validateAndCapSourceUrls(sourceUrls);
    const searchMode = getServerEnv().GEMINI_SEARCH_MODE;
    const prompt = RUNTIME_PROMPTS.OCCUPATION_DISCOVERY;

    if (searchMode === "off" && cappedUrls.length === 0) {
      return NextResponse.json({
        result: {
          query,
          options: [],
          sources: [],
          fallbackRecommended: true,
          warnings: [
            "Automatic Google Search grounding is disabled in free mode (GEMINI_SEARCH_MODE=off). Paste up to 3 official NQR/NSDC/Skill India URLs to inspect, or use Job Description mode.",
          ],
        },
        promptVersion: prompt.id,
      });
    }

    const cacheKey = normalizeCacheKey(["occ", searchMode, query, ...cappedUrls]);

    const result = await withSourceCacheAndDedupe(cacheKey, async () => {
      const grounded =
        cappedUrls.length > 0
          ? await inspectUrlsWithContext({
              urls: cappedUrls,
              systemInstruction: prompt.systemInstruction,
              prompt: `Inspect these official URLs for occupation "${query}" and summarize roles, QP/NOS codes, NSQF levels, and competencies.`,
            })
          : await runGroundedSearch({
              systemInstruction: prompt.systemInstruction,
              queryPrompt: `Search for official Indian occupational standards, NQR qualifications, QP/NOS codes, NSDC/Sector Skill Council job roles, and reliable role profiles for: "${query}". Prioritize skillindiadigital.gov.in, nqr.gov.in, nsdcindia.org, and msde.gov.in.`,
            });

      const structured = await generateStructuredJson({
        systemInstruction: prompt.systemInstruction,
        userPrompt: `Query: "${query}"\n\nRetrieved sources:\n${JSON.stringify(grounded.sources)}\n\nSearch synthesis:\n${grounded.text}\n\nReturn OccupationDiscoveryResult JSON. Only cite sourceRefIds from the provided sources.`,
        schema: OccupationDiscoveryResultSchema,
        responseJsonSchema: OCCUPATION_DISCOVERY_RESPONSE_JSON_SCHEMA,
      });

      const validIds = new Set(grounded.sources.map((s) => s.sourceRefId));
      return {
        ...structured,
        sources: grounded.sources,
        options: structured.options.map((opt) => ({
          ...opt,
          sourceRefIds: (opt.sourceRefIds ?? []).filter((id) => validIds.has(id)),
        })),
      };
    });

    return NextResponse.json({
      result,
      promptVersion: prompt.id,
    });
  } catch (err) {
    return apiErrorResponse(err);
  }
}
