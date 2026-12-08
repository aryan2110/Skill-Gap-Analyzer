import fs from "node:fs";
import path from "node:path";
import {
  CatalogueManifestSchema,
  NqrCatalogueFileSchema,
  PmkvyCentresCatalogueFileSchema,
  QpCatalogueFileSchema,
  QualificationMappingsFileSchema,
  type CatalogueManifest,
  type DataQualityStatus,
  type NqrCatalogueFile,
  type NqrQualificationRecord,
  type PmkvyCentreRecord,
  type PmkvyCentresCatalogueFile,
  type PmkvyAssociationClaimStatus,
  type QpCatalogueFile,
  type QpRecord,
  type QualificationMappingsFile,
  type SourceValidityStatus,
} from "@/lib/catalogues/foundation/schemas";

// ============================================================================
// Server-Side Indexed Catalogue Store (Phase 1 Foundation)
// ============================================================================
// Loads versioned JSON files from src/data/catalogues/foundation/ once per
// process, validates against Zod schemas, and builds fast in-memory indexes.
// Never sends raw full datasets to the browser.
// ============================================================================

const FOUNDATION_DIR = path.join(
  process.cwd(),
  "src",
  "data",
  "catalogues",
  "foundation",
);

interface QpStoreCache {
  catalogue: QpCatalogueFile;
  byQpCode: Map<string, QpRecord[]>;
  sscOptions: string[];
  nsqfLevels: number[];
}

interface NqrStoreCache {
  catalogue: NqrCatalogueFile;
  byNqrCode: Map<string, NqrQualificationRecord[]>;
  sectorOptions: string[];
  awardingBodyOptions: string[];
  nsqfLevels: number[];
}

interface CentresStoreCache {
  catalogue: PmkvyCentresCatalogueFile;
  byTcId: Map<string, PmkvyCentreRecord[]>;
}

let cachedQpStore: QpStoreCache | null = null;
let cachedNqrStore: NqrStoreCache | null = null;
let cachedCentresStore: CentresStoreCache | null = null;
let cachedMappings: QualificationMappingsFile | null = null;
let cachedManifest: CatalogueManifest | null = null;

function readJsonFile<T>(filename: string): T {
  const fullPath = path.join(FOUNDATION_DIR, filename);
  return JSON.parse(fs.readFileSync(fullPath, "utf8")) as T;
}

export function resetFoundationCatalogueCacheForTest(): void {
  cachedQpStore = null;
  cachedNqrStore = null;
  cachedCentresStore = null;
  cachedMappings = null;
  cachedManifest = null;
}

export function getFoundationManifest(): CatalogueManifest {
  if (!cachedManifest) {
    cachedManifest = CatalogueManifestSchema.parse(
      readJsonFile("catalogue-manifest.v1.json"),
    );
  }
  return cachedManifest;
}

export function getQpStore(): QpStoreCache {
  if (!cachedQpStore) {
    const catalogue = QpCatalogueFileSchema.parse(
      readJsonFile("qp-catalogue.v1.json"),
    );
    const byQpCode = new Map<string, QpRecord[]>();
    const sscSet = new Set<string>();
    const nsqfSet = new Set<number>();

    for (const rec of catalogue.records) {
      const key = rec.qpCode.toUpperCase();
      const arr = byQpCode.get(key) ?? [];
      arr.push(rec);
      byQpCode.set(key, arr);

      if (rec.normalizedValues.sscName) {
        sscSet.add(rec.normalizedValues.sscName);
      }
      if (rec.normalizedValues.nsqfLevel !== null) {
        nsqfSet.add(rec.normalizedValues.nsqfLevel);
      }
    }

    cachedQpStore = {
      catalogue,
      byQpCode,
      sscOptions: Array.from(sscSet).sort((a, b) => a.localeCompare(b)),
      nsqfLevels: Array.from(nsqfSet).sort((a, b) => a - b),
    };
  }
  return cachedQpStore;
}

