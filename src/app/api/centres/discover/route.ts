import { NextResponse } from "next/server";
import { getOrCreateSession } from "@/lib/auth/session";
import { CentreDiscoveryRequestSchema } from "@/lib/centres/discovery-schema";
import { discoverPublicTrainingCentres } from "@/lib/centres/discover-centres";
import { GeminiApiError } from "@/lib/ai/gemini-client";
import { OpenAISearchError } from "@/lib/ai/openai-search-client";
import { ConfigMissingError } from "@/lib/env";
import { apiErrorResponse } from "@/lib/validation/api-response";
import { checkRateLimit } from "@/lib/validation/rate-limit";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, max-age=0",
};

export async function POST(req: Request) {
  try {
    const session = await getOrCreateSession();
    const rate = checkRateLimit(`centre-discover:${session.sessionId}`, 6, 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: {
            code: "RATE_LIMITED",
            message:
              "Too many public-source discovery requests in a short time. Please wait a minute and try again.",
          },
        },
        { status: 429, headers: NO_STORE_HEADERS },
      );
    }

    const rawBody = await req.json();
    const parsed = CentreDiscoveryRequestSchema.parse(rawBody);

    const discovery = await discoverPublicTrainingCentres(parsed);

    return NextResponse.json({ discovery }, { status: 200, headers: NO_STORE_HEADERS });
  } catch (err) {
    if (err instanceof ConfigMissingError) {
      return NextResponse.json(
        {
          error: {
            code: err.code,
            message: err.message,
          },
        },
        { status: err.statusCode, headers: NO_STORE_HEADERS },
      );
    }

    if (err instanceof OpenAISearchError) {
      return NextResponse.json(
        {
          error: {
            code: err.code,
            message: err.message,
          },
        },
        { status: err.statusCode, headers: NO_STORE_HEADERS },
      );
    }

    if (err instanceof GeminiApiError) {
      let friendlyMessage =
        "Additional public-source discovery could not be completed right now. Your existing local directory and district aggregate data have been preserved.";
      if (err.code === "SEARCH_GROUNDING_DISABLED") {
        friendlyMessage =
          "Public-source search grounding is currently disabled on this server. Local official directory and district aggregate data remain available below.";
      } else if (err.statusCode === 429) {
        friendlyMessage =
          "Public-source search quota was temporarily reached (HTTP 429). Please wait and try again, or verify live centres directly on Skill India Digital Hub.";
      } else if (err.statusCode === 401 || err.statusCode === 403) {
        friendlyMessage =
          "Public-source search grounding is not permitted for the configured API project (HTTP 403). Local official data remains available below.";
      } else if (err.statusCode === 400) {
        friendlyMessage =
          "Google Search grounding is not supported on the current model configuration. Local official data remains available below.";
      }

      return NextResponse.json(
        {
          error: {
            code: err.code,
            message: friendlyMessage,
          },
        },
        { status: err.statusCode, headers: NO_STORE_HEADERS },
      );
    }

    return apiErrorResponse(
      err,
      "Additional public-source discovery could not be completed. Your local directory and aggregate data have been preserved.",
    );
  }
}
