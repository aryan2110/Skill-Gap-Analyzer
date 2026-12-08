import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { requireExistingSession } from "@/lib/auth/session";
import { connectToMongo } from "@/lib/db/connection";
import { AnalysisReportModel } from "@/lib/db/models";
import {
  getHistoricalSchemeStats2020,
  getStateWiseCentreStats2025,
  getSuggestedLocationsByState,
  getTrainingCentreDirectory,
  isValidIndianStateOrUT,
  normalizeStateName,
  searchTrainingCentresByLocation,
} from "@/lib/catalogues";
import {
  discoverAuditedCentres,
  getAuditedDistrictsByState,
} from "@/lib/catalogues/foundation";
import { apiErrorResponse } from "@/lib/validation/api-response";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, max-age=0",
};

function mergeSuggestedCitiesByState(
  base: Record<string, string[]>,
): Record<string, string[]> {
  const audited = getAuditedDistrictsByState();
  const merged: Record<string, string[]> = {};
  const allStates = new Set([...Object.keys(base), ...Object.keys(audited)]);
  for (const state of allStates) {
    const set = new Set<string>(base[state] ?? []);
    for (const opt of audited[state] ?? []) {
      set.add(opt.districtCanonical);
    }
    merged[state] = Array.from(set).sort((a, b) => a.localeCompare(b));
  }
  return merged;
}

function parsePositiveInt(raw: string | null, fallback: number): number {
  if (!raw) return fallback;
  const parsed = Number.parseInt(raw, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const metaOnly = searchParams.get("meta") === "1";
    const rawCity = (searchParams.get("city") ?? "").trim();
    const rawState = (searchParams.get("state") ?? searchParams.get("stateOrUT") ?? "").trim();
    const reportId = (searchParams.get("reportId") ?? "").trim();
    const partner = searchParams.get("partner")?.trim() || undefined;
    const q = searchParams.get("q")?.trim() || undefined;
    const page = parsePositiveInt(searchParams.get("page"), 1);
    const pageSize = Math.min(50, parsePositiveInt(searchParams.get("pageSize"), 20));

    const directory = getTrainingCentreDirectory();
    const historicalSchemeStats2020 = getHistoricalSchemeStats2020();
    const stateWiseStats2025 = getStateWiseCentreStats2025();
    const suggestedCitiesByState = mergeSuggestedCitiesByState(
      getSuggestedLocationsByState(),
    );

    // Metadata-only request (for city suggestions & collapsed archival stats — NEVER returns any Punjab centres)
    if (metaOnly && !rawCity && !rawState) {
      return NextResponse.json(
        {
          officialPortalLinks: directory.officialPortalLinks,
          suggestedCitiesByState,
          historicalSchemeStats2020,
          stateWiseStats2025,
          directoryCoverageNote: directory.availabilityNote,
        },
        { headers: NO_STORE_HEADERS },
      );
    }

    // Strict server-side validation: BOTH city/district and valid Indian State/UT are required.
    // Never return all 22 Punjab centres as a default or empty-query fallback.
    if (!rawCity || !rawState) {
      return NextResponse.json(
        {
          error: {
            code: "LOCATION_REQUIRED",
            message:
              "Both city/district and State/Union Territory are required to search training centres.",
          },
        },
        { status: 400, headers: NO_STORE_HEADERS },
      );
    }

    const canonicalState = normalizeStateName(rawState);
    if (!canonicalState || !isValidIndianStateOrUT(rawState)) {
      return NextResponse.json(
        {
          error: {
            code: "INVALID_STATE",
            message: `"${rawState}" is not a recognized Indian State or Union Territory.`,
          },
        },
        { status: 400, headers: NO_STORE_HEADERS },
      );
    }

    // Optional report context check (strictly scoped to caller's anonymous session)
    let reportContext: { reportId: string; targetTitle: string | null } | null = null;
    if (reportId) {
      if (!mongoose.Types.ObjectId.isValid(reportId)) {
        return NextResponse.json(
          { error: { code: "NOT_FOUND", message: "Report not found." } },
          { status: 404, headers: NO_STORE_HEADERS },
        );
      }
      const session = await requireExistingSession();
      if (!session) {
        return NextResponse.json(
          { error: { code: "UNAUTHORIZED", message: "No active session." } },
          { status: 401, headers: NO_STORE_HEADERS },
        );
      }
      await connectToMongo();
      const doc = await AnalysisReportModel.findOne({
        _id: reportId,
        ownerSessionId: session.sessionId,
      })
        .select({ targetRequirements: 1 })
        .lean();
      if (!doc) {
        return NextResponse.json(
          { error: { code: "NOT_FOUND", message: "Report not found." } },
          { status: 404, headers: NO_STORE_HEADERS },
        );
      }
      const target = doc.targetRequirements as { targetTitle?: string } | undefined;
      reportContext = {
        reportId,
        targetTitle: target?.targetTitle ?? null,
      };
    }

    const scopedResult = searchTrainingCentresByLocation({
      city: rawCity,
      stateOrUT: canonicalState,
    });

    const auditedDirectory = discoverAuditedCentres({
      city: rawCity,
      state: canonicalState,
      partner,
      q,
      page,
      pageSize,
    });

    return NextResponse.json(
      {
        searchLocation: scopedResult.searchLocation,
        cacheKey: scopedResult.cacheKey,
        individualCentres: scopedResult.individualCentres,
        mapReadyCentres: scopedResult.mapReadyCentres,
        districtAggregates: scopedResult.districtAggregates,
        statewideAggregate: scopedResult.statewideAggregate,
        auditedDirectory: auditedDirectory.ok ? auditedDirectory : null,
        officialPortalLinks: directory.officialPortalLinks,
        directoryCoverageNote: directory.availabilityNote,
        reportContext,
        suggestedCitiesByState,
        historicalSchemeStats2020,
        stateWiseStats2025,
      },
      { headers: NO_STORE_HEADERS },
    );
  } catch (err) {
    return apiErrorResponse(err, "Could not search training centre datasets.");
  }
}
