# MARG Phase 0 — Complete Data Audit Summary

- **Audit Execution Timestamp (UTC):** `2026-12-07T14:57:25Z`
- **Audit Reference Date (Local System Date):** `2026-12-07`
- **Scope:** Read-only data audit, provisional clean catalogue preparation, and exception reporting. No live MARG application files or production catalogues were modified.
- **Status:** Provisional audit complete — **NOT production-ready** until pending human decisions listed below are resolved.

## 1. Immutable Input Files & SHA-256 Checksums

| Input File | Size (bytes) | SHA-256 Checksum |
| --- | ---: | --- |
| `Courses.js` | 345,071 | `ed93ac4d6e3316aa525113ca6d3b2e19791ce658134d1f9e70e4274a3779b18f` |
| `Qualifications 07-12-2026 08_50_50.xlsx` | 670,682 | `790c6035210d3b4f5e116aaeb06e149aa525585445bceef685ee8020d8b3ab62` |
| `pmkvy_4029_training_centers.csv` | 397,443 | `5dce5cec791a64a4d064ca6dfe285d9eea3b8f50a22475cd530bdafda1a17b19` |

## 2. Overall Summary Metrics

| Metric | Courses.js (QP) | NQR Workbook | PMKVY Centres CSV |
| --- | ---: | ---: | ---: |
| Source Records | 1,598 | 2,814 | 4,029 |
| Parsed & Retained Records | 1,598 | 2,814 | 4,029 |
| Unique Primary Identifiers | 1,587 | 2,813 | 4,027 |
| Missing Primary Identifiers | 0 | 0 | 0 |
| Duplicate Primary ID Groups | 11 | 1 | 2 |
| Conflicting Primary ID Groups | 3 | 1 | 2 |
| Records Flagged for Human Review | 23 | 72 | 103 |

## 3. Dataset A — `Courses.js` (SSC / Qualification Pack Reference Catalogue)

- **Description:** Sector Skill Council / Qualification Pack (QP) reference catalogue
- **Records:** 1,598 source / 1,598 parsed / 1,598 retained (0 dropped)
- **Unique QP Codes:** 1,587 (11 duplicate QP code groups spanning 22 rows: 8 exact duplicates, 3 conflicting QP groups)
- **Same Job Role Name under Different QP Codes:** 64 groups; **Very similar role pairs (same SSC):** 19
- **SSC Names:** 44 raw -> 43 normalized (deterministic typography/whitespace only); 6 candidate SSC alias pairs flagged without silent merging
- **Missing Fields:** {"nsqfLevel": 1}
- **Invalid NSQF Levels:** 0
- **NSQF Level Distribution:** {"None": 1, "1": 10, "2": 62, "3": 268, "4": 839, "5": 235, "6": 99, "7": 76, "8": 6, "9": 2}
- **PMKVY Scheme Association:** `not_established` for all records (cannot be inferred from QP catalogue presence)
- **Outputs:** `data-audit/output/qp-catalogue-clean.json`, `data-audit/output/qp-duplicates-review.csv` (101 review rows)

## 4. Dataset B — `Qualifications 07-12-2026 08_50_50.xlsx` (NQR Qualifications Workbook)

- **Description:** National Qualifications Register (NQR) Qualifications Summary Workbook
- **Workbook Structure:** 1 sheet(s): `Worksheet` (state=visible, XML rows=2816, header row=3, columns=18, data rows=2814, empty rows=0, hidden rows=0, hidden cols=0, formulas=0)
- **Banner Metadata:** `{"Worksheet": [{"row": 1, "values": {"0": "NQR QUALIFICATIONS SUMMARY SHEET", "4": "Downloaded on: 07-12-2026 08:50:52"}}]}`
- **Note on Source Header Spelling:** Columns 16 and 17 in the source workbook are spelled `Qualifcation Type` and `Adopted Qualifcation` (missing `i`). Both are preserved and mapped cleanly.
- **Records:** 2,814 source / 2,814 parsed / 2,814 retained (0 dropped)
- **Unique NQR Codes:** 2,813 (1 duplicate code group, 1 conflicting)
- **Same Title + Awarding Body (Multiple Codes/Versions):** 56 groups
- **Same Title Across Different Awarding Bodies:** 6 groups (retained as distinct qualifications)
- **Missing Fields:** {"trainingDeliveryHours": 2, "sector": 4}
- **Validity Status (as of `2026-12-07`):** {"past_listed_validity": 1053, "within_listed_validity": 1758, "needs_review": 3}
  - *Note:* `past_listed_validity` does NOT prove no newer version exists on NQR.
