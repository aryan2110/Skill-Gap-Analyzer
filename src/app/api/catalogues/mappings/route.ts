import { NextResponse } from "next/server";
import {
  MappingReviewStatusSchema,
  getIndependentQualificationClaims,
  getQualificationMappingSummary,
  queryQualificationMappings,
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
    const claimsOnly = searchParams.get("claims") === "1";

    if (metaOnly) {
      return NextResponse.json(
        { summary: getQualificationMappingSummary() },
        { headers: NO_STORE_HEADERS },
      );
    }

    if (claimsOnly) {
      const qpCode = searchParams.get("qpCode")?.trim() || null;
      const nqrCode = searchParams.get("nqrCode")?.trim() || null;
      if (!qpCode && !nqrCode) {
        return NextResponse.json(
          {
            error: {
              code: "IDENTIFIER_REQUIRED",
              message: "Provide qpCode and/or nqrCode to evaluate qualification claims.",
            },
          },
          { status: 400, headers: NO_STORE_HEADERS },
        );
      }
      return NextResponse.json(
        { claims: getIndependentQualificationClaims({ qpCode, nqrCode }) },
        { headers: NO_STORE_HEADERS },
      );
    }

    const rawStatus = searchParams.get("status")?.trim() || undefined;
    const parsedStatus = rawStatus
      ? MappingReviewStatusSchema.safeParse(rawStatus)
      : null;
    if (parsedStatus && !parsedStatus.success) {
      return NextResponse.json(
        {
          error: {
            code: "INVALID_FILTER",
            message: `Invalid mapping status "${rawStatus}".`,
          },
        },
        { status: 400, headers: NO_STORE_HEADERS },
      );
    }

    const confirmedOnly = searchParams.get("confirmedOnly") === "1";
    const includeNoMatch = searchParams.get("includeNoMatch") !== "0";
    const discrepancyOnly = searchParams.get("discrepancyOnly") === "1";
    const page = parsePositiveInt(searchParams.get("page"), 1);
    const pageSize = Math.min(50, parsePositiveInt(searchParams.get("pageSize"), 20));

    const result = queryQualificationMappings({
      status: parsedStatus?.success ? parsedStatus.data : undefined,
      confirmedOnly,
      includeNoMatch,
      discrepancyOnly,
      qpCode: searchParams.get("qpCode") ?? undefined,
      nqrCode: searchParams.get("nqrCode") ?? undefined,
      ssc: searchParams.get("ssc") ?? undefined,
      awardingBody: searchParams.get("awardingBody") ?? undefined,
      sector: searchParams.get("sector") ?? undefined,
      q: searchParams.get("q") ?? undefined,
      page,
      pageSize,
    });

    return NextResponse.json(
      {
        summary: getQualificationMappingSummary(),
        ...result,
      },
      { headers: NO_STORE_HEADERS },
    );
  } catch (err) {
    return apiErrorResponse(err, "Could not query qualification mappings.");
  }
}
