import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const UPDATED_AT = new Date().toISOString();

const RS_UQ_4266_SOURCE = {
  title:
    "Rajya Sabha Unstarred Question No. 4266 (Annexure II — PMKVY 4.0 Job Roles)",
  url: "https://sansad.in/getFile/annex/270/AU4266_6T9t7F.pdf?source=pqars",
  authority:
    "Ministry of Skill Development and Entrepreneurship (MSDE) / Parliament of India",
  sourceDate: "2026-04-01",
};

const LS_UQ_183_SOURCE = {
  title:
    "Lok Sabha Unstarred Question No. 183 (Annexure I — Sector-wise PMKVY 4.0 Job Roles)",
  url: "https://www.msde.gov.in/static/uploads/2026/07/21ca1daabafa03418d852ce3205aedd2.pdf",
  authority:
    "Ministry of Skill Development and Entrepreneurship (MSDE) / Parliament of India",
  sourceDate: "2026-07-20",
};

const RS_UQ_1560_URL =
  "https://sansad.in/getFile/annex/267/AU1560_7Ib8Ql.pdf?source=pqars";

// Official PMKVY 4.0 associations verified verbatim from RS UQ 4266 Annexure II (2026-04-01)
// and LS UQ 183 Annexure I (2026-07-20). Exact normalized title match only.
const CONFIRMED_PMKVY_4_SOURCES = new Map([
  ["application developer web and mobile", RS_UQ_4266_SOURCE],
  ["ai database administrator", RS_UQ_4266_SOURCE],
  ["cloud application developer", RS_UQ_4266_SOURCE],
  ["analyst application security", RS_UQ_4266_SOURCE],
  ["cyber security associate", RS_UQ_4266_SOURCE],
  ["electric vehicle service lead technician", RS_UQ_4266_SOURCE],
  ["junior software developer", LS_UQ_183_SOURCE],
  ["web developer", LS_UQ_183_SOURCE],
  ["broadband technician", LS_UQ_183_SOURCE],
  ["assistant electrician", LS_UQ_183_SOURCE],
]);

