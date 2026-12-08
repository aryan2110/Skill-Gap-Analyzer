# MARG Versioned Catalogue Foundation (Phases 1–3)

This directory contains reproducible, versioned, Zod-validated server-side catalogue outputs generated from the immutable Phase 0 inputs (`data-audit/input/`) and Phase 0 audit outputs (`data-audit/output/`).

## Files

| File | Schema | Records | Notes |
| --- | --- | ---: | --- |
| `qp-catalogue.v1.json` | `qp_catalogue.v1` | 1,598 | 1,575 `usable_unverified`, 17 `needs_review`, 6 `excluded_conflict` (`HSS/Q5501`, `MEP/Q0201`, `MEP/Q0202`) |
| `nqr-qualifications.v1.json` | `nqr_qualifications.v1` | 2,814 | 2,738 `usable_unverified`, 74 `needs_review`, 2 `excluded_conflict` (`QG-04-ES-00913-2023-V1-SCGJ`) |
| `pmkvy-training-centres.v1.json` | `pmkvy_training_centres.v1` | 4,029 | 3,926 `usable_unverified`, 99 `needs_review`, 4 `excluded_conflict` (`TC109584`, `TC159275`) |
| `qualification-mappings.v1.json` | `qualification_mappings.v1` | 1,625 rows (1,587 unique QPs) | `0` confirmed QP–NQR mappings; all 184 strong candidates, 62 possible title matches, 202 conflicting matches, and 1,139 unmatched QPs preserved unconfirmed; 10 NQR records linked to authoritative MSDE/Parliamentary PMKVY 4.0 annexure evidence; 6 pending SSC alias candidates |
| `catalogue-manifest.v1.json` | `catalogue_manifest.v1` | — | Input file SHA-256 checksums, per-dataset counts, quarantined IDs, and deterministic content hashes |

## Reproducing Deterministically

Run from repository root:

```powershell
node scripts/build-foundation-catalogues.mjs
```

Original files under `data-audit/input/` and `data-audit/output/` are never modified.
