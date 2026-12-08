import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const IMPORTED_AT = new Date().toISOString();

function ensureDir(filePath) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
}

function decodeHtml(str) {
  return str
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/\uFB03/g, "ffi")
    .replace(/\uFB01/g, "fi")
    .replace(/\uFB02/g, "fl")
    .replace(/\s+/g, " ")
    .trim();
}

function normalizeTitleForMatch(str) {
  const cleaned = decodeHtml(str)
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[–—-]/g, " ")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
  return cleaned || decodeHtml(str).toLowerCase();
}

function parseDmyToIsoDate(dmy) {
  if (!dmy) return null;
  const m = dmy.trim().match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!m) return dmy.trim();
  return `${m[3]}-${m[2]}-${m[1]}`;
}

async function fetchNqrSectorCards(sectorNum) {
  const url = `https://www.nqr.gov.in/qualifications-search/${sectorNum}`;
  const secRes = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" } });
  if (!secRes.ok) throw new Error(`Failed NQR sector ${sectorNum}: ${secRes.status}`);
  const cookies = (
    secRes.headers.getSetCookie
      ? secRes.headers.getSetCookie()
      : [secRes.headers.get("set-cookie") || ""]
  )
    .map((c) => c.split(";")[0])
    .filter(Boolean)
    .join("; ");
  const secHtml = await secRes.text();
  const csrf =
    secHtml.match(/<meta\s+name=["']csrf-token["']\s+content=["']([^"']+)["']/i)?.[1] || "";
  const qIds = [
    ...secHtml.matchAll(/<input[^>]*name=["']qualificationids["'][^>]*value=["']([^"']+)["']/gi),
  ].map((m) => m[1]);

  const cards = [];
  const seenIds = new Set();
  let cursor = "";
  for (let page = 0; page < 60; page++) {
    const lmRes = await fetch("https://www.nqr.gov.in/filter-search/loadmore", {
      method: "POST",
      headers: {
        "User-Agent": "Mozilla/5.0",
        "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
        "X-Requested-With": "XMLHttpRequest",
        Cookie: cookies,
      },
      body: new URLSearchParams({
        id: cursor,
        _token: csrf,
        qualificationidsArrayIds: qIds.join(","),
      }).toString(),
    });
    const html = await lmRes.text();
    const matches = [
      ...html.matchAll(
        /<a\s+href=["'](https?:\/\/www\.nqr\.gov\.in\/qualifications\/(\d+))["'][^>]*>[\s\S]*?<h5\s+class=["']card-title["']>([\s\S]*?)<\/h5>[\s\S]*?<\/a>/gi,
      ),
    ];
    if (!matches.length) break;
    for (const m of matches) {
      if (seenIds.has(m[2])) continue;
      seenIds.add(m[2]);
      cards.push({
        nqrId: m[2],
        url: m[1],
        title: decodeHtml(m[3].replace(/<[^>]+>/g, "")),
      });
    }
    const nextMatch =
      html.match(/id=["']load_more_list["'][^>]*data-id=["']([^"']+)["']/i) ||
      html.match(/data-id=["']([^"']+)["'][^>]*id=["']load_more_list["']/i);
    if (!nextMatch || !nextMatch[1] || nextMatch[1] === cursor) break;
    cursor = nextMatch[1];
  }
  return cards;
}

async function fetchNqrQualificationDetail(nqrId) {
  const url = `https://www.nqr.gov.in/qualifications/${nqrId}`;
  const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" } });
  if (!res.ok) throw new Error(`Failed NQR detail ${nqrId}: ${res.status}`);
  const html = await res.text();

  const tokens = html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ")
    .split(/<[^>]+>/g)
    .map((t) => decodeHtml(t))
    .filter(Boolean);

  const qSearchIdx = tokens.findIndex((t) => t === "Qualifications Search");
  const body = qSearchIdx >= 0 ? tokens.slice(qSearchIdx + 1) : tokens;

  const title = body[0] || "";
  const nqrCodeIdx = body.findIndex((t) => /^NQR Code:?$/i.test(t));
  const nqrCode = nqrCodeIdx >= 0 ? body[nqrCodeIdx + 1] || null : null;

  const oldCodeMatch = body.find((t) => /^Old Code:/i.test(t));
  const oldCode = oldCodeMatch ? oldCodeMatch.replace(/^Old Code:\s*/i, "").trim() : null;

  // Extract QP code only when an explicit SSC/QP style code exists (e.g. SSC/Q0501 or QG-...)
  let qpCode = null;
  if (oldCode && /^[A-Z]{2,6}\/Q\d+/i.test(oldCode)) {
    qpCode = oldCode;
  } else if (nqrCode && /^[A-Z]{2,6}\/Q\d+/i.test(nqrCode)) {
    qpCode = nqrCode;
  }

  const jdIdx = body.findIndex((t) => /^Job Description$/i.test(t));
  const eligIdx = body.findIndex((t) => /^Eligibility Criteria$/i.test(t));
  const progIdx = body.findIndex((t) => /^Progression Pathway$/i.test(t));
  const modIdx = body.findIndex((t) => /Learning Module In Job Role/i.test(t));

  let jobDescription = "";
  if (jdIdx >= 0 && eligIdx > jdIdx) {
    jobDescription = body.slice(jdIdx + 1, eligIdx).join(" ").trim();
  }

  // Parse eligibility rows
  let eligibilityText = null;
  if (eligIdx >= 0) {
    const endElig = progIdx > eligIdx ? progIdx : modIdx > eligIdx ? modIdx : eligIdx + 14;
    const eligTokens = body
      .slice(eligIdx + 1, endElig)
      .filter((t) => !/^(Criteria 1|Criteria 2|Experience|Training Qualification)$/i.test(t));
    if (eligTokens.length > 0) {
      eligibilityText = eligTokens.slice(0, 8).join(" · ");
    }
  }

  // Parse NOS table directly from HTML <tr> rows inside the qualification page
  const nosReferences = [];
  const trMatches = [...html.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)];
  for (const tr of trMatches) {
    const tds = [...tr[1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)].map((m) =>
      decodeHtml(m[1].replace(/<[^>]+>/g, "")),
    );
    if (tds.length >= 4) {
      const [modTitle, nosCode, mandatoryOpt, estHours, credit, lvl] = tds;
      if (
        modTitle &&
        !/^Total$/i.test(modTitle) &&
        !/^Criteria/i.test(modTitle) &&
        (nosCode || /Mandatory|Optional/i.test(mandatoryOpt || ""))
      ) {
        // Avoid the eligibility table (which has 4 columns without Mandatory/Optional)
        if (/Mandatory|Optional/i.test(mandatoryOpt || "") || /[A-Z]{2,6}\/[A-Z0-9]+/i.test(nosCode || "")) {
          const parsedHrs = Number(estHours);
          nosReferences.push({
            nosCode: nosCode && nosCode !== "-" ? nosCode : null,
            title: modTitle,
            mandatory: !/optional/i.test(mandatoryOpt || ""),
            estimatedHours: Number.isFinite(parsedHrs) && parsedHrs > 0 ? parsedHrs : null,
            level: lvl && lvl !== "-" ? lvl : null,
          });
        }
      }
    }
  }

  const origAppIdx = body.findIndex((t) => /^Originally Approved:?$/i.test(t));
  const originallyApproved = origAppIdx >= 0 ? parseDmyToIsoDate(body[origAppIdx + 1]) : null;

  const validTillToken = body.find((t) => /^Valid Till:/i.test(t));
  const validTill = validTillToken
    ? parseDmyToIsoDate(validTillToken.replace(/^Valid Till:\s*/i, ""))
    : null;

  const sectorIdx = body.findIndex((t) => /^Sector$/i.test(t));
  const sectorName = sectorIdx >= 0 ? body[sectorIdx + 1] || null : null;

  // Find Level token after Sector
  let nsqfLevel = null;
  if (sectorIdx >= 0) {
    const lvlSlice = body.slice(sectorIdx, sectorIdx + 12);
    const lvlHit = lvlSlice.find((t) => /^Level\s+[0-9.]+$/i.test(t));
    if (lvlHit) nsqfLevel = lvlHit;
  }

  // Notional hours
  let notionalHours = null;
  const maxHrsToken = body.find((t) => /^Maximum\s*:\s*\d+/i.test(t));
  if (maxHrsToken) {
    const m = maxHrsToken.match(/(\d+)/);
    if (m) notionalHours = Number(m[1]);
  }

  const awardIdx = body.findIndex((t) => /^Awarding Bodies$/i.test(t));
  const awardingBody = awardIdx >= 0 ? body[awardIdx + 1] || null : null;

  const occIdx = body.findIndex((t) => /^Proposed Occupation$/i.test(t));
  const proposedOccupation = occIdx >= 0 ? body[occIdx + 1] || null : null;

  const appIdx = body.findIndex((t) => /^Qualifcation By Applicability$/i.test(t));
  const applicability =
    appIdx >= 0 && body[appIdx + 1] && !/^Adopted/i.test(body[appIdx + 1])
      ? body[appIdx + 1]
      : null;

  return {
    nqrId: String(nqrId),
    url,
    title,
    nqrCode,
    qpCode,
    jobDescription,
    eligibilityText,
    nosReferences,
    originallyApproved,
    validTill,
    sectorName,
    nsqfLevel,
    notionalHours,
    awardingBody,
    proposedOccupation,
    applicability,
  };
}

// ============================================================================
// 1. FETCH OFFICIAL NQR SECTORS & CURATED OCCUPATIONS + COURSE MATCHES
// ============================================================================
console.log("Step 1: Fetching official NQR sector indexes...");
const TARGET_SECTORS = [
  { num: 20, sectorId: "it-ites", sectorName: "IT-ITeS" },
  { num: 11, sectorId: "electronics-hw", sectorName: "Electronics & HW" },
  { num: 45, sectorId: "telecom", sectorName: "Telecom" },
  { num: 6, sectorId: "bfsi", sectorName: "BFSI" },
  { num: 17, sectorId: "healthcare", sectorName: "Healthcare" },
  { num: 31, sectorId: "retail", sectorName: "Retail" },
  { num: 4, sectorId: "automotive", sectorName: "Automotive" },
  { num: 9, sectorId: "construction", sectorName: "Construction" },
];

const nqrCardsBySector = new Map();
const nqrCardByNormTitle = new Map();

for (const sec of TARGET_SECTORS) {
  const cards = await fetchNqrSectorCards(sec.num);
  nqrCardsBySector.set(sec.sectorId, cards);
  for (const c of cards) {
    const key = normalizeTitleForMatch(c.title);
    if (!nqrCardByNormTitle.has(key)) {
      nqrCardByNormTitle.set(key, { ...c, sectorId: sec.sectorId, sectorName: sec.sectorName });
    }
  }
  console.log(`  NQR ${sec.sectorName}: ${cards.length} official qualifications indexed`);
}

// Select genuine job-role qualifications (not tiny 7-hour micro-modules) for the Occupation Master Catalogue
const IT_ROLE_IDS = [
  "13568", // Software Product Developer (SSC NASSCOM)
  "13488", // Application Developer - Web & Mobile (SSC NASSCOM)
  "13434", // Junior Software Developer (SSC NASSCOM)
  "13531", // Web Developer (SSC NASSCOM)
  "13499", // Software Test Engineer (SSC NASSCOM)
  "14250", // Full Stack Development Associate (NIELIT - STT)
  "13255", // MERN Stack Developer
  "10922", // FULL-STACK DEVELOPER
  "11391", // Software Developer
  "3712",  // Software Programmer
  "14617", // AI DevOps Analyst (SSC NASSCOM - STT)
  "14734", // Cloud Application Developer (SSC NASSCOM - STT)
  "14558", // AI-Machine Learning Developer (SSC NASSCOM)
  "14770", // AI Solution Developer
  "13272", // Analyst Application Security (SSC NASSCOM)
  "4239",  // Junior Data Analyst
  "11641", // Associate Data Analyst
  "4127",  // Artificial Intelligence Application Developer
  "4131",  // Cloud Computing Associate
  "4140",  // Cyber Security Associate
  "11606", // Software Container Administration Specialist
  "12903", // Azure Developer Associate
  "10336", // Python developer
  "13578", // RPA Developer
];

// Pick top genuine job-role cards from the other 7 sectors (6 per sector)
const OTHER_SECTOR_ROLE_TARGETS = [];
for (const sec of TARGET_SECTORS.filter((s) => s.sectorId !== "it-ites")) {
  const cards = nqrCardsBySector.get(sec.sectorId) || [];
  const roleCards = cards
    .filter(
      (c) =>
        !/^(essentials of|introduction to|getting started|fundamentals of|abc of|basic )/i.test(
          c.title,
        ),
    )
    .slice(0, 6);
  for (const rc of roleCards) {
    OTHER_SECTOR_ROLE_TARGETS.push({ nqrId: rc.nqrId, sectorId: sec.sectorId, sectorName: sec.sectorName });
  }
}

// Parse pmkvy-course-list.md first so we also fetch NQR details for every exact course match!
const rawCoursesMd = fs.readFileSync(
  path.join(ROOT, "data/source/raw/pmkvy-course-list.md"),
  "utf8",
);
const courseLines = rawCoursesMd.split(/\r?\n/);
let inCourseTable = false;
const rawParsedCourseRows = [];

for (let i = 0; i < courseLines.length; i++) {
  const line = courseLines[i];
  if (line.includes("**Course Name**") && line.includes("**Duration (Hours)**")) {
    inCourseTable = true;
    continue;
  }
  if (!inCourseTable || /^\s*\|\s*:?-+:?\s*\|/.test(line)) continue;
  if (line.trim().startsWith("|")) {
    const cells = line
      .split("|")
      .slice(1, -1)
      .map((c) => c.trim());
    rawParsedCourseRows.push({
      sourceRowIndex: rawParsedCourseRows.length + 1,
      sourceLineNumber: i + 1,
      cells,
    });
  }
}

// Collect all NQR IDs needed for both Occupation Catalogue AND matched courses
const detailIdsNeeded = new Set(IT_ROLE_IDS);
for (const o of OTHER_SECTOR_ROLE_TARGETS) detailIdsNeeded.add(o.nqrId);

for (const row of rawParsedCourseRows) {
  const title = row.cells[0] || "";
  const strippedLang = title.replace(
    /\s*[-–(]+\s*(Hindi|Tamil|Telugu|Odia|Kannada|Bengali|Marathi|Gujarati|Malayalam|Punjabi|Assamese)\)?\s*$/i,
    "",
  );
  const hit =
    nqrCardByNormTitle.get(normalizeTitleForMatch(title)) ||
    nqrCardByNormTitle.get(normalizeTitleForMatch(strippedLang));
  if (hit) {
    detailIdsNeeded.add(hit.nqrId);
  }
}

console.log(`Step 2: Fetching ${detailIdsNeeded.size} official NQR qualification detail pages...`);
const nqrDetailsById = new Map();
const allIds = [...detailIdsNeeded];
const BATCH_SIZE = 8;
for (let i = 0; i < allIds.length; i += BATCH_SIZE) {
  const batch = allIds.slice(i, i + BATCH_SIZE);
  const results = await Promise.all(
    batch.map(async (id) => {
      try {
        return await fetchNqrQualificationDetail(id);
      } catch (err) {
        console.warn(`  Warning: could not fetch NQR ${id}: ${err.message}`);
        return null;
      }
    }),
  );
  for (const r of results) {
    if (r && r.title) nqrDetailsById.set(r.nqrId, r);
  }
}
console.log(`  Successfully fetched ${nqrDetailsById.size} NQR qualification detail records.`);

// Build Occupation Master Catalogue
function buildOccupationRecord(detail, sectorId, fallbackSectorName) {
  const competencies = [];
  for (const nos of detail.nosReferences) {
    competencies.push({
      competencyId: nos.nosCode || `mod_${competencies.length + 1}`,
      title: nos.title,
      nosCode: nos.nosCode,
      mandatory: nos.mandatory,
      estimatedHours: nos.estimatedHours,
      nsqfLevel: nos.level,
    });
  }
  if (competencies.length === 0 && detail.jobDescription) {
    competencies.push({
      competencyId: `role_comp_1`,
      title: `${detail.title} core occupational responsibilities`,
      nosCode: null,
      mandatory: true,
      estimatedHours: detail.notionalHours,
      nsqfLevel: detail.nsqfLevel,
    });
  }

  return {
    occupationId: `nqr-${detail.nqrId}`,
    sectorId,
    sectorName: detail.sectorName || fallbackSectorName,
    jobRoleName: detail.title,
    qualificationTitle: detail.title,
    qualificationCode: detail.nqrCode,
    QPCode: detail.qpCode,
    NOSReferences: detail.nosReferences.map((n) => ({
      nosCode: n.nosCode,
      title: n.title,
      mandatory: n.mandatory,
      estimatedHours: n.estimatedHours,
      level: n.level,
    })),
    NSQFLevel: detail.nsqfLevel,
    competencyRequirements: competencies,
    roleSummary: detail.jobDescription || "",
    eligibilitySummary: detail.eligibilityText,
    notionalHours: detail.notionalHours,
    awardingBody: detail.awardingBody,
    proposedOccupationGroup: detail.proposedOccupation,
    schemeApplicability: detail.applicability,
    officialSourceUrl: detail.url,
    sourceAuthority: "National Qualifications Register (NCVET / MSDE, Government of India)",
    sourceLastUpdated: detail.originallyApproved,
    validTill: detail.validTill,
    importedAt: IMPORTED_AT,
    verificationStatus: "officially_verified",
    caveats: [
      "Qualification metadata and NOS modules retrieved directly from the National Qualifications Register (nqr.gov.in).",
      "NQR registration confirms official NSQF qualification status; current PMKVY 4.0 batch availability must be checked separately.",
    ],
  };
}

const occupations = [];
for (const id of IT_ROLE_IDS) {
  const d = nqrDetailsById.get(id);
  if (d) occupations.push(buildOccupationRecord(d, "it-ites", "IT-ITeS"));
}
for (const target of OTHER_SECTOR_ROLE_TARGETS) {
  const d = nqrDetailsById.get(target.nqrId);
  if (d) occupations.push(buildOccupationRecord(d, target.sectorId, target.sectorName));
}

const occupationCatalogue = {
  schemaVersion: "occupation_catalogue.v1",
  sourceAuthority: "National Qualifications Register (nqr.gov.in) & Skill India Digital Hub sector taxonomy",
  primaryPortalUrls: {
    nqrSearchUrl: "https://www.nqr.gov.in/qualifications-search",
    sidhSectorListUrl: "https://www.skillindiadigital.gov.in/sector/list?forCourse=true",
  },
  importedAt: IMPORTED_AT,
  sectors: TARGET_SECTORS.map((s) => ({
    sectorId: s.sectorId,
    sectorName: s.sectorName,
    nqrSectorCode: String(s.num),
    roleCount: occupations.filter((o) => o.sectorId === s.sectorId).length,
  })),
  occupations,
};

ensureDir(path.join(ROOT, "src/data/catalogues/occupations.json"));
fs.writeFileSync(
  path.join(ROOT, "src/data/catalogues/occupations.json"),
  JSON.stringify(occupationCatalogue, null, 2),
  "utf8",
);
console.log(`Saved src/data/catalogues/occupations.json with ${occupations.length} official occupations across ${TARGET_SECTORS.length} sectors.`);

// ============================================================================
// 2. BUILD PMKVY COURSE CATALOGUE + QUALITY REPORT
// ============================================================================
console.log("Step 3: Processing pmkvy-course-list.md (all rows)...");

function normalizeEligibility(raw) {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed || /^n\/?a$/i.test(trimmed) || trimmed === "-") return null;
  const lower = trimmed.toLowerCase();
  const minLevels = [];
  if (/no formal education|ability to read/i.test(lower) || lower === "any") {
    minLevels.push("no_formal_education");
  }
  if (/5th|6th|8th|9th/i.test(lower)) minLevels.push("school_below_10th");
  if (/10th|grade 10/i.test(lower)) minLevels.push("10th_pass");
  if (/11th|12th|iti|diploma/i.test(lower)) minLevels.push("12th_or_diploma_or_iti");
  if (/\bgraduate\b|b\.\s*voc|ug\b/i.test(lower) && !/post\s*graduate/i.test(lower)) {
    minLevels.push("graduate");
  }
  if (/post\s*graduate/i.test(lower)) minLevels.push("postgraduate");
  if (minLevels.length === 0) return null;
  return {
    summary: trimmed,
    acceptedEducationTiers: minLevels,
  };
}

// Count title occurrences to flag near-duplicates (same normalized title, different duration/eligibility or language variants)
const normTitleCounts = new Map();
const exactDedupeSeen = new Set();
const uniqueRows = [];
let exactDuplicateCount = 0;
let invalidRowCount = 0;

for (const row of rawParsedCourseRows) {
  if (row.cells.length !== 3 || !row.cells[0]) {
    invalidRowCount++;
    continue;
  }
  const [titleRaw, durationRaw, eligibilityRaw] = row.cells;
  const exactKey = `${titleRaw.toLowerCase().replace(/\s+/g, " ")}||${durationRaw.toLowerCase()}||${eligibilityRaw.toLowerCase()}`;
  if (exactDedupeSeen.has(exactKey)) {
    exactDuplicateCount++;
    continue;
  }
  exactDedupeSeen.add(exactKey);

  const baseNorm = normalizeTitleForMatch(
    titleRaw.replace(
      /\s*[-–(]+\s*(Hindi|Tamil|Telugu|Odia|Kannada|Bengali|Marathi|Gujarati|Malayalam|Punjabi|Assamese)\)?\s*$/i,
      "",
    ),
  );
  normTitleCounts.set(baseNorm, (normTitleCounts.get(baseNorm) || 0) + 1);
  uniqueRows.push({ ...row, titleRaw, durationRaw, eligibilityRaw, baseNorm });
}

let potentialDuplicateCount = 0;
let missingEligibilityCount = 0;
let missingDurationCount = 0;
let suspiciousDurationCount = 0;
let officiallyVerifiedCount = 0;
let unverifiedCount = 0;

// Helper to link verified IT-ITeS NQR courses to relevant IT-ITeS occupation IDs
const itOccupationIdsByKeyword = [
  {
    regex: /application developer|web|full stack|software/i,
    occIds: ["nqr-13568", "nqr-13488", "nqr-13434", "nqr-13531", "nqr-14250", "nqr-13255", "nqr-10922", "nqr-11391"],
  },
  {
    regex: /test|testing|defect|qa/i,
    occIds: ["nqr-13568", "nqr-13499", "nqr-13434", "nqr-13488", "nqr-11391"],
  },
  {
    regex: /database|data|analytics|exploratory/i,
    occIds: ["nqr-4239", "nqr-11641", "nqr-13568", "nqr-14558"],
  },
  {
    regex: /cybersecurity|security/i,
    occIds: ["nqr-13272", "nqr-4140", "nqr-13568", "nqr-13488"],
  },
];

const courses = uniqueRows.map((row, idx) => {
  const isNearDupe = (normTitleCounts.get(row.baseNorm) || 0) > 1;
  if (isNearDupe) potentialDuplicateCount++;

  const eligMissing =
    !row.eligibilityRaw || /^n\/?a$/i.test(row.eligibilityRaw) || row.eligibilityRaw === "-";
  if (eligMissing) missingEligibilityCount++;

  const durNum = Number(row.durationRaw);
  const durMissing = !row.durationRaw || /^n\/?a$/i.test(row.durationRaw) || !Number.isFinite(durNum) || durNum <= 0;
  if (durMissing) missingDurationCount++;

  // Suspicious durations in raw table: >= 1000 (e.g. 2160, 2880, 4320, 6480) or < 1 hour
  const durSuspicious = !durMissing && (durNum >= 1000 || durNum < 1);
  if (durSuspicious) suspiciousDurationCount++;

  const strippedLangTitle = row.titleRaw.replace(
    /\s*[-–(]+\s*(Hindi|Tamil|Telugu|Odia|Kannada|Bengali|Marathi|Gujarati|Malayalam|Punjabi|Assamese)\)?\s*$/i,
    "",
  );
  const isLanguageVariant = strippedLangTitle !== row.titleRaw;
  const nqrCardHit =
    nqrCardByNormTitle.get(normalizeTitleForMatch(row.titleRaw)) ||
    (!isLanguageVariant ? nqrCardByNormTitle.get(normalizeTitleForMatch(strippedLangTitle)) : null);
  const nqrDetail = nqrCardHit ? nqrDetailsById.get(nqrCardHit.nqrId) : null;

  const caveats = [
    "Imported from supplied PMKVY course list (footer: List Last Updated on 23 January 2025).",
  ];
  if (isNearDupe) {
    caveats.push("Flagged as near-duplicate/variant title; preserved without automatic merging.");
  }
  if (eligMissing) {
    caveats.push("Eligibility is N/A or missing in the supplied course table.");
  }
  if (durSuspicious) {
    caveats.push(
      `Raw duration value (${row.durationRaw} labelled as hours) appears inconsistent and was preserved without unit conversion.`,
    );
  }

  let durationVerificationStatus = "unverified";
  if (durMissing) durationVerificationStatus = "missing";
  else if (durSuspicious) durationVerificationStatus = "suspicious_unverified";

  if (nqrDetail) {
    officiallyVerifiedCount++;
    if (
      nqrDetail.notionalHours &&
      Number.isFinite(durNum) &&
      Math.abs(nqrDetail.notionalHours - durNum) > 2
    ) {
      durationVerificationStatus = "discrepancy_with_official_nqr";
      caveats.push(
        `Secondary table lists durationRaw=${row.durationRaw}, whereas official NQR record (${nqrDetail.nqrCode}) specifies ${nqrDetail.notionalHours} notional hours.`,
      );
    } else if (nqrDetail.notionalHours) {
      durationVerificationStatus = "officially_verified";
    }
    caveats.push(
      `Matched against official NQR qualification record ${nqrDetail.nqrCode} (${nqrDetail.url}). NQR confirms official NSQF qualification status; current PMKVY 4.0 batch/scheme enrolment on Skill India Digital Hub is not independently confirmed by NQR alone.`,
    );
  } else {
    unverifiedCount++;
  }

  const relatedOccupationIds = [];
  if (nqrDetail && nqrCardHit?.sectorId === "it-ites") {
    const directOccId = `nqr-${nqrDetail.nqrId}`;
    if (occupations.some((o) => o.occupationId === directOccId)) {
      relatedOccupationIds.push(directOccId);
    }
    for (const rule of itOccupationIdsByKeyword) {
      if (rule.regex.test(nqrDetail.title)) {
        for (const oid of rule.occIds) {
          if (!relatedOccupationIds.includes(oid) && occupations.some((o) => o.occupationId === oid)) {
            relatedOccupationIds.push(oid);
          }
        }
      }
    }
  } else if (nqrDetail) {
    const directOccId = `nqr-${nqrDetail.nqrId}`;
    if (occupations.some((o) => o.occupationId === directOccId)) {
      relatedOccupationIds.push(directOccId);
    }
  }

  const schemeComponent =
    nqrDetail?.applicability === "STT"
      ? "STT"
      : nqrDetail?.applicability === "RPL"
        ? "RPL"
        : null;

  return {
    courseId: `pmkvy_row_${String(row.sourceRowIndex).padStart(4, "0")}`,
    sourceRowIndex: row.sourceRowIndex,
    sourceLineNumber: row.sourceLineNumber,
    courseTitle: row.titleRaw,
    normalizedTitle: normalizeTitleForMatch(row.titleRaw),
    sectorId: nqrCardHit?.sectorId || null,
    sector: nqrDetail?.sectorName || nqrCardHit?.sectorName || null,
    durationRaw: row.durationRaw,
    durationUnitAsProvided: "hours",
    officialNotionalHours: nqrDetail?.notionalHours ?? null,
    durationVerificationStatus,
    eligibilityRaw: row.eligibilityRaw,
    normalizedEligibility: normalizeEligibility(
      !eligMissing ? row.eligibilityRaw : nqrDetail?.eligibilityText || null,
    ),
    officialEligibilityText: nqrDetail?.eligibilityText ?? null,
    schemeComponent,
    pmkvyAssociationStatus: nqrDetail
      ? "listed_in_supplied_pmkvy_table_and_nqr_verified"
      : "secondary_source_unverified",
    relatedOccupationIds,
    qualificationId: nqrDetail?.nqrCode ?? null,
    nsqfLevel: nqrDetail?.nsqfLevel ?? null,
    curriculum: nqrDetail
      ? nqrDetail.nosReferences.map((n) => ({
          moduleCode: n.nosCode,
          title: n.title,
          estimatedHours: n.estimatedHours,
        }))
      : [],
    learningOutcomes: nqrDetail
      ? [
          ...(nqrDetail.jobDescription ? [nqrDetail.jobDescription] : []),
          ...nqrDetail.nosReferences.map(
            (n) => `${n.title}${n.nosCode ? ` (${n.nosCode})` : ""}`,
          ),
        ]
      : [],
    skillsCovered: nqrDetail
      ? nqrDetail.nosReferences.map((n) => n.title)
      : [],
    awardingBody: nqrDetail?.awardingBody ?? null,
    officialCourseUrl: nqrDetail?.url ?? null,
    sourceUrl: "data/source/raw/pmkvy-course-list.md",
    sourceAuthority: nqrDetail
      ? "National Qualifications Register (nqr.gov.in) + Supplied SIDH/PMKVY Course List"
      : "Supplied Secondary Course List (citing Skill India Digital Hub)",
    sourceLastUpdated: "2025-01-23",
    officialValidTill: nqrDetail?.validTill ?? null,
    nearDuplicateFlag: isNearDupe,
    verificationStatus: nqrDetail ? "officially_verified" : "imported_unverified",
    importedAt: IMPORTED_AT,
    caveats,
  };
});

const courseCatalogue = {
  schemaVersion: "pmkvy_course_catalogue.v1",
  sourceFile: "data/source/raw/pmkvy-course-list.md",
  documentHeadingYearClaim: "2026",
  sourceLastUpdated: "2025-01-23",
  importedAt: IMPORTED_AT,
  totalParsedRows: rawParsedCourseRows.length,
  retainedRecordCount: courses.length,
  courses,
};

ensureDir(path.join(ROOT, "src/data/catalogues/pmkvy-courses.json"));
fs.writeFileSync(
  path.join(ROOT, "src/data/catalogues/pmkvy-courses.json"),
  JSON.stringify(courseCatalogue, null, 2),
  "utf8",
);

const qualityReport = {
  reportVersion: "course_catalogue_quality_report.v1",
  generatedAt: IMPORTED_AT,
  sourceFile: "data/source/raw/pmkvy-course-list.md",
  sourceLastUpdated: "2025-01-23",
  totalParsedRows: rawParsedCourseRows.length,
  retainedRecordCount: courses.length,
  exactDuplicateCount,
  potentialDuplicateCount,
  invalidRowCount,
  missingEligibilityCount,
  missingDurationCount,
  suspiciousDurationCount,
  officiallyVerifiedCount,
  unverifiedCount,
  notes: [
    "Document heading mentions 2026, but the source footer states '*List Last Updated on 23 January 2025'; sourceLastUpdated is preserved as 2025-01-23.",
    "Exact duplicates were removed only where Course Name, Duration (Hours), and Educational Qualification all matched identically.",
    "Regional language variants and specialization/duration variants were preserved and flagged via nearDuplicateFlag.",
    "Suspicious duration values (such as 2160.00, 2880.00, 4320.00, 6480.00, and sub-1-hour entries) were preserved verbatim in durationRaw without unit conversion.",
    "Records remain imported_unverified unless matched against an accessible official NQR qualification page on nqr.gov.in.",
  ],
};

ensureDir(path.join(ROOT, "data/reports/course-catalogue-quality-report.json"));
fs.writeFileSync(
  path.join(ROOT, "data/reports/course-catalogue-quality-report.json"),
  JSON.stringify(qualityReport, null, 2),
  "utf8",
);
console.log("Saved course catalogue & quality report:", qualityReport);

// ============================================================================
// 3. HISTORICAL RPL TRAINING PARTNERS (2020-10-20) + STATE-WISE STATS (2025-08-19)
// ============================================================================
console.log("Step 4: Processing pmkvy-training-partners.md...");
const partnersMd = fs.readFileSync(
  path.join(ROOT, "data/source/raw/pmkvy-training-partners.md"),
  "utf8",
);
const partnerLines = partnersMd.split(/\r?\n/);

const rplPartners = [];
let inPartnerTable = false;
for (let i = 0; i < partnerLines.length; i++) {
  const line = partnerLines[i];
  if (line.includes("**State**") && line.includes("**Partner Name**")) {
    inPartnerTable = true;
    continue;
  }
  if (inPartnerTable) {
    if (/^\s*\|\s*:?-+:?\s*\|/.test(line)) continue;
    if (!line.trim().startsWith("|")) {
      inPartnerTable = false;
      continue;
    }
    const cells = line
      .split("|")
      .slice(1, -1)
      .map((c) => c.replace(/\u00A0/g, " ").trim());
    if (cells.length === 5) {
      const [st, dist, sec, partnerName, centreCountStr] = cells;
      const stateVal = !st || /^na$/i.test(st) ? null : st;
      const distVal = !dist || /^na$/i.test(dist) ? null : dist;
      const secVal = !sec || /^na$/i.test(sec) ? null : sec;
      const isDummy = /dummy/i.test(partnerName);
      const countNum = Number(centreCountStr);

      rplPartners.push({
        recordId: `hist_rpl_tp_${String(rplPartners.length + 1).padStart(3, "0")}`,
        sourceLineNumber: i + 1,
        state: stateVal,
        district: distVal,
        sector: secVal,
        trainingPartner: partnerName,
        reportedCentreCount: Number.isFinite(countNum) ? countNum : null,
        isDummyRecord: isDummy,
        hasMissingLocation: stateVal === null || distVal === null,
        sourceDate: "2020-10-20",
        sourceFile: "data/source/raw/pmkvy-training-partners.md",
        recordStatus: "historical_reference_only",
        verificationStatus: "historical_reference_only",
      });
    }
  }
}

const historicalPartnersDataset = {
  schemaVersion: "historical_rpl_partners.v1",
  sourceFile: "data/source/raw/pmkvy-training-partners.md",
  sourceDate: "2020-10-20",
  importedAt: IMPORTED_AT,
  recordStatus: "historical_reference_only",
  verificationStatus: "historical_reference_only",
  totalRows: rplPartners.length,
  dummyRecordCount: rplPartners.filter((r) => r.isDummyRecord).length,
  missingLocationCount: rplPartners.filter((r) => r.hasMissingLocation).length,
  caveats: [
    "Sample RPL training-partner list recorded as of 20 October 2020.",
    "Training partners change over time; never display as active training centres, open batches, or map pins.",
    "Contains dummy test records and missing NA state/district values; dummy records must never be shown publicly.",
  ],
  records: rplPartners,
};

ensureDir(path.join(ROOT, "src/data/historical/pmkvy-rpl-training-partners-2020.json"));
fs.writeFileSync(
  path.join(ROOT, "src/data/historical/pmkvy-rpl-training-partners-2020.json"),
  JSON.stringify(historicalPartnersDataset, null, 2),
  "utf8",
);
console.log(
  `Saved historical RPL training partners: ${rplPartners.length} rows (${historicalPartnersDataset.dummyRecordCount} dummy).`,
);

// Parse state-wise table from pmkvy-training-partners.md
const stateRows = [];
let declaredGrandTotal = null;
let inStateSection = false;
for (let i = 0; i < partnerLines.length; i++) {
  const line = partnerLines[i].trim();
  if (line.startsWith("State / UT\tCount")) {
    inStateSection = true;
    continue;
  }
  if (!inStateSection) continue;
  if (!line) break;
  const parts = line.split(/\t+/);
  if (parts.length >= 2) {
    const label = parts[0].trim();
    const count = Number(parts[1].trim());
    if (/^Grand Total$/i.test(label)) {
      declaredGrandTotal = count;
      break;
    }
    stateRows.push({
      stateOrUt: label,
      reportedCount: count,
    });
  }
}

const calculatedRowSum = stateRows.reduce((acc, r) => acc + r.reportedCount, 0);
const discrepancy = (declaredGrandTotal ?? 0) - calculatedRowSum;

const stateWiseStatsDataset = {
  schemaVersion: "state_wise_centre_statistics.v1",
  sourceFile: "data/source/raw/pmkvy-training-partners.md",
  importedAt: IMPORTED_AT,
  separatePmkvyCentreClaim: {
    reportedCount: 2339,
    claimDescription: "Reported count of PMKVY training centres across India as of 19 August 2025",
    sourceDate: "2025-08-19",
    verificationStatus: "secondary_source_unverified",
    caveat:
      "Kept strictly separate from the multi-scheme state-wise table below; not derived from or added to the combined counts.",
  },
  combinedMultiSchemeStateTable: {
    sourceDate: "2025-08-19",
    verificationStatus: "needs_reconciliation",
    includedInstitutionTypes: [
      "Industrial Training Institutes (ITIs)",
      "PMKVY Training Centres",
      "Jan Shikshan Sansthans (JSS)",
      "Skill India Centres",
      "NIESBUD",
    ],
    stateRowCount: stateRows.length,
    declaredGrandTotal,
    calculatedRowSum,
    discrepancy,
    reconciliationFlag: discrepancy !== 0,
    caveats: [
      `Sum of the ${stateRows.length} supplied state/UT rows is ${calculatedRowSum}, whereas the source declares a Grand Total of ${declaredGrandTotal} (discrepancy of ${discrepancy}).`,
      "Counts combine ITIs, PMKVY centres, JSS, Skill India Centres, and NIESBUD — they do NOT represent PMKVY-only centres or verified currently active centres.",
      "Notice both separate entries for 'DADRA AND NAGAR HAVELI' (4), 'DAMAN AND DIU' (6), and merged UT 'DADRA AND NAGAR HAVELI AND DAMAN AND DIU' (1) appear in the source table.",
    ],
    rows: stateRows,
  },
};

ensureDir(path.join(ROOT, "src/data/historical/state-wise-centre-statistics-2025.json"));
fs.writeFileSync(
  path.join(ROOT, "src/data/historical/state-wise-centre-statistics-2025.json"),
  JSON.stringify(stateWiseStatsDataset, null, 2),
  "utf8",
);
console.log(
  `Saved state-wise centre stats: ${stateRows.length} states, sum=${calculatedRowSum}, declared=${declaredGrandTotal}, discrepancy=${discrepancy}.`,
);

// ============================================================================
// 4. HISTORICAL PMKVY DASHBOARD SNAPSHOTS (20 OCTOBER 2020)
// ============================================================================
const schemeStats2020 = {
  schemaVersion: "pmkvy_scheme_statistics_2020.v1",
  snapshotDate: "2020-10-20",
  importedAt: IMPORTED_AT,
  recordStatus: "historical_reference_only",
  verificationStatus: "historical_reference_only",
  sourceFiles: [
    "data/source/raw/dashboard-snapshots/rpl-2020.png.png",
    "data/source/raw/dashboard-snapshots/stt-2020.png.png",
    "data/source/raw/dashboard-snapshots/special-projects-2020.png.png",
  ],
  qualificationsAndCaveats: [
    "* Starred partner, SPIA, and training-centre figures state the total count registered on SDMS since the inception of PMKVY 2.0 and may include organisations that are not currently active.",
    "* Total Placed figures are as reported by Training Partners (TPs).",
    "# Statistics last updated on 20 October 2020.",
    "** Placement percentage is calculated for PMKVY 2016–2020 as Total Reported Placed as on date divided by Total Certified as on date.",
    "Disclaimer: Dashboard data was updated periodically (up to 15 days to sync), so reporting variations may exist. Never combine these 2020 figures with 2025 or 2026 statistics.",
  ],
  components: {
    rpl: {
      componentId: "rpl",
      label: "Recognition of Prior Learning (RPL)",
      snapshotDate: "2020-10-20",
      metrics: {
        trainingCentresRegistered: { value: 22550, starred: true, rawDisplay: "22,550*" },
        trainingPartnersRegistered: { value: 141, starred: true, rawDisplay: "141*" },
        jobRoles: { value: 586, starred: false, rawDisplay: "586" },
        enrolledCandidates: { value: 3320403, starred: false, rawDisplay: "3,320,403" },
        ongoingTraining: { value: 0, starred: false, rawDisplay: "0" },
        trainedCandidates: { value: 3320403, starred: false, rawDisplay: "3,320,403" },
        assessedCandidates: { value: 2912467, starred: false, rawDisplay: "2,912,467" },
        passedCandidates: { value: 2736212, starred: false, rawDisplay: "2,736,212" },
        totalPlaced: null,
        placementPercentage: null,
      },
    },
    stt: {
      componentId: "stt",
      label: "Short Term Training (STT)",
      snapshotDate: "2020-10-20",
      filterShown: "All (PMKK + Non PMKK)",
      metrics: {
        trainingCentresRegistered: { value: 8804, starred: true, rawDisplay: "8,804*" },
        trainingPartnersRegistered: { value: 2509, starred: true, rawDisplay: "2,509*" },
        jobRoles: { value: 261, starred: false, rawDisplay: "261" },
        enrolledCandidates: { value: 3417641, starred: false, rawDisplay: "3,417,641" },
        ongoingTraining: { value: 3843, starred: false, rawDisplay: "3,843" },
        trainedCandidates: { value: 3413798, starred: false, rawDisplay: "3,413,798" },
        assessedCandidates: { value: 3153252, starred: false, rawDisplay: "3,153,252" },
        passedCandidates: { value: 2836509, starred: false, rawDisplay: "2,836,509" },
        totalPlaced: { value: 1632334, starred: true, rawDisplay: "1,632,334*" },
        placementPercentage: { value: 57.55, doubleStarred: true, rawDisplay: "57.55%**" },
      },
    },
    specialProjects: {
      componentId: "special_projects",
      label: "Special Projects",
      snapshotDate: "2020-10-20",
      metrics: {
        trainingCentresRegistered: { value: 899, starred: true, rawDisplay: "899*" },
        implementingAgenciesSPIAs: { value: 72, starred: true, rawDisplay: "72*" },
        jobRoles: { value: 153, starred: false, rawDisplay: "153" },
        enrolledCandidates: { value: 154120, starred: false, rawDisplay: "154,120" },
        ongoingTraining: { value: 0, starred: false, rawDisplay: "0" },
        trainedCandidates: { value: 154120, starred: false, rawDisplay: "154,120" },
        assessedCandidates: { value: 125709, starred: false, rawDisplay: "125,709" },
        passedCandidates: { value: 106977, starred: false, rawDisplay: "106,977" },
        totalPlaced: { value: 53235, starred: true, rawDisplay: "53,235*" },
        placementPercentage: { value: 49.84, doubleStarred: true, rawDisplay: "49.84%**" },
      },
    },
  },
};

ensureDir(path.join(ROOT, "src/data/historical/pmkvy-scheme-statistics-2020.json"));
fs.writeFileSync(
  path.join(ROOT, "src/data/historical/pmkvy-scheme-statistics-2020.json"),
  JSON.stringify(schemeStats2020, null, 2),
  "utf8",
);
console.log("Saved src/data/historical/pmkvy-scheme-statistics-2020.json.");

// ============================================================================
// 5. LIVE TRAINING-CENTRE DIRECTORY & OFFICIAL MSDE 2026 DISTRICT COUNTS
// ============================================================================
console.log("Step 5: Parsing official MSDE 16.03.2026 PDF Table 3 (District-wise PMKVY 4.0 counts)...");
let msdeDistrictRows = [];
try {
  const msdeUrl =
    "https://www.msde.gov.in/static/uploads/2026/03/9fba05097225d567cf856cca0cbc8b84.pdf";
  const pdfRes = await fetch(msdeUrl, { headers: { "User-Agent": "Mozilla/5.0" } });
  if (pdfRes.ok) {
    const pdfBuf = new Uint8Array(await pdfRes.arrayBuffer());
    const pdfjsLib = await import("../node_modules/pdfjs-dist/legacy/build/pdf.mjs");
    const doc = await pdfjsLib.getDocument({ data: pdfBuf }).promise;
    // Table 3 spans pages 25..51
    for (let p = 25; p <= Math.min(51, doc.numPages); p++) {
      const page = await doc.getPage(p);
      const tc = await page.getTextContent();
      const items = tc.items
        .filter((it) => "str" in it && it.str.trim())
        .map((it) => ({ x: it.transform[4], y: it.transform[5], str: it.str.trim() }));

      const countItems = items
        .filter((it) => it.x >= 395 && /^\d+$/.test(it.str))
        .sort((a, b) => b.y - a.y);

      for (const ci of countItems) {
        const band = items.filter((it) => Math.abs(it.y - ci.y) <= 13 && it.x < 395);
        const stateStr = band
          .filter((it) => it.x < 250)
          .sort((a, b) => b.y - a.y || a.x - b.x)
          .map((it) => it.str)
          .join(" ")
          .trim();
        const distStr = band
          .filter((it) => it.x >= 250 && it.x < 395)
          .sort((a, b) => b.y - a.y || a.x - b.x)
          .map((it) => it.str)
          .join(" ")
          .trim();
        if (
          stateStr &&
          distStr &&
          !/^TC State$/i.test(stateStr) &&
          !/^Total$/i.test(stateStr) &&
          !/^Total$/i.test(distStr)
        ) {
          msdeDistrictRows.push({
            state: stateStr,
            district: distStr,
            pmkvy4CentreCount: Number(ci.str),
          });
        }
      }
    }
  }
} catch (err) {
  console.warn("Warning parsing MSDE PDF:", err.message);
}

const trainingCentreDirectory = {
  schemaVersion: "training_centre_directory.v1",
  importedAt: IMPORTED_AT,
  verificationStatus: "unavailable",
  officialPortalLinks: {
    skillIndiaDigitalCentres: "https://www.skillindiadigital.gov.in/",
    msdeDistrictPdf2026:
      "https://www.msde.gov.in/static/uploads/2026/03/9fba05097225d567cf856cca0cbc8b84.pdf",
  },
  availabilityNote:
    "Skill India Digital Hub does not expose an unauthenticated public bulk export of individual active Skill Centres (with street addresses, course-to-centre mappings, or verified latitude/longitude coordinates), and the official MSDE Lok Sabha Annexure PDF (16 March 2026) publishes district-level aggregate PMKVY 4.0 centre counts only. Therefore, individual geocoded centre records are empty rather than fabricated.",
  centres: [],
  officialDistrictAggregateCounts2026: {
    sourceTitle:
      "Lok Sabha Unstarred Question No. 3766 (Answered 16.03.2026) — Table 3: PMKVY 4.0 District-wise Training Centres",
    sourceUrl:
      "https://www.msde.gov.in/static/uploads/2026/03/9fba05097225d567cf856cca0cbc8b84.pdf",
    sourceAuthority: "Ministry of Skill Development and Entrepreneurship (MSDE)",
    sourceDate: "2026-03-16",
    verificationStatus: "officially_verified",
    caveat:
      "Official district-level aggregate counts of PMKVY 4.0 training centres as of 16 March 2026. Never infer individual centre names, course offerings, open batches, or map pins from aggregate district counts.",
    districtRowCount: msdeDistrictRows.length,
    rows: msdeDistrictRows,
  },
};

ensureDir(path.join(ROOT, "src/data/catalogues/training-centres.json"));
fs.writeFileSync(
  path.join(ROOT, "src/data/catalogues/training-centres.json"),
  JSON.stringify(trainingCentreDirectory, null, 2),
  "utf8",
);
console.log(
  `Saved src/data/catalogues/training-centres.json (0 individual centres, ${msdeDistrictRows.length} official 2026 MSDE district aggregate rows).`,
);