function normalizeKey(str) {
  return String(str || "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[–—-]/g, " ")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Parses NQR 4-column eligibility tuples (`Criteria 1 · Criteria 2 · Experience · Training Qualification`)
 * or raw eligibility strings into clean, separate human-readable alternatives.
 */
function parseEligibilityAlternatives(officialEligibilityText, eligibilityRaw) {
  const alternatives = [];

  if (officialEligibilityText && officialEligibilityText.trim()) {
    const parts = officialEligibilityText
      .split(/\s*·\s*/)
      .map((p) => p.trim())
      .filter(Boolean);

    if (parts.length >= 4 && parts.length % 4 === 0) {
      for (let i = 0; i < parts.length; i += 4) {
        const [c1, c2, exp, trainQual] = parts.slice(i, i + 4);
        const pieces = [];
        const c1Clean = c1.replace(/\s+/g, " ").trim();
        const c2Clean =
          c2 && !/^(none|n\.?a\.?)$/i.test(c2) ? c2.replace(/\s+/g, " ").trim() : "";

        if (c2Clean) {
          if (/^(completed|passed|pursuing)$/i.test(c2Clean)) {
            if (new RegExp(`\\b${c2Clean}\\b`, "i").test(c1Clean)) {
              pieces.push(c1Clean);
            } else {
              pieces.push(`${c1Clean} (${c2Clean})`);
            }
          } else {
            pieces.push(`${c1Clean} ${c2Clean}`);
          }
        } else {
          pieces.push(c1Clean);
        }

        if (exp && !/^(no experience|none|n\.?a\.?)$/i.test(exp)) {
          pieces.push(`with ${exp} relevant experience`);
        } else if (/no experience/i.test(exp || "")) {
          pieces.push("(no prior experience required)");
        }

        if (trainQual && !/^(none|n\.?a\.?|equivalent)$/i.test(trainQual)) {
          pieces.push(`[Training qualification: ${trainQual}]`);
        }

        const formatted = pieces.join(" ").replace(/\s+/g, " ").trim();
        if (formatted && !alternatives.includes(formatted)) {
          alternatives.push(formatted);
        }
      }
    } else {
      const cleaned = officialEligibilityText.replace(/\s*·\s*/g, " — ").trim();
      if (cleaned) alternatives.push(cleaned);
    }
  } else if (
    eligibilityRaw &&
    eligibilityRaw.trim() &&
    !/^(n\/?a|-)$/i.test(eligibilityRaw.trim())
  ) {
    const splitOr = eligibilityRaw
      .split(/\s+OR\s+|\s+or\s+|;/i)
      .map((s) => s.trim())
      .filter(Boolean);
    for (const alt of splitOr) {
      if (!alternatives.includes(alt)) alternatives.push(alt);
    }
  }

  return alternatives;
}

function normalizeEligibilityTiers(text) {
  if (!text) return null;
  const trimmed = text.trim();
  if (!trimmed || /^n\/?a$/i.test(trimmed) || trimmed === "-") return null;
  const lower = trimmed.toLowerCase();
  const minLevels = [];
  if (/no formal education|ability to read/i.test(lower) || lower === "any") {
    minLevels.push("no_formal_education");
  }
  if (/5th|6th|8th|9th/i.test(lower)) minLevels.push("school_below_10th");
  if (/10th|grade 10/i.test(lower)) minLevels.push("10th_pass");
  if (
    /11th|12th|iti|diploma|ug 1st|ug 2nd|1st year of 3-year|2nd year of 3-year/i.test(
      lower,
    )
  ) {
    minLevels.push("12th_or_diploma_or_iti");
  }
  if (
    (/\bgraduate\b|b\.\s*voc|ug 4th|ug 3rd/i.test(lower) &&
      !/post\s*graduate/i.test(lower)) ||
    /\bpursuing\b.*ug/i.test(lower)
  ) {
    minLevels.push("graduate");
  }
  if (/post\s*graduate/i.test(lower)) minLevels.push("postgraduate");
  if (minLevels.length === 0) return null;
  return {
    summary: trimmed,
    acceptedEducationTiers: Array.from(new Set(minLevels)),
  };
}

// ============================================================================
// 1. UPGRADE FULL PMKVY COURSE CATALOGUE WITH INDEPENDENT VERIFICATION FIELDS
// ============================================================================
const rawCourseCatalogue = JSON.parse(
  fs.readFileSync(
    path.join(ROOT, "src/data/catalogues/pmkvy-courses.json"),
    "utf8",
  ),
);
const rawOccupations = JSON.parse(
  fs.readFileSync(
    path.join(ROOT, "src/data/catalogues/occupations.json"),
    "utf8",
  ),
);

let conflictDurationCount = 0;
let pmkvyConfirmedInFullTable = 0;

const upgradedCourses = rawCourseCatalogue.courses.map((c) => {
  const norm = normalizeKey(c.courseTitle);
  const pmkvySource = CONFIRMED_PMKVY_4_SOURCES.get(norm) || null;
  const hasNqr = c.verificationStatus === "officially_verified" && Boolean(c.officialCourseUrl);
  const hasCurriculum = Array.isArray(c.curriculum) && c.curriculum.length > 0;
  const eligMissing =
    !c.eligibilityRaw || /^n\/?a$/i.test(c.eligibilityRaw.trim()) || c.eligibilityRaw.trim() === "-";
  const durNum = Number(c.durationRaw);
  const durMissing =
    !c.durationRaw || /^n\/?a$/i.test(c.durationRaw.trim()) || !Number.isFinite(durNum) || durNum <= 0;
  const durSuspicious = !durMissing && (durNum >= 1000 || durNum < 1);
  const durConflict =
    hasNqr &&
    typeof c.officialNotionalHours === "number" &&
    Number.isFinite(durNum) &&
    Math.abs(c.officialNotionalHours - durNum) > 2;

  if (durConflict) conflictDurationCount++;
  if (hasNqr && pmkvySource) pmkvyConfirmedInFullTable++;

  const qualificationVerificationStatus = hasNqr ? "verified" : "unverified";
  const pmkvyAssociationStatus = hasNqr && pmkvySource ? "verified" : "unverified";
  const curriculumVerificationStatus = hasNqr && hasCurriculum ? "verified" : "unverified";
  const eligibilityVerificationStatus =
    hasNqr && c.officialEligibilityText
      ? "verified"
      : eligMissing
        ? "unavailable"
        : "unverified";
  const durationVerificationStatus = durConflict
    ? "needs_review"
    : hasNqr && typeof c.officialNotionalHours === "number"
      ? "verified"
      : durMissing
        ? "unavailable"
        : durSuspicious
          ? "needs_review"
          : "unverified";
  const availabilityVerificationStatus = "unavailable";

  const durationDiscrepancyNote = durConflict
    ? `Official NQR notional duration is ${c.officialNotionalHours} hours, whereas the secondary course list (2025-01-23) states "${c.durationRaw} ${c.durationUnitAsProvided}". Authoritative NQR hours are used.`
    : durSuspicious
      ? `Secondary course list value "${c.durationRaw}" (labelled ${c.durationUnitAsProvided}) is flagged as suspicious and preserved verbatim without unit conversion.`
      : null;

  const eligibilityAlternatives = parseEligibilityAlternatives(
    c.officialEligibilityText,
    c.eligibilityRaw,
  );

  const qpNosReferences = Array.from(
    new Set(
      (c.curriculum || [])
        .map((m) => m.moduleCode)
        .filter((code) => typeof code === "string" && code.trim().length > 0),
    ),
  );

  const supportingSourceUrls = [];
  if (hasNqr && c.officialCourseUrl) {
    supportingSourceUrls.push({
      title: `Official NQR Qualification Record (${c.qualificationId || c.courseTitle})`,
      url: c.officialCourseUrl,
      authority: "National Qualifications Register (NCVET / MSDE)",
      sourceDate: c.officialValidTill || "2025-01-23",
    });
  }
  if (hasNqr && pmkvySource) {
    supportingSourceUrls.push(pmkvySource);
  }

  return {
    ...c,
    qpNosReferences,
    eligibilityAlternatives,
    durationConflictFlag: durConflict,
    durationSuspiciousFlag: durSuspicious,
    durationDiscrepancyNote,
    supportingSourceUrls,
    qualificationVerificationStatus,
    pmkvyAssociationStatus,
    curriculumVerificationStatus,
    eligibilityVerificationStatus,
    durationVerificationStatus,
    availabilityVerificationStatus,
    inCuratedPilot: false, // updated below
  };
});

// ============================================================================
// 2. BUILD CURATED VERIFIED PILOT CATALOGUE (~20-30 VERIFIED RECORDS)
// ============================================================================
// Include deduplicated NQR-verified courses from pmkvy-courses.json + key official IT-ITeS
// qualifications from occupations.json (including RS UQ 4266 / LS UQ 183 PMKVY 4.0 confirmed roles).
const curatedPilot = [];
const seenPilotQualIds = new Set();

const IT_OCC_LINK_RULES = [
  {
    regex: /application developer|web|full stack|software|mern/i,
    occIds: [
      "nqr-13568",
      "nqr-13488",
      "nqr-13434",
      "nqr-13531",
      "nqr-14250",
      "nqr-13255",
      "nqr-10922",
      "nqr-11391",
    ],
  },
  {
    regex: /cloud|devops/i,
    occIds: ["nqr-14734", "nqr-4131", "nqr-14617", "nqr-13568", "nqr-13488"],
  },
  {
    regex: /test|testing|defect/i,
    occIds: ["nqr-13568", "nqr-13499", "nqr-13434", "nqr-13488", "nqr-11391"],
  },
  {
    regex: /database|data|analytics|exploratory/i,
    occIds: ["nqr-4239", "nqr-11641", "nqr-13568", "nqr-14558"],
  },
  {
    regex: /cyber|security/i,
    occIds: ["nqr-13272", "nqr-4140", "nqr-13568", "nqr-13488", "nqr-14734"],
  },
];

function computeRelatedOccupations(sectorId, title, directOccId) {
  const out = [];
  if (directOccId && rawOccupations.occupations.some((o) => o.occupationId === directOccId)) {
    out.push(directOccId);
  }
  if (sectorId === "it-ites") {
    for (const rule of IT_OCC_LINK_RULES) {
      if (rule.regex.test(title)) {
        for (const oid of rule.occIds) {
          if (!out.includes(oid)) out.push(oid);
        }
      }
    }
  }
  return out;
}

// 2A. Add all deduplicated NQR-verified records from pmkvy-courses.json (18 unique from 19 rows)
for (const c of upgradedCourses) {
  if (c.qualificationVerificationStatus !== "verified") continue;
  const qKey = (c.qualificationId || c.normalizedTitle).toLowerCase();
  if (seenPilotQualIds.has(qKey)) continue;
  seenPilotQualIds.add(qKey);
  c.inCuratedPilot = true;
  curatedPilot.push({
    ...c,
    relatedOccupationIds: Array.from(
      new Set([
        ...(c.relatedOccupationIds || []),
        ...computeRelatedOccupations(c.sectorId, c.courseTitle, null),
      ]),
    ),
  });
}

// 2B. Add curated official NQR IT-ITeS student-relevant qualifications from occupations.json
// (some are independently PMKVY 4.0 confirmed via RS UQ 4266 / LS UQ 183; others are NQR-only)
const EXTRA_PILOT_OCC_IDS = [
  "nqr-13434", // Junior Software Developer (PMKVY 4.0 confirmed via LS UQ 183)
  "nqr-13531", // Web Developer (PMKVY 4.0 confirmed via LS UQ 183)
  "nqr-14734", // Cloud Application Developer (PMKVY 4.0 confirmed via RS UQ 4266)
  "nqr-13272", // Analyst Application Security (PMKVY 4.0 confirmed via RS UQ 4266)
  "nqr-4140",  // Cyber Security Associate (PMKVY 4.0 confirmed via RS UQ 4266)
  "nqr-14250", // Full Stack Development Associate (NQR-only, PMKVY unverified)
  "nqr-13499", // Software Test Engineer (NQR-only, PMKVY unverified)
  "nqr-13255", // MERN Stack Developer (NQR-only, PMKVY unverified)
  "nqr-14617", // AI DevOps Analyst (NQR-only, PMKVY unverified)
  "nqr-4239",  // Junior Data Analyst (NQR-only, PMKVY unverified)
  "nqr-4131",  // Cloud Computing Associate (NQR-only, PMKVY unverified)
];

for (let i = 0; i < EXTRA_PILOT_OCC_IDS.length; i++) {
  const occId = EXTRA_PILOT_OCC_IDS[i];
  const occ = rawOccupations.occupations.find((o) => o.occupationId === occId);
  if (!occ) continue;
  const qKey = (occ.qualificationCode || occ.occupationId).toLowerCase();
  if (seenPilotQualIds.has(qKey)) continue;
  seenPilotQualIds.add(qKey);

  const norm = normalizeKey(occ.jobRoleName);
  const pmkvySource = CONFIRMED_PMKVY_4_SOURCES.get(norm) || null;
  const eligibilityAlternatives = parseEligibilityAlternatives(occ.eligibilitySummary, null);
  const qpNosReferences = Array.from(
    new Set(
      (occ.NOSReferences || [])
        .map((n) => n.nosCode)
        .filter((code) => typeof code === "string" && code.trim().length > 0),
    ),
  );

  const supportingSourceUrls = [
    {
      title: `Official NQR Qualification Record (${occ.qualificationCode || occ.jobRoleName})`,
      url: occ.officialSourceUrl,
      authority: occ.sourceAuthority,
      sourceDate: occ.sourceLastUpdated || occ.validTill || "2025-01-23",
    },
  ];
  if (pmkvySource) {
    supportingSourceUrls.push(pmkvySource);
  }

  const schemeComponent =
    occ.schemeApplicability === "STT"
      ? "STT"
      : occ.schemeApplicability === "RPL"
        ? "RPL"
        : null;

  curatedPilot.push({
    courseId: `pilot_${occ.occupationId}`,
    sourceRowIndex: 2000 + i + 1,
    sourceLineNumber: 1,
    courseTitle: occ.jobRoleName,
    normalizedTitle: norm,
    sectorId: occ.sectorId,
    sector: occ.sectorName,
    durationRaw: occ.notionalHours ? String(occ.notionalHours) : "N/A",
    durationUnitAsProvided: "hours",
    officialNotionalHours: occ.notionalHours,
    durationConflictFlag: false,
    durationSuspiciousFlag: false,
    durationDiscrepancyNote: null,
    eligibilityRaw: occ.eligibilitySummary || "N/A",
    normalizedEligibility: normalizeEligibilityTiers(occ.eligibilitySummary),
    officialEligibilityText: occ.eligibilitySummary,
    eligibilityAlternatives,
    schemeComponent,
    qualificationVerificationStatus: "verified",
    pmkvyAssociationStatus: pmkvySource ? "verified" : "unverified",
    curriculumVerificationStatus:
      occ.NOSReferences && occ.NOSReferences.length > 0 ? "verified" : "unverified",
    eligibilityVerificationStatus: occ.eligibilitySummary ? "verified" : "unavailable",
    durationVerificationStatus: occ.notionalHours ? "verified" : "unavailable",
    availabilityVerificationStatus: "unavailable",
    relatedOccupationIds: computeRelatedOccupations(
      occ.sectorId,
      occ.jobRoleName,
      occ.occupationId,
    ),
    qualificationId: occ.qualificationCode,
    qpNosReferences,
    nsqfLevel: occ.NSQFLevel,
    curriculum: (occ.NOSReferences || []).map((n) => ({
      moduleCode: n.nosCode,
      title: n.title,
      estimatedHours: n.estimatedHours,
    })),
    learningOutcomes: [
      ...(occ.roleSummary ? [occ.roleSummary] : []),
      ...(occ.NOSReferences || []).map(
        (n) => `${n.title}${n.nosCode ? ` (${n.nosCode})` : ""}`,
      ),
    ],
    skillsCovered: (occ.NOSReferences || []).map((n) => n.title),
    awardingBody: occ.awardingBody,
    officialCourseUrl: occ.officialSourceUrl,
    supportingSourceUrls,
    sourceUrl: occ.officialSourceUrl,
    sourceAuthority: pmkvySource
      ? "National Qualifications Register (nqr.gov.in) + MSDE Parliamentary Record (PMKVY 4.0)"
      : "National Qualifications Register (nqr.gov.in)",
    sourceLastUpdated: "2025-01-23",
    officialValidTill: occ.validTill,
    nearDuplicateFlag: false,
    verificationStatus: "officially_verified",
    inCuratedPilot: true,
    importedAt: UPDATED_AT,
    caveats: pmkvySource
      ? [
          `Official qualification metadata and NOS curriculum verified on NQR (${occ.officialSourceUrl}).`,
          `PMKVY 4.0 scheme association confirmed via ${pmkvySource.title} (${pmkvySource.sourceDate}).`,
          "Live training centre and open batch availability must be confirmed on Skill India Digital Hub.",
        ]
      : [
          `Official qualification metadata and NOS curriculum verified on NQR (${occ.officialSourceUrl}).`,
          "PMKVY 4.0 scheme association is unconfirmed; listed as an official NSQF/NQR qualification only.",
          "Live batch availability must be checked on Skill India Digital Hub.",
        ],
  });
}

// Sort curated pilot: PMKVY-verified first, then IT-ITeS, then alphabetical
curatedPilot.sort((a, b) => {
  const aP = a.pmkvyAssociationStatus === "verified" ? 0 : 1;
  const bP = b.pmkvyAssociationStatus === "verified" ? 0 : 1;
  if (aP !== bP) return aP - bP;
  const aIt = a.sectorId === "it-ites" ? 0 : 1;
  const bIt = b.sectorId === "it-ites" ? 0 : 1;
  if (aIt !== bIt) return aIt - bIt;
  return a.courseTitle.localeCompare(b.courseTitle);
});

// Save upgraded full course catalogue
const upgradedCourseCatalogue = {
  ...rawCourseCatalogue,
  schemaVersion: "pmkvy_course_catalogue.v2",
  importedAt: rawCourseCatalogue.importedAt,
  courses: upgradedCourses,
};

fs.writeFileSync(
  path.join(ROOT, "src/data/catalogues/pmkvy-courses.json"),
  JSON.stringify(upgradedCourseCatalogue, null, 2),
  "utf8",
);

// Save curated pilot catalogue
const pmkvyConfirmedCount = curatedPilot.filter(
  (c) => c.pmkvyAssociationStatus === "verified",
).length;
const nqrOnlyCount = curatedPilot.filter(
  (c) =>
    c.qualificationVerificationStatus === "verified" &&
    c.pmkvyAssociationStatus !== "verified",
).length;

const curatedPilotCatalogue = {
  schemaVersion: "curated_verified_courses.v1",
  generatedAt: UPDATED_AT,
  sourceNotes: [
    "All curated pilot records are verified against official National Qualifications Register (nqr.gov.in) qualification pages with exact NOS modules and notional hours.",
    "PMKVY 4.0 scheme association is marked 'verified' ONLY when explicitly confirmed in official Government of India MSDE parliamentary annexures (RS UQ 4266 answered 2026-04-01 or LS UQ 183 answered 2026-07-20).",
    "NQR-verified qualifications without independent PMKVY confirmation remain 'unverified' for pmkvyAssociationStatus and are shown separately under 'Other Official Qualifications'.",
    "Current batch and centre availability is marked 'unavailable' for all records until confirmed on Skill India Digital Hub.",
  ],
  totalCuratedCount: curatedPilot.length,
  pmkvyVerifiedCount: pmkvyConfirmedCount,
  nqrOnlyUnconfirmedPmkvyCount: nqrOnlyCount,
  courses: curatedPilot,
};

fs.writeFileSync(
  path.join(ROOT, "src/data/catalogues/curated-verified-courses.json"),
  JSON.stringify(curatedPilotCatalogue, null, 2),
  "utf8",
);

// Update quality report while preserving all original supplied-table counts
const qualityReportPath = path.join(
  ROOT,
  "data/reports/course-catalogue-quality-report.json",
);
const existingQualityReport = JSON.parse(
  fs.readFileSync(qualityReportPath, "utf8"),
);
const updatedQualityReport = {
  ...existingQualityReport,
  reportVersion: "course_catalogue_quality_report.v2",
  durationConflictWithNqrCount: conflictDurationCount,
  pmkvyConfirmedInSuppliedTableCount: pmkvyConfirmedInFullTable,
  curatedPilotSummary: {
    totalCuratedRecords: curatedPilot.length,
    pmkvyAssociationVerifiedCount: pmkvyConfirmedCount,
    nqrOnlyPmkvyUnconfirmedCount: nqrOnlyCount,
    itItesCuratedCount: curatedPilot.filter((c) => c.sectorId === "it-ites").length,
    itItesPmkvyVerifiedCount: curatedPilot.filter(
      (c) => c.sectorId === "it-ites" && c.pmkvyAssociationStatus === "verified",
    ).length,
    pmkvyVerificationSources: [RS_UQ_4266_SOURCE, LS_UQ_183_SOURCE],
  },
};
fs.writeFileSync(
  qualityReportPath,
  JSON.stringify(updatedQualityReport, null, 2),
  "utf8",
);

console.log(
  `Upgraded pmkvy-courses.json (${upgradedCourses.length} rows, ${conflictDurationCount} duration conflicts) & curated-verified-courses.json (${curatedPilot.length} pilot records: ${pmkvyConfirmedCount} PMKVY-verified, ${nqrOnlyCount} NQR-only).`,
);

// ============================================================================
// 3. IMPORT ALL 22 PUNJAB PMKK RECORDS + DISTRICT ALIASES + PIB 619 AGGREGATE
// ============================================================================
const rawCentres = JSON.parse(
  fs.readFileSync(
    path.join(ROOT, "src/data/catalogues/training-centres.json"),
    "utf8",
  ),
);

// Exact 22 rows from Rajya Sabha Unstarred Question No. 1560 (Answered 12/03/2025), Annexure II
// Status as on 31.12.2024: https://sansad.in/getFile/annex/267/AU1560_7Ib8Ql.pdf?source=pqars
const PUNJAB_PMKK_ROWS_2024 = [
  {
    sNo: 1,
    district: "Shahid Bhagat Singh Nagar",
    trainingPartner: "Dreamweavers Edutrack Private Limited",
    centreName: "PMKK SBS Nagar",
  },
  {
    sNo: 2,
    district: "Jalandhar",
    trainingPartner: "Dreamweavers Edutrack Private Limited",
    centreName: "PMKK Jalandhar",
  },
  {
    sNo: 3,
    district: "Tarn Taran",
    trainingPartner: "Dreamweavers Edutrack Private Limited",
    centreName: "PMKK Tarn Taran",
  },
  {
    sNo: 4,
    district: "Rupnagar",
    trainingPartner: "Dreamweavers Edutrack Private Limited",
    centreName: "PMKK Ropar",
  },
  {
    sNo: 5,
    district: "Fazilka",
    trainingPartner: "Dreamweavers Edutrack Private Limited",
    centreName: "PMKK Fazilka",
  },
  {
    sNo: 6,
    district: "Firozepur",
    trainingPartner: "Dreamweavers Edutrack Private Limited",
    centreName: "PMKK Ferozepur",
  },
  {
    sNo: 7,
    district: "Sangrur",
    trainingPartner: "Empower Pragati Vocational And Staffing Private Limited",
    centreName: "PMKK Sangrur",
  },
  {
    sNo: 8,
    district: "Bathinda",
    trainingPartner: "Empower Pragati Vocational And Staffing Private Limited",
    centreName: "PMKK Bhatinda",
  },
  {
    sNo: 9,
    district: "Mansa",
    trainingPartner: "Empower Pragati Vocational And Staffing Private Limited",
    centreName: "PMKK - Mansa",
  },
  {
    sNo: 10,
    district: "Patiala",
    trainingPartner: "Empower Pragati Vocational And Staffing Private Limited",
    centreName: "PMKK Patiala",
  },
  {
    sNo: 11,
    district: "Sri Muktsar Sahib",
    trainingPartner: "Ica Edu Skills Private Limited",
    centreName: "ICA PMKK Muktsar",
  },
  {
    sNo: 12,
    district: "Faridkot",
    trainingPartner: "Ica Edu Skills Private Limited",
    centreName: "ICA PMKK Faridkot",
  },
  {
    sNo: 13,
    district: "S.A.S Nagar",
    trainingPartner: "Ica Edu Skills Private Limited",
    centreName: "ICA PMKK Mohali",
  },
  {
    sNo: 14,
    district: "Ludhiana",
    trainingPartner: "Ica Edu Skills Private Limited",
    centreName: "PMKK Ludhiana",
  },
  {
    sNo: 15,
    district: "Kapurthala",
    trainingPartner: "Jitm Skills Private Limited",
    centreName: "PMKK JITM KAPURTHALA",
  },
  {
    sNo: 16,
    district: "Hoshiarpur",
    trainingPartner: "Jitm Skills Private Limited",
    centreName: "PMKK JITM HOSHIARPUR",
  },
  {
    sNo: 17,
    district: "Pathankot",
    trainingPartner: "Jitm Skills Private Limited",
    centreName: "PMKK JITM PATHANKOT",
  },
  {
    sNo: 18,
    district: "S.A.S Nagar",
    trainingPartner: "Mns Skills India Llp",
    centreName: "MNS Kaushal Kendra - Mohali",
  },
  {
    sNo: 19,
    district: "Gurdaspur",
    trainingPartner: "De Unique Educational Society",
    centreName: "DE UNIQUE EDUCATIONAL SOCIETY",
  },
  {
    sNo: 20,
    district: "Moga",
    trainingPartner: "ICA Edu Skills Private Limited",
    centreName: "PMKK MOGA",
  },
  {
    sNo: 21,
    district: "Fatehgarh Sahib",
    trainingPartner: "ICA Edu Skills Private Limited",
    centreName: "ICA PMKK Fatehgarh",
  },
  {
    sNo: 22,
    district: "Amritsar",
    trainingPartner: "Youth Welfare Conucil Of India",
    centreName: "Youth Welfare Council of India",
  },
];

const punjabPmkkCentres = PUNJAB_PMKK_ROWS_2024.map((row) => ({
  centreId: `pmkk_pb_${String(row.sNo).padStart(2, "0")}`,
  serialNumber: row.sNo,
  centreName: row.centreName,
  trainingPartner: row.trainingPartner,
  district: row.district,
  state: "Punjab",
  scheme: "PMKVY 4.0",
  recordType: "PMKK",
  sourceDocument:
    "Rajya Sabha Unstarred Question No. 1560 (Answered 12 March 2025), Annexure II",
  sourceDate: "2024-12-31",
  verificationStatus: "official_historical_listing",
  currentActiveStatus: "unconfirmed",
  currentCourseAvailability: "unconfirmed",
  currentBatchAvailability: "unconfirmed",
  address: null,
  latitude: null,
  longitude: null,
  associatedSector: null,
  associatedCourseOrQualification: null,
  schemeComponent: "PMKVY 4.0",
  activeStatus: "unknown",
  lastVerifiedDate: "2024-12-31",
  officialSourceUrl: RS_UQ_1560_URL,
}));

const updatedTrainingCentres = {
  schemaVersion: "training_centre_directory.v2",
  importedAt: UPDATED_AT,
  verificationStatus: "official_historical_listing",
  officialPortalLinks: {
    ...rawCentres.officialPortalLinks,
    rajyaSabhaPunjabPmkk2024: RS_UQ_1560_URL,
    pibPunjabAggregate2026:
      "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2289890&lang=1&reg=3",
  },
  availabilityNote:
    "Directory includes 22 official historical Punjab PMKK records under PMKVY 4.0 (as of 31 December 2024, Rajya Sabha Unstarred Question No. 1560 Annexure II). Current active status, offered courses, addresses, map coordinates, and open batches are unconfirmed locally and must be verified on Skill India Digital Hub.",
  centres: punjabPmkkCentres,
  punjabStatewideAggregate2026: {
    state: "Punjab",
    reportedPmkvyCentreCount: 619,
    referenceDate: "2026-06-30",
    displayLabel: "619 reported PMKVY training centres across Punjab — 30 June 2026",
    sourceTitle:
      "PIB Press Release (PRID 2289890, Annexure-II: State/UT-wise training centres under PMKVY as on 30.06.2026)",
    sourceUrl:
      "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2289890&lang=1&reg=3",
    sourceAuthority: "Press Information Bureau / MSDE, Government of India",
    recordScope: "statewide_aggregate",
    verificationStatus: "officially_verified",
    caveat:
      "Statewide aggregate for all of Punjab as on 30 June 2026. This is NOT a Kapurthala or Phagwara count, NOT an individual centre directory, NOT proof that all 619 centres are currently active, and is never plotted as map pins.",
  },
  officialDistrictAggregateCounts2026: rawCentres.officialDistrictAggregateCounts2026,
};

fs.writeFileSync(
  path.join(ROOT, "src/data/catalogues/training-centres.json"),
  JSON.stringify(updatedTrainingCentres, null, 2),
  "utf8",
);

console.log(
  `Updated training-centres.json with ${punjabPmkkCentres.length} Punjab PMKK records, PIB 619 statewide aggregate (2026-06-30), and ${rawCentres.officialDistrictAggregateCounts2026.districtRowCount} MSDE 2026 district rows.`,
);