export function getNqrStore(): NqrStoreCache {
  if (!cachedNqrStore) {
    const catalogue = NqrCatalogueFileSchema.parse(
      readJsonFile("nqr-qualifications.v1.json"),
    );
    const byNqrCode = new Map<string, NqrQualificationRecord[]>();
    const sectorSet = new Set<string>();
    const abSet = new Set<string>();
    const nsqfSet = new Set<number>();

    for (const rec of catalogue.records) {
      const key = rec.nqrCode.toUpperCase();
      const arr = byNqrCode.get(key) ?? [];
      arr.push(rec);
      byNqrCode.set(key, arr);

      if (rec.normalizedValues.sector) {
        sectorSet.add(rec.normalizedValues.sector);
      }
      if (rec.normalizedValues.awardingBody) {
        abSet.add(rec.normalizedValues.awardingBody);
      }
      if (rec.normalizedValues.nsqfLevel !== null) {
        nsqfSet.add(rec.normalizedValues.nsqfLevel);
      }
    }

    cachedNqrStore = {
      catalogue,
      byNqrCode,
      sectorOptions: Array.from(sectorSet).sort((a, b) => a.localeCompare(b)),
      awardingBodyOptions: Array.from(abSet).sort((a, b) => a.localeCompare(b)),
      nsqfLevels: Array.from(nsqfSet).sort((a, b) => a - b),
    };
  }
  return cachedNqrStore;
}

export function getPmkvyCentresStore(): CentresStoreCache {
  if (!cachedCentresStore) {
    const catalogue = PmkvyCentresCatalogueFileSchema.parse(
      readJsonFile("pmkvy-training-centres.v1.json"),
    );
    const byTcId = new Map<string, PmkvyCentreRecord[]>();

    for (const rec of catalogue.records) {
      const key = rec.tcId.toUpperCase();
      const arr = byTcId.get(key) ?? [];
      arr.push(rec);
      byTcId.set(key, arr);
    }

    cachedCentresStore = {
      catalogue,
      byTcId,
    };
  }
  return cachedCentresStore;
}

export function getQualificationMappingsFile(): QualificationMappingsFile {
  if (!cachedMappings) {
    cachedMappings = QualificationMappingsFileSchema.parse(
      readJsonFile("qualification-mappings.v1.json"),
    );
  }
  return cachedMappings;
}

// ============================================================================
// Typed Query Services — QP Catalogue
// ============================================================================

export interface QpQueryOptions {
  q?: string;
  ssc?: string;
  nsqfLevel?: number | null;
  dataQualityStatus?: DataQualityStatus;
  includeQuarantined?: boolean;
  page?: number;
  pageSize?: number;
}

export interface PaginatedResult<T> {
  items: T[];
  pagination: {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
  };
}

export function getQpByCode(qpCode: string): QpRecord[] {
  const key = qpCode.trim().toUpperCase();
  if (!key) return [];
  return getQpStore().byQpCode.get(key) ?? [];
}

export function queryQpCatalogue(
  options: QpQueryOptions = {},
): PaginatedResult<QpRecord> & {
  excludedQuarantinedCount: number;
  filterOptions: { sscNames: string[]; nsqfLevels: number[] };
} {
  const store = getQpStore();
  const q = options.q?.trim().toLowerCase() ?? "";
  const ssc = options.ssc?.trim().toLowerCase() ?? "";
  const includeQuarantined = options.includeQuarantined === true;
  const page = Math.max(1, Math.floor(options.page ?? 1));
  const pageSize = Math.min(50, Math.max(1, Math.floor(options.pageSize ?? 20)));

  let excludedQuarantinedCount = 0;
  const matched: QpRecord[] = [];

  for (const rec of store.catalogue.records) {
    if (rec.dataQualityStatus === "excluded_conflict" && !includeQuarantined) {
      excludedQuarantinedCount += 1;
      continue;
    }
    if (options.dataQualityStatus && rec.dataQualityStatus !== options.dataQualityStatus) {
      continue;
    }
    if (ssc && rec.normalizedValues.sscName.toLowerCase() !== ssc) {
      continue;
    }
    if (
      options.nsqfLevel !== undefined &&
      options.nsqfLevel !== null &&
      rec.normalizedValues.nsqfLevel !== options.nsqfLevel
    ) {
      continue;
    }
    if (q) {
      const haystack = `${rec.qpCode} ${rec.normalizedValues.jobRoleName} ${rec.normalizedValues.sscName}`.toLowerCase();
      if (!haystack.includes(q)) continue;
    }
    matched.push(rec);
  }

  matched.sort(
    (a, b) =>
      a.normalizedValues.jobRoleName.localeCompare(b.normalizedValues.jobRoleName) ||
      a.qpCode.localeCompare(b.qpCode) ||
      a.provenance.sourceRow - b.provenance.sourceRow,
  );

  const totalItems = matched.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * pageSize;

  return {
    items: matched.slice(start, start + pageSize),
    pagination: {
      page: safePage,
      pageSize,
      totalItems,
      totalPages,
    },
    excludedQuarantinedCount,
    filterOptions: {
      sscNames: store.sscOptions,
      nsqfLevels: store.nsqfLevels,
    },
  };
}

