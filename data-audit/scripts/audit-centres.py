#!/usr/bin/env python3
"""
Phase 0 Data Audit — Dataset C: PMKVY 4,029 Training Centres Directory CSV

Audits data-audit/input/pmkvy_4029_training_centers.csv, detects TC ID and
centre-name conflicts, performs state-scoped geographic normalization, preserves
unavailable fields (jobRoles=null, targets=null) and source provenance metadata,
and emits:
  - data-audit/output/pmkvy-centres-clean.json
  - data-audit/output/centre-tc-id-conflicts.csv
  - data-audit/output/district-normalization-review.csv
"""

from __future__ import annotations

import csv
import json
import re
import unicodedata
from collections import Counter, defaultdict
from datetime import datetime, timezone
from pathlib import Path
from typing import Any


ROOT_DIR = Path(__file__).resolve().parents[2]
INPUT_FILE = ROOT_DIR / "data-audit" / "input" / "pmkvy_4029_training_centers.csv"
OUTPUT_DIR = ROOT_DIR / "data-audit" / "output"
CLEAN_JSON = OUTPUT_DIR / "pmkvy-centres-clean.json"
CONFLICTS_CSV = OUTPUT_DIR / "centre-tc-id-conflicts.csv"
DISTRICT_REVIEW_CSV = OUTPUT_DIR / "district-normalization-review.csv"

# Deterministic state-level formatting normalizations (casing/conjunctions only)
STATE_CANONICAL_MAP: dict[str, tuple[str, str, str]] = {
    "Andaman And Nicobar Islands": (
        "Andaman and Nicobar Islands",
        "Standardize conjunction casing ('And' -> 'and') per official UT name",
        "deterministic",
    ),
    "Jammu And Kashmir": (
        "Jammu and Kashmir",
        "Standardize conjunction casing ('And' -> 'and') per official UT name",
        "deterministic",
    ),
    "The Dadra And Nagar Haveli And Daman And Diu": (
        "Dadra and Nagar Haveli and Daman and Diu",
        "Remove leading article 'The' and standardize conjunction casing ('And' -> 'and') per official UT name",
        "requires_review",
    ),
}

# State-scoped district normalization rules:
# Key: (state_canonical, district_raw_trimmed)
# Value: (applied_canonical, proposed_canonical, reason, mapping_type)
# Note: Only deterministic formatting fixes are applied automatically to
# districtCanonical. Spelling/rename proposals keep districtCanonical = trimmed
# raw value until approved by the user, while recording the proposal in
# district-normalization-review.csv.
STATE_SCOPED_DISTRICT_RULES: dict[tuple[str, str], tuple[str, str, str, str]] = {
    ("Andhra Pradesh", "Spsr Nellore"): (
        "SPSR Nellore",
        "SPSR Nellore",
        "Standardize acronym casing ('Spsr' -> 'SPSR' for Sri Potti Sriramulu Nellore)",
        "deterministic",
    ),
    ("Punjab", "S.A.S Nagar"): (
        "S.A.S. Nagar",
        "S.A.S. Nagar",
        "Standardize missing period in official abbreviation ('S.A.S Nagar' -> 'S.A.S. Nagar')",
        "deterministic",
    ),
    ("Jharkhand", "East Singhbum"): (
        "East Singhbum",
        "East Singhbhum",
        "Likely spelling typo ('Singhbum' vs 'West Singhbhum' in same state); retained raw pending approval",
        "requires_review",
    ),
    ("Andhra Pradesh", "Visakhapatanam"): (
        "Visakhapatanam",
        "Visakhapatnam",
        "Official spelling variation ('Visakhapatanam' vs 'Visakhapatnam'); retained raw pending approval",
        "requires_review",
    ),
    ("Andhra Pradesh", "Y.S.R."): (
        "Y.S.R.",
        "Y.S.R. Kadapa",
        "Abbreviated LGD district name ('Y.S.R.'); confirm whether to retain 'Y.S.R.' or expand to 'Y.S.R. Kadapa'",
        "requires_review",
    ),
    ("West Bengal", "24 Paraganas North"): (
        "24 Paraganas North",
        "North 24 Parganas",
        "LGD word-order/spelling variant ('24 Paraganas North' vs 'North 24 Parganas'); retained raw pending approval",
        "requires_review",
    ),
    ("West Bengal", "24 Paraganas South"): (
        "24 Paraganas South",
        "South 24 Parganas",
        "LGD word-order/spelling variant ('24 Paraganas South' vs 'South 24 Parganas'); retained raw pending approval",
        "requires_review",
    ),
    ("Maharashtra", "Aurangabad"): (
        "Aurangabad",
        "Chhatrapati Sambhajinagar",
        "Historical district name in source CSV (gazetted rename to Chhatrapati Sambhajinagar); retained raw pending approval",
        "requires_review",
    ),
    ("Maharashtra", "Osmanabad"): (
        "Osmanabad",
        "Dharashiv",
        "Historical district name in source CSV (gazetted rename to Dharashiv); retained raw pending approval",
        "requires_review",
    ),
    ("Maharashtra", "Ahmadnagar"): (
        "Ahmadnagar",
        "Ahilyanagar",
        "Historical district name in source CSV (gazetted rename to Ahilyanagar); retained raw pending approval",
        "requires_review",
    ),
    ("Maharashtra", "Ahmednagar"): (
        "Ahmednagar",
        "Ahilyanagar",
        "Historical district name in source CSV (gazetted rename to Ahilyanagar); retained raw pending approval",
        "requires_review",
    ),
}