- **Notional Hours & Training Delivery Consistency:** {"consistent": 2747, "components_exceed_declared_range": 22, "components_below_declared_range": 32, "components_incomplete": 6, "invalid_numeric_value": 7}
  - *Note:* Raw hour values were never assumed to be minutes or divided by 60, and no durations were auto-adjusted.
- **NSQF Level Distribution (fractional levels preserved, no upper filter):** {"1": 14, "2": 180, "2.5": 117, "3": 557, "3.5": 126, "4": 844, "4.5": 264, "5": 432, "5.5": 118, "6": 149, "6.5": 8, "7": 5}
- **PMKVY Scheme Association:** `not_established` for all records (cannot be inferred from NQR existence)
- **Outputs:** `data-audit/output/nqr-qualifications-clean.json`, `data-audit/output/qualification-conflicts-review.csv` (133 conflict rows)

## 5. Dataset C — `pmkvy_4029_training_centers.csv` (PMKVY 4.0 Training Centres Directory)

- **Description:** PMKVY 4.0 (STT-CSCM) published training-centre directory (updated 2025-06-16)
- **CSV Headers:** `['S.No.', 'TC ID', 'Training Centre Name', 'Training Partner', 'State / UT', 'District']`
- **Records:** 4,029 source / 4,029 parsed / 4,029 retained (0 dropped)
- **Unique TC IDs:** 4,027 (2 conflicting duplicate TC IDs: `TC109584`, `TC159275` — both rows retained and flagged)
- **Repeated Centre Names with Different TC IDs:** 130 groups (6 also differ by Training Partner)
- **Geographic Coverage:** 36 States/UTs and 704 unique `(State, District)` pairs
- **Cross-State Homonymous Districts (kept strictly state-scoped):** {"bilaspur": ["Chhattisgarh", "Himachal Pradesh"], "pratapgarh": ["Rajasthan", "Uttar Pradesh"], "aurangabad": ["Bihar", "Maharashtra"], "balrampur": ["Chhattisgarh", "Uttar Pradesh"], "hamirpur": ["Himachal Pradesh", "Uttar Pradesh"]}
- **Missing Fields:** None in present columns
- **Unavailable Fields (stored as `null` / `unconfirmed`, never fabricated):** `['jobRoles', 'targets', 'streetAddress', 'coordinates', 'currentActiveStatus', 'currentBatchAvailability']`
- **Provenance Context:** `schemeContext=STT-CSCM-PMKVY-4.0`, `sourceUpdatedAt=2025-06-16`, `listingStatus=published_directory_listing`, `currentActiveStatus=unconfirmed`, `currentBatchAvailability=unconfirmed`
- **Outputs:** `data-audit/output/pmkvy-centres-clean.json`, `data-audit/output/centre-tc-id-conflicts.csv` (132 rows), `data-audit/output/district-normalization-review.csv` (23 rows)

## 6. Transformation Log (Before / After Examples)

### Dataset A (`Courses.js`)

| Transformation | Count | Example Before | Example After |
| --- | ---: | --- | --- |
| `jobRoleName:collapsed_repeated_whitespace` | 18 | `Laboratory  Technician Physical` | `Laboratory Technician Physical` |
| `nsqfLevel:parsed_from_text` | 19 | `Level 4` | `4` |
| `sscName:collapsed_repeated_whitespace` | 108 | `IT-ITeS  Sector Skill Council` | `IT-ITeS Sector Skill Council` |
| `sscName:typographic_quotes_normalized` | 19 | `Retailers Association’s Skill Council of India` | `Retailers Association's Skill Council of India` |

### Dataset B (`Qualifications 07-12-2026 08_50_50.xlsx`)

