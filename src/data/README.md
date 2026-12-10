# MARG Data Catalogues & Provenance Guide

This directory stores version-controlled, provenance-tagged datasets used by **MARG — Skill Gap Analyzer for PMKVY**. Every record preserves its source file or official URL, authority, publication/update date, import timestamp, verification status, and caveats.

## 1. Active Operational Catalogues (`src/data/catalogues/`)

### `occupations.json` (`occupation_catalogue.v1`)
- **Contents**: 66 official NSQF-aligned job roles/qualifications across 8 sectors (`IT-ITeS` prioritised with 24 official roles including `Software Product Developer`, plus `Electronics & HW`, `Telecom`, `BFSI`, `Healthcare`, `Retail`, `Automotive`, and `Construction`).
- **Source & Authority**: Directly retrieved from the **National Qualifications Register (NQR)** (`https://www.nqr.gov.in`, NCVET / MSDE, Government of India), aligned with **Skill India Digital Hub** sector taxonomy.
- **Verification Status**: `officially_verified` (includes official NQR code, NSQF level, NOS module references, notional hours, awarding body, official eligibility, approval/validity dates, and direct NQR URL).
- **What is NOT verified**: Current open batches or centre-specific availability under PMKVY 4.0.

### `pmkvy-courses.json` (`pmkvy_course_catalogue.v1`)
- **Contents**: 1,226 unique course records cleaned from all 1,243 rows of `data/source/raw/pmkvy-course-list.md` (17 exact duplicates removed; regional language and duration/eligibility variants preserved and flagged).
- **Source Date**: `2025-01-23` (per source footer `*List Last Updated on 23 January 2025`, despite a `2026` heading in the secondary markdown file).
- **Verification Status**:
  - `imported_unverified` (1,207 records): Secondary-source course rows without a direct official NQR match. Excluded when official verified recommendations are required.
  - `officially_verified` (19 records, including 7 in `IT-ITeS`): Matched against live official NQR qualification pages (`https://www.nqr.gov.in/qualifications/{id}`) with verified NQR code, curriculum/NOS learning outcomes, awarding body, and official notional hours. Raw secondary durations (`durationRaw`) are preserved verbatim without silent unit conversion.
- **Quality Report**: See `data/reports/course-catalogue-quality-report.json`.

### `training-centres.json` (`training_centre_directory.v1`)
- **Individual Geocoded Centres (`centres`)**: `[]` (`verificationStatus: "unavailable"`). Skill India Digital Hub does not expose an unauthenticated public bulk export of active Skill Centres with street addresses, course mappings, or verified coordinates. MARG never fabricates centre names, batches, or map pins.
- **Official District Aggregate Context (`officialDistrictAggregateCounts2026`)**: Parsed from **MSDE Lok Sabha Unstarred Question No. 3766 Annexure (16 March 2026), Table 3** (`https://www.msde.gov.in/static/uploads/2026/03/9fba05097225d567cf856cca0cbc8b84.pdf`). Provides official district-wise PMKVY 4.0 centre counts (`sourceDate: "2026-03-16"`, `officially_verified`) strictly as aggregate context—never converted into map pins or course-specific centre claims.

---

## 2. Historical & Contextual Datasets (`src/data/historical/`)

### `pmkvy-rpl-training-partners-2020.json` (`historical_rpl_partners.v1`)
- **Contents**: 111 RPL training-partner sample rows from `data/source/raw/pmkvy-training-partners.md` (`sourceDate: "2020-10-20"`), including 5 flagged dummy records (`isDummyRecord: true`) and missing `NA` location flags.
- **Status**: `historical_reference_only`. Never used for live centre search, active status, or map markers; dummy records are never shown publicly.

### `state-wise-centre-statistics-2025.json` (`state_wise_centre_statistics.v1`)
- **Contents**:
  1. Separate reported claim of **2,339** PMKVY training centres across India as of `2025-08-19` (`secondary_source_unverified`).
  2. Combined 38-row state/UT table (`sourceDate: "2025-08-19"`, `needs_reconciliation`) spanning ITIs, PMKVY centres, JSS, Skill India Centres, and NIESBUD. Declared Grand Total is `18,432`, programmatic sum of the 38 rows is `17,656`, and discrepancy is `776`.

### `pmkvy-scheme-statistics-2020.json` (`pmkvy_scheme_statistics_2020.v1`)
- **Contents**: Historical PMKVY dashboard metrics as of `2020-10-20` for **Recognition of Prior Learning (RPL)**, **Short Term Training (STT)**, and **Special Projects**, preserving all original SDMS registration (`*`), placement reporting (`*`), and PMKVY 2016–2020 (`**`) caveats.
- **Status**: `historical_reference_only`.

---

## 3. Updating Catalogues Later

Run:

```bash
node scripts/build-catalogues.mjs
```

This script re-parses `data/source/raw/*`, refreshes official NQR qualification metadata and MSDE district counts, and regenerates `src/data/catalogues/*`, `src/data/historical/*`, and `data/reports/course-catalogue-quality-report.json`. Also update `scripts/build-catalogues.mjs` if an authenticated or public SIDH Skill Centre / Course export becomes available.
