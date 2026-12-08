#!/usr/bin/env python3
"""
Phase 0 Data Audit — Dataset A: Courses.js (SSC / Qualification Pack Catalogue)

Safely parses data-audit/input/Courses.js without eval(), normalizes QP records
while preserving raw values and source traceability, detects duplicates and
conflicts, and emits:
  - data-audit/output/qp-catalogue-clean.json
  - data-audit/output/qp-duplicates-review.csv
"""

from __future__ import annotations

import csv
import difflib
import json
import re
import unicodedata
from collections import Counter, defaultdict
from pathlib import Path
from typing import Any


ROOT_DIR = Path(__file__).resolve().parents[2]
INPUT_FILE = ROOT_DIR / "data-audit" / "input" / "Courses.js"
OUTPUT_DIR = ROOT_DIR / "data-audit" / "output"
CLEAN_JSON = OUTPUT_DIR / "qp-catalogue-clean.json"
REVIEW_CSV = OUTPUT_DIR / "qp-duplicates-review.csv"

# Deterministic formatting-only SSC normalizations (no cross-entity merging).
# Curly apostrophes and repeated whitespace are normalized algorithmically.
# Candidate alias pairs across distinct names are NOT merged; they are flagged
# for human review in qp-duplicates-review.csv.
SSC_ALIAS_CANDIDATE_GROUPS: list[tuple[str, list[str]]] = [
    (
        "Automotive SSC naming variant",
        ["Automotive", "Automotive Skills Development Council"],
    ),
    (
        "Electronics SSC singular/plural naming variant",
        [
            "Electronic Sector Skill Council of India",
            "Electronics Sector Skills Council of India",
        ],
    ),
    (
        "IT-ITeS SSC naming variant",
        ["IT-ITeS Sector Skill Council", "IT-ITeS SSC NASSCOM"],
    ),
    (
        "Management SSC abbreviated vs full name",
        [
            "Management & Entrepreneurship and Professional Skills Council",
            "Management SSC",
        ],
    ),
    (
        "Mining SSC acronym vs full name",
        ["SCMS (Skill council of Mining Sector)", "Skill Council for Mining Sector"],
    ),
    (
        "Sports/SPEFL SSC naming variant",
        [
            "Sports, Physical Education, Fitness & Leisure Skills Council (SPEFL-SC)",
            "Sports, Physical Education, Fitness and Leisure Sector Skill Council",
        ],
    ),
]


def safe_parse_courses_js(path: Path) -> tuple[list[dict[str, Any]], list[int]]:
    """
    Parse Courses.js safely without eval().
    Expects `const courses = [ ... ]; export default courses;`.
    Also records the 1-based starting line number of each object in the JS file.
    """
    text = path.read_text(encoding="utf-8")
    match = re.search(
        r"const\s+courses\s*=\s*(\[.*\])\s*;\s*export\s+default\s+courses\s*;?\s*$",
        text,
        re.DOTALL,
    )
    if not match:
        raise ValueError(
            "Courses.js did not match the expected safe JS array export structure."
        )

    array_text = match.group(1)
    records = json.loads(array_text)
    if not isinstance(records, list):
        raise ValueError("Parsed Courses.js payload is not a list.")

    # Locate approximate 1-based line numbers for each `{` record start
    line_starts: list[int] = []
    for line_no, line in enumerate(text.splitlines(), start=1):
        if re.match(r"^\s*\{\s*$", line):
            line_starts.append(line_no)

    if len(line_starts) != len(records):
        line_starts = [idx + 1 for idx in range(len(records))]

    return records, line_starts


def normalize_whitespace_and_typography(value: str) -> tuple[str, list[str]]:
    """Normalize typographic spaces, smart quotes/apostrophes, and repeated spaces."""
    notes: list[str] = []
    out = unicodedata.normalize("NFC", value)
    if out != value:
        notes.append("unicode_nfc_normalized")

    # Replace non-breaking / typographic spaces with regular ASCII space
    cleaned = re.sub(r"[\u00A0\u2000-\u200B\u202F\u205F\u3000]", " ", out)
    if cleaned != out:
        notes.append("typographic_whitespace_replaced")
        out = cleaned

    # Replace curly apostrophes/quotes with standard ASCII equivalents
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