| Transformation | Count | Example Before | Example After |
| --- | ---: | --- | --- |
| `maximumNotationalHours:numeric_parsed` | 2,814 | `—` | `—` |
| `minimumNotationalHours:numeric_parsed` | 2,814 | `—` | `—` |
| `nqrCode:collapsed_repeated_whitespace` | 14 | `—` | `—` |
| `nqrCode:typographic_whitespace_replaced` | 1 | `—` | `—` |
| `nsqfLevel:parsed_from_text` | 2,814 | `Level 3` | `3` |
| `originalApprovalDate:iso8601` | 2,814 | `17 Nov 2022` | `2022-11-17` |
| `title:collapsed_repeated_whitespace` | 36 | `Line Patrolling Man (Oil  Gas)` | `Line Patrolling Man (Oil Gas)` |
| `title:typographic_quotes_normalized` | 6 | `O Level ‘IT’` | `O Level 'IT'` |
| `validTill:iso8601` | 2,814 | `16 Nov 2025` | `2025-11-16` |

### Dataset C (`pmkvy_4029_training_centers.csv`)

| Transformation | Count | Example Before | Example After |
| --- | ---: | --- | --- |
| `centreName:collapsed_repeated_whitespace` | 532 | `CADMAXX SOLUTIONS PVT LTD  ALAND` | `CADMAXX SOLUTIONS PVT LTD ALAND` |
| `centreName:typographic_quotes_normalized` | 1 | `Hamidia Girls’ Degree College` | `Hamidia Girls' Degree College` |
| `district:canonicalized` | 19 | `Punjab / S.A.S Nagar` | `Punjab / S.A.S. Nagar` |
| `state:canonicalized` | 226 | `Jammu And Kashmir` | `Jammu and Kashmir` |
| `trainingPartner:collapsed_repeated_whitespace` | 455 | `Rebirth Education & Research Foundation  Visnagar` | `Rebirth Education & Research Foundation Visnagar` |
| `trainingPartner:typographic_quotes_normalized` | 1 | `Hamidia Girls’ Degree College` | `Hamidia Girls' Degree College` |

## 7. Unresolved Issues Requiring Human Decision

### 7.1 Conflicting & Duplicate TC IDs (`centre-tc-id-conflicts.csv`)

- **`TC109584`** (CSV rows `1324; 1352` — `duplicate_tc_id_conflicting_training_partner`):
  - **What the data says:** Centres=`Rajindra Academy | Rajindra Academy` | Partners=`VCO Eduskills Private Limited | Vidya Care` | Location=`Hoshiarpur | Hoshiarpur`, `Punjab | Punjab`
  - **Proposed resolution:** Retain both rows flagged until verified on Skill India Digital / PMKVY 4.0 portal (possible TP transfer or duplicate accreditation under same TC ID).
  - **Additional evidence needed:** Official Skill India Digital / PMKVY 4.0 centre accreditation record for `TC109584`.
  - **Exact decision needed:** Select authoritative Training Partner for TC109584 or confirm multi-TP listing.
- **`TC159275`** (CSV rows `2512; 2985` — `duplicate_tc_id_conflicting_centre_name`):
  - **What the data says:** Centres=`Shanti Kush Parisar Bhagat Singh Colony Dehradun | JAN SHIKSHAN SANSTHAN DEHRADUN` | Partners=`JSS Dehradun | JSS Dehradun` | Location=`Dehradun | Dehradun`, `Uttarakhand | Uttarakhand`
  - **Proposed resolution:** Retain both rows flagged; likely same centre listed once by campus/address name and once by institution name under same Training Partner.
  - **Additional evidence needed:** Official Skill India Digital / PMKVY 4.0 centre accreditation record for `TC159275`.
  - **Exact decision needed:** Select canonical Centre Name for TC159275 after portal verification.

### 7.2 Conflicting Duplicate NQR Qualification Code (`qualification-conflicts-review.csv`)

- **`QG-04-ES-00913-2023-V1-SCGJ`** (Excel rows `538; 546` — `duplicate_code_conflicting_fields`):
  - **What the data says:** Titles=`Junior Technician- Mechanized Sewer Cleaning | Material Recovery Facility (MRF) Micro - Entrepreneur` | Awarding Bodies=`Skill Council for Green Jobs (SCGJ) | Skill Council for Green Jobs (SCGJ)` | NSQF=`Level 3 | Level 4` | Dates=`2023-08-31..2026-08-30 | 2023-08-31..2026-08-30` | Hours=`min=330,max=330,sum=330 | min=420,max=420,sum=420`
  - **Discrepancy:** Conflicting fields: title, nsqfLevel, notationalHours
  - **Additional evidence needed:** Official NQR portal page for `QG-04-ES-00913-2023-V1-SCGJ`.
  - **Exact decision needed:** Confirm which row reflects the authoritative NQR entry or whether both represent distinct portal rows.

