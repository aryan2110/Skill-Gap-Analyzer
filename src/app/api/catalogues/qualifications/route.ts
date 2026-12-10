import { NextResponse } from "next/server";
import {
  DataQualityStatusSchema,
  PmkvyAssociationClaimStatusSchema,
  SourceValidityStatusSchema,
  getFoundationManifest,
  getNqrStore,
  getQpStore,
  queryNqrCatalogue,
  queryQpCatalogue,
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

function parseOptionalNumber(raw: string | null): number | null {
  if (!raw || !raw.trim()) return null;
  const num = Number(raw.trim());
  return Number.isFinite(num) ? num : null;
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const metaOnly = searchParams.get("meta") === "1";
    const type = (searchParams.get("type") ?? "nqr").trim().toLowerCase();

    if (metaOnly) {
      const manifest = getFoundationManifest();
      const qpStore = getQpStore();
      const nqrStore = getNqrStore();
      return NextResponse.json(
        {
          manifest,
          filterOptions: {
            qp: {
              sscNames: qpStore.sscOptions,
              nsqfLevels: qpStore.nsqfLevels,
            },
            nqr: {
              sectors: nqrStore.sectorOptions,
              awardingBodies: nqrStore.awardingBodyOptions,
              nsqfLevels: nqrStore.nsqfLevels,
              validityCounts: nqrStore.catalogue.validityCounts,
            },
          },
        },
        { headers: NO_STORE_HEADERS },
      );
    }

    const q = searchParams.get("q") ?? undefined;
    const nsqfLevel = parseOptionalNumber(searchParams.get("nsqfLevel"));
    const includeQuarantined = searchParams.get("includeQuarantined") === "1";
    const page = parsePositiveInt(searchParams.get("page"), 1);
    const pageSize = Math.min(50, parsePositiveInt(searchParams.get("pageSize"), 20));

    const rawQuality = searchParams.get("dataQualityStatus")?.trim() || undefined;
    const parsedQuality = rawQuality
      ? DataQualityStatusSchema.safeParse(rawQuality)
      : null;
    if (parsedQuality && !parsedQuality.success) {
      return NextResponse.json(
        {
          error: {
            code: "INVALID_FILTER",
            message: `Invalid dataQualityStatus filter "${rawQuality}".`,
          },
        },
        { status: 400, headers: NO_STORE_HEADERS },
      );
    }

    if (type === "qp") {
      const ssc = searchParams.get("ssc") ?? undefined;
      const result = queryQpCatalogue({
        q,
        ssc,
        nsqfLevel,
        dataQualityStatus: parsedQuality?.success ? parsedQuality.data : undefined,
        includeQuarantined,
        page,
        pageSize,
      });

      const store = getQpStore();
      return NextResponse.json(
        {
          type: "qp",
          schemaVersion: store.catalogue.schemaVersion,
          sourceFilename: store.catalogue.sourceFilename,
          sourceSnapshotDate: store.catalogue.sourceSnapshotDate,
          statusCounts: store.catalogue.statusCounts,
          ...result,
        },
        { headers: NO_STORE_HEADERS },
      );
    }

    if (type !== "nqr") {
      return NextResponse.json(
        {
          error: {
            code: "INVALID_TYPE",
            message: `Unsupported catalogue type "${type}". Use "nqr" or "qp".`,
          },
        },
        { status: 400, headers: NO_STORE_HEADERS },
      );
    }

    const sector = searchParams.get("sector") ?? undefined;
    const awardingBody = searchParams.get("awardingBody") ?? undefined;
    const rawValidity = searchParams.get("validityStatus")?.trim() || undefined;
    const parsedValidity = rawValidity
      ? SourceValidityStatusSchema.safeParse(rawValidity)
      : null;
    if (parsedValidity && !parsedValidity.success) {
      return NextResponse.json(
        {
          error: {
            code: "INVALID_FILTER",
            message: `Invalid validityStatus filter "${rawValidity}".`,
          },
        },
        { status: 400, headers: NO_STORE_HEADERS },
      );
    }

    const rawPmkvy = searchParams.get("pmkvyStatus")?.trim() || undefined;
    const parsedPmkvy = rawPmkvy
      ? PmkvyAssociationClaimStatusSchema.safeParse(rawPmkvy)
      : null;
    if (parsedPmkvy && !parsedPmkvy.success) {
      return NextResponse.json(
        {
          error: {
            code: "INVALID_FILTER",
            message: `Invalid pmkvyStatus filter "${rawPmkvy}".`,
          },
        },
        { status: 400, headers: NO_STORE_HEADERS },
      );
    }

    const result = queryNqrCatalogue({
      q,
      sector,
      awardingBody,
      nsqfLevel,
      validityStatus: parsedValidity?.success ? parsedValidity.data : undefined,
      dataQualityStatus: parsedQuality?.success ? parsedQuality.data : undefined,
      pmkvySchemeAssociation: parsedPmkvy?.success ? parsedPmkvy.data : undefined,
      includeQuarantined,
      page,
      pageSize,
    });

    const store = getNqrStore();
    return NextResponse.json(
      {
        type: "nqr",
        schemaVersion: store.catalogue.schemaVersion,
        sourceFilename: store.catalogue.sourceFilename,
        sourceSnapshotDate: store.catalogue.sourceSnapshotDate,
        statusCounts: store.catalogue.statusCounts,
        validityCounts: store.catalogue.validityCounts,
        ...result,
      },
      { headers: NO_STORE_HEADERS },
    );
  } catch (err) {
    return apiErrorResponse(err, "Could not query qualification catalogues.");
  }
}