def normalize_nsqf_level(raw: Any) -> tuple[int | float | None, list[str], list[str]]:
    """
    Normalize textual NSQF forms like 'Level 4', 'level 4', '4', '4.5' into a
    numeric value without rounding or assuming missing/malformed values.
    """
    notes: list[str] = []
    flags: list[str] = []

    if raw is None:
        flags.append("missing_nsqf_level")
        return None, notes, flags

    raw_str = str(raw).strip()
    if raw_str == "":
        flags.append("missing_nsqf_level")
        return None, notes, flags

    m = re.match(r"^(?:level\s*)?(\d+(?:\.\d+)?)$", raw_str, re.IGNORECASE)
    if not m:
        flags.append("invalid_nsqf_level")
        return None, notes, flags

    num_str = m.group(1)
    num_val: int | float = float(num_str) if "." in num_str else int(num_str)
    if not (1 <= num_val <= 10):
        flags.append("out_of_range_nsqf_level")

    if raw_str != num_str:
        notes.append(f"nsqf_level_parsed_from_text:{raw_str}->{num_val}")
    return num_val, notes, flags


def canonical_role_key(role_norm: str) -> str:
    """Lowercase alphanumeric-and-space key for exact/near role comparison only."""
    s = role_norm.lower()
    s = re.sub(r"[^a-z0-9]+", " ", s).strip()
    return s