def normalize_text(value: str) -> tuple[str, list[str]]:
    notes: list[str] = []
    out = unicodedata.normalize("NFC", value)
    if out != value:
        notes.append("unicode_nfc_normalized")
    cleaned = re.sub(r"[\u00A0\u2000-\u200B\u202F\u205F\u3000]", " ", out)
    if cleaned != out:
        notes.append("typographic_whitespace_replaced")
        out = cleaned
    cleaned = (
        out.replace("\u2019", "'")
        .replace("\u2018", "'")
        .replace("\u201C", '"')
        .replace("\u201D", '"')
    )
    if cleaned != out:
        notes.append("typographic_quotes_normalized")
        out = cleaned
    trimmed = out.strip()
    if trimmed != out:
        notes.append("trimmed_outer_whitespace")
        out = trimmed
    collapsed = re.sub(r"\s+", " ", out)
    if collapsed != out:
        notes.append("collapsed_repeated_whitespace")
        out = collapsed
    return out, notes


def canonical_name_key(val: str) -> str:
    return re.sub(r"[^a-z0-9]+", " ", val.lower()).strip()


def run_audit() -> dict[str, Any]:
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

    # Use file mtime as deterministic retrievedAt reference
    file_mtime = datetime.fromtimestamp(
        INPUT_FILE.stat().st_mtime, tz=timezone.utc
    ).strftime("%Y-%m-%dT%H:%M:%SZ")

    with INPUT_FILE.open("r", encoding="utf-8-sig", newline="") as f:
        reader = csv.DictReader(f)
        csv_headers = list(reader.fieldnames or [])
        raw_rows = list(reader)

    clean_records: list[dict[str, Any]] = []
    missing_fields: Counter[str] = Counter()
    transformation_counts: Counter[str] = Counter()
    transformation_examples: dict[str, list[dict[str, str]]] = defaultdict(list)

    # Track district normalization occurrences for district-normalization-review.csv
    geo_review_counts: Counter[tuple[str, str, str, str, str, str]] = Counter()

    for idx, raw in enumerate(raw_rows):
        source_row = idx + 2  # 1-based CSV row (row 1 is header)
        notes: list[str] = []
        flags: list[str] = []

        sno_raw = (raw.get("S.No.") or "").strip()
        tc_raw = raw.get("TC ID") or ""
        centre_raw = raw.get("Training Centre Name") or raw.get("Training Center Name") or ""
        partner_raw = raw.get("Training Partner") or ""
        state_raw = raw.get("State / UT") or ""
        district_raw = raw.get("District") or ""

        # TC ID
        tc_id, tc_notes = normalize_text(tc_raw)
        if not tc_id:
            missing_fields["tcId"] += 1
            flags.append("missing_tc_id")
        else:
            for n in tc_notes:
                notes.append(f"tcId:{n}")
                transformation_counts[f"tcId:{n}"] += 1

        # Centre Name
        centre_norm, c_notes = normalize_text(centre_raw)
        if not centre_norm:
            missing_fields["centreName"] += 1
            flags.append("missing_centre_name")
        else:
            for n in c_notes:
                notes.append(f"centreName:{n}")
                transformation_counts[f"centreName:{n}"] += 1
                if len(transformation_examples[f"centreName:{n}"]) < 3:
                    transformation_examples[f"centreName:{n}"].append(
                        {"before": centre_raw, "after": centre_norm}
                    )

        # Training Partner
        partner_norm, p_notes = normalize_text(partner_raw)
        if not partner_norm:
            missing_fields["trainingPartner"] += 1
            flags.append("missing_training_partner")
        else:
            for n in p_notes:
                notes.append(f"trainingPartner:{n}")
                transformation_counts[f"trainingPartner:{n}"] += 1
                if len(transformation_examples[f"trainingPartner:{n}"]) < 3:
                    transformation_examples[f"trainingPartner:{n}"].append(
                        {"before": partner_raw, "after": partner_norm}
                    )

        # State normalization
        state_clean, st_notes = normalize_text(state_raw)
        if not state_clean:
            missing_fields["state"] += 1
            flags.append("missing_state")
            state_canonical = ""
        else:
            for n in st_notes:
                notes.append(f"state:{n}")
                transformation_counts[f"state:{n}"] += 1
            if state_clean in STATE_CANONICAL_MAP:
                st_target, st_reason, st_mtype = STATE_CANONICAL_MAP[state_clean]
                if st_mtype == "deterministic":
                    state_canonical = st_target
                    notes.append(f"state:canonicalized:{state_clean}->{state_canonical}")
                    transformation_counts["state:canonicalized"] += 1
                    if len(transformation_examples["state:canonicalized"]) < 5:
                        transformation_examples["state:canonicalized"].append(
                            {"before": state_clean, "after": state_canonical}
                        )
                else:
                    # Keep conservative canonical name until approved, log proposal
                    state_canonical = state_clean
                    flags.append("state_normalization_review_pending")
                geo_review_counts[
                    (
                        state_raw,
                        st_target,
                        "(all districts in state/UT)",
                        "(see district-level rows)",
                        st_reason,
                        st_mtype,
                    )
                ] += 1
            else:
                state_canonical = state_clean

        # District normalization (strictly state-scoped)
        dist_clean, dt_notes = normalize_text(district_raw)
        if not dist_clean:
            missing_fields["district"] += 1
            flags.append("missing_district")
            district_canonical = ""
        else:
            for n in dt_notes:
                notes.append(f"district:{n}")
                transformation_counts[f"district:{n}"] += 1
                geo_review_counts[
                    (
                        state_raw,
                        state_canonical,
                        district_raw,
                        dist_clean,
                        f"Whitespace/typography cleanup ({n})",
                        "deterministic",
                    )
                ] += 1

            rule_key = (state_canonical, dist_clean)
            if rule_key in STATE_SCOPED_DISTRICT_RULES:
                applied_canon, proposed_canon, reason, mtype = STATE_SCOPED_DISTRICT_RULES[
                    rule_key
                ]
                district_canonical = applied_canon
                if applied_canon != dist_clean:
                    notes.append(f"district:canonicalized:{dist_clean}->{applied_canon}")
                    transformation_counts["district:canonicalized"] += 1
                    if len(transformation_examples["district:canonicalized"]) < 5:
                        transformation_examples["district:canonicalized"].append(
                            {"before": f"{state_canonical} / {dist_clean}", "after": f"{state_canonical} / {applied_canon}"}
                        )
                if mtype == "requires_review":
                    flags.append("district_normalization_review_pending")
                geo_review_counts[
                    (
                        state_raw,
                        state_canonical,
                        district_raw,
                        proposed_canon,
                        reason,
                        mtype,
                    )
                ] += 1
            else:
                district_canonical = dist_clean

        # Job roles & targets are absent in source CSV -> must be null
        clean_records.append(
            {
                "tcId": tc_id,
                "serialNumber": int(sno_raw) if sno_raw.isdigit() else sno_raw,
                "centreNameRaw": centre_raw,
                "centreNameNormalized": centre_norm,
                "trainingPartnerRaw": partner_raw,
                "trainingPartnerNormalized": partner_norm,
                "stateRaw": state_raw,
                "stateCanonical": state_canonical,
                "districtRaw": district_raw,
                "districtCanonical": district_canonical,
                "jobRoles": None,
                "targets": None,
                "schemeContext": "STT-CSCM-PMKVY-4.0",
                "listingStatus": "published_directory_listing",
                "currentActiveStatus": "unconfirmed",
                "currentBatchAvailability": "unconfirmed",
                "sourceUpdatedAt": "2025-06-16",
                "retrievedAt": file_mtime,
                "sourceDataset": "pmkvy_4029_training_centres",
                "sourceRow": source_row,
                "normalizationNotes": notes,
                "dataQualityFlags": flags,
            }
        )

    # --- Detect cross-state homonymous districts (informational note in geo review) ---
    dist_to_states: dict[str, set[str]] = defaultdict(set)
    state_dist_counts: Counter[tuple[str, str]] = Counter()
    for r in clean_records:
        if r["districtCanonical"] and r["stateCanonical"]:
            dist_to_states[r["districtCanonical"].lower()].add(r["stateCanonical"])
            state_dist_counts[(r["stateCanonical"], r["districtCanonical"])] += 1

    homonymous_districts = {
        d: sorted(sts) for d, sts in dist_to_states.items() if len(sts) > 1
    }
    for d_low, sts in sorted(homonymous_districts.items()):
        for st in sts:
            # Find exact canonical casing
            matching_canon = next(
                (dc for (sc, dc) in state_dist_counts if sc == st and dc.lower() == d_low),
                d_low.title(),
            )
            geo_review_counts[
                (
                    st,
                    st,
                    matching_canon,
                    matching_canon,
                    f"Cross-state homonymous district (also exists in: {', '.join(s for s in sts if s != st)}); kept strictly state-scoped",
                    "deterministic",
                )
            ] = state_dist_counts[(st, matching_canon)]

    # --- Conflict Detection ---
    conflict_rows: list[dict[str, Any]] = []
    by_tc: dict[str, list[dict[str, Any]]] = defaultdict(list)
    by_centre_name: dict[str, list[dict[str, Any]]] = defaultdict(list)

    for r in clean_records:
        if r["tcId"]:
            by_tc[r["tcId"].upper()].append(r)
        cname_key = canonical_name_key(r["centreNameNormalized"])
        if cname_key:
            by_centre_name[cname_key].append(r)

    duplicate_tc_groups = 0
    conflicting_tc_groups = 0
    for tc_u, grp in sorted(by_tc.items()):
        if len(grp) < 2:
            continue
        duplicate_tc_groups += 1
        diffs: list[str] = []
        if len({r["centreNameNormalized"].lower() for r in grp}) > 1:
            diffs.append("centreName")
        if len({r["trainingPartnerNormalized"].lower() for r in grp}) > 1:
            diffs.append("trainingPartner")
        if len({(r["stateCanonical"], r["districtCanonical"]) for r in grp}) > 1:
            diffs.append("state_or_district")

        if not diffs:
            ctype = "duplicate_tc_id_identical"
            suggestion = "Confirm whether duplicate row can be deduplicated."
            decision = "Approve deduplication or confirm two distinct centre entries."
        else:
            conflicting_tc_groups += 1
            if diffs == ["trainingPartner"]:
                ctype = "duplicate_tc_id_conflicting_training_partner"
                suggestion = (
                    "Retain both rows flagged until verified on Skill India Digital / PMKVY 4.0 portal "
                    "(possible TP transfer or duplicate accreditation under same TC ID)."
                )
                decision = f"Select authoritative Training Partner for {grp[0]['tcId']} or confirm multi-TP listing."
            elif diffs == ["centreName"]:
                ctype = "duplicate_tc_id_conflicting_centre_name"
                suggestion = (
                    "Retain both rows flagged; likely same centre listed once by campus/address name "
                    "and once by institution name under same Training Partner."
                )
                decision = f"Select canonical Centre Name for {grp[0]['tcId']} after portal verification."
            else:
                ctype = f"duplicate_tc_id_conflicting_{'_'.join(diffs)}"
                suggestion = "Retain both rows flagged and verify against official PMKVY 4.0 centre registry."
                decision = f"Resolve conflicting {', '.join(diffs)} for {grp[0]['tcId']}."

        for r in grp:
            r["dataQualityFlags"].append(ctype)

        conflict_rows.append(
            {
                "tc_id": grp[0]["tcId"],
                "source_rows": "; ".join(str(r["sourceRow"]) for r in grp),
                "centre_names": " | ".join(r["centreNameRaw"] for r in grp),
                "training_partners": " | ".join(r["trainingPartnerRaw"] for r in grp),
                "districts": " | ".join(r["districtRaw"] for r in grp),
                "states": " | ".join(r["stateRaw"] for r in grp),
                "conflict_type": ctype,
                "suggested_resolution": suggestion,
                "required_human_decision": decision,
            }
        )

    # Repeated centre names with different TC IDs (and/or different training partners)
    repeated_name_diff_tc_groups = 0
    repeated_name_diff_tp_groups = 0
    for ckey, grp in sorted(by_centre_name.items()):
        distinct_tcs = {r["tcId"].upper() for r in grp if r["tcId"]}
        if len(distinct_tcs) < 2:
            continue
        repeated_name_diff_tc_groups += 1
        distinct_tps = {r["trainingPartnerNormalized"].lower() for r in grp}
        distinct_locs = {(r["stateCanonical"], r["districtCanonical"]) for r in grp}
        diff_tp = len(distinct_tps) > 1
        if diff_tp:
            repeated_name_diff_tp_groups += 1

        if len(distinct_locs) == 1 and diff_tp:
            ctype = "repeated_centre_name_same_district_different_tc_and_tp"
            decision = "Verify whether distinct centres share a name or represent a TP reassignment with a new TC ID."
        elif len(distinct_locs) == 1:
            ctype = "repeated_centre_name_same_district_different_tc"
            decision = "Verify whether same centre was issued multiple TC IDs or operates multiple units in same district."
        elif diff_tp:
            ctype = "repeated_centre_name_different_tc_and_tp"
            decision = "Likely distinct centres (e.g. branded/franchise/ITI names across districts); retain separate TC IDs."
        else:
            ctype = "repeated_centre_name_different_tc_same_tp"
            decision = "Likely multi-location centres under same Training Partner; retain separate TC IDs."

        for r in grp:
            if "repeated_centre_name_multiple_tc_ids" not in r["dataQualityFlags"]:
                r["dataQualityFlags"].append("repeated_centre_name_multiple_tc_ids")

        conflict_rows.append(
            {
                "tc_id": " | ".join(sorted(distinct_tcs)),
                "source_rows": "; ".join(str(r["sourceRow"]) for r in grp),
                "centre_names": " | ".join(sorted({r["centreNameRaw"] for r in grp})),
                "training_partners": " | ".join(sorted({r["trainingPartnerRaw"] for r in grp})),
                "districts": " | ".join(sorted({r["districtRaw"] for r in grp})),
                "states": " | ".join(sorted({r["stateRaw"] for r in grp})),
                "conflict_type": ctype,
                "suggested_resolution": "Retain all distinct TC IDs; do not merge by centre name.",
                "required_human_decision": decision,
            }
        )

    # Write clean JSON
    CLEAN_JSON.write_text(
        json.dumps(clean_records, indent=2, ensure_ascii=False), encoding="utf-8"
    )

    # Write centre-tc-id-conflicts.csv
    conflict_fields = [
        "tc_id",
        "source_rows",
        "centre_names",
        "training_partners",
        "districts",
        "states",
        "conflict_type",
        "suggested_resolution",
        "required_human_decision",
    ]
    with CONFLICTS_CSV.open("w", encoding="utf-8", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=conflict_fields)
        writer.writeheader()
        writer.writerows(conflict_rows)

    # Write district-normalization-review.csv
    geo_fields = [
        "state_raw",
        "state_canonical",
        "district_raw",
        "proposed_district_canonical",
        "affected_record_count",
        "reason_for_normalization",
        "mapping_type",
    ]
    geo_rows = [
        {
            "state_raw": k[0],
            "state_canonical": k[1],
            "district_raw": k[2],
            "proposed_district_canonical": k[3],
            "affected_record_count": cnt,
            "reason_for_normalization": k[4],
            "mapping_type": k[5],
        }
        for k, cnt in sorted(geo_review_counts.items())
    ]
    with DISTRICT_REVIEW_CSV.open("w", encoding="utf-8", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=geo_fields)
        writer.writeheader()
        writer.writerows(geo_rows)

    records_needing_review = sum(
        1
        for r in clean_records
        if any(
            fl.startswith("duplicate_tc_id")
            or fl.endswith("_review_pending")
            or fl.startswith("missing_")
            for fl in r["dataQualityFlags"]
        )
    )

    summary = {
        "fileName": INPUT_FILE.name,
        "datasetDescription": "PMKVY 4.0 (STT-CSCM) published training-centre directory (updated 2025-06-16)",
        "csvHeaders": csv_headers,
        "sourceRecordCount": len(raw_rows),
        "parsedRecordCount": len(clean_records),
        "uniquePrimaryIdentifiers": len(by_tc),
        "missingPrimaryIdentifiers": missing_fields["tcId"],
        "duplicatePrimaryIdentifierGroups": duplicate_tc_groups,
        "conflictingPrimaryIdentifierGroups": conflicting_tc_groups,
        "duplicateTcIds": sorted([tc for tc, grp in by_tc.items() if len(grp) > 1]),
        "repeatedCentreNameDifferentTcGroups": repeated_name_diff_tc_groups,
        "repeatedCentreNameDifferentTpGroups": repeated_name_diff_tp_groups,
        "uniqueStatesRaw": len({r["stateRaw"] for r in clean_records}),
        "uniqueStatesCanonical": len({r["stateCanonical"] for r in clean_records}),
        "uniqueStateDistrictPairs": len(state_dist_counts),
        "crossStateHomonymousDistricts": homonymous_districts,
        "missingFields": dict(missing_fields),
        "unavailableSourceFields": [
            "jobRoles",
            "targets",
            "streetAddress",
            "coordinates",
            "currentActiveStatus",
            "currentBatchAvailability",
        ],
        "normalizationChanges": dict(transformation_counts),
        "transformationExamples": dict(transformation_examples),
        "recordsRetained": len(clean_records),
        "recordsRequiringHumanReview": records_needing_review,
        "tcConflictsCsvRowCount": len(conflict_rows),
        "districtReviewCsvRowCount": len(geo_rows),
        "outputs": {
            "cleanJson": str(CLEAN_JSON.relative_to(ROOT_DIR)).replace("\\", "/"),
            "conflictsCsv": str(CONFLICTS_CSV.relative_to(ROOT_DIR)).replace("\\", "/"),
            "districtReviewCsv": str(DISTRICT_REVIEW_CSV.relative_to(ROOT_DIR)).replace("\\", "/"),
        },
    }
    return summary


if __name__ == "__main__":
    result = run_audit()
    print(json.dumps(result, indent=2, ensure_ascii=False))
