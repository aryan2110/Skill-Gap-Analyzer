import { NextResponse } from "next/server";
import {
  discoverAuditedCentres,
  getAuditedCentreDiscoveryMetadata,
} from "@/lib/catalogues/foundation";
import { apiErrorResponse } from "@/lib/validation/api-response";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, max-age=0",
};

function parsePositiveInt(raw: string | null, fallback: number): number {
  if (!raw) return fallback;
  const parsed = Number.parseInt(raw, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const metaOnly = searchParams.get("meta") === "1";
    const city = (searchParams.get("city") ?? searchParams.get("district") ?? "").trim();
    const state = (searchParams.get("state") ?? searchParams.get("stateOrUT") ?? "").trim();

    if (metaOnly && !city && !state) {
      return NextResponse.json(getAuditedCentreDiscoveryMetadata(), {
        headers: NO_STORE_HEADERS,
      });
    }

    const partner = searchParams.get("partner")?.trim() || undefined;
    const q = searchParams.get("q")?.trim() || undefined;
    const page = parsePositiveInt(searchParams.get("page"), 1);
    const pageSize = Math.min(50, parsePositiveInt(searchParams.get("pageSize"), 20));

    const result = discoverAuditedCentres({
      city,
      state,
      partner,
      q,
      page,
      pageSize,
    });

    if (!result.ok) {
      return NextResponse.json(
        {
          error: {
            code: result.errorCode,
            message: result.message,
          },
        },
        { status: 400, headers: NO_STORE_HEADERS },
      );
    }

    return NextResponse.json(result, { headers: NO_STORE_HEADERS });
  } catch (err) {
    return apiErrorResponse(err, "Could not search PMKVY training centres.");
  }
}