### 7.3 NQR Date & Invalid Hours Anomalies (`qualification-conflicts-review.csv`)

- **Date anomalies (`validTill < originalApprovalDate`):** 3 records:
  - Row `157` (`2022/ME/MESC/05694` — Content Strategist): `orig=31 Mar 2022 | validTill=30 Mar 2022`
  - Row `167` (`2022/ME/MESC/05701` — Social Media Influencer): `orig=31 Mar 2022 | validTill=30 Mar 2022`
  - Row `557` (`QG-03-AG-00580-2023-V1-FICSI` — Multi Skill Technician-Fruits and Vegetables): `orig=23 Jun 2023 | validTill=22 Jun 2023`
- **Invalid numeric hours (`min > max` or non-numeric):** 7 records:
  - Row `1078` (`QG-04-TH-02007-2024-V1-THSC` — Guest Service Associate (Food & Beverage Service)): `min=870, max=510, sum=510, diffMin=-360, diffMax=0, rawTDH={"Theory":"183","Practical":"177","EmployabilitySkills":"60","OJT_Mandatory":"90"}`
  - Row `1132` (`NM-02-SP-02536-2024-V1-SPEFLSC` — Fundamentals of Strength and Conditioning): `min=10, max=5, sum=15, diffMin=5, diffMax=10, rawTDH={"Theory":"5","Practical":"10","EmployabilitySkills":"0","OJT_Mandatory":"0"}`
  - Row `1889` (`QG-04-LS-03402-2024-V2-LSSSDC` — Production Equipment Operator- Active Pharmaceutical Ingredient (API)/ Bulk Drug  Electives: 1.Non Sterile Manufacturing , 2.Non Sterile Packaging , 3. Sterile Manufacturing and Packaging): `min=570, max=480, sum=480, diffMin=-90, diffMax=0, rawTDH={"Theory":"150","Practical":"270","EmployabilitySkills":"60","OJT_Mandatory":"0"}`
  - Row `1891` (`QG-03-LS-03411-2024-V2-LSSSDC` — Assistant- Maintenance (Pharma, Biologics and Medical Device Facility) Electives: 1. Mechanical and Fitting , 2.Utility): `min=570, max=360, sum=360, diffMin=-210, diffMax=0, rawTDH={"Theory":"115","Practical":"215","EmployabilitySkills":"30","OJT_Mandatory":"00"}`
  - Row `1897` (`QG-3.5-LS-03405-2024-V2-LSSSDC` — Lab Technician-Pharma, Biologics and Medical devices Electives: 1. Wet Lab ,2.Scale-up or Kilo Lab): `min=450, max=360, sum=360, diffMin=-90, diffMax=0, rawTDH={"Theory":"110","Practical":"220","EmployabilitySkills":"30","OJT_Mandatory":"0"}`
  - Row `1963` (`QG-03-AG-03415-2024-V2-ASCI` — Greenhouse Operator): `min=300, max=270, sum=300, diffMin=0, diffMax=30, rawTDH={"Theory":"90","Practical":"150","EmployabilitySkills":"60","OJT_Mandatory":"0"}`
  - Row `2233` (`QG-5.5-LS-00251-2025-V2-LSSSDC` — Associate-Clinical Research Management (Pharma, Biologics and Medical devices) Electives: 1. Site management, 2. Study Monitoring, 3. Data management, 4. Biostatistics): `min=1740, max=570, sum=570, diffMin=-1170, diffMax=0, rawTDH={"Theory":"180","Practical":"300","EmployabilitySkills":"90","OJT_Mandatory":"0"}`
- **Other hours discrepancies:** 22 `components_exceed_declared_range`, 32 `components_below_declared_range`, 6 `components_incomplete` (all enumerated in `qualification-conflicts-review.csv`).
- **Exact decision needed:** Confirm whether to retain source hour/date values as-is with flags or override after verifying individual qualification files on NQR.

### 7.4 Duplicate/Conflicting QP Codes, Missing NSQF Level & SSC Alias Candidates (`qp-duplicates-review.csv`)