def run_audit() -> dict[str, Any]:
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    raw_records, line_starts = safe_parse_courses_js(INPUT_FILE)

    # Pre-index SSC alias candidates
    ssc_alias_lookup: dict[str, str] = {}
    for group_label, members in SSC_ALIAS_CANDIDATE_GROUPS:
        for member in members:
            ssc_alias_lookup[member] = group_label

    clean_records: list[dict[str, Any]] = []
    transformation_examples: dict[str, list[dict[str, str]]] = defaultdict(list)
    transformation_counts: Counter[str] = Counter()

    missing_counts = Counter()
    invalid_nsqf_count = 0

    for idx, rec in enumerate(raw_records):
        sl_no = rec.get("Sl No")
        qp_raw = rec.get("QP Code")
        ssc_raw = rec.get("SSC name")
        role_raw = rec.get("Job Role Name")
        nsqf_raw = rec.get("NSQF Level")

        notes: list[str] = []
        flags: list[str] = []

        # QP Code
        qp_code = ""
        if qp_raw is None or str(qp_raw).strip() == "":
            missing_counts["qpCode"] += 1
            flags.append("missing_qp_code")
        else:
            qp_str = str(qp_raw)
            qp_norm, qp_notes = normalize_whitespace_and_typography(qp_str)
            if qp_norm != qp_str:
                for n in qp_notes:
                    notes.append(f"qpCode:{n}")
                    transformation_counts[f"qpCode:{n}"] += 1
            qp_code = qp_norm

        # SSC Name
        ssc_raw_str = "" if ssc_raw is None else str(ssc_raw)
        if ssc_raw_str.strip() == "":
            missing_counts["sscName"] += 1
            flags.append("missing_ssc_name")
            ssc_norm = ""
        else:
            ssc_norm, ssc_notes = normalize_whitespace_and_typography(ssc_raw_str)
            for n in ssc_notes:
                notes.append(f"sscName:{n}")
                transformation_counts[f"sscName:{n}"] += 1
                if len(transformation_examples[f"sscName:{n}"]) < 3:
                    transformation_examples[f"sscName:{n}"].append(
                        {"before": ssc_raw_str, "after": ssc_norm}
                    )
            if ssc_norm in ssc_alias_lookup:
                flags.append("ssc_alias_candidate_unmerged")

        # Job Role Name
        role_raw_str = "" if role_raw is None else str(role_raw)
        if role_raw_str.strip() == "":
            missing_counts["jobRoleName"] += 1
            flags.append("missing_job_role_name")
            role_norm = ""
        else:
            role_norm, role_notes = normalize_whitespace_and_typography(role_raw_str)
            for n in role_notes:
                notes.append(f"jobRoleName:{n}")
                transformation_counts[f"jobRoleName:{n}"] += 1
                if len(transformation_examples[f"jobRoleName:{n}"]) < 3:
                    transformation_examples[f"jobRoleName:{n}"].append(
                        {"before": role_raw_str, "after": role_norm}
                    )

        # NSQF Level
        nsqf_val, nsqf_notes, nsqf_flags = normalize_nsqf_level(nsqf_raw)
        for n in nsqf_notes:
            notes.append(n)
            transformation_counts["nsqfLevel:parsed_from_text"] += 1
            if len(transformation_examples["nsqfLevel:parsed_from_text"]) < 5:
                transformation_examples["nsqfLevel:parsed_from_text"].append(
                    {"before": str(nsqf_raw), "after": str(nsqf_val)}
                )
        for fl in nsqf_flags:
            flags.append(fl)
            if fl == "missing_nsqf_level":
                missing_counts["nsqfLevel"] += 1
            else:
                invalid_nsqf_count += 1

        clean_records.append(
            {
                "qpCode": qp_code,
                "sscNameRaw": ssc_raw_str,
                "sscNameNormalized": ssc_norm,
                "jobRoleNameRaw": role_raw_str,
                "jobRoleNameNormalized": role_norm,
                "nsqfLevel": nsqf_val,
                "nsqfLevelRaw": "" if nsqf_raw is None else str(nsqf_raw),
                "pmkvySchemeAssociation": "not_established",
                "sourceRow": idx + 1,
                "sourceFileLine": line_starts[idx],
                "sourceSlNo": sl_no,
                "sourceDataset": "courses_js",
                "normalizationNotes": notes,
                "dataQualityFlags": flags,
                "needsHumanReview": False,  # updated after duplicate/conflict pass
            }
        )

    # --- Duplicate & conflict analysis ---
    by_qp: dict[str, list[dict[str, Any]]] = defaultdict(list)
    by_role_key: dict[str, list[dict[str, Any]]] = defaultdict(list)
    for rec in clean_records:
        if rec["qpCode"]:
            by_qp[rec["qpCode"].upper()].append(rec)
        if rec["jobRoleNameNormalized"]:
            by_role_key[canonical_role_key(rec["jobRoleNameNormalized"])].append(rec)

    review_rows: list[dict[str, Any]] = []
    duplicate_qp_groups = 0
    conflicting_qp_groups = 0
    exact_duplicate_qp_groups = 0

    for qp_upper, group in sorted(by_qp.items()):
        if len(group) < 2:
            continue
        duplicate_qp_groups += 1
        ssc_set = {r["sscNameNormalized"] for r in group}
        role_set = {r["jobRoleNameNormalized"] for r in group}
        nsqf_set = {r["nsqfLevel"] for r in group}

        conflicts: list[str] = []
        if len(ssc_set) > 1:
            conflicts.append("sscName")
        if len(role_set) > 1:
            conflicts.append("jobRoleName")
        if len(nsqf_set) > 1:
            conflicts.append("nsqfLevel")

        if not conflicts:
            exact_duplicate_qp_groups += 1
            classification = "duplicate_qp_exact"
            rec_action = "Confirm whether duplicate row can be deduplicated after verifying source Sl No."
            for r in group:
                r["dataQualityFlags"].append("duplicate_qp_exact")
                r["needsHumanReview"] = True
        else:
            conflicting_qp_groups += 1
            if len(conflicts) > 1:
                classification = "duplicate_qp_multiple_conflicts"
            elif conflicts == ["sscName"]:
                classification = "duplicate_qp_conflicting_ssc"
            elif conflicts == ["jobRoleName"]:
                classification = "duplicate_qp_conflicting_role"
            else:
                classification = "duplicate_qp_conflicting_nsqf"
            rec_action = (
                f"Manual review required: verify authoritative NSDC/SSC QP registry for {group[0]['qpCode']} "
                f"to resolve conflicting {', '.join(conflicts)}."
            )
            for r in group:
                r["dataQualityFlags"].append(classification)
                r["needsHumanReview"] = True

        review_rows.append(
            {
                "qp_code": group[0]["qpCode"],
                "source_rows": "; ".join(str(r["sourceRow"]) for r in group),
                "source_sl_nos": "; ".join(str(r["sourceSlNo"]) for r in group),
                "ssc_names": " | ".join(r["sscNameRaw"] for r in group),
                "job_role_names": " | ".join(r["jobRoleNameRaw"] for r in group),
                "nsqf_levels": " | ".join(
                    f"{r['nsqfLevelRaw']} (norm={r['nsqfLevel']})" for r in group
                ),
                "duplicate_classification": classification,
                "conflicting_fields": ", ".join(conflicts) if conflicts else "none",
                "recommended_action": rec_action,
                "human_review_required": "yes",
            }
        )

    # Same job-role name under different QP codes
    same_role_diff_qp_count = 0
    for rkey, group in sorted(by_role_key.items()):
        distinct_qps = {r["qpCode"].upper() for r in group if r["qpCode"]}
        if len(distinct_qps) > 1:
            same_role_diff_qp_count += 1
            for r in group:
                if "same_role_different_qp" not in r["dataQualityFlags"]:
                    r["dataQualityFlags"].append("same_role_different_qp")
            review_rows.append(
                {
                    "qp_code": " | ".join(sorted(distinct_qps)),
                    "source_rows": "; ".join(str(r["sourceRow"]) for r in group),
                    "source_sl_nos": "; ".join(str(r["sourceSlNo"]) for r in group),
                    "ssc_names": " | ".join(r["sscNameRaw"] for r in group),
                    "job_role_names": " | ".join(r["jobRoleNameRaw"] for r in group),
                    "nsqf_levels": " | ".join(
                        f"{r['nsqfLevelRaw']} (norm={r['nsqfLevel']})" for r in group
                    ),
                    "duplicate_classification": "same_role_different_qp",
                    "conflicting_fields": "qpCode (same normalized job role name)",
                    "recommended_action": (
                        "Retain as distinct QP codes unless official SSC catalogue confirms supersession or PwD/sector variant."
                    ),
                    "human_review_required": "yes",
                }
            )

    # Very similar job-role names under different QP codes (same SSC, ratio >= 0.90)
    similar_role_pairs = 0
    by_ssc_unique_qp: dict[str, list[dict[str, Any]]] = defaultdict(list)
    seen_qp_for_sim: set[str] = set()
    for r in clean_records:
        qpu = r["qpCode"].upper()
        if qpu and qpu not in seen_qp_for_sim:
            seen_qp_for_sim.add(qpu)
            by_ssc_unique_qp[r["sscNameNormalized"]].append(r)

    for ssc_name, recs in sorted(by_ssc_unique_qp.items()):
        for i in range(len(recs)):
            k1 = canonical_role_key(recs[i]["jobRoleNameNormalized"])
            if len(k1) < 8:
                continue
            for j in range(i + 1, len(recs)):
                k2 = canonical_role_key(recs[j]["jobRoleNameNormalized"])
                if k1 == k2 or len(k2) < 8:
                    continue
                # Quick length bound before SequenceMatcher
                if abs(len(k1) - len(k2)) > max(len(k1), len(k2)) * 0.15:
                    continue
                ratio = difflib.SequenceMatcher(None, k1, k2).ratio()
                if ratio >= 0.92:
                    similar_role_pairs += 1
                    review_rows.append(
                        {
                            "qp_code": f"{recs[i]['qpCode']} | {recs[j]['qpCode']}",
                            "source_rows": f"{recs[i]['sourceRow']}; {recs[j]['sourceRow']}",
                            "source_sl_nos": f"{recs[i]['sourceSlNo']}; {recs[j]['sourceSlNo']}",
                            "ssc_names": ssc_name,
                            "job_role_names": f"{recs[i]['jobRoleNameRaw']} | {recs[j]['jobRoleNameRaw']}",
                            "nsqf_levels": f"{recs[i]['nsqfLevelRaw']} | {recs[j]['nsqfLevelRaw']}",
                            "duplicate_classification": f"similar_role_different_qp (sim={ratio:.2f})",
                            "conflicting_fields": "none (distinct QP codes with very similar titles)",
                            "recommended_action": "Keep separate; verify whether distinct role levels/variants.",
                            "human_review_required": "no",
                        }
                    )

    # Missing / invalid required field records
    for r in clean_records:
        field_issues = [
            fl
            for fl in r["dataQualityFlags"]
            if fl
            in {
                "missing_qp_code",
                "missing_ssc_name",
                "missing_job_role_name",
                "missing_nsqf_level",
                "invalid_nsqf_level",
                "out_of_range_nsqf_level",
            }
        ]
        if field_issues:
            r["needsHumanReview"] = True
            review_rows.append(
                {
                    "qp_code": r["qpCode"] or "(MISSING)",
                    "source_rows": str(r["sourceRow"]),
                    "source_sl_nos": str(r["sourceSlNo"]),
                    "ssc_names": r["sscNameRaw"],
                    "job_role_names": r["jobRoleNameRaw"],
                    "nsqf_levels": f"{repr(r['nsqfLevelRaw'])} (norm={r['nsqfLevel']})",
                    "duplicate_classification": "; ".join(field_issues),
                    "conflicting_fields": ", ".join(field_issues),
                    "recommended_action": "Verify missing/invalid field against official NSDC QP catalogue; do not assume value.",
                    "human_review_required": "yes",
                }
            )

    # SSC alias candidates (proposed mappings, NOT silently merged)
    ssc_counts = Counter(r["sscNameNormalized"] for r in clean_records)
    for group_label, members in SSC_ALIAS_CANDIDATE_GROUPS:
        present = [m for m in members if ssc_counts.get(m, 0) > 0]
        if len(present) > 1:
            affected_rows = [
                r for r in clean_records if r["sscNameNormalized"] in present
            ]
            review_rows.append(
                {
                    "qp_code": f"({len(affected_rows)} records across {len(present)} SSC names)",
                    "source_rows": f"first_rows={'; '.join(str(r['sourceRow']) for r in affected_rows[:5])}...",
                    "source_sl_nos": "multiple",
                    "ssc_names": " | ".join(
                        f"{m} (n={ssc_counts[m]})" for m in present
                    ),
                    "job_role_names": "(multiple job roles)",
                    "nsqf_levels": "(various)",
                    "duplicate_classification": "ssc_alias_candidate",
                    "conflicting_fields": f"sscName ({group_label})",
                    "recommended_action": (
                        "Confirm whether these SSC names represent the same organisation before merging in a future phase."
                    ),
                    "human_review_required": "yes",
                }
            )

    # Write clean JSON
    CLEAN_JSON.write_text(
        json.dumps(clean_records, indent=2, ensure_ascii=False), encoding="utf-8"
    )

    # Write review CSV
    fieldnames = [
        "qp_code",
        "source_rows",
        "source_sl_nos",
        "ssc_names",
        "job_role_names",
        "nsqf_levels",
        "duplicate_classification",
        "conflicting_fields",
        "recommended_action",
        "human_review_required",
    ]
    with REVIEW_CSV.open("w", encoding="utf-8", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(review_rows)

    records_needing_review = sum(1 for r in clean_records if r["needsHumanReview"])
    summary = {
        "fileName": INPUT_FILE.name,
        "datasetDescription": "Sector Skill Council / Qualification Pack (QP) reference catalogue",
        "sourceRecordCount": len(raw_records),
        "parsedRecordCount": len(clean_records),
        "uniquePrimaryIdentifiers": len(by_qp),
        "missingPrimaryIdentifiers": missing_counts["qpCode"],
        "duplicatePrimaryIdentifierGroups": duplicate_qp_groups,
        "duplicatePrimaryIdentifierRows": sum(
            len(g) for g in by_qp.values() if len(g) > 1
        ),
        "exactDuplicateQpGroups": exact_duplicate_qp_groups,
        "conflictingQpGroups": conflicting_qp_groups,
        "sameRoleDifferentQpGroups": same_role_diff_qp_count,
        "similarRoleDifferentQpPairs": similar_role_pairs,
        "uniqueSscRaw": len({r["sscNameRaw"] for r in clean_records}),
        "uniqueSscNormalized": len({r["sscNameNormalized"] for r in clean_records}),
        "sscAliasCandidateGroups": len(SSC_ALIAS_CANDIDATE_GROUPS),
        "missingFields": dict(missing_counts),
        "invalidNsqfLevels": invalid_nsqf_count,
        "nsqfLevelDistribution": {
            str(k): v
            for k, v in sorted(
                Counter(r["nsqfLevel"] for r in clean_records).items(),
                key=lambda x: (-1 if x[0] is None else x[0]),
            )
        },
        "normalizationChanges": dict(transformation_counts),
        "transformationExamples": dict(transformation_examples),
        "recordsRetained": len(clean_records),
        "recordsRequiringHumanReview": records_needing_review,
        "reviewCsvRowCount": len(review_rows),
        "outputs": {
            "cleanJson": str(CLEAN_JSON.relative_to(ROOT_DIR)).replace("\\", "/"),
            "reviewCsv": str(REVIEW_CSV.relative_to(ROOT_DIR)).replace("\\", "/"),
        },
    }
    return summary


if __name__ == "__main__":
    result = run_audit()
    print(json.dumps(result, indent=2, ensure_ascii=False))
