import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  buildFoundationCatalogues,
  discoverAuditedCentres,
  getAuditedCentreDiscoveryMetadata,
  getCentreByTcId,
  getFoundationManifest,
  getIndependentQualificationClaims,
  getMappingsForNqrCode,
  getMappingsForQpCode,
  getNqrByCode,
  getNqrStore,
  getPendingSscAliasCandidates,
  getPmkvyCentresStore,
  getQpByCode,
  getQpStore,
  getQualificationMappingSummary,
  getQualificationMappingsFile,
  ingestFoundationCataloguesFromWorkspace,
  queryNqrCatalogue,
  queryQpCatalogue,
  queryQualificationMappings,
  sha256File,
  type FoundationIngestionInput,
} from "@/lib/catalogues/foundation";
import { GET as qualificationsGet } from "@/app/api/catalogues/qualifications/route";
import { GET as mappingsGet } from "@/app/api/catalogues/mappings/route";
import { GET as centresSearchGet } from "@/app/api/centres/search/route";
import { GET as cataloguesCentresGet } from "@/app/api/catalogues/centres/route";

const ROOT_DIR = process.cwd();

describe("MARG Phases 1–3: Catalogue Foundation, Qualification Mapping & Centre Discovery", () => {
  // 1. Catalogue record counts and source traceability
  it("preserves exact record counts and 100% source traceability across all three catalogues", () => {
    const manifest = getFoundationManifest();
    const qpStore = getQpStore();
    const nqrStore = getNqrStore();
    const centresStore = getPmkvyCentresStore();

    expect(qpStore.catalogue.totalRecords).toBe(1598);
    expect(qpStore.catalogue.uniquePrimaryIds).toBe(1587);
    expect(qpStore.catalogue.records).toHaveLength(1598);

    expect(nqrStore.catalogue.totalRecords).toBe(2814);
    expect(nqrStore.catalogue.uniquePrimaryIds).toBe(2813);
    expect(nqrStore.catalogue.records).toHaveLength(2814);

    expect(centresStore.catalogue.totalRecords).toBe(4029);
    expect(centresStore.catalogue.uniquePrimaryIds).toBe(4027);
    expect(centresStore.catalogue.records).toHaveLength(4029);

    // Every single record carries full provenance
    for (const r of qpStore.catalogue.records) {
      expect(r.provenance.sourceDataset).toBe("courses_js");
      expect(r.provenance.sourceFilename).toBe("Courses.js");
      expect(r.provenance.sourceRow).toBeGreaterThan(0);
      expect(r.provenance.sourceInputSha256).toHaveLength(64);
    }
    for (const r of nqrStore.catalogue.records) {
      expect(r.provenance.sourceDataset).toBe("nqr_qualifications_xlsx");
      expect(r.provenance.sourceFilename).toBe("Qualifications 07-12-2026 08_50_50.xlsx");
      expect(r.provenance.sourceRow).toBeGreaterThan(0);
      expect(r.provenance.sourceInputSha256).toHaveLength(64);
    }
    for (const r of centresStore.catalogue.records) {
      expect(r.provenance.sourceDataset).toBe("pmkvy_4029_training_centres");
      expect(r.provenance.sourceFilename).toBe("pmkvy_4029_training_centers.csv");
      expect(r.provenance.sourceRow).toBeGreaterThan(1);
      expect(r.provenance.sourceSnapshotDate).toBe("2025-06-16");
      expect(r.provenance.sourceInputSha256).toHaveLength(64);
    }

    // Status counts reconcile 100% with total records
    const qpSum =
      manifest.datasets.qp.usableUnverified +
      manifest.datasets.qp.needsReview +
      manifest.datasets.qp.excludedConflict +
      manifest.datasets.qp.verified;
    expect(qpSum).toBe(1598);

    const nqrSum =
      manifest.datasets.nqr.usableUnverified +
      manifest.datasets.nqr.needsReview +
      manifest.datasets.nqr.excludedConflict +
      manifest.datasets.nqr.verified;
    expect(nqrSum).toBe(2814);

    const tcSum =
      manifest.datasets.centres.usableUnverified +
      manifest.datasets.centres.needsReview +
      manifest.datasets.centres.excludedConflict +
      manifest.datasets.centres.verified;
    expect(tcSum).toBe(4029);

    // Original immutable input files remain unmodified (SHA-256 unchanged)
    for (const item of manifest.inputChecksums) {
      const fullPath = path.join(ROOT_DIR, item.relativePath);
      expect(fs.existsSync(fullPath)).toBe(true);
      const actual = sha256File(fullPath);
      expect(actual.sha256).toBe(item.sha256);
      expect(actual.sizeBytes).toBe(item.sizeBytes);
    }
  });

  // 2. Duplicate identifier handling
  it("preserves exact duplicate QP evidence, never merges distinct QP codes or distinct TC IDs by title/name", () => {
    // 8 exact duplicate QP groups -> 16 rows flagged needs_review with duplicateSourceRows
    const rasRows = getQpByCode("RAS/Q0107");
    expect(rasRows).toHaveLength(2);
    for (const r of rasRows) {
      expect(r.dataQualityStatus).toBe("needs_review");
      expect(r.duplicateEvidence.classification).toBe("exact_duplicate");
      expect(r.duplicateEvidence.duplicateSourceRows).toEqual([748, 1594]);
      expect(r.duplicateEvidence.conflictingFields).toEqual([]);
      expect(r.quarantinedFromRecommendations).toBe(false);
    }

    // Same job role under different QP codes (e.g., PwD variant) kept strictly separate
    const regularAnimator = getQpByCode("MES/Q0701");
    const pwdAnimator = getQpByCode("PWD/MES/Q0701");
    expect(regularAnimator).toHaveLength(1);
    expect(pwdAnimator).toHaveLength(1);
    expect(regularAnimator[0]?.sameRoleDistinctQpCodes).toContain("PWD/MES/Q0701");

    // Repeated centre names with distinct TC IDs kept separate
    const tc1 = getCentreByTcId("TC024787");
    const tc2 = getCentreByTcId("TC154040");
    expect(tc1).toHaveLength(1);
    expect(tc2).toHaveLength(1);
    expect(tc1[0]?.normalizedValues.centreName).toBe(tc2[0]?.normalizedValues.centreName);
    expect(tc1[0]?.repeatedNameGroup.hasRepeatedNameAcrossDistinctTcIds).toBe(true);
    expect(tc1[0]?.dataQualityStatus).toBe("usable_unverified");
  });

  // 3. Conflicting QP and NQR record quarantine
  it("quarantines conflicting QP codes and conflicting duplicate NQR code from default queries", () => {
    const conflictingQps = ["HSS/Q5501", "MEP/Q0201", "MEP/Q0202"];
    for (const code of conflictingQps) {
      const rows = getQpByCode(code);
      expect(rows).toHaveLength(2);
      for (const r of rows) {
        expect(r.dataQualityStatus).toBe("excluded_conflict");
        expect(r.quarantinedFromRecommendations).toBe(true);
        expect(r.duplicateEvidence.classification).toBe("conflicting_duplicate");
        expect(r.duplicateEvidence.conflictingFields.length).toBeGreaterThan(0);
        expect(r.reviewOrExclusionReason).toContain("Quarantined");
      }

      // Excluded by default from queryQpCatalogue
      const defaultRes = queryQpCatalogue({ q: code });
      expect(defaultRes.items.some((r) => r.qpCode === code)).toBe(false);
      expect(defaultRes.excludedQuarantinedCount).toBe(6);

      // Visible only when includeQuarantined=true
      const auditRes = queryQpCatalogue({ q: code, includeQuarantined: true });
      expect(auditRes.items.filter((r) => r.qpCode === code)).toHaveLength(2);
    }

    // Conflicting duplicate NQR code: QG-04-ES-00913-2023-V1-SCGJ
    const conflictingNqr = getNqrByCode("QG-04-ES-00913-2023-V1-SCGJ");
    expect(conflictingNqr).toHaveLength(2);
    for (const r of conflictingNqr) {
      expect(r.dataQualityStatus).toBe("excluded_conflict");
      expect(r.quarantinedFromRecommendations).toBe(true);
      expect(r.duplicateEvidence.classification).toBe("conflicting_duplicate");
      expect(r.duplicateEvidence.duplicateSourceRows).toEqual([538, 546]);
      expect(r.duplicateEvidence.conflictingFields).toEqual(
        expect.arrayContaining(["title", "nsqfLevel", "notationalHours"]),
      );
    }

    const nqrDefaultRes = queryNqrCatalogue({ q: "QG-04-ES-00913-2023-V1-SCGJ" });
    expect(nqrDefaultRes.items).toHaveLength(0);
    expect(nqrDefaultRes.excludedQuarantinedCount).toBe(2);
  });

  // 4. Centre TC ID conflicts
  it("quarantines both conflicting TC IDs (TC109584 and TC159275) from training centre discovery", () => {
    for (const tcId of ["TC109584", "TC159275"]) {
      const rows = getCentreByTcId(tcId);
      expect(rows).toHaveLength(2);
      for (const r of rows) {
        expect(r.dataQualityStatus).toBe("excluded_conflict");
        expect(r.quarantinedFromDiscovery).toBe(true);
        expect(r.duplicateEvidence.classification).toBe("conflicting_duplicate_tc_id");
        expect(r.duplicateEvidence.conflictingFields.length).toBeGreaterThan(0);
      }
    }

    // Hoshiarpur, Punjab -> TC109584 (2 rows) excluded & reported in excludedConflictCount
    const hoshiarpur = discoverAuditedCentres({ city: "Hoshiarpur", state: "Punjab" });
    expect(hoshiarpur.ok).toBe(true);
    if (hoshiarpur.ok) {
      expect(hoshiarpur.excludedConflictCount).toBe(2);
      expect(hoshiarpur.centres.some((c) => c.tcId === "TC109584")).toBe(false);
    }

    // Dehradun, Uttarakhand -> TC159275 (2 rows) excluded & reported in excludedConflictCount
    const dehradun = discoverAuditedCentres({ city: "Dehradun", state: "Uttarakhand" });
    expect(dehradun.ok).toBe(true);
    if (dehradun.ok) {
      expect(dehradun.excludedConflictCount).toBe(2);
      expect(dehradun.centres.some((c) => c.tcId === "TC159275")).toBe(false);
    }
  });

  // 5. Invalid training-hour values
  it("flags all 7 invalid training-hour records and 60 component discrepancies without substituting estimated hours", () => {
    const nqrRecords = getNqrStore().catalogue.records;
    const invalidHours = nqrRecords.filter(
      (r) => r.trainingDelivery.hoursConsistencyStatus === "invalid_numeric_value",
    );
    expect(invalidHours).toHaveLength(7);

    for (const rec of invalidHours) {
      expect(rec.dataQualityStatus).toBe("needs_review");
      expect(rec.reviewOrExclusionReason).toMatch(/Invalid training-hour values/i);
      // Preserved raw min > max without auto-swapping or estimating
      expect(rec.normalizedValues.minimumNotationalHours).toBeGreaterThan(
        rec.normalizedValues.maximumNotationalHours!,
      );
    }

    // Specific known record check: Row 1078 (min=870, max=510)
    const row1078 = getNqrByCode("QG-04-TH-02007-2024-V1-THSC")[0];
    expect(row1078).toBeDefined();
    expect(row1078?.normalizedValues.minimumNotationalHours).toBe(870);
    expect(row1078?.normalizedValues.maximumNotationalHours).toBe(510);
    expect(row1078?.originalValues.minimumNotationalHours).toBe("870 Hours");
    expect(row1078?.originalValues.maximumNotationalHours).toBe("510 Hours");

    // 60 other hours discrepancies (22 exceed + 32 below + 6 incomplete)
    const nonConsistent = nqrRecords.filter(
      (r) =>
        r.trainingDelivery.hoursConsistencyStatus !== "consistent" &&
        r.trainingDelivery.hoursConsistencyStatus !== "invalid_numeric_value",
    );
    expect(nonConsistent).toHaveLength(60);
    expect(nonConsistent.every((r) => r.dataQualityStatus === "needs_review")).toBe(true);
  });

  // 6. Missing dates and date anomalies
  it("flags all 3 date anomalies, preserves snapshot caveat on 1,053 past-validity records, and handles missing dates in fixtures", () => {
    const nqrCatalogue = getNqrStore().catalogue;
    expect(nqrCatalogue.validityCounts.date_anomaly_needs_review).toBe(3);
    expect(nqrCatalogue.validityCounts.past_listed_validity).toBe(1053);
    expect(nqrCatalogue.validityCounts.within_listed_validity).toBe(1758);

    const dateAnomalies = nqrCatalogue.records.filter(
      (r) => r.sourceValidity.status === "date_anomaly_needs_review",
    );
    expect(dateAnomalies.map((r) => r.nqrCode).sort()).toEqual([
      "2022/ME/MESC/05694",
      "2022/ME/MESC/05701",
      "QG-03-AG-00580-2023-V1-FICSI",
    ]);
    for (const r of dateAnomalies) {
      expect(r.dataQualityStatus).toBe("needs_review");
      expect(r.reviewOrExclusionReason).toMatch(/Date anomaly/i);
    }

    const pastValidity = nqrCatalogue.records.find(
      (r) => r.sourceValidity.status === "past_listed_validity",
    );
    expect(pastValidity?.sourceValidity.caveat).toMatch(
      /does not prove no newer version exists/i,
    );

    // Synthetic fixture with missing approval/validity dates never fabricates dates
    const fixtureInput: FoundationIngestionInput = {
      auditReferenceDate: "2026-12-07",
      inputChecksums: [
        { fileName: "Courses.js", relativePath: "x", sizeBytes: 1, sha256: "a".repeat(64) },
        {
          fileName: "Qualifications 07-12-2026 08_50_50.xlsx",
          relativePath: "y",
          sizeBytes: 1,
          sha256: "b".repeat(64),
        },
        {
          fileName: "pmkvy_4029_training_centers.csv",
          relativePath: "z",
          sizeBytes: 1,
          sha256: "c".repeat(64),
        },
      ],
      qpRecords: [],
      nqrRecords: [
        {
          nqrCode: "FIXTURE-NQR-001",
          titleRaw: "Fixture Missing Date Qualification",
          titleNormalized: "Fixture Missing Date Qualification",
          description: "Fixture",
          sectorRaw: "IT-ITeS",
          sectorNormalized: "IT-ITeS",
          nsqfLevel: 4,
          nsqfLevelRaw: "Level 4",
          minimumNotationalHours: 300,
          maximumNotationalHours: 300,
          trainingDeliveryComponents: {
            components: { Theory: 100, Practical: 200 },
            componentSum: 300,
            mandatoryComponentSum: 300,
            diffFromMin: 0,
            diffFromMax: 0,
            missingComponents: [],
            invalidComponents: {},
            hoursConsistencyStatus: "consistent",
          },
          originalApprovalDate: null,
          validTill: null,
          validityStatus: "needs_review",
          awardingBody: "Fixture Awarding Body",
          proposedOccupations: "",
          progressionPathway: "",
          qualificationType: "General Qualification",
          pmkvySchemeAssociation: "not_established",
          sourceRow: 4,
          sourceDataset: "nqr_qualifications_xlsx",
          normalizationNotes: [],
          dataQualityFlags: [],
        },
      ],
      centreRecords: [],
      crosswalkRows: [],
      districtReviewRows: [],
    };

    const built = buildFoundationCatalogues(fixtureInput);
    const rec = built.nqrCatalogue.records[0]!;
    expect(rec.normalizedValues.originalApprovalDateIso).toBeNull();
    expect(rec.normalizedValues.validTillIso).toBeNull();
    expect(rec.sourceValidity.status).toBe("date_anomaly_needs_review");
    expect(rec.dataQualityStatus).toBe("needs_review");
  });

  // 7. Original value preservation after normalization
  it("preserves original raw values separately from normalized values across all catalogues", () => {
    // NQR: collapsed repeated whitespace in title + parsed NSQF level + ISO date
    const nqrRec = getNqrByCode("2020/HYC/HSSCI/3770")[0]!;
    expect(nqrRec.originalValues.title).toBe("Line Patrolling Man (Oil  Gas)");
    expect(nqrRec.normalizedValues.title).toBe("Line Patrolling Man (Oil Gas)");
    expect(nqrRec.originalValues.nsqfLevel).toBe("Level 3");
    expect(nqrRec.normalizedValues.nsqfLevel).toBe(3);
    expect(nqrRec.originalValues.originalApprovalDate).toBe("17 Nov 2022");
    expect(nqrRec.normalizedValues.originalApprovalDateIso).toBe("2022-11-17");

    // QP: missing NSQF level preserved as empty original + null normalized
    const missingNsqfQp = getQpByCode("HYC/Q3301")[0]!;
    expect(missingNsqfQp.originalValues.nsqfLevel).toBe("");
    expect(missingNsqfQp.normalizedValues.nsqfLevel).toBeNull();
    expect(missingNsqfQp.dataQualityStatus).toBe("needs_review");

    // Centres: state & district canonicalization keeps original untouched
    const sasNagarCentres = discoverAuditedCentres({ city: "S.A.S. Nagar", state: "Punjab" });
    expect(sasNagarCentres.ok).toBe(true);
    if (sasNagarCentres.ok) {
      expect(sasNagarCentres.centres.length).toBe(7);
      const first = sasNagarCentres.centres[0]!;
      expect(first.originalValues.district).toBe("S.A.S Nagar");
      expect(first.normalizedValues.districtCanonical).toBe("S.A.S. Nagar");
    }

    const jkCentres = discoverAuditedCentres({ city: "Srinagar", state: "Jammu and Kashmir" });
    expect(jkCentres.ok).toBe(true);
    if (jkCentres.ok) {
      expect(jkCentres.centres.length).toBeGreaterThan(0);
      expect(jkCentres.centres[0]?.originalValues.state).toBe("Jammu And Kashmir");
      expect(jkCentres.centres[0]?.normalizedValues.stateCanonical).toBe("Jammu and Kashmir");
    }
  });

  // 8. State-scoped district matching
  it("performs indexed state-scoped district matching, approved aliases, partner filtering, and pagination", () => {
    const kanpur = discoverAuditedCentres({ city: "Kanpur", state: "Uttar Pradesh" });
    expect(kanpur.ok).toBe(true);
    if (kanpur.ok) {
      expect(kanpur.location.matchStatus).toBe("approved_city_to_district_alias");
      expect(kanpur.location.matchedDistrictCanonical).toBe("Kanpur Nagar");
      expect(kanpur.pagination.totalItems).toBe(9);
      expect(
        kanpur.centres.every(
          (c) =>
            c.normalizedValues.stateLookupCanonical === "Uttar Pradesh" &&
            c.normalizedValues.districtCanonical === "Kanpur Nagar",
        ),
      ).toBe(true);
    }

    // Deterministic punctuation/case insensitivity: "s.a.s nagar" == "S.A.S. Nagar"
    const sasLower = discoverAuditedCentres({ city: "s.a.s nagar", state: "punjab" });
    expect(sasLower.ok).toBe(true);
    if (sasLower.ok) {
      expect(sasLower.pagination.totalItems).toBe(7);
    }

    // Pagination & predictable sorting
    const page1 = discoverAuditedCentres({
      city: "Ludhiana",
      state: "Punjab",
      page: 1,
      pageSize: 5,
    });
    const page2 = discoverAuditedCentres({
      city: "Ludhiana",
      state: "Punjab",
      page: 2,
      pageSize: 5,
    });
    expect(page1.ok && page2.ok).toBe(true);
    if (page1.ok && page2.ok) {
      expect(page1.pagination.totalItems).toBe(11);
      expect(page1.pagination.totalPages).toBe(3);
      expect(page1.centres).toHaveLength(5);
      expect(page2.centres).toHaveLength(5);
      const ids1 = new Set(page1.centres.map((c) => c.tcId));
      expect(page2.centres.some((c) => ids1.has(c.tcId))).toBe(false);
    }
  });

  // 9. Mandatory city/district and state validation
  it("rejects searches missing either city/district or state, or with an invalid state", async () => {
    expect(discoverAuditedCentres({ city: "", state: "Punjab" })).toMatchObject({
      ok: false,
      errorCode: "LOCATION_REQUIRED",
    });
    expect(discoverAuditedCentres({ city: "Ludhiana", state: "" })).toMatchObject({
      ok: false,
      errorCode: "LOCATION_REQUIRED",
    });
    expect(discoverAuditedCentres({ city: "   ", state: "   " })).toMatchObject({
      ok: false,
      errorCode: "LOCATION_REQUIRED",
    });
    expect(discoverAuditedCentres({ city: "Ludhiana", state: "NotAState" })).toMatchObject({
      ok: false,
      errorCode: "INVALID_STATE",
    });

    // HTTP route validation on /api/centres/search
    const missingStateRes = await centresSearchGet(
      new Request("http://localhost:3000/api/centres/search?city=Ludhiana"),
    );
    expect(missingStateRes.status).toBe(400);

    const missingCityRes = await centresSearchGet(
      new Request("http://localhost:3000/api/centres/search?state=Punjab"),
    );
    expect(missingCityRes.status).toBe(400);
  });

  // 10. No cross-state false matches (all 5 homonymous districts)
  it("strictly isolates homonymous districts across states with zero cross-state leakage", () => {
    const pairs: Array<[string, string, string]> = [
      ["Aurangabad", "Bihar", "Maharashtra"],
      ["Bilaspur", "Chhattisgarh", "Himachal Pradesh"],
      ["Pratapgarh", "Rajasthan", "Uttar Pradesh"],
      ["Balrampur", "Chhattisgarh", "Uttar Pradesh"],
      ["Hamirpur", "Himachal Pradesh", "Uttar Pradesh"],
    ];

    for (const [district, stateA, stateB] of pairs) {
      const resA = discoverAuditedCentres({ city: district, state: stateA });
      const resB = discoverAuditedCentres({ city: district, state: stateB });
      expect(resA.ok && resB.ok).toBe(true);
      if (resA.ok && resB.ok) {
        expect(resA.centres.length).toBeGreaterThan(0);
        expect(resB.centres.length).toBeGreaterThan(0);
        expect(
          resA.centres.every((c) => c.normalizedValues.stateLookupCanonical === stateA),
        ).toBe(true);
        expect(
          resB.centres.every((c) => c.normalizedValues.stateLookupCanonical === stateB),
        ).toBe(true);
        const idsA = new Set(resA.centres.map((c) => c.tcId));
        expect(resB.centres.some((c) => idsA.has(c.tcId))).toBe(false);
      }
    }

    // Punjab alias "Phagwara" MUST NOT match when State is Uttar Pradesh
    const wrongStateAlias = discoverAuditedCentres({
      city: "Phagwara",
      state: "Uttar Pradesh",
    });
    expect(wrongStateAlias.ok).toBe(true);
    if (wrongStateAlias.ok) {
      expect(wrongStateAlias.location.matchStatus).toBe("unmapped_location");
      expect(wrongStateAlias.centres).toHaveLength(0);
    }
  });

  // 11. No fabricated fallback centre results
  it("never fabricates fallback results or silently substitutes unapproved district renames", () => {
    // Nonexistent city in a state with many centres -> 0 results, never state-wide fallback
    const unknownCity = discoverAuditedCentres({
      city: "NonexistentTownXYZ",
      state: "Uttar Pradesh",
    });
    expect(unknownCity.ok).toBe(true);
    if (unknownCity.ok) {
      expect(unknownCity.location.matchStatus).toBe("unmapped_location");
      expect(unknownCity.centres).toHaveLength(0);
      expect(unknownCity.pagination.totalItems).toBe(0);
      expect(unknownCity.location.locationGuidance).toBeTruthy();
    }

    // Unapproved pending spelling/rename proposals (Visakhapatnam -> Visakhapatanam, Chhatrapati Sambhajinagar -> Aurangabad)
    // Must NOT silently substitute; must return 0 centres + guidance suggesting source district in same state!
    const visakh = discoverAuditedCentres({
      city: "Visakhapatnam",
      state: "Andhra Pradesh",
    });
    expect(visakh.ok).toBe(true);
    if (visakh.ok) {
      expect(visakh.location.matchStatus).toBe("unmapped_location");
      expect(visakh.centres).toHaveLength(0);
      expect(
        visakh.location.suggestedDistricts.some(
          (s) => s.districtCanonical === "Visakhapatanam",
        ),
      ).toBe(true);
      expect(visakh.location.locationGuidance).toContain("Visakhapatanam");
    }

    const sambhajinagar = discoverAuditedCentres({
      city: "Chhatrapati Sambhajinagar",
      state: "Maharashtra",
    });
    expect(sambhajinagar.ok).toBe(true);
    if (sambhajinagar.ok) {
      expect(sambhajinagar.location.matchStatus).toBe("unmapped_location");
      expect(sambhajinagar.centres).toHaveLength(0);
      expect(
        sambhajinagar.location.suggestedDistricts.some(
          (s) => s.districtCanonical === "Aurangabad",
        ),
      ).toBe(true);
    }
  });

  // 12. No unsupported QP-to-NQR confirmation
  it("keeps all 184 strong QP-to-NQR candidates unconfirmed with 0 confirmed mappings and 6 pending SSC alias pairs", () => {
    const mappingsFile = getQualificationMappingsFile();
    const summary = getQualificationMappingSummary();

    expect(mappingsFile.directQpCodeColumnInNqr).toBe(false);
    expect(mappingsFile.confirmedMappings).toHaveLength(0);
    expect(summary.confirmedCount).toBe(0);
    expect(summary.uniqueQpCodesEvaluated).toBe(1587);
    expect(summary.totalMappingRows).toBe(1625);
    expect(summary.uniqueQpByBestStatus.confirmed_authoritative).toBe(0);
    expect(summary.uniqueQpByBestStatus.strong_candidate_needs_review).toBe(184);
    expect(summary.uniqueQpByBestStatus.possible_title_match).toBe(62);
    expect(summary.uniqueQpByBestStatus.conflicting_match).toBe(202);
    expect(summary.uniqueQpByBestStatus.no_match).toBe(1139);

    // Zero candidate rows marked confirmed
    expect(mappingsFile.candidateMappings.every((m) => m.isConfirmed === false)).toBe(true);
    expect(
      mappingsFile.candidateMappings.every((m) => m.supportingEvidence === null),
    ).toBe(true);

    // Example strong candidate remains review-required
    const cabinCrew = getMappingsForQpCode("AAS/Q0605");
    expect(cabinCrew.confirmed).toHaveLength(0);
    expect(cabinCrew.candidates).toHaveLength(1);
    expect(cabinCrew.candidates[0]?.reviewStatus).toBe("strong_candidate_needs_review");
    expect(cabinCrew.candidates[0]?.isConfirmed).toBe(false);

    // Example NSQF mismatch preserved explicitly in discrepancies
    const neuro = getMappingsForQpCode("BWS/Q2301");
    expect(neuro.candidates.length).toBeGreaterThan(0);
    expect(neuro.candidates[0]?.reviewStatus).toBe("conflicting_match");
    expect(neuro.candidates[0]?.discrepancies.nsqfLevelMismatch).toBe(true);

    // 6 SSC alias candidates remain pending_review (never merged)
    const aliases = getPendingSscAliasCandidates();
    expect(aliases).toHaveLength(6);
    expect(aliases.every((a) => a.status === "pending_review")).toBe(true);
  });

  // 13. No unsupported PMKVY approval claims
  it("tracks NQR existence, QP mapping, PMKVY approval, eligibility, and centre association independently", () => {
    const qpRecords = getQpStore().catalogue.records;
    expect(qpRecords.every((r) => r.claims.pmkvySchemeAssociation === "unconfirmed")).toBe(
      true,
    );

    const nqrRecords = getNqrStore().catalogue.records;
    const pmkvyConfirmed = nqrRecords.filter(
      (r) => r.claims.pmkvySchemeAssociation === "confirmed_by_authoritative_evidence",
    );
    const pmkvyUnconfirmed = nqrRecords.filter(
      (r) => r.claims.pmkvySchemeAssociation === "unconfirmed",
    );
    expect(pmkvyConfirmed).toHaveLength(10);
    expect(pmkvyUnconfirmed).toHaveLength(2804);

    // Every confirmed PMKVY record MUST carry official MSDE/Parliamentary evidence,
    // yet currentProgrammeEligibility and centreProgrammeAssociation remain unconfirmed/unavailable!
    for (const r of pmkvyConfirmed) {
      expect(
        r.claims.pmkvyEvidence.some(
          (e) => e.evidenceType === "official_pmkvy_parliamentary_annexure",
        ),
      ).toBe(true);
      expect(r.claims.currentProgrammeEligibility).toBe("unconfirmed");
      expect(r.claims.centreProgrammeAssociation).toBe("unavailable");
    }

    // Independent claims evaluation for an NQR-only qualification
    const nqrOnlyClaims = getIndependentQualificationClaims({
      nqrCode: "2020/HYC/HSSCI/3770",
    });
    expect(nqrOnlyClaims.existsInNqr).toBe("confirmed_in_snapshot");
    expect(nqrOnlyClaims.qpToNqrRelationship).not.toBe("confirmed");
    expect(nqrOnlyClaims.pmkvySchemeAssociation).toBe("unconfirmed");
    expect(nqrOnlyClaims.currentProgrammeEligibility).toBe("unconfirmed");
    expect(nqrOnlyClaims.centreProgrammeAssociation).toBe("unavailable");

    // Independent claims evaluation for a PMKVY-annexure-backed NQR qualification
    const pmkvyClaims = getIndependentQualificationClaims({
      nqrCode: "QG-4.5-IT-00352-2023-V1-NIELIT",
    });
    expect(pmkvyClaims.existsInNqr).toBe("confirmed_in_snapshot");
    expect(pmkvyClaims.pmkvySchemeAssociation).toBe("confirmed_by_authoritative_evidence");
    expect(pmkvyClaims.qpToNqrRelationship).not.toBe("confirmed");
    expect(pmkvyClaims.currentProgrammeEligibility).toBe("unconfirmed");
    expect(pmkvyClaims.centreProgrammeAssociation).toBe("unavailable");

    // Reverse NQR mapping lookup returns 0 confirmed
    const rev = getMappingsForNqrCode("QG-04-AA-04190-2025-V2-AASSC");
    expect(rev.confirmed).toHaveLength(0);
    expect(rev.candidates.length).toBeGreaterThan(0);
  });

  // 14. Unknown centre activity and batch availability
  it("represents unknown centre activity, batch availability, job roles, addresses, and contacts explicitly", () => {
    const allCentres = getPmkvyCentresStore().catalogue.records;
    for (const c of allCentres) {
      expect(c.claims.sourceListingStatus).toBe("listed_in_pmkvy_directory_snapshot");
      expect(c.claims.currentRegistrationStatus).toBe("unconfirmed");
      expect(c.claims.currentActiveStatus).toBe("unconfirmed");
      expect(c.claims.currentBatchAvailability).toBe("unconfirmed");
      expect(c.claims.jobRoleAssociationStatus).toBe("unavailable");
      expect(c.claims.candidateEligibilityStatus).toBe("unconfirmed");
      expect(c.unavailableFields.jobRoles).toBeNull();
      expect(c.unavailableFields.targets).toBeNull();
      expect(c.unavailableFields.streetAddress).toBeNull();
      expect(c.unavailableFields.contactDetails).toBeNull();
      expect(c.unavailableFields.coordinates).toBeNull();
      expect(c.unavailableFields.ratings).toBeNull();
      expect(c.unavailableFields.coursesOffered).toBeNull();
      expect(c.unavailableFields.availableSeats).toBeNull();
      expect(c.unavailableFields.currentBatches).toBeNull();
    }

    const meta = getAuditedCentreDiscoveryMetadata();
    expect(meta.totalRecords).toBe(4029);
    expect(meta.totalSearchableCentres).toBe(4025);
    expect(meta.totalQuarantinedCentres).toBe(4);
    expect(meta.totalStatesCovered).toBe(36);
    expect(meta.totalStateDistrictPairs).toBe(704);
  });

  // 15. Repeated ingestion producing consistent results + API routes smoke tests
  it("produces byte-for-byte consistent outputs across repeated ingestion runs and serves paginated API responses", async () => {
    const run1 = ingestFoundationCataloguesFromWorkspace(ROOT_DIR);
    const run2 = ingestFoundationCataloguesFromWorkspace(ROOT_DIR);
    const committedManifest = getFoundationManifest();

    expect(run1.manifest).toEqual(run2.manifest);
    expect(run1.manifest.datasets.qp.contentSha256).toBe(
      committedManifest.datasets.qp.contentSha256,
    );
    expect(run1.manifest.datasets.nqr.contentSha256).toBe(
      committedManifest.datasets.nqr.contentSha256,
    );
    expect(run1.manifest.datasets.centres.contentSha256).toBe(
      committedManifest.datasets.centres.contentSha256,
    );
    expect(run1.manifest.mappings.contentSha256).toBe(
      committedManifest.mappings.contentSha256,
    );

    // API route: /api/catalogues/qualifications
    const nqrApiRes = await qualificationsGet(
      new Request("http://localhost:3000/api/catalogues/qualifications?type=nqr&pageSize=5"),
    );
    expect(nqrApiRes.status).toBe(200);
    const nqrApiJson = await nqrApiRes.json();
    expect(nqrApiJson.items).toHaveLength(5);
    expect(nqrApiJson.pagination.totalItems).toBe(2812); // 2814 - 2 quarantined
    expect(nqrApiJson.excludedQuarantinedCount).toBe(2);

    const qpApiRes = await qualificationsGet(
      new Request("http://localhost:3000/api/catalogues/qualifications?type=qp&pageSize=5"),
    );
    expect(qpApiRes.status).toBe(200);
    const qpApiJson = await qpApiRes.json();
    expect(qpApiJson.items).toHaveLength(5);
    expect(qpApiJson.pagination.totalItems).toBe(1592); // 1598 - 6 quarantined

    // API route: /api/catalogues/mappings
    const mapApiRes = await mappingsGet(
      new Request(
        "http://localhost:3000/api/catalogues/mappings?status=strong_candidate_needs_review&pageSize=5",
      ),
    );
    expect(mapApiRes.status).toBe(200);
    const mapApiJson = await mapApiRes.json();
    expect(mapApiJson.summary.confirmedCount).toBe(0);
    expect(mapApiJson.confirmedCount).toBe(0);
    expect(mapApiJson.items).toHaveLength(5);

    const claimsApiRes = await mappingsGet(
      new Request(
        "http://localhost:3000/api/catalogues/mappings?claims=1&nqrCode=2020/HYC/HSSCI/3770",
      ),
    );
    expect(claimsApiRes.status).toBe(200);
    const claimsApiJson = await claimsApiRes.json();
    expect(claimsApiJson.claims.existsInNqr).toBe("confirmed_in_snapshot");
    expect(claimsApiJson.claims.pmkvySchemeAssociation).toBe("unconfirmed");

    // API route: /api/centres/search
    const searchApiRes = await centresSearchGet(
      new Request("http://localhost:3000/api/centres/search?city=Kanpur&state=Uttar+Pradesh"),
    );
    expect(searchApiRes.status).toBe(200);
    const searchApiJson = await searchApiRes.json();
    expect(searchApiJson.pagination.totalItems).toBe(9);
    expect(searchApiJson.location.matchedDistrictCanonical).toBe("Kanpur Nagar");

    // Enhanced /api/catalogues/centres preserves legacy contract AND includes auditedDirectory
    const combinedApiRes = await cataloguesCentresGet(
      new Request("http://localhost:3000/api/catalogues/centres?city=Kanpur&state=Uttar+Pradesh"),
    );
    expect(combinedApiRes.status).toBe(200);
    const combinedApiJson = await combinedApiRes.json();
    expect(combinedApiJson.individualCentres).toHaveLength(0);
    expect(combinedApiJson.auditedDirectory.pagination.totalItems).toBe(9);
    expect(queryQualificationMappings({ confirmedOnly: true }).items).toHaveLength(0);
  });
});