- **`HSS/Q5501`** (rows `1543; 1578`, `duplicate_qp_conflicting_role`): SSCs=`Healthcare Sector Skill Council | Healthcare Sector Skill Council` | Roles=`Medical Record Assistant | Medical Records Assistant` | NSQF=`4 (norm=4) | 4 (norm=4)` | Conflicts=`jobRoleName`
- **`MEP/Q0201`** (rows `410; 1563`, `duplicate_qp_conflicting_ssc`): SSCs=`Management & Entrepreneurship and Professional Skills Council | Management SSC` | Roles=`Secretary | Secretary` | NSQF=`4 (norm=4) | 4 (norm=4)` | Conflicts=`sscName`
- **`MEP/Q0202`** (rows `252; 1565`, `duplicate_qp_conflicting_ssc`): SSCs=`Management & Entrepreneurship and Professional Skills Council | Management SSC` | Roles=`Office Assistant | Office Assistant` | NSQF=`3 (norm=3) | 3 (norm=3)` | Conflicts=`sscName`
- **`RAS/Q0107`** (rows `748; 1594`, `duplicate_qp_exact`): SSCs=`Retailers Association’s Skill Council of India | Retailers Association's Skill Council of India` | Roles=`Retail Store Manager | Retail Store Manager` | NSQF=`7 (norm=7) | 7 (norm=7)` | Conflicts=`none`
- **`RAS/Q0201`** (rows `1074; 1592`, `duplicate_qp_exact`): SSCs=`Retailers Association’s Skill Council of India | Retailers Association's Skill Council of India` | Roles=`Individual Sales Professional | Individual Sales Professional` | NSQF=`4 (norm=4) | 4 (norm=4)` | Conflicts=`none`
- **`RAS/Q0202`** (rows `634; 1591`, `duplicate_qp_exact`): SSCs=`Retailers Association’s Skill Council of India | Retailers Association's Skill Council of India` | Roles=`Business Builder/Retailer | Business Builder/Retailer` | NSQF=`5 (norm=5) | 5 (norm=5)` | Conflicts=`none`
- **`RAS/Q0203`** (rows `673; 1590`, `duplicate_qp_exact`): SSCs=`Retailers Association’s Skill Council of India | Retailers Association's Skill Council of India` | Roles=`Business Leader/Multi-outlet Retailer | Business Leader/Multi-outlet Retailer` | NSQF=`6 (norm=6) | 6 (norm=6)` | Conflicts=`none`
- **`RAS/Q0204`** (rows `1110; 1589`, `duplicate_qp_exact`): SSCs=`Retailers Association’s Skill Council of India | Retailers Association's Skill Council of India` | Roles=`Business Enhancer/Multichannel Retailer | Business Enhancer/Multichannel Retailer` | NSQF=`7 (norm=7) | 7 (norm=7)` | Conflicts=`none`
- **`RAS/Q0301`** (rows `847; 1593`, `duplicate_qp_exact`): SSCs=`Retailers Association’s Skill Council of India | Retailers Association's Skill Council of India` | Roles=`Seller Activation Executive | Seller Activation Executive` | NSQF=`4 (norm=4) | 4 (norm=4)` | Conflicts=`none`
- **`RAS/Q0302`** (rows `1303; 1588`, `duplicate_qp_exact`): SSCs=`Retailers Association’s Skill Council of India | Retailers Association's Skill Council of India` | Roles=`Digital Cataloguer | Digital Cataloguer` | NSQF=`4 (norm=4) | 4 (norm=4)` | Conflicts=`none`
- **`RAS/Q0402`** (rows `1172; 1587`, `duplicate_qp_exact`): SSCs=`Retailers Association’s Skill Council of India | Retailers Association's Skill Council of India` | Roles=`Visual Merchandiser | Visual Merchandiser` | NSQF=`5 (norm=5) | 5 (norm=5)` | Conflicts=`none`
- **`HYC/Q3301`** (rows `729`, `missing_nsqf_level`): SSCs=`Hydrocarbon Sector Skill Council` | Roles=`Tank Lorry Driver-Petroleum Products` | NSQF=`'' (norm=None)` | Conflicts=`missing_nsqf_level`
- **SSC Alias Candidates (6 pairs, NOT merged):**
  - `Automotive (n=2) | Automotive Skills Development Council (n=87)` — sscName (Automotive SSC naming variant)
  - `Electronic Sector Skill Council of India (n=38) | Electronics Sector Skills Council of India (n=1)` — sscName (Electronics SSC singular/plural naming variant)
  - `IT-ITeS Sector Skill Council (n=63) | IT-ITeS SSC NASSCOM (n=1)` — sscName (IT-ITeS SSC naming variant)
  - `Management & Entrepreneurship and Professional Skills Council (n=17) | Management SSC (n=15)` — sscName (Management SSC abbreviated vs full name)
  - `SCMS (Skill council of Mining Sector) (n=8) | Skill Council for Mining Sector (n=38)` — sscName (Mining SSC acronym vs full name)
  - `Sports, Physical Education, Fitness & Leisure Skills Council (SPEFL-SC) (n=4) | Sports, Physical Education, Fitness and Leisure Sector Skill Council (n=7)` — sscName (Sports/SPEFL SSC naming variant)
