#!/usr/bin/env python3
"""
Phase 0 Data Audit — Dataset B: NQR Qualifications Workbook

Inspects every sheet of data-audit/input/Qualifications 07-12-2026 08_50_50.xlsx
using Python's standard library (zipfile + xml.etree.ElementTree — zero extra
dependencies), preserves all source fields and row references, normalizes
fields, audits dates/validity/NSQF levels/notional hours/delivery components,
detects duplicates and conflicts, and emits:
  - data-audit/output/nqr-qualifications-clean.json
  - data-audit/output/qualification-conflicts-review.csv
"""

from __future__ import annotations

import csv
import json
import re
import unicodedata
import xml.etree.ElementTree as ET
import zipfile
from collections import Counter, defaultdict
from datetime import date, datetime
from pathlib import Path
from typing import Any


ROOT_DIR = Path(__file__).resolve().parents[2]
INPUT_FILE = (
    ROOT_DIR / "data-audit" / "input" / "Qualifications 07-12-2026 08_50_50.xlsx"
)
OUTPUT_DIR = ROOT_DIR / "data-audit" / "output"
CLEAN_JSON = OUTPUT_DIR / "nqr-qualifications-clean.json"
CONFLICTS_CSV = OUTPUT_DIR / "qualification-conflicts-review.csv"

MAIN_NS = "http://schemas.openxmlformats.org/spreadsheetml/2006/main"
REL_NS = "http://schemas.openxmlformats.org/officeDocument/2006/relationships"
PKG_REL_NS = "http://schemas.openxmlformats.org/package/2006/relationships"
NS = {"m": MAIN_NS}


def col_ref_to_index(cell_ref: str) -> int:
    match = re.match(r"([A-Z]+)", cell_ref)
    if not match:
        return 0
    idx = 0
    for ch in match.group(1):
        idx = idx * 26 + (ord(ch) - ord("A") + 1)
    return idx - 1


def inspect_and_read_xlsx(path: Path) -> dict[str, Any]:
    """Read all sheets and structural metadata from an XLSX workbook without third-party deps."""
    with zipfile.ZipFile(path, "r") as zf:
        names = set(zf.namelist())

        # Shared strings
        shared_strings: list[str] = []
        if "xl/sharedStrings.xml" in names:
            ss_root = ET.fromstring(zf.read("xl/sharedStrings.xml"))
            for si in ss_root.findall("m:si", NS):
                text = "".join(t.text or "" for t in si.iter(f"{{{MAIN_NS}}}t"))
                shared_strings.append(text)

        # Workbook relationships
        rels_map: dict[str, str] = {}
        if "xl/_rels/workbook.xml.rels" in names:
            rels_root = ET.fromstring(zf.read("xl/_rels/workbook.xml.rels"))
            for rel in rels_root.findall(f"{{{PKG_REL_NS}}}Relationship"):
                target = rel.attrib["Target"].lstrip("/")
                if not target.startswith("xl/"):
                    target = f"xl/{target}"
                rels_map[rel.attrib["Id"]] = target

        # Core properties
        core_props: dict[str, str] = {}
        if "docProps/core.xml" in names:
            core_root = ET.fromstring(zf.read("docProps/core.xml"))
            for child in core_root:
                tag = child.tag.split("}")[-1]
                if child.text:
                    core_props[tag] = child.text.strip()

        wb_root = ET.fromstring(zf.read("xl/workbook.xml"))
        sheets_info: list[dict[str, Any]] = []

        for sheet_el in wb_root.findall(".//m:sheets/m:sheet", NS):
            sheet_name = sheet_el.attrib.get("name", "")
            sheet_state = sheet_el.attrib.get("state", "visible")
            rid = sheet_el.attrib.get(f"{{{REL_NS}}}id", "")
            target = rels_map.get(rid, "")

            if not target or target not in names:
                sheets_info.append(
                    {
                        "name": sheet_name,
                        "state": sheet_state,
                        "error": f"Missing worksheet XML target: {target}",
                    }
                )
                continue

            ws_root = ET.fromstring(zf.read(target))
            hidden_cols = [
                {
                    "min": c.attrib.get("min"),
                    "max": c.attrib.get("max"),
                }
                for c in ws_root.findall(".//m:cols/m:col", NS)
                if c.attrib.get("hidden") == "1"
            ]

            row_els = ws_root.findall(".//m:sheetData/m:row", NS)
            hidden_rows: list[int] = []
            formula_cells: list[dict[str, Any]] = []
            cell_type_counts: Counter[str] = Counter()
            parsed_rows: list[tuple[int, dict[int, Any]]] = []

            for r_el in row_els:
                r_num = int(r_el.attrib["r"])
                if r_el.attrib.get("hidden") == "1":
                    hidden_rows.append(r_num)
                row_vals: dict[int, Any] = {}
                for c_el in r_el.findall("m:c", NS):
                    ref = c_el.attrib["r"]
                    ctype = c_el.attrib.get("t", "n_or_empty")
                    cell_type_counts[ctype] += 1
                    f_el = c_el.find("m:f", NS)
                    v_el = c_el.find("m:v", NS)
                    is_el = c_el.find("m:is", NS)

                    val: Any = None
                    if ctype == "s" and v_el is not None and v_el.text is not None:
                        val = shared_strings[int(v_el.text)]
                    elif ctype == "inlineStr" and is_el is not None:
                        val = "".join(
                            t.text or "" for t in is_el.iter(f"{{{MAIN_NS}}}t")
                        )
                    elif v_el is not None:
                        val = v_el.text

                    if f_el is not None:
                        formula_cells.append(
                            {
                                "cell": ref,
                                "formula": f_el.text,
                                "storedValue": val,
                            }
                        )
                    row_vals[col_ref_to_index(ref)] = val
                parsed_rows.append((r_num, row_vals))

            max_col = max(
                (max(rd.keys()) for _, rd in parsed_rows if rd), default=-1
            )
            empty_rows = [
                r_num
                for r_num, rd in parsed_rows
                if all(v is None or str(v).strip() == "" for v in rd.values())
            ]

            sheets_info.append(
                {
                    "name": sheet_name,
                    "state": sheet_state,
                    "target": target,
                    "totalXmlRows": len(parsed_rows),
                    "maxColumns": max_col + 1,
                    "hiddenColsCount": len(hidden_cols),
                    "hiddenCols": hidden_cols,
                    "hiddenRowsCount": len(hidden_rows),
                    "hiddenRows": hidden_rows[:20],
                    "formulaCellCount": len(formula_cells),
                    "formulaCellsSample": formula_cells[:10],
                    "emptyRowCount": len(empty_rows),
                    "cellTypeCounts": dict(cell_type_counts),
                    "rows": parsed_rows,
                }
            )

        return {"coreProperties": core_props, "sheets": sheets_info}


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