// ============================================================================
// Typed Query Services — NQR Qualification Catalogue
// ============================================================================

export interface NqrQueryOptions {
  q?: string;
  sector?: string;
  awardingBody?: string;
  nsqfLevel?: number | null;
  validityStatus?: SourceValidityStatus;
  dataQualityStatus?: DataQualityStatus;
  pmkvySchemeAssociation?: PmkvyAssociationClaimStatus;
  includeQuarantined?: boolean;
  page?: number;
  pageSize?: number;
}

export function getNqrByCode(nqrCode: string): NqrQualificationRecord[] {
  const key = nqrCode.trim().toUpperCase();
  if (!key) return [];
  return getNqrStore().byNqrCode.get(key) ?? [];
}

export function queryNqrCatalogue(
  options: NqrQueryOptions = {},
): PaginatedResult<NqrQualificationRecord> & {
  excludedQuarantinedCount: number;
  filterOptions: {
    sectors: string[];
    awardingBodies: string[];
    nsqfLevels: number[];
  };
} {
  const store = getNqrStore();
  const q = options.q?.trim().toLowerCase() ?? "";
  const sector = options.sector?.trim().toLowerCase() ?? "";
  const awardingBody = options.awardingBody?.trim().toLowerCase() ?? "";
  const includeQuarantined = options.includeQuarantined === true;
  const page = Math.max(1, Math.floor(options.page ?? 1));
  const pageSize = Math.min(50, Math.max(1, Math.floor(options.pageSize ?? 20)));

  let excludedQuarantinedCount = 0;
  const matched: NqrQualificationRecord[] = [];

  for (const rec of store.catalogue.records) {
    if (rec.dataQualityStatus === "excluded_conflict" && !includeQuarantined) {
      excludedQuarantinedCount += 1;
      continue;
    }
    if (options.dataQualityStatus && rec.dataQualityStatus !== options.dataQualityStatus) {
      continue;
    }
    if (options.validityStatus && rec.sourceValidity.status !== options.validityStatus) {
      continue;
    }
    if (
      options.pmkvySchemeAssociation &&
      rec.claims.pmkvySchemeAssociation !== options.pmkvySchemeAssociation
    ) {
      continue;
    }
    if (sector && (rec.normalizedValues.sector ?? "").toLowerCase() !== sector) {
      continue;
    }
    if (awardingBody && rec.normalizedValues.awardingBody.toLowerCase() !== awardingBody) {
      continue;
    }
    if (
      options.nsqfLevel !== undefined &&
      options.nsqfLevel !== null &&
      rec.normalizedValues.nsqfLevel !== options.nsqfLevel
    ) {
      continue;
    }
    if (q) {
      const haystack = [
        rec.nqrCode,
        rec.normalizedValues.title,
        rec.normalizedValues.sector ?? "",
        rec.normalizedValues.awardingBody,
        rec.normalizedValues.proposedOccupations ?? "",
      ]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(q)) continue;
    }
    matched.push(rec);
  }

  matched.sort(
    (a, b) =>
      a.normalizedValues.title.localeCompare(b.normalizedValues.title) ||
      a.nqrCode.localeCompare(b.nqrCode) ||
      a.provenance.sourceRow - b.provenance.sourceRow,
  );

  const totalItems = matched.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * pageSize;

  return {
    items: matched.slice(start, start + pageSize),
    pagination: {
      page: safePage,
      pageSize,
      totalItems,
      totalPages,
    },
    excludedQuarantinedCount,
    filterOptions: {
      sectors: store.sectorOptions,
      awardingBodies: store.awardingBodyOptions,
      nsqfLevels: store.nsqfLevels,
    },
  };
}

export function getCentreByTcId(tcId: string): PmkvyCentreRecord[] {
  const key = tcId.trim().toUpperCase();
  if (!key) return [];
  return getPmkvyCentresStore().byTcId.get(key) ?? [];
}