- **Exact decision needed:** Approve deduplication of the 8 exact duplicate QP rows, select authoritative values for the 3 conflicting QP codes and 1 missing NSQF level, and approve/reject merging the 6 SSC alias pairs.

### 7.5 Pending State/District Normalization Proposals (`district-normalization-review.csv`)

- **`Andhra Pradesh` / `Visakhapatanam`** -> proposed `Andhra Pradesh` / `Visakhapatnam` (12 records): Official spelling variation ('Visakhapatanam' vs 'Visakhapatnam'); retained raw pending approval
- **`Andhra Pradesh` / `Y.S.R.`** -> proposed `Andhra Pradesh` / `Y.S.R. Kadapa` (6 records): Abbreviated LGD district name ('Y.S.R.'); confirm whether to retain 'Y.S.R.' or expand to 'Y.S.R. Kadapa'
- **`Jharkhand` / `East Singhbum`** -> proposed `Jharkhand` / `East Singhbhum` (8 records): Likely spelling typo ('Singhbum' vs 'West Singhbhum' in same state); retained raw pending approval
- **`Maharashtra` / `Ahmednagar`** -> proposed `Maharashtra` / `Ahilyanagar` (18 records): Historical district name in source CSV (gazetted rename to Ahilyanagar); retained raw pending approval
- **`Maharashtra` / `Aurangabad`** -> proposed `Maharashtra` / `Chhatrapati Sambhajinagar` (13 records): Historical district name in source CSV (gazetted rename to Chhatrapati Sambhajinagar); retained raw pending approval
- **`Maharashtra` / `Osmanabad`** -> proposed `Maharashtra` / `Dharashiv` (5 records): Historical district name in source CSV (gazetted rename to Dharashiv); retained raw pending approval
- **`The Dadra And Nagar Haveli And Daman And Diu` / `(all districts in state/UT)`** -> proposed `Dadra and Nagar Haveli and Daman and Diu` / `(see district-level rows)` (5 records): Remove leading article 'The' and standardize conjunction casing ('And' -> 'and') per official UT name
- **`West Bengal` / `24 Paraganas North`** -> proposed `West Bengal` / `North 24 Parganas` (21 records): LGD word-order/spelling variant ('24 Paraganas North' vs 'North 24 Parganas'); retained raw pending approval
- **`West Bengal` / `24 Paraganas South`** -> proposed `West Bengal` / `South 24 Parganas` (11 records): LGD word-order/spelling variant ('24 Paraganas South' vs 'South 24 Parganas'); retained raw pending approval
- **Exact decision needed:** Approve or reject each spelling/rename proposal before Phase 1 ingestion.

## 8. QP-to-NQR Crosswalk Coverage (`qp-nqr-crosswalk-review.csv`)

- **Direct QP Code Column in NQR Workbook:** `No` (NQR uses NQR qualification codes like `2020/HYC/HSSCI/3770` and `QG-04-...`; therefore 0 records can be confirmed as `exact_identifier_match`).
- **Unique QP Codes Evaluated:** 1,587 (generating 1,625 crosswalk review rows)

| Best Review Status per Unique QP Code | Count | Share |
| --- | ---: | ---: |
| `exact_identifier_match` | 0 | 0.0% |
| `strong_candidate_needs_review` | 184 | 11.6% |
| `possible_title_match` | 62 | 3.9% |
| `conflicting_match` | 202 | 12.7% |
| `no_match` | 1,139 | 71.8% |