def parse_nsqf_level(raw: Any) -> tuple[int | float | None, list[str], list[str]]:
    notes: list[str] = []
    flags: list[str] = []
    if raw is None or str(raw).strip() == "":
        flags.append("missing_nsqf_level")
        return None, notes, flags
    raw_str = str(raw).strip()
    m = re.match(r"^(?:level\s*)?(\d+(?:\.\d+)?)$", raw_str, re.IGNORECASE)
    if not m:
        flags.append("invalid_nsqf_level")
        return None, notes, flags
    num_str = m.group(1)
    # Preserve fractional levels exactly without rounding
    num_val: int | float = float(num_str) if "." in num_str else int(num_str)
    if not (1 <= num_val <= 10):
        flags.append("out_of_range_nsqf_level")
    if raw_str != num_str:
        notes.append(f"nsqf_level_parsed:{raw_str}->{num_val}")
    return num_val, notes, flags


DATE_FORMATS = (
    "%d %b %Y",
    "%d %B %Y",
    "%d-%m-%Y",
    "%d/%m/%Y",
    "%Y-%m-%d",
    "%d-%b-%Y",
    "%d-%B-%Y",
    "%b %d, %Y",
)


def parse_iso_date(raw: Any) -> tuple[str | None, str]:
    """
    Return (iso_date_or_none, status) where status is one of:
    'ok', 'empty', 'invalid'.
    """
    if raw is None:
        return None, "empty"
    s = str(raw).strip()
    if s == "" or s.upper() in {"N.A.", "NA", "N/A", "-", "NULL", "NONE"}:
        return None, "empty"
    s_clean = re.sub(r"\s+", " ", s)
    for fmt in DATE_FORMATS:
        try:
            dt = datetime.strptime(s_clean, fmt).date()
            return dt.isoformat(), "ok"
        except ValueError:
            continue
    return None, "invalid"


def parse_notional_hours(raw: Any) -> tuple[int | float | None, str]:
    """
    Parse notional hour strings such as '330 Hours', '450.5 Hours', '330'.
    Never converts units (no division by 60).
    Returns (numeric_value_or_none, status) in {'ok', 'empty', 'invalid'}.
    """
    if raw is None:
        return None, "empty"
    s = str(raw).strip()
    if s == "" or s.upper() in {"N.A.", "NA", "N/A", "-"}:
        return None, "empty"
    m = re.match(r"^(-?\d+(?:\.\d+)?)\s*(?:hours?|hrs?)?$", s, re.IGNORECASE)
    if not m:
        return None, "invalid"
    num_str = m.group(1)
    val: int | float = float(num_str) if "." in num_str else int(num_str)
    if val < 0:
        return val, "invalid"
    return val, "ok"


