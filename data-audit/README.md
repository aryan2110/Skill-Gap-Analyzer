# MARG Phase 0 — Data Audit, Cleaning & Catalogue Preparation

This directory contains the reproducible Phase 0 data audit pipeline, provisional normalized candidate catalogues, and human-review exception reports for MARG.

> **Important:** This is a standalone data-preparation workspace. None of the files in `data-audit/output/` have been imported into the live MARG application (`src/`). Do not treat these outputs as production-ready until all pending human decisions in `data-audit/output/catalogue-audit-summary.md` are resolved.

## Directory Structure

```text
data-audit/
  input/                                        # Immutable original source datasets
    Courses.js
    Qualifications 07-12-2026 08_50_50.xlsx
    pmkvy_4029_training_centers.csv

  output/                                       # Reproducible audit outputs
    qp-catalogue-clean.json                     # Provisional normalized QP catalogue (1,598 records)
    nqr-qualifications-clean.json               # Provisional normalized NQR catalogue (2,814 records)
    pmkvy-centres-clean.json                    # Provisional normalized PMKVY centres (4,029 records)

    qp-duplicates-review.csv                    # Duplicate/conflicting QP codes, missing fields, SSC alias candidates
    qualification-conflicts-review.csv          # Duplicate NQR codes, date/hours anomalies, multi-version titles
    centre-tc-id-conflicts.csv                  # Duplicate/conflicting TC IDs & repeated centre names
    district-normalization-review.csv           # State-scoped state/district normalization & review proposals
    qp-nqr-crosswalk-review.csv                 # Provisional QP-to-NQR crosswalk candidates (manual review required)

    catalogue-audit-summary.md                  # Human-readable audit report
    catalogue-audit-summary.json                # Machine-readable audit report & checksums

  scripts/                                      # Zero-dependency Python 3 standard-library scripts
    audit-courses.py
    audit-qualifications.py
    audit-centres.py
    normalize-catalogues.py

  README.md
```

## Dependencies

- **Python 3.10+** (tested on Python 3.13.1) using **standard library modules only** (`zipfile`, `xml.etree.ElementTree`, `json`, `csv`, `re`, `hashlib`, `datetime`, `difflib`, `collections`, `pathlib`, `unicodedata`, `importlib`).
- **Zero new external packages** were installed or added to `package.json`.

## Reproducing All Outputs from Scratch

Run from the repository root (`C:\Code\CA3Proto\skill-gap-analyzer-pmkvy`):

```powershell
# Run the complete Phase 0 pipeline (all 3 dataset audits + crosswalk + validation + summaries)
python data-audit\scripts\normalize-catalogues.py
```

You can also run each dataset audit independently:

```powershell
python data-audit\scripts\audit-courses.py
python data-audit\scripts\audit-qualifications.py
python data-audit\scripts\audit-centres.py
```

## Core Data Integrity Guarantees

1. Original input files in `data-audit/input/` are never modified.
2. Every source record is retained in its provisional clean JSON with `sourceRow` and `sourceDataset` traceability (zero silent drops).
3. Ambiguous or conflicting identities (duplicate QP codes, duplicate NQR code, duplicate TC IDs `TC109584` and `TC159275`, SSC alias candidates, and non-deterministic district renames) are preserved and flagged rather than silently merged.
4. No missing fields are invented: `pmkvy-centres-clean.json` sets `jobRoles: null`, `targets: null`, `currentActiveStatus: "unconfirmed"`, and `currentBatchAvailability: "unconfirmed"`.
5. `pmkvySchemeAssociation` on QP and NQR qualifications remains `"not_established"` until backed by an authoritative PMKVY scheme crosswalk.
6. Notional hours are never assumed to be minutes or auto-adjusted; fractional NSQF levels are preserved without rounding.