> **Important:** `strong_candidate_needs_review` and `possible_title_match` rows are provisional title-based proposals only and MUST NOT be treated as confirmed QP-to-NQR crosswalks without official NSDC/NCVET identifier mapping.

## 9. Explicit Data Limitations & Gaps

1. **No Course-to-Centre Mapping:** `pmkvy_4029_training_centers.csv` contains no `Job Roles` or `Targets` columns. All `jobRoles` and `targets` are `null`. Do not infer course offerings from location or occupation.
2. **No Street Addresses or Coordinates:** The centre directory provides only State/UT and District. Geocoding or street-level routing is not supported by this source.
3. **No Live Operational or Batch Status:** The directory reflects a published listing updated `2025-06-16`. Every centre has `currentActiveStatus: "unconfirmed"` and `currentBatchAvailability: "unconfirmed"`.
4. **No Authoritative PMKVY Scheme Crosswalk for Qualifications:** Neither `Courses.js` nor the NQR workbook establishes whether a given QP or NQR qualification is approved/funded under PMKVY 4.0. All qualification records carry `pmkvySchemeAssociation: "not_established"`.
5. **No Direct QP-to-NQR Identifier Column:** The supplied NQR workbook omits NSDC QP codes, leaving 0 exact identifier matches and requiring official NQR/Kaushalverse crosswalk data or manual review.
6. **NQR Export Completeness & Date Scope:** The supplied workbook contains 2,814 records (downloaded `07-12-2026 08:50:52`); it should not be assumed to represent the complete national register or include archived/newer versions.

## 10. Official NQR / KaushalVerse Export Investigation

- **Official Portals Checked:** `https://kaushalverse.ncvet.gov.in/homepage/repository`, `https://www.nqr.gov.in`, `https://ncvet.gov.in`
- **Newer Bulk Export Downloaded:** `False`
- **Supplied Workbook Export Timestamp:** `07-12-2026 08:50:52 (docProps created 2026-12-07T08:50:50+00:00)` (matches the audit execution date `2026-12-07`)
- **Findings:** NCVET has transitioned the public National Qualifications Register from legacy nqr.gov.in to KaushalVerse (https://kaushalverse.ncvet.gov.in/homepage/repository). No separate unauthenticated static bulk-export URL newer than the supplied workbook was accessible programmatically; moreover, the supplied workbook's internal banner ('Downloaded on: 07-12-2026 08:50:52') and XML core metadata indicate it was already exported on the same date as this audit (2026-12-07). No third-party dataset was used.
- **Catalogue Scope & Gaps to Verify on KaushalVerse:** The supplied export contains 2,814 rows (1,758 within listed validity, 1,053 past listed validity, 3 date anomalies) and does not include a direct NSDC QP code column. Before Phase 1 integration, confirm directly in the KaushalVerse repository UI whether (a) additional archived/active qualifications exist beyond the 2,814 exported rows and (b) an official NCVET/NSDC QP-to-NQR identifier crosswalk export is available.

## 11. Final Validation & Reconciliation

- **All Validation Checks Passed:** `True`

| Output File | Type | Records / Rows | Traceability / Status |
| --- | --- | ---: | --- |
| `data-audit/output/qp-catalogue-clean.json` | JSON | 1,598 | reconciled (1598/1598), 100% sourceRow traceable |
| `data-audit/output/nqr-qualifications-clean.json` | JSON | 2,814 | reconciled (2814/2814), 100% sourceRow traceable |
| `data-audit/output/pmkvy-centres-clean.json` | JSON | 4,029 | reconciled (4029/4029), 100% sourceRow traceable |
| `data-audit/output/qp-duplicates-review.csv` | CSV | 101 | 10 columns, valid CSV |
| `data-audit/output/qualification-conflicts-review.csv` | CSV | 133 | 11 columns, valid CSV |
| `data-audit/output/centre-tc-id-conflicts.csv` | CSV | 132 | 9 columns, valid CSV |
| `data-audit/output/district-normalization-review.csv` | CSV | 23 | 7 columns, valid CSV |
| `data-audit/output/qp-nqr-crosswalk-review.csv` | CSV | 1,625 | 12 columns, valid CSV |