def parse_numeric_component(raw: Any) -> tuple[int | float | None, str]:
    if raw is None:
        return None, "empty"
    s = str(raw).strip()
    if s == "" or s.upper() in {"N.A.", "NA", "N/A", "-"}:
        return None, "empty"
    m = re.match(r"^(-?\d+(?:\.\d+)?)$", s)
    if not m:
        return None, "invalid"
    num_str = m.group(1)
    val: int | float = float(num_str) if "." in num_str else int(num_str)
    if val < 0:
        return val, "invalid"
    return val, "ok"


def canonical_title_key(title_norm: str) -> str:
    return re.sub(r"[^a-z0-9]+", " ", title_norm.lower()).strip()


def run_audit(audit_date: date | None = None) -> dict[str, Any]:
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    today = audit_date or date.today()
    wb = inspect_and_read_xlsx(INPUT_FILE)

    sheet_summaries: list[dict[str, Any]] = []
    clean_records: list[dict[str, Any]] = []
    transformation_counts: Counter[str] = Counter()
    transformation_examples: dict[str, list[dict[str, str]]] = defaultdict(list)

    validity_counts: Counter[str] = Counter()
    hours_status_counts: Counter[str] = Counter()
    missing_fields: Counter[str] = Counter()
    invalid_values: Counter[str] = Counter()
    banner_info: dict[str, Any] = {}

    for sheet in wb["sheets"]:
        rows = sheet.get("rows", [])
        # Identify header row (row containing 'Title' and 'Code')
        header_idx: int | None = None
        for idx, (r_num, rd) in enumerate(rows[:10]):
            vals = [str(v).strip() for v in rd.values() if v is not None]
            if "Title" in vals and "Code" in vals:
                header_idx = idx
                break

        if header_idx is None:
            sheet_summaries.append(
                {
                    "name": sheet["name"],
                    "state": sheet["state"],
                    "totalXmlRows": sheet["totalXmlRows"],
                    "dataRowsParsed": 0,
                    "note": "No qualification header row detected.",
                }
            )
            continue

        # Capture banner rows before header
        if header_idx > 0:
            banner_rows = []
            for r_num, rd in rows[:header_idx]:
                non_empty = {k: v for k, v in rd.items() if v is not None and str(v).strip() != ""}
                banner_rows.append({"row": r_num, "values": non_empty})
            banner_info[sheet["name"]] = banner_rows

        header_rnum, header_rd = rows[header_idx]
        max_col = max(header_rd.keys()) if header_rd else 0
        headers = [
            str(header_rd.get(i)).strip() if header_rd.get(i) is not None else f"Column_{i+1}"
            for i in range(max_col + 1)
        ]

        data_rows = rows[header_idx + 1 :]
        non_empty_data_rows = 0

        for r_num, rd in data_rows:
            raw_row = {headers[i]: rd.get(i) for i in range(len(headers))}
            if all(v is None or str(v).strip() == "" for v in raw_row.values()):
                continue
            non_empty_data_rows += 1

            notes: list[str] = []
            flags: list[str] = []

            # Code
            code_raw = "" if raw_row.get("Code") is None else str(raw_row.get("Code"))
            if code_raw.strip() == "":
                missing_fields["nqrCode"] += 1
                flags.append("missing_nqr_code")
                nqr_code = ""
            else:
                nqr_code, code_notes = normalize_text(code_raw)
                for n in code_notes:
                    notes.append(f"nqrCode:{n}")
                    transformation_counts[f"nqrCode:{n}"] += 1

            # Title
            title_raw = "" if raw_row.get("Title") is None else str(raw_row.get("Title"))
            if title_raw.strip() == "":
                missing_fields["title"] += 1
                flags.append("missing_title")
                title_norm = ""
            else:
                title_norm, title_notes = normalize_text(title_raw)
                for n in title_notes:
                    notes.append(f"title:{n}")
                    transformation_counts[f"title:{n}"] += 1
                    if len(transformation_examples[f"title:{n}"]) < 3:
                        transformation_examples[f"title:{n}"].append(
                            {"before": title_raw, "after": title_norm}
                        )

            # Description
            desc_raw = "" if raw_row.get("Description") is None else str(raw_row.get("Description"))
            if desc_raw.strip() == "" or desc_raw.strip().upper() in {"N.A.", "NA", "N/A"}:
                missing_fields["description"] += 1
                flags.append("missing_description")
            desc_norm, _ = normalize_text(desc_raw) if desc_raw else ("", [])

            # Sector
            sector_raw = "" if raw_row.get("Sector Name") is None else str(raw_row.get("Sector Name"))
            if sector_raw.strip() == "":
                missing_fields["sector"] += 1
                flags.append("missing_sector")
                sector_norm = ""
            else:
                sector_norm, sector_notes = normalize_text(sector_raw)
                for n in sector_notes:
                    notes.append(f"sector:{n}")
                    transformation_counts[f"sector:{n}"] += 1

            # NSQF Level
            level_raw = "" if raw_row.get("Level") is None else str(raw_row.get("Level"))
            nsqf_val, level_notes, level_flags = parse_nsqf_level(level_raw)
            for n in level_notes:
                notes.append(n)
                transformation_counts["nsqfLevel:parsed_from_text"] += 1
                if len(transformation_examples["nsqfLevel:parsed_from_text"]) < 5:
                    transformation_examples["nsqfLevel:parsed_from_text"].append(
                        {"before": level_raw, "after": str(nsqf_val)}
                    )
            for fl in level_flags:
                flags.append(fl)
                if fl == "missing_nsqf_level":
                    missing_fields["nsqfLevel"] += 1
                else:
                    invalid_values["nsqfLevel"] += 1

            # Dates & Validity
            orig_raw = "" if raw_row.get("Originally Approved") is None else str(raw_row.get("Originally Approved"))
            valid_raw = "" if raw_row.get("Valid Till") is None else str(raw_row.get("Valid Till"))
            orig_iso, orig_st = parse_iso_date(orig_raw)
            valid_iso, valid_st = parse_iso_date(valid_raw)

            if orig_st == "ok":
                transformation_counts["originalApprovalDate:iso8601"] += 1
                if len(transformation_examples["originalApprovalDate:iso8601"]) < 3:
                    transformation_examples["originalApprovalDate:iso8601"].append(
                        {"before": orig_raw, "after": orig_iso or ""}
                    )
            elif orig_st == "empty":
                missing_fields["originalApprovalDate"] += 1
            else:
                invalid_values["originalApprovalDate"] += 1
                flags.append("invalid_original_approval_date")

            if valid_st == "ok":
                transformation_counts["validTill:iso8601"] += 1
                if len(transformation_examples["validTill:iso8601"]) < 3:
                    transformation_examples["validTill:iso8601"].append(
                        {"before": valid_raw, "after": valid_iso or ""}
                    )
            elif valid_st == "empty":
                missing_fields["validTill"] += 1
            else:
                invalid_values["validTill"] += 1
                flags.append("invalid_valid_till_date")

            if valid_st == "invalid":
                validity_status = "invalid_date"
            elif valid_st == "empty":
                validity_status = "validity_not_provided"
            else:
                assert valid_iso is not None
                valid_dt = date.fromisoformat(valid_iso)
                if orig_iso is not None and valid_dt < date.fromisoformat(orig_iso):
                    validity_status = "needs_review"
                    flags.append("valid_till_before_original_approval")
                elif valid_dt >= today:
                    validity_status = "within_listed_validity"
                else:
                    validity_status = "past_listed_validity"
            validity_counts[validity_status] += 1

            # Notional Hours & Training Delivery Components
            min_h_raw = raw_row.get("Minimum Notational Hours")
            max_h_raw = raw_row.get("Maximum Notational Hours")
            min_h, min_st = parse_notional_hours(min_h_raw)
            max_h, max_st = parse_notional_hours(max_h_raw)

            if min_st == "ok":
                transformation_counts["minimumNotationalHours:numeric_parsed"] += 1
            elif min_st == "empty":
                missing_fields["minimumNotationalHours"] += 1
            else:
                invalid_values["minimumNotationalHours"] += 1
                flags.append("invalid_minimum_notational_hours")

            if max_st == "ok":
                transformation_counts["maximumNotationalHours:numeric_parsed"] += 1
            elif max_st == "empty":
                missing_fields["maximumNotationalHours"] += 1
            else:
                invalid_values["maximumNotationalHours"] += 1
                flags.append("invalid_maximum_notational_hours")

            tdh_raw = raw_row.get("Training Delivery Hours")
            tdh_raw_str = "" if tdh_raw is None else str(tdh_raw).strip()
            components_parsed: dict[str, int | float | None] = {}
            missing_components: list[str] = []
            invalid_components: dict[str, Any] = {}
            tdh_parse_error = False

            if tdh_raw_str == "" or tdh_raw_str.upper() in {"N.A.", "NA", "N/A"}:
                missing_fields["trainingDeliveryHours"] += 1
                missing_components.append("all_components_absent")
            else:
                try:
                    tdh_obj = json.loads(tdh_raw_str)
                    if not isinstance(tdh_obj, dict):
                        tdh_parse_error = True
                        invalid_values["trainingDeliveryHours"] += 1
                    else:
                        for comp_key, comp_val in tdh_obj.items():
                            cnum, cst = parse_numeric_component(comp_val)
                            if cst == "ok":
                                components_parsed[comp_key] = cnum
                            elif cst == "empty":
                                components_parsed[comp_key] = None
                                missing_components.append(comp_key)
                            else:
                                components_parsed[comp_key] = None
                                invalid_components[comp_key] = comp_val
                                invalid_values["trainingDeliveryHoursComponent"] += 1
                except json.JSONDecodeError:
                    tdh_parse_error = True
                    invalid_values["trainingDeliveryHours"] += 1

            # Component sum (exclude None; note OJT_Recommended is optional and tracked separately)
            numeric_vals = [
                v for v in components_parsed.values() if isinstance(v, (int, float))
            ]
            component_sum: int | float | None = (
                round(sum(numeric_vals), 4) if numeric_vals else None
            )
            if isinstance(component_sum, float) and component_sum.is_integer():
                component_sum = int(component_sum)

            # Sum excluding OJT_Recommended if present, for diagnostic clarity
            mandatory_vals = [
                v
                for k, v in components_parsed.items()
                if k != "OJT_Recommended" and isinstance(v, (int, float))
            ]
            mandatory_sum: int | float | None = (
                round(sum(mandatory_vals), 4) if mandatory_vals else None
            )
            if isinstance(mandatory_sum, float) and mandatory_sum.is_integer():
                mandatory_sum = int(mandatory_sum)

            diff_from_min: int | float | None = None
            diff_from_max: int | float | None = None
            if component_sum is not None and isinstance(min_h, (int, float)):
                diff_from_min = round(component_sum - min_h, 4)
            if component_sum is not None and isinstance(max_h, (int, float)):
                diff_from_max = round(component_sum - max_h, 4)

            # Determine hoursConsistencyStatus
            if (
                min_st == "invalid"
                or max_st == "invalid"
                or tdh_parse_error
                or len(invalid_components) > 0
                or (
                    isinstance(min_h, (int, float))
                    and isinstance(max_h, (int, float))
                    and min_h > max_h
                )
            ):
                hours_status = "invalid_numeric_value"
                flags.append("hours_invalid_numeric_value")
            elif component_sum is None or "all_components_absent" in missing_components:
                hours_status = "components_incomplete"
                flags.append("hours_components_incomplete")
            elif min_h is None or max_h is None:
                hours_status = "needs_manual_review"
                flags.append("hours_declared_range_missing")
            elif min_h == 0 and max_h == 0 and component_sum == 0:
                hours_status = "needs_manual_review"
                flags.append("hours_all_zero")
            elif component_sum > max_h:
                # Check if mandatory_sum fits within [min_h, max_h] when OJT_Recommended is present
                if (
                    "OJT_Recommended" in components_parsed
                    and mandatory_sum is not None
                    and min_h <= mandatory_sum <= max_h
                ):
                    hours_status = "consistent"
                    notes.append("hours_consistent_excluding_optional_ojt_recommended")
                else:
                    hours_status = "components_exceed_declared_range"
                    flags.append("hours_components_exceed_declared_range")
            elif component_sum < min_h:
                hours_status = "components_below_declared_range"
                flags.append("hours_components_below_declared_range")
            elif len(missing_components) > 0:
                hours_status = "components_incomplete"
                flags.append("hours_some_components_missing")
            else:
                hours_status = "consistent"

            # Flag extreme values (> 5000 hours) for manual review without modifying them
            if (
                (isinstance(max_h, (int, float)) and max_h > 5000)
                or (isinstance(component_sum, (int, float)) and component_sum > 5000)
            ):
                flags.append("hours_unusually_high_unmodified")
                if hours_status == "consistent":
                    hours_status = "needs_manual_review"

            hours_status_counts[hours_status] += 1

            # Awarding Body
            ab_raw = "" if raw_row.get("Awarding Body") is None else str(raw_row.get("Awarding Body"))
            if ab_raw.strip() == "" or ab_raw.strip().upper() in {"N.A.", "NA", "N/A"}:
                missing_fields["awardingBody"] += 1
                flags.append("missing_awarding_body")
                ab_norm = ""
            else:
                ab_norm, ab_notes = normalize_text(ab_raw)
                for n in ab_notes:
                    notes.append(f"awardingBody:{n}")
                    transformation_counts[f"awardingBody:{n}"] += 1

            # Other fields
            proposed_occ = "" if raw_row.get("Proposed Occupation") is None else str(raw_row.get("Proposed Occupation")).strip()
            prog_path = "" if raw_row.get("Progression Pathway") is None else str(raw_row.get("Progression Pathway")).strip()
            # Note source column typo: 'Qualifcation Type' and 'Adopted Qualifcation'
            qual_type_raw = raw_row.get("Qualifcation Type") if "Qualifcation Type" in raw_row else raw_row.get("Qualification Type")
            qual_type = "" if qual_type_raw is None else str(qual_type_raw).strip()
            adopted_raw = raw_row.get("Adopted Qualifcation") if "Adopted Qualifcation" in raw_row else raw_row.get("Adopted Qualification")
            version_raw = "" if raw_row.get("Version") is None else str(raw_row.get("Version")).strip()
            cert_bodies_raw = "" if raw_row.get("Certifying Bodies") is None else str(raw_row.get("Certifying Bodies")).strip()
            sno_raw = "" if raw_row.get("S No.") is None else str(raw_row.get("S No.")).strip()

            clean_records.append(
                {
                    "nqrCode": nqr_code,
                    "titleRaw": title_raw,
                    "titleNormalized": title_norm,
                    "description": desc_norm,
                    "sectorRaw": sector_raw,
                    "sectorNormalized": sector_norm,
                    "nsqfLevel": nsqf_val,
                    "nsqfLevelRaw": level_raw,
                    "minimumNotationalHours": min_h,
                    "maximumNotationalHours": max_h,
                    "trainingDeliveryComponents": {
                        "components": components_parsed,
                        "componentSum": component_sum,
                        "mandatoryComponentSum": mandatory_sum,
                        "diffFromMin": diff_from_min,
                        "diffFromMax": diff_from_max,
                        "missingComponents": missing_components,
                        "invalidComponents": invalid_components,
                        "hoursConsistencyStatus": hours_status,
                    },
                    "originalApprovalDate": orig_iso,
                    "validTill": valid_iso,
                    "validityStatus": validity_status,
                    "awardingBody": ab_norm,
                    "proposedOccupations": proposed_occ,
                    "progressionPathway": prog_path,
                    "qualificationType": qual_type,
                    "pmkvySchemeAssociation": "not_established",
                    "sourceRow": r_num,
                    "sourceDataset": "nqr_qualifications_xlsx",
                    "normalizationNotes": notes,
                    "dataQualityFlags": flags,
                    "sourceMetadata": {
                        "sheetName": sheet["name"],
                        "serialNumber": sno_raw,
                        "version": version_raw,
                        "awardingBodyRaw": ab_raw,
                        "certifyingBodies": cert_bodies_raw,
                        "adoptedQualification": "" if adopted_raw is None else str(adopted_raw).strip(),
                        "descriptionRaw": desc_raw,
                        "minimumNotationalHoursRaw": "" if min_h_raw is None else str(min_h_raw),
                        "maximumNotationalHoursRaw": "" if max_h_raw is None else str(max_h_raw),
                        "originallyApprovedRaw": orig_raw,
                        "validTillRaw": valid_raw,
                        "trainingDeliveryHoursRaw": tdh_raw_str,
                    },
                }
            )

        sheet_summaries.append(
            {
                "name": sheet["name"],
                "state": sheet["state"],
                "totalXmlRows": sheet["totalXmlRows"],
                "headerRow": header_rnum,
                "columnCount": len(headers),
                "columns": headers,
                "dataRowsParsed": non_empty_data_rows,
                "emptyRowCount": sheet["emptyRowCount"],
                "hiddenColsCount": sheet["hiddenColsCount"],
                "hiddenRowsCount": sheet["hiddenRowsCount"],
                "formulaCellCount": sheet["formulaCellCount"],
                "cellTypeCounts": sheet["cellTypeCounts"],
            }
        )

    # --- Duplicate and Conflict Detection ---
    conflict_rows: list[dict[str, Any]] = []
    by_code: dict[str, list[dict[str, Any]]] = defaultdict(list)
    by_title: dict[str, list[dict[str, Any]]] = defaultdict(list)
    by_title_ab: dict[tuple[str, str], list[dict[str, Any]]] = defaultdict(list)

    for rec in clean_records:
        if rec["nqrCode"]:
            by_code[rec["nqrCode"].upper()].append(rec)
        tkey = canonical_title_key(rec["titleNormalized"])
        if tkey:
            by_title[tkey].append(rec)
            by_title_ab[(tkey, rec["awardingBody"].lower())].append(rec)

    duplicate_code_groups = 0
    conflicting_code_groups = 0
    for code_u, grp in sorted(by_code.items()):
        if len(grp) < 2:
            continue
        duplicate_code_groups += 1
        diffs: list[str] = []
        if len({r["titleNormalized"] for r in grp}) > 1:
            diffs.append("title")
        if len({r["awardingBody"] for r in grp}) > 1:
            diffs.append("awardingBody")
        if len({r["nsqfLevel"] for r in grp}) > 1:
            diffs.append("nsqfLevel")
        if len({r["validTill"] for r in grp}) > 1:
            diffs.append("validTill")
        if len({r["originalApprovalDate"] for r in grp}) > 1:
            diffs.append("originalApprovalDate")
        if len({r["minimumNotationalHours"] for r in grp}) > 1 or len({r["maximumNotationalHours"] for r in grp}) > 1:
            diffs.append("notationalHours")

        ctype = "duplicate_code_conflicting_fields" if diffs else "duplicate_code_exact"
        if diffs:
            conflicting_code_groups += 1
        for r in grp:
            r["dataQualityFlags"].append(ctype)

        conflict_rows.append(
            {
                "conflict_type": ctype,
                "nqr_codes": grp[0]["nqrCode"],
                "source_rows": "; ".join(str(r["sourceRow"]) for r in grp),
                "titles": " | ".join(r["titleRaw"] for r in grp),
                "awarding_bodies": " | ".join(r["awardingBody"] for r in grp),
                "nsqf_levels": " | ".join(str(r["nsqfLevelRaw"]) for r in grp),
                "validity_dates": " | ".join(
                    f"{r['originalApprovalDate']}..{r['validTill']}" for r in grp
                ),
                "hours_details": " | ".join(
                    f"min={r['minimumNotationalHours']},max={r['maximumNotationalHours']},sum={r['trainingDeliveryComponents']['componentSum']}"
                    for r in grp
                ),
                "conflict_details": (
                    f"Conflicting fields: {', '.join(diffs)}"
                    if diffs
                    else "Exact duplicate NQR qualification code with identical core fields"
                ),
                "recommended_action": (
                    "Manual review required: verify authoritative NQR portal record before retaining or deduplicating."
                ),
                "human_review_required": "yes",
            }
        )

    # Same title + awarding body with different codes/versions
    same_title_ab_groups = 0
    for (tkey, ab_l), grp in sorted(by_title_ab.items()):
        distinct_codes = {r["nqrCode"].upper() for r in grp if r["nqrCode"]}
        if len(distinct_codes) > 1:
            same_title_ab_groups += 1
            nsqf_diff = len({r["nsqfLevel"] for r in grp}) > 1
            for r in grp:
                if "same_title_and_ab_multiple_codes" not in r["dataQualityFlags"]:
                    r["dataQualityFlags"].append("same_title_and_ab_multiple_codes")
            conflict_rows.append(
                {
                    "conflict_type": (
                        "same_title_and_ab_conflicting_nsqf"
                        if nsqf_diff
                        else "same_title_and_ab_different_version"
                    ),
                    "nqr_codes": " | ".join(r["nqrCode"] for r in grp),
                    "source_rows": "; ".join(str(r["sourceRow"]) for r in grp),
                    "titles": " | ".join(r["titleRaw"] for r in grp),
                    "awarding_bodies": grp[0]["awardingBody"],
                    "nsqf_levels": " | ".join(str(r["nsqfLevelRaw"]) for r in grp),
                    "validity_dates": " | ".join(
                        f"{r['originalApprovalDate']}..{r['validTill']} ({r['validityStatus']})"
                        for r in grp
                    ),
                    "hours_details": " | ".join(
                        f"min={r['minimumNotationalHours']},max={r['maximumNotationalHours']}"
                        for r in grp
                    ),
                    "conflict_details": (
                        f"{len(distinct_codes)} distinct NQR codes share identical title and awarding body"
                        + (" with different NSQF levels" if nsqf_diff else " (likely version lineage)")
                    ),
                    "recommended_action": "Retain all distinct NQR codes; verify version supersession on NQR before consolidating.",
                    "human_review_required": "yes" if nsqf_diff else "no",
                }
            )

    # Same title across DIFFERENT awarding bodies (different codes)
    same_title_diff_ab_groups = 0
    for tkey, grp in sorted(by_title.items()):
        distinct_codes = {r["nqrCode"].upper() for r in grp if r["nqrCode"]}
        distinct_abs = {r["awardingBody"].lower() for r in grp}
        if len(distinct_codes) > 1 and len(distinct_abs) > 1:
            same_title_diff_ab_groups += 1
            for r in grp:
                if "same_title_different_ab" not in r["dataQualityFlags"]:
                    r["dataQualityFlags"].append("same_title_different_ab")
            conflict_rows.append(
                {
                    "conflict_type": "same_title_different_code_and_ab",
                    "nqr_codes": " | ".join(r["nqrCode"] for r in grp),
                    "source_rows": "; ".join(str(r["sourceRow"]) for r in grp),
                    "titles": grp[0]["titleRaw"],
                    "awarding_bodies": " | ".join(r["awardingBody"] for r in grp),
                    "nsqf_levels": " | ".join(str(r["nsqfLevelRaw"]) for r in grp),
                    "validity_dates": " | ".join(
                        f"{r['originalApprovalDate']}..{r['validTill']}" for r in grp
                    ),
                    "hours_details": " | ".join(
                        f"min={r['minimumNotationalHours']},max={r['maximumNotationalHours']}"
                        for r in grp
                    ),
                    "conflict_details": "Identical title issued under multiple awarding bodies and NQR codes (not duplicates).",
                    "recommended_action": "Retain as distinct qualifications; do not merge by title.",
                    "human_review_required": "no",
                }
            )

    # Per-record anomalies: missing description/awarding body, invalid dates, hours discrepancies
    records_needing_review = 0
    for r in clean_records:
        tdc = r["trainingDeliveryComponents"]
        h_status = tdc["hoursConsistencyStatus"]
        needs_rev = False

        if (
            "duplicate_code_exact" in r["dataQualityFlags"]
            or "duplicate_code_conflicting_fields" in r["dataQualityFlags"]
        ):
            needs_rev = True

        if r["validityStatus"] in {"invalid_date", "needs_review"}:
            needs_rev = True
            conflict_rows.append(
                {
                    "conflict_type": f"date_{r['validityStatus']}",
                    "nqr_codes": r["nqrCode"],
                    "source_rows": str(r["sourceRow"]),
                    "titles": r["titleRaw"],
                    "awarding_bodies": r["awardingBody"],
                    "nsqf_levels": r["nsqfLevelRaw"],
                    "validity_dates": f"orig={r['sourceMetadata']['originallyApprovedRaw']} | validTill={r['sourceMetadata']['validTillRaw']}",
                    "hours_details": "",
                    "conflict_details": f"Validity status flagged as {r['validityStatus']}.",
                    "recommended_action": "Verify approval and validity dates on official NQR portal.",
                    "human_review_required": "yes",
                }
            )

        if "missing_description" in r["dataQualityFlags"] or "missing_awarding_body" in r["dataQualityFlags"]:
            miss = [
                f
                for f in ("missing_description", "missing_awarding_body")
                if f in r["dataQualityFlags"]
            ]
            conflict_rows.append(
                {
                    "conflict_type": "; ".join(miss),
                    "nqr_codes": r["nqrCode"],
                    "source_rows": str(r["sourceRow"]),
                    "titles": r["titleRaw"],
                    "awarding_bodies": r["awardingBody"] or "(MISSING)",
                    "nsqf_levels": r["nsqfLevelRaw"],
                    "validity_dates": f"{r['originalApprovalDate']}..{r['validTill']}",
                    "hours_details": "",
                    "conflict_details": f"Missing required metadata: {', '.join(miss)}.",
                    "recommended_action": "Source missing metadata from NQR; do not fabricate.",
                    "human_review_required": "yes",
                }
            )
            needs_rev = True

        if h_status != "consistent":
            needs_rev = True
            conflict_rows.append(
                {
                    "conflict_type": f"hours_{h_status}",
                    "nqr_codes": r["nqrCode"],
                    "source_rows": str(r["sourceRow"]),
                    "titles": r["titleRaw"],
                    "awarding_bodies": r["awardingBody"],
                    "nsqf_levels": r["nsqfLevelRaw"],
                    "validity_dates": f"{r['originalApprovalDate']}..{r['validTill']}",
                    "hours_details": (
                        f"min={r['minimumNotationalHours']}, max={r['maximumNotationalHours']}, "
                        f"sum={tdc['componentSum']}, diffMin={tdc['diffFromMin']}, diffMax={tdc['diffFromMax']}, "
                        f"rawTDH={r['sourceMetadata']['trainingDeliveryHoursRaw']}"
                    ),
                    "conflict_details": f"Hours consistency status: {h_status}.",
                    "recommended_action": "Do not auto-adjust hours; review source qualification file on NQR.",
                    "human_review_required": "yes",
                }
            )

        if needs_rev:
            records_needing_review += 1

    # Write clean JSON
    CLEAN_JSON.write_text(
        json.dumps(clean_records, indent=2, ensure_ascii=False), encoding="utf-8"
    )

    # Write conflicts CSV
    fieldnames = [
        "conflict_type",
        "nqr_codes",
        "source_rows",
        "titles",
        "awarding_bodies",
        "nsqf_levels",
        "validity_dates",
        "hours_details",
        "conflict_details",
        "recommended_action",
        "human_review_required",
    ]
    with CONFLICTS_CSV.open("w", encoding="utf-8", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(conflict_rows)

    summary = {
        "fileName": INPUT_FILE.name,
        "datasetDescription": "National Qualifications Register (NQR) Qualifications Summary Workbook",
        "auditReferenceDate": today.isoformat(),
        "workbookCoreProperties": wb["coreProperties"],
        "bannerMetadata": banner_info,
        "sheets": sheet_summaries,
        "sourceRecordCount": len(clean_records),
        "parsedRecordCount": len(clean_records),
        "uniquePrimaryIdentifiers": len(by_code),
        "missingPrimaryIdentifiers": missing_fields["nqrCode"],
        "duplicatePrimaryIdentifierGroups": duplicate_code_groups,
        "conflictingPrimaryIdentifierGroups": conflicting_code_groups,
        "sameTitleAndAwardingBodyMultiCodeGroups": same_title_ab_groups,
        "sameTitleDifferentAwardingBodyGroups": same_title_diff_ab_groups,
        "missingFields": dict(missing_fields),
        "invalidValues": dict(invalid_values),
        "validityStatusDistribution": dict(validity_counts),
        "hoursConsistencyDistribution": dict(hours_status_counts),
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
        "conflictsCsvRowCount": len(conflict_rows),
        "outputs": {
            "cleanJson": str(CLEAN_JSON.relative_to(ROOT_DIR)).replace("\\", "/"),
            "conflictsCsv": str(CONFLICTS_CSV.relative_to(ROOT_DIR)).replace("\\", "/"),
        },
    }
    return summary


if __name__ == "__main__":
    result = run_audit()
    print(json.dumps(result, indent=2, ensure_ascii=False))
