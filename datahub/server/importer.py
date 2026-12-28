"""Private backend importer for Shankara Children Details and Quarterly Reports.

Values from the NGO workbooks are stored as supplied. Discrepancies are only
reported back in the import preview; they are never silently "fixed".
"""

from __future__ import annotations

import base64
import datetime as dt
import io
import json
import re
import sqlite3
from pathlib import Path
from typing import Any

import openpyxl

SERVER_DIR = Path(__file__).resolve().parent
DATA_DIR = SERVER_DIR / "data"
DB_PATH = DATA_DIR / "sparkl.sqlite"

SUBJECT_SHEETS = {
    "kannada": "kannada",
    "math": "maths",
    "maths": "maths",
    "english": "english",
}
SUBJECT_LABELS = {"kannada": "Kannada", "maths": "Math", "english": "English"}
SUBJECT_ORDER = ["kannada", "maths", "english"]

CENTRE_ALIASES = {
    "shankara": {
        "id": "shankara",
        "name": "Shankara Build Pro Boys Home",
        "shortName": "Shankara",
        "area": "Shanthinagar",
    }
}

SKILL_CODE_RE = re.compile(r"^(PL|G[1-5])\s*S([1-4])$")
ACADEMIC_YEAR_RE = re.compile(r"^\d{4}-\d{2}$")


def now_iso() -> str:
    return dt.datetime.now(dt.timezone.utc).replace(microsecond=0).isoformat()


def clean(value: Any) -> str:
    if value is None:
        return ""
    return str(value).strip()


def normalize_text(value: Any) -> str:
    """Keep the supplied text exactly, normalising only Windows line endings."""
    if value is None:
        return ""
    return str(value).replace("\r\n", "\n").replace("\r", "\n")


def slugify(value: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", value.strip().lower()).strip("-") or "centre"


def clean_skill_code(value: Any) -> tuple[str | None, str | None]:
    raw = clean(value).upper().replace("  ", " ")
    if not raw:
        return None, "Skill Grade & Stage is blank."
    match = SKILL_CODE_RE.match(raw)
    if not match:
        return None, f'Skill Grade & Stage "{raw}" is not in the expected form such as "G2 S4" or "PL S1".'
    return f"{match.group(1)} S{match.group(2)}", None


def skill_stage_index(subject: str, code: str) -> int | None:
    """Linear position in the subject's Grade & Stage sequence."""
    parsed, error = clean_skill_code(code)
    if error or not parsed:
        return None
    match = SKILL_CODE_RE.match(parsed)
    if not match:
        return None
    grade, stage = match.group(1), int(match.group(2))
    if subject == "maths":
        if grade == "PL":
            return None
        return (int(grade[1:]) - 1) * 4 + (stage - 1)
    if subject == "kannada":
        if grade == "PL":
            return stage - 1
        return 3 + (int(grade[1:]) - 1) * 4 + (stage - 1)
    # English
    if grade == "PL":
        return stage - 1
    return 2 + (int(grade[1:]) - 1) * 4 + (stage - 1)


def parse_date_value(value: Any) -> tuple[str | None, str | None]:
    """Return ISO date and an optional parse note. Day-first for text dates."""
    if value is None or clean(value) in ("", "-"):
        return None, None
    if isinstance(value, dt.datetime):
        return value.date().isoformat(), None
    if isinstance(value, dt.date):
        return value.isoformat(), None
    text = clean(value)
    for fmt in ("%d/%m/%Y", "%d/%m/%y", "%Y-%m-%d", "%d-%m-%Y", "%d-%m-%y"):
        try:
            parsed = dt.datetime.strptime(text, fmt).date()
            note = None
            if fmt.endswith("%y"):
                note = f'Text date "{text}" interpreted day-first as {parsed.isoformat()}.'
            return parsed.isoformat(), note
        except ValueError:
            continue
    return None, f'Date "{text}" could not be parsed.'


def academic_year_for_date(iso_date: str) -> str:
    year = int(iso_date[:4])
    month = int(iso_date[5:7])
    start = year if month >= 6 else year - 1
    return f"{start}-{str((start + 1) % 100).zfill(2)}"


def derive_started_school_year(academic_year: str, actual_grade: int) -> str:
    start = int(academic_year[:4]) - max(0, actual_grade - 1)
    return f"{start}-{str((start + 1) % 100).zfill(2)}"


def parse_performance(value: Any) -> tuple[float | int | None, bool, str | None]:
    """Returns (percent, isAbsent, note)."""
    if value is None or clean(value) == "":
        return None, False, "Performance % is blank."
    if isinstance(value, bool):
        return None, False, "Performance % is not numeric."
    if isinstance(value, (int, float)):
        number = int(value) if float(value).is_integer() else float(value)
        if number < 0 or number > 100:
            return number, False, f"Performance % ({number}) is outside 0–100."
        return number, False, None
    text = clean(value)
    if text.lower() == "absent":
        return None, True, None
    try:
        number = float(text)
        if number.is_integer():
            number = int(number)
        if number < 0 or number > 100:
            return number, False, f"Performance % ({number}) is outside 0–100."
        return number, False, None
    except ValueError:
        return None, False, f'Performance % "{text}" is neither a number nor "Absent".'


def performance_band(value: float | int | None, is_absent: bool) -> str:
    if is_absent or value is None or value == 0:
        return "0/Absent"
    if value <= 35:
        return "1–35"
    if value <= 69:
        return "36–69"
    return "70–100"


def centre_from_name(raw_name: str) -> dict[str, str]:
    normalized = clean(raw_name)
    slug = slugify(normalized)
    if slug in CENTRE_ALIASES:
        return dict(CENTRE_ALIASES[slug])
    for key, centre in CENTRE_ALIASES.items():
        if normalized.lower() in (key.lower(), centre["shortName"].lower(), centre["name"].lower()):
            return dict(centre)
    return {
        "id": slug,
        "name": normalized or "Unknown centre",
        "shortName": normalized or "Unknown",
        "area": "Not recorded",
    }


def resolve_centre(raw: str, known_centres: list[dict[str, Any]] | None = None) -> dict[str, str] | None:
    text = clean(raw)
    if not text:
        return None
    slug = slugify(text)
    for c in known_centres or []:
        if slug in {
            slugify(c.get("id", "")),
            slugify(c.get("shortName", "")),
            slugify(c.get("name", "")),
        }:
            return {
                "id": c.get("id", slug),
                "name": c.get("name", text),
                "shortName": c.get("shortName", text),
                "area": c.get("area", "Not recorded"),
            }
    if slug in CENTRE_ALIASES:
        return dict(CENTRE_ALIASES[slug])
    return centre_from_name(text)


def detect_centre_from_filename(
    filename: str, known_centres: list[dict[str, Any]] | None = None
) -> dict[str, str] | None:
    name = Path(filename).stem.lower()
    for c in known_centres or []:
        for candidate in (c.get("shortName"), c.get("name")):
            if candidate and clean(candidate).lower() in name:
                return resolve_centre(str(c.get("id") or candidate), known_centres)
    for key, centre in CENTRE_ALIASES.items():
        if key.lower() in name or centre["shortName"].lower() in name:
            return dict(centre)
    return None


def detect_quarter_from_filename(filename: str) -> int | None:
    match = re.search(r"(\d)(?:st|nd|rd|th)?\s*quarter", Path(filename).stem, re.I)
    if match:
        value = int(match.group(1))
        if 1 <= value <= 4:
            return value
    return None


def ensure_db() -> sqlite3.Connection:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS dataset (
            id INTEGER PRIMARY KEY CHECK (id = 1),
            students TEXT NOT NULL DEFAULT '[]',
            centres TEXT NOT NULL DEFAULT '[]',
            educators TEXT NOT NULL DEFAULT '[]',
            sections TEXT NOT NULL DEFAULT '[]',
            reports TEXT NOT NULL DEFAULT '[]',
            rubrics TEXT NOT NULL DEFAULT '[]',
            meta TEXT NOT NULL DEFAULT '{}',
            updated_at TEXT NOT NULL
        )
        """
    )
    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS import_log (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            imported_at TEXT NOT NULL,
            kind TEXT NOT NULL,
            filename TEXT NOT NULL,
            academic_year TEXT,
            quarter INTEGER,
            centre_id TEXT,
            summary TEXT NOT NULL
        )
        """
    )
    row = conn.execute("SELECT id FROM dataset WHERE id = 1").fetchone()
    if not row:
        conn.execute(
            "INSERT INTO dataset (id, updated_at) VALUES (1, ?)",
            (now_iso(),),
        )
        conn.commit()
    return conn


def read_dataset(conn: sqlite3.Connection) -> dict[str, Any]:
    row = conn.execute("SELECT * FROM dataset WHERE id = 1").fetchone()
    return {
        "students": json.loads(row["students"]),
        "centres": json.loads(row["centres"]),
        "educators": json.loads(row["educators"]),
        "sections": json.loads(row["sections"]),
        "reports": json.loads(row["reports"]),
        "rubrics": json.loads(row["rubrics"]),
        "meta": json.loads(row["meta"]),
        "updatedAt": row["updated_at"],
    }


def write_dataset(conn: sqlite3.Connection, dataset: dict[str, Any]) -> None:
    conn.execute(
        """
        UPDATE dataset SET students=?, centres=?, educators=?, sections=?, reports=?,
            rubrics=?, meta=?, updated_at=? WHERE id=1
        """,
        (
            json.dumps(dataset["students"], ensure_ascii=False),
            json.dumps(dataset["centres"], ensure_ascii=False),
            json.dumps(dataset["educators"], ensure_ascii=False),
            json.dumps(dataset["sections"], ensure_ascii=False),
            json.dumps(dataset["reports"], ensure_ascii=False),
            json.dumps(dataset["rubrics"], ensure_ascii=False),
            json.dumps(dataset["meta"], ensure_ascii=False),
            dataset["updatedAt"],
        ),
    )


def change(level: str, entity: str, message: str, before: Any = None, after: Any = None) -> dict[str, Any]:
    return {"level": level, "entity": entity, "message": message, "before": before, "after": after}


# ── Children Details parser ──────────────────────────────────────────


def parse_children_details(file_bytes: bytes, academic_year: str) -> dict[str, Any]:
    errors: list[str] = []
    notes: list[dict[str, Any]] = []
    wb = openpyxl.load_workbook(io.BytesIO(file_bytes), data_only=True)
    if "All Children" not in wb.sheetnames:
        raise ValueError('Workbook needs an "All Children" sheet.')
    ws = wb["All Children"]

    header_row = None
    for r in range(1, 12):
        vals = [clean(ws.cell(r, c).value).lower() for c in range(1, ws.max_column + 1)]
        if "student name" in vals and "uid" in vals:
            header_row = r
            break
    if header_row is None:
        raise ValueError("Could not find the Student Name / UID header row in All Children.")
    col: dict[str, int] = {}
    for c in range(1, ws.max_column + 1):
        label = clean(ws.cell(header_row, c).value).lower()
        if label and label not in col:
            col[label] = c
    # Subject-assigned columns live in the next header row.
    subject_cols: dict[str, int] = {}
    for c in range(1, ws.max_column + 1):
        label = clean(ws.cell(header_row + 1, c).value).lower()
        if label in SUBJECT_SHEETS:
            subject_cols[SUBJECT_SHEETS[label]] = c
    needed = ["student name", "uid", "date of birth", "gender", "date enrolled in ps", "centre", "actual grade"]
    for field in needed:
        if field not in col:
            errors.append(f'Missing column "{field}" in All Children sheet.')
    if len(subject_cols) < 3:
        errors.append("Could not find Kannada, Math and English columns under Assigned Skill Grade and Stage.")
    if errors:
        return {"errors": errors, "notes": notes, "records": [], "centre": None}

    records: list[dict[str, Any]] = []
    seen_uids: set[str] = set()
    centre_counts: dict[str, int] = {}
    for r in range(header_row + 2, ws.max_row + 1):
        name = clean(ws.cell(r, col["student name"]).value)
        uid = clean(ws.cell(r, col["uid"]).value).upper()
        if not name and not uid:
            continue  # cohort heading row or blank row
        label = f"Row {r}"
        if not name:
            errors.append(f"{label}: Student Name is blank.")
            continue
        if not uid:
            errors.append(f"{label} ({name}): UID is blank.")
            continue
        if uid in seen_uids:
            errors.append(f"{label}: duplicate UID {uid} in workbook.")
            continue
        seen_uids.add(uid)
        centre_raw = clean(ws.cell(r, col["centre"]).value)
        if not centre_raw:
            errors.append(f"{label} ({name}): Centre is blank.")
            continue
        centre = centre_from_name(centre_raw)
        centre_counts[centre["id"]] = centre_counts.get(centre["id"], 0) + 1
        actual_grade_raw = ws.cell(r, col["actual grade"]).value
        try:
            actual_grade = int(actual_grade_raw)
            if not 1 <= actual_grade <= 12:
                raise ValueError
        except (TypeError, ValueError):
            errors.append(f'{label} ({name}): Actual Grade "{clean(actual_grade_raw)}" is not a valid school grade.')
            continue
        dob, dob_note = parse_date_value(ws.cell(r, col["date of birth"]).value)
        if dob_note:
            suffix = (
                " Date of birth was left blank rather than guessed."
                if not dob
                else " Interpreted day-first; please verify if needed."
            )
            notes.append({"level": "warning", "entity": f"{name} ({uid})", "message": dob_note + suffix})
        enrolled, enrolled_note = parse_date_value(ws.cell(r, col["date enrolled in ps"]).value)
        if enrolled_note:
            notes.append({"level": "warning", "entity": f"{name} ({uid})", "message": enrolled_note})
        if not enrolled:
            errors.append(f'{label} ({name}): Date Enrolled in PS could not be read ({enrolled_note}).')
            continue
        exit_raw = ws.cell(r, col.get("exit date from ps", 0)).value if "exit date from ps" in col else None
        exit_date = None
        exit_text = clean(exit_raw)
        if exit_text and exit_text != "-":
            exit_date, exit_note = parse_date_value(exit_raw)
            if exit_note:
                notes.append({"level": "warning", "entity": f"{name} ({uid})", "message": exit_note})
        gender = clean(ws.cell(r, col["gender"]).value) or None
        assigned: dict[str, str] = {}
        for subject, c in subject_cols.items():
            code, code_error = clean_skill_code(ws.cell(r, c).value)
            if code_error or not code:
                errors.append(f"{label} ({name}): {SUBJECT_LABELS[subject]} {code_error}")
            else:
                assigned[subject] = code
        if len(assigned) != 3:
            continue
        # Mother Tongue is deliberately not copied into the app dataset.
        joined_ay = academic_year_for_date(enrolled)
        student = {
            "uid": uid,
            "displayName": name,
            "recordType": "imported",
            "centreId": centre["id"],
            "centreName": centre["name"],
            "currentStandard": actual_grade,
            "actualGrade": actual_grade,
            "dateOfBirth": dob,
            "gender": gender,
            "dateEnrolled": enrolled,
            "exitDate": exit_date,
            "startedSchoolYear": derive_started_school_year(academic_year, actual_grade),
            "joinedOn": enrolled,
            "joinedAcademicYear": joined_ay,
            "currentStatus": (
                f"Exited Project SparkL on {exit_date}."
                if exit_date
                else f"Active at {centre['name']} · enrolled {enrolled}."
            ),
            "assignedSkills": assigned,
            "baselineAcademicYear": academic_year,
            "tests": [],
            "trackerEntries": [],
            "academicRecords": [
                {
                    "academicYear": academic_year,
                    "standard": actual_grade,
                    "subjects": {"kannada": None, "maths": None, "english": None},
                }
            ],
            "observations": [],
        }
        records.append(student)

    # Parse Sections sheet.
    sections: list[dict[str, Any]] = []
    teachers: dict[str, str] = {}
    if "Sections" in wb.sheetnames:
        ws_s = wb["Sections"]
        # find teacher header row (row containing "Actual Grade")
        teacher_row = None
        subject_row = None
        for r in range(1, 10):
            vals = [clean(ws_s.cell(r, c).value).lower() for c in range(1, ws_s.max_column + 1)]
            if "actual grade" in vals:
                teacher_row = r
                # locate subject header row above
                for rr in range(r - 1, 0, -1):
                    rvals = [clean(ws_s.cell(rr, c).value).lower() for c in range(1, ws_s.max_column + 1)]
                    if any(v in ("kannada", "math", "maths", "english") for v in rvals):
                        subject_row = rr
                        break
                break
        if teacher_row and subject_row:
            # Map each column to nearest subject header on its left.
            current_subject = None
            subject_at_col: dict[int, str | None] = {}
            for c in range(1, ws_s.max_column + 1):
                header = clean(ws_s.cell(subject_row, c).value).lower()
                if header in SUBJECT_SHEETS:
                    current_subject = SUBJECT_SHEETS[header]
                subject_at_col[c] = current_subject
            group_start = teacher_row + 1
            for c in range(1, ws_s.max_column + 1):
                teacher = clean(ws_s.cell(teacher_row, c).value)
                next_header = clean(ws_s.cell(teacher_row, c + 1).value).lower()
                subject = subject_at_col.get(c)
                if not teacher or next_header != "actual grade" or not subject:
                    continue
                # A section block: teacher name in col c, student names below in c; actual grade in c+1.
                group_label = clean(ws_s.cell(group_start, c).value)
                section_students: list[str] = []
                for rr in range(group_start + 1, ws_s.max_row + 1):
                    sname = clean(ws_s.cell(rr, c).value)
                    if not sname:
                        continue
                    matched = next(
                        (rec for rec in records if rec["displayName"].lower() == sname.lower()),
                        None,
                    )
                    if matched:
                        section_students.append(matched["uid"])
                    elif sname.lower() not in ("", "pre level"):
                        notes.append(
                            {
                                "level": "warning",
                                "entity": f"{SUBJECT_LABELS[subject]} section · {teacher}",
                                "message": f'Section name "{sname}" does not match a student in All Children.',
                            }
                        )
                if not section_students:
                    continue
                if teacher not in teachers:
                    teachers[teacher] = f"SH-EDU-{len(teachers) + 1:03d}"
                centre = centre_from_name(clean(ws_s.cell(1, 1).value) or "Shankara")
                codes = sorted(
                    {rec["assignedSkills"][subject] for rec in records if rec["uid"] in section_students}
                )
                section = {
                    "id": f"{centre['id']}-{academic_year}-{subject}-{slugify(teacher)}-{slugify(group_label or codes[0] if len(codes) == 1 else group_label)}",
                    "centreId": centre["id"],
                    "centreName": centre["name"],
                    "academicYear": academic_year,
                    "subject": subject,
                    "subjectLabel": SUBJECT_LABELS[subject],
                    "label": group_label,
                    "baselineSkill": codes[0] if len(codes) == 1 else group_label,
                    "educatorId": teachers[teacher],
                    "educatorName": teacher,
                    "studentUids": section_students,
                }
                sections.append(section)
    if not sections:
        notes.append(
            {
                "level": "warning",
                "entity": "Sections",
                "message": "No subject sections could be read from the Sections sheet.",
            }
        )

    # Build educators from section teachers.
    educators: list[dict[str, Any]] = []
    for teacher, educator_id in teachers.items():
        teacher_sections = [s for s in sections if s["educatorId"] == educator_id]
        if not teacher_sections:
            continue
        subjects = [s for s in SUBJECT_ORDER if any(sec["subject"] == s for sec in teacher_sections)]
        by_student: dict[str, list[str]] = {}
        for sec in teacher_sections:
            for uid in sec["studentUids"]:
                by_student.setdefault(uid, []).append(
                    f"{sec['subjectLabel']} ({sec['label'] or sec['baselineSkill']})"
                )
        focus = "; ".join(
            f"{sec['subjectLabel']} · {sec['label'] or sec['baselineSkill']}"
            for sec in teacher_sections
        )
        educator_centre = centre_from_name(teacher_sections[0]["centreName"])
        educators.append(
            {
                "educatorId": educator_id,
                "displayName": teacher,
                "recordType": "imported",
                "centreId": educator_centre["id"],
                "centreName": educator_centre["name"],
                "joinedOn": "",
                "academicYears": [academic_year],
                "subjectIds": subjects,
                "phoneNumbers": [],
                "qualifications": "Not recorded — section sheet only",
                "priorExperience": "Not recorded — section sheet only",
                "languages": [],
                "background": "Imported from the Shankara Sections sheet. Full profile details have not been supplied yet.",
                "teachingApproach": "Not recorded yet.",
                "teachingMethods": [],
                "currentFocus": focus or "Not recorded",
                "caseload": [
                    {"studentUid": uid, "focus": "; ".join(parts)}
                    for uid, parts in by_student.items()
                ],
            }
        )

    return {
        "errors": errors,
        "notes": notes,
        "records": records,
        "sections": sections,
        "educators": educators,
        "centre": centre_from_name(next(iter(centre_counts))) if centre_counts else None,
        "centres": list({centre_from_name(c)["id"]: centre_from_name(c) for c in centre_counts}.values()),
        "counts": {
            "records": len(records),
            "sections": len(sections),
            "educators": len(educators),
            "centres": centre_counts,
        },
    }


# ── Quarterly Academic Report parser ─────────────────────────────────


def parse_quarter_report(
    file_bytes: bytes,
    filename: str,
    academic_year: str,
    quarter: int | None,
    centre_id: str | None,
    known_centres: list[dict[str, Any]] | None = None,
) -> dict[str, Any]:
    errors: list[str] = []
    notes: list[dict[str, Any]] = []
    wb = openpyxl.load_workbook(io.BytesIO(file_bytes), data_only=True)
    if quarter is None:
        quarter = detect_quarter_from_filename(filename)
    if quarter not in (1, 2, 3, 4):
        errors.append(
            'Could not detect the quarter from the filename. Choose Quarter 1–4 explicitly.'
        )
    centre = None
    if centre_id:
        centre = resolve_centre(centre_id, known_centres)
    else:
        centre = detect_centre_from_filename(filename, known_centres)
    if not centre:
        errors.append(
            'Could not detect the centre from the filename. Choose the centre explicitly.'
        )
    rows: list[dict[str, Any]] = []
    for sheet_name in wb.sheetnames:
        subject = SUBJECT_SHEETS.get(sheet_name.strip().lower())
        if not subject:
            continue
        ws = wb[sheet_name]
        header_row = None
        for r in range(1, 8):
            vals = [clean(ws.cell(r, c).value).lower() for c in range(1, ws.max_column + 1)]
            if "student name" in vals:
                header_row = r
                break
        if header_row is None:
            errors.append(f'{sheet_name} sheet: could not find the Student Name header row.')
            continue
        col: dict[str, int] = {}
        for c in range(1, ws.max_column + 1):
            label = clean(ws.cell(header_row, c).value).lower()
            if label and label not in col:
                col[label] = c
        required = ["student name", "actual grade", "start skill grade & stage", "tested skill grade & stage", "performance %", "remarks"]
        missing = [x for x in required if x not in col]
        if missing:
            errors.append(f"{sheet_name} sheet: missing columns {', '.join(missing)}.")
            continue
        for r in range(header_row + 1, ws.max_row + 1):
            name = clean(ws.cell(r, col["student name"]).value)
            if not name:
                continue
            label = f"{sheet_name} row {r}"
            actual_raw = ws.cell(r, col["actual grade"]).value
            try:
                actual_grade = int(actual_raw)
            except (TypeError, ValueError):
                errors.append(f'{label} ({name}): Actual Grade "{clean(actual_raw)}" is invalid.')
                continue
            start_skill, start_err = clean_skill_code(ws.cell(r, col["start skill grade & stage"]).value)
            tested_skill, tested_err = clean_skill_code(
                ws.cell(r, col["tested skill grade & stage"]).value
            )
            if start_err:
                errors.append(f"{label} ({name}): Start {start_err}")
            if tested_err:
                errors.append(f"{label} ({name}): Tested {tested_err}")
            if start_err or tested_err or not start_skill or not tested_skill:
                continue
            perf, is_absent, perf_note = parse_performance(ws.cell(r, col["performance %"]).value)
            if perf_note:
                notes.append(
                    {
                        "level": "warning",
                        "entity": f"{name} · {SUBJECT_LABELS[subject]}",
                        "message": perf_note,
                    }
                )
            remarks_raw = ws.cell(r, col["remarks"]).value
            remarks = normalize_text(remarks_raw)
            rows.append(
                {
                    "sheet": sheet_name,
                    "studentName": name,
                    "actualGrade": actual_grade,
                    "startSkill": start_skill,
                    "testedSkill": tested_skill,
                    "performancePercent": perf,
                    "isAbsent": is_absent,
                    "remarks": remarks,
                    "subject": subject,
                    "row": r,
                    "rowOrder": r,
                }
            )
    return {
        "errors": errors,
        "notes": notes,
        "rows": rows,
        "centre": centre,
        "quarter": quarter,
        "academicYear": academic_year,
        "counts": {
            "rows": len(rows),
            "subjects": sorted({r["subject"] for r in rows}),
            "absent": sum(1 for r in rows if r["isAbsent"]),
        },
    }


# ── Preview / apply logic ────────────────────────────────────────────


def age_at_date(dob: str, at_date: str) -> int | None:
    try:
        d = dt.date.fromisoformat(dob)
        ref = dt.date.fromisoformat(at_date)
    except ValueError:
        return None
    return ref.year - d.year - ((ref.month, ref.day) < (d.month, d.day))


def build_children_preview(dataset: dict[str, Any], parsed: dict[str, Any], academic_year: str) -> dict[str, Any]:
    errors = list(parsed["errors"])
    changes: list[dict[str, Any]] = []
    notes = list(parsed["notes"])
    if errors:
        return {
            "kind": "children-details",
            "ok": False,
            "errors": errors,
            "warnings": notes,
            "changes": [],
            "summary": {},
            "assessment": {"level": "error", "summary": "The workbook has errors and was not imported."},
        }
    centre = parsed.get("centre")
    if not centre:
        return {
            "kind": "children-details",
            "ok": False,
            "errors": ["No centre could be read from the workbook."],
            "warnings": notes,
            "changes": [],
            "summary": {},
            "assessment": {"level": "error", "summary": "No centre found."},
        }
    centre_id = centre["id"]
    existing_students = [s for s in dataset["students"] if s.get("centreId") == centre_id]
    existing_sections = [s for s in dataset["sections"] if s.get("centreId") == centre_id]
    existing_educators = [e for e in dataset["educators"] if e.get("centreId") == centre_id]
    existing_by_uid = {s["uid"]: s for s in existing_students}
    incoming_by_uid = {s["uid"]: s for s in parsed["records"]}

    added = [uid for uid in incoming_by_uid if uid not in existing_by_uid]
    removed = [uid for uid in existing_by_uid if uid not in incoming_by_uid]
    updated = 0
    unchanged = 0
    for uid, rec in incoming_by_uid.items():
        old = existing_by_uid.get(uid)
        if not old:
            continue
        field_changes = 0
        for field in ("displayName", "dateOfBirth", "gender", "dateEnrolled", "exitDate", "actualGrade"):
            if old.get(field) != rec.get(field):
                field_changes += 1
                level = "info"
                if field == "dateOfBirth":
                    level = "warning"
                if field == "actualGrade":
                    try:
                        diff = abs(int(rec["actualGrade"]) - int(old.get("actualGrade") or 0))
                    except (TypeError, ValueError):
                        diff = 0
                    level = "drastic" if diff > 1 else "warning"
                changes.append(
                    change(level, f"{rec['displayName']} ({uid})", f"{field} changed", old.get(field), rec.get(field))
                )
        old_skills = old.get("assignedSkills") or {}
        new_skills = rec.get("assignedSkills") or {}
        for subject in SUBJECT_ORDER:
            if old_skills.get(subject) != new_skills.get(subject):
                field_changes += 1
                before_idx = skill_stage_index(subject, old_skills.get(subject, "")) if old_skills.get(subject) else None
                after_idx = skill_stage_index(subject, new_skills.get(subject, "")) if new_skills.get(subject) else None
                delta = (after_idx - before_idx) if before_idx is not None and after_idx is not None else None
                level = "warning"
                if delta is not None and abs(delta) >= 3:
                    level = "drastic"
                changes.append(
                    change(
                        level,
                        f"{rec['displayName']} ({uid})",
                        f"{SUBJECT_LABELS[subject]} baseline Skill Grade & Stage changed",
                        old_skills.get(subject),
                        new_skills.get(subject),
                    )
                )
        if field_changes:
            updated += 1
        else:
            unchanged += 1

    for uid in added:
        rec = incoming_by_uid[uid]
        changes.append(
            change(
                "info",
                f"{rec['displayName']} ({uid})",
                f"New student added · Actual Grade {rec['actualGrade']} · baseline K {rec['assignedSkills']['kannada']} / M {rec['assignedSkills']['maths']} / E {rec['assignedSkills']['english']}",
            )
        )
    for uid in removed:
        rec = existing_by_uid[uid]
        changes.append(
            change("drastic", f"{rec['displayName']} ({uid})", "Existing student is missing from the new roster and will be removed from the active centre dataset.")
        )

    # Data-quality observations (never alter the values).
    for rec in parsed["records"]:
        if rec.get("dateOfBirth"):
            ref = f"{int(academic_year[:4])}-06-01"
            age = age_at_date(rec["dateOfBirth"], ref)
            expected_min = max(3, rec["actualGrade"] + 4)
            expected_max = rec["actualGrade"] + 9
            if age is not None and (age < expected_min or age > expected_max):
                notes.append(
                    {
                        "level": "warning",
                        "entity": f"{rec['displayName']} ({rec['uid']})",
                        "message": f"Date of birth {rec['dateOfBirth']} makes the child about {age} year(s) old on {ref}, which looks unusual for Actual Grade {rec['actualGrade']}. The reported value will be kept as supplied; please verify with the source sheet.",
                    }
                )
        if rec.get("exitDate") and rec.get("dateEnrolled") and rec["exitDate"] < rec["dateEnrolled"]:
            notes.append(
                {
                    "level": "warning",
                    "entity": f"{rec['displayName']} ({rec['uid']})",
                    "message": f"Exit date {rec['exitDate']} is before the enrolment date {rec['dateEnrolled']}. Kept as supplied.",
                }
            )

    # Sections / educator comparison summary.
    old_sec_ids = {s["id"] for s in existing_sections}
    new_sec_ids = {s["id"] for s in parsed["sections"]}
    sections_added = len(new_sec_ids - old_sec_ids)
    sections_removed = len(old_sec_ids - new_sec_ids)
    if sections_added:
        changes.append(change("info", "Sections", f"{sections_added} section(s) will be created/updated."))
    if sections_removed:
        changes.append(change("warning", "Sections", f"{sections_removed} old section(s) will be removed."))
    teachers = sorted({s["educatorName"] for s in parsed["sections"]})
    if teachers:
        changes.append(change("info", "Skill Educators", f"Section sheet assigns: {', '.join(teachers)} (one Skills Educator per section)."))

    # Drastic overall change detection for a replacement roster.
    drastic_count = sum(1 for c in changes if c["level"] == "drastic")
    warning_count = len(notes) + sum(1 for c in changes if c["level"] == "warning")
    assessment_level = "drastic" if drastic_count else ("attention" if warning_count else "good")
    if existing_students and removed and len(removed) >= max(2, len(existing_students) * 0.5):
        assessment_level = "drastic"
        notes.append(
            {
                "level": "drastic",
                "entity": "Roster",
                "message": f"{len(removed)} of {len(existing_students)} existing student(s) are absent from this workbook. Check that this is the right centre and the right sheet before importing.",
            }
        )
    summary = {
        "centre": centre["name"],
        "academicYear": academic_year,
        "incomingStudents": len(parsed["records"]),
        "incomingSections": len(parsed["sections"]),
        "incomingEducators": len(parsed["educators"]),
        "added": len(added),
        "updated": updated,
        "unchanged": unchanged,
        "removed": len(removed),
        "sectionsAdded": sections_added,
        "sectionsRemoved": sections_removed,
        "fieldChanges": sum(1 for c in changes if "changed" in c["message"]),
        "drastic": drastic_count + sum(1 for n in notes if n.get("level") == "drastic"),
        "warnings": warning_count,
    }
    return {
        "kind": "children-details",
        "ok": True,
        "filename": "",
        "centre": centre,
        "academicYear": academic_year,
        "summary": summary,
        "changes": changes,
        "warnings": notes,
        "errors": [],
        "assessment": {
            "level": assessment_level,
            "summary": (
                "Large or unexpected changes detected — review the red items carefully before importing."
                if assessment_level == "drastic"
                else "Some items need a check before importing."
                if assessment_level == "attention"
                else "All checks passed — this looks consistent with the supplied roster."
            ),
        },
    }


def build_report_preview(
    dataset: dict[str, Any],
    parsed: dict[str, Any],
    filename: str,
    academic_year: str,
    quarter: int,
    centre: dict[str, Any],
) -> dict[str, Any]:
    errors = list(parsed["errors"])
    notes = list(parsed["notes"])
    if errors:
        return {
            "kind": "quarter-report",
            "ok": False,
            "errors": errors,
            "warnings": notes,
            "changes": [],
            "summary": {},
            "assessment": {"level": "error", "summary": "The report has errors and was not imported."},
        }
    students = {s["displayName"].strip().lower(): s for s in dataset["students"] if s.get("centreId") == centre["id"]}
    students_by_uid = {s["uid"]: s for s in dataset["students"] if s.get("centreId") == centre["id"]}
    existing_reports = {
        (r["studentUid"], r["subject"]): r
        for r in dataset["reports"]
        if r.get("centreId") == centre["id"]
        and r.get("academicYear") == academic_year
        and r.get("quarter") == quarter
    }
    prior_reports: dict[tuple[str, str], dict[str, Any]] = {}
    for existing in dataset["reports"]:
        if (
            existing.get("centreId") == centre["id"]
            and existing.get("academicYear") == academic_year
            and int(existing.get("quarter", 0)) < quarter
        ):
            key = (existing["studentUid"], existing["subject"])
            current = prior_reports.get(key)
            if current is None or int(existing.get("quarter", 0)) > int(current.get("quarter", 0)):
                prior_reports[key] = existing
    sections = [
        s for s in dataset["sections"] if s.get("centreId") == centre["id"] and s.get("academicYear") == academic_year
    ]
    centre_label = centre.get("shortName") or centre.get("name") or "centre"
    changes: list[dict[str, Any]] = []
    records: list[dict[str, Any]] = []
    seen_rows: set[tuple[str, str]] = set()
    new_count = updated_count = unchanged_count = 0
    matched_uids: set[str] = set()
    for row in parsed["rows"]:
        name_key = row["studentName"].strip().lower()
        student = students.get(name_key)
        if not student:
            errors.append(
                f'{row["sheet"]} row {row["row"]}: student "{row["studentName"]}" is not in the {centre_label} roster. Import/update Children Details first.'
            )
            continue
        uid = student["uid"]
        subject = row["subject"]
        key = (uid, subject)
        if key in seen_rows:
            errors.append(f'{row["sheet"]}: duplicate row for {row["studentName"]} ({SUBJECT_LABELS[subject]}).')
            continue
        seen_rows.add(key)
        matched_uids.add(uid)
        section = next(
            (
                s
                for s in sections
                if s.get("subject") == subject and uid in s.get("studentUids", [])
            ),
            None,
        )
        report = {
            "id": f"{centre['id']}-{academic_year}-q{quarter}-{subject}-{uid}",
            "studentUid": uid,
            "studentName": student["displayName"],
            "centreId": centre["id"],
            "centreName": centre["name"],
            "academicYear": academic_year,
            "quarter": quarter,
            "subject": subject,
            "actualGrade": row["actualGrade"],
            "startSkill": row["startSkill"],
            "testedSkill": row["testedSkill"],
            "performancePercent": row["performancePercent"],
            "isAbsent": row["isAbsent"],
            "remarks": row["remarks"],
            "rowOrder": row.get("rowOrder", row.get("row", 0)),
            "sectionId": section["id"] if section else None,
            "educatorId": section["educatorId"] if section else None,
            "educatorName": section["educatorName"] if section else None,
            "sourceFile": filename,
        }
        records.append(report)

        # Compare with existing same-quarter report.
        old = existing_reports.get(key)
        row_changed = False
        if old is None:
            row_changed = True
            new_count += 1
            changes.append(
                change(
                    "info",
                    f"{student['displayName']} · {SUBJECT_LABELS[subject]}",
                    f"New Q{quarter} report row · Q{quarter} tested {report['testedSkill']} · "
                    + ("Absent" if report["isAbsent"] else f"{report['performancePercent']}%"),
                )
            )
        else:
            diffs = []
            for field in ("actualGrade", "startSkill", "testedSkill", "performancePercent", "isAbsent", "remarks"):
                if old.get(field) != report.get(field):
                    diffs.append(field)
            if diffs:
                row_changed = True
                updated_count += 1
                changes.append(
                    change(
                        "warning",
                        f"{student['displayName']} · {SUBJECT_LABELS[subject]}",
                        f"Existing Q{quarter} report will be updated: {', '.join(diffs)} changed.",
                    )
                )
            else:
                unchanged_count += 1

        # Cross-checks against roster / prior quarter (notes only, never changed).
        entity = f"{student['displayName']} · {SUBJECT_LABELS[subject]}"
        baseline = (student.get("assignedSkills") or {}).get(subject)
        if baseline and row["startSkill"] != baseline:
            notes.append(
                {
                    "level": "warning",
                    "entity": entity,
                    "message": f"Start Skill Grade & Stage ({row['startSkill']}) differs from the baseline in Children Details ({baseline}). Report value will be kept as supplied.",
                }
            )
        if student.get("actualGrade") and row["actualGrade"] != student["actualGrade"]:
            notes.append(
                {
                    "level": "warning",
                    "entity": entity,
                    "message": f"Actual Grade ({row['actualGrade']}) differs from Children Details ({student['actualGrade']}). Report value will be kept as supplied.",
                }
            )
        start_idx = skill_stage_index(subject, row["startSkill"])
        tested_idx = skill_stage_index(subject, row["testedSkill"])
        if start_idx is not None and tested_idx is not None:
            delta = tested_idx - start_idx
            if delta < 0:
                changes.append(
                    change(
                        "drastic",
                        entity,
                        f"Tested Skill Grade & Stage ({row['testedSkill']}) is LOWER than Start ({row['startSkill']}). Please verify this row.",
                    )
                )
            elif delta >= 5:
                if row_changed:
                    changes.append(
                        change(
                            "drastic",
                            entity,
                            f"Unusually large skill jump: {row['startSkill']} ? {row['testedSkill']} (+{delta} stages). Please verify this row.",
                        )
                    )
                else:
                    notes.append(
                        {
                            "level": "warning",
                            "entity": entity,
                            "message": f"Already recorded row has an unusually large skill jump: {row['startSkill']} ? {row['testedSkill']} (+{delta} stages). Kept exactly as reported.",
                        }
                    )
            elif delta >= 3:
                notes.append(
                    {
                        "level": "warning",
                        "entity": entity,
                        "message": f"Large progression: {row['startSkill']} → {row['testedSkill']} (+{delta} stages).",
                    }
                )
        if row["isAbsent"] and start_idx is not None and tested_idx is not None and tested_idx != start_idx:
            notes.append(
                {
                    "level": "warning",
                    "entity": entity,
                    "message": f"Marked Absent, but Tested Skill Grade & Stage ({row['testedSkill']}) differs from Start ({row['startSkill']}). Kept exactly as reported.",
                }
            )
        prior = prior_reports.get(key)
        if prior:
            prior_absent = bool(prior.get("isAbsent"))
            if row["isAbsent"] and not prior_absent:
                if row_changed:
                    changes.append(
                        change(
                            "drastic",
                            entity,
                            f"Student was present in Q{prior.get('quarter')} and is now marked Absent in Q{quarter}.",
                        )
                    )
                else:
                    notes.append(
                        {
                            "level": "warning",
                            "entity": entity,
                            "message": f"Already recorded as Absent in Q{quarter}; student was present in Q{prior.get('quarter')}.",
                        }
                    )
            elif (
                not row["isAbsent"]
                and not prior_absent
                and isinstance(row["performancePercent"], (int, float))
                and isinstance(prior.get("performancePercent"), (int, float))
            ):
                diff = round(row["performancePercent"] - prior["performancePercent"], 1)
                if abs(diff) >= 35:
                    if row_changed:
                        changes.append(
                            change(
                                "drastic",
                                entity,
                                f"Large performance change: {prior['performancePercent']}% in Q{prior.get('quarter')} ? {row['performancePercent']}% in Q{quarter} ({diff:+g} points).",
                            )
                        )
                    else:
                        notes.append(
                            {
                                "level": "warning",
                                "entity": entity,
                                "message": f"Already recorded large performance change: {prior['performancePercent']}% in Q{prior.get('quarter')} ? {row['performancePercent']}% in Q{quarter} ({diff:+g} points). Kept exactly as reported.",
                            }
                        )
                elif abs(diff) >= 20:
                    notes.append(
                        {
                            "level": "warning",
                            "entity": entity,
                            "message": f"Notable performance change: {prior['performancePercent']}% → {row['performancePercent']}% ({diff:+g} points).",
                        }
                    )
            if prior.get("testedSkill") and prior.get("testedSkill") != row["startSkill"]:
                notes.append(
                    {
                        "level": "info",
                        "entity": entity,
                        "message": f"Q{quarter} Start ({row['startSkill']}) differs from Q{prior.get('quarter')} Tested ({prior.get('testedSkill')}); Start is treated as the annual baseline, matching the legend.",
                    }
                )
    if errors:
        return {
            "kind": "quarter-report",
            "ok": False,
            "errors": errors,
            "warnings": notes,
            "changes": changes,
            "summary": {},
            "assessment": {"level": "error", "summary": "The report has errors and was not imported."},
        }

    # Missing students from centre roster (active/any with baseline).
    roster_students = [s for s in dataset["students"] if s.get("centreId") == centre["id"]]
    missing = [s for s in roster_students if s["uid"] not in matched_uids]
    for student in missing:
        notes.append(
            {
                "level": "warning",
                "entity": student["displayName"],
                "message": f"{student['displayName']} ({student['uid']}) is in the centre roster but has no row in this report.",
            }
        )
    if not parsed["rows"]:
        errors.append("No student rows were found in the report.")
        return {
            "kind": "quarter-report",
            "ok": False,
            "errors": errors,
            "warnings": notes,
            "changes": changes,
            "summary": {},
            "assessment": {"level": "error", "summary": "The report has errors and was not imported."},
        }

    centre_students = len(roster_students)
    expected_rows = centre_students * 3
    if centre_students and abs(len(parsed["rows"]) - expected_rows) > 0:
        notes.append(
            {
                "level": "warning",
                "entity": "Report coverage",
                "message": f"Report has {len(parsed['rows'])} subject rows; expected {expected_rows} for {centre_students} students × 3 subjects.",
            }
        )

    drastic_count = sum(1 for c in changes if c["level"] == "drastic")
    warning_count = len(notes) + sum(1 for c in changes if c["level"] == "warning")
    assessment_level = "drastic" if drastic_count else ("attention" if warning_count else "good")
    summary = {
        "centre": centre["name"],
        "academicYear": academic_year,
        "quarter": quarter,
        "students": len(matched_uids),
        "subjects": len({r["subject"] for r in records}),
        "rows": len(records),
        "absent": sum(1 for r in records if r["isAbsent"]),
        "added": new_count,
        "updated": updated_count,
        "unchanged": unchanged_count,
        "drastic": drastic_count,
        "warnings": warning_count,
    }
    return {
        "kind": "quarter-report",
        "ok": True,
        "filename": filename,
        "centre": centre,
        "academicYear": academic_year,
        "quarter": quarter,
        "summary": summary,
        "changes": changes,
        "warnings": notes,
        "errors": [],
        "records": records,
        "assessment": {
            "level": assessment_level,
            "summary": (
                "Large or unexpected changes detected — review the red items carefully before importing."
                if assessment_level == "drastic"
                else "Some items need a check before importing."
                if assessment_level == "attention"
                else "All checks passed — this looks consistent with the existing roster and prior reports."
            ),
        },
    }


def preview_import(
    kind: str,
    file_bytes: bytes,
    filename: str,
    academic_year: str,
    quarter: int | None = None,
    centre_id: str | None = None,
) -> dict[str, Any]:
    if not ACADEMIC_YEAR_RE.match(academic_year):
        return {
            "kind": kind,
            "ok": False,
            "errors": ["Academic year must use the form 2026-27."],
            "warnings": [],
            "changes": [],
            "summary": {},
            "assessment": {"level": "error", "summary": "Invalid academic year."},
        }
    conn = ensure_db()
    try:
        dataset = read_dataset(conn)
    finally:
        conn.close()
    if kind == "children-details":
        parsed = parse_children_details(file_bytes, academic_year)
        preview = build_children_preview(dataset, parsed, academic_year)
        preview["filename"] = filename
        preview["_parsed"] = parsed
        return preview
    if kind == "quarter-report":
        parsed = parse_quarter_report(
            file_bytes, filename, academic_year, quarter, centre_id, dataset["centres"]
        )
        centre = parsed.get("centre") or {"id": centre_id or "", "name": centre_id or ""}
        preview = build_report_preview(
            dataset, parsed, filename, academic_year, parsed.get("quarter") or 1, centre
        )
        preview["_parsed"] = parsed
        return preview
    raise ValueError(f"Unknown import kind: {kind}")


def apply_import(
    kind: str,
    file_bytes: bytes,
    filename: str,
    academic_year: str,
    quarter: int | None = None,
    centre_id: str | None = None,
) -> dict[str, Any]:
    preview = preview_import(kind, file_bytes, filename, academic_year, quarter, centre_id)
    public_preview = {k: v for k, v in preview.items() if not k.startswith("_")}
    if not preview.get("ok"):
        return public_preview
    parsed = preview["_parsed"]
    conn = ensure_db()
    try:
        dataset = read_dataset(conn)
        if kind == "children-details":
            centre = parsed["centre"]
            centre_id = centre["id"]
            # Replace centre dataset (remove duplicate/old backend rows for this centre).
            dataset["students"] = [
                s for s in dataset["students"] if s.get("centreId") != centre_id
            ] + parsed["records"]
            dataset["sections"] = [
                s for s in dataset["sections"] if s.get("centreId") != centre_id
            ] + parsed["sections"]
            dataset["educators"] = [
                e for e in dataset["educators"] if e.get("centreId") != centre_id
            ] + parsed["educators"]
            # Replace/merge centre record
            centre_map = {c["id"]: c for c in dataset["centres"]}
            for c in parsed.get("centres", []):
                centre_map[c["id"]] = c
            dataset["centres"] = list(centre_map.values())
            # Ensure existing reports for these students don't reference stale sections; keep values intact.
            section_by_key = {
                (s["subject"], uid): s for s in parsed["sections"] for uid in s["studentUids"]
            }
            for report in dataset["reports"]:
                if report.get("centreId") == centre_id:
                    sec = section_by_key.get((report.get("subject"), report.get("studentUid")))
                    if sec:
                        report["sectionId"] = sec["id"]
                        report["educatorId"] = sec["educatorId"]
                        report["educatorName"] = sec["educatorName"]
            dataset["meta"].setdefault("centres", {})[centre_id] = {
                "academicYear": academic_year,
                "baselineImportedAt": now_iso(),
                "baselineFile": filename,
            }
        elif kind == "quarter-report":
            centre = parsed["centre"]
            centre_id = centre["id"]
            q = parsed["quarter"]
            incoming = parsed["_records"] if "_records" in parsed else None
            # Reconstruct records exactly as preview
            provisional = build_report_preview(
                dataset, parsed, filename, academic_year, q, centre
            )
            records = provisional.get("records", [])
            subjects_in_report = {r["subject"] for r in records}
            dataset["reports"] = [
                r
                for r in dataset["reports"]
                if not (
                    r.get("centreId") == centre_id
                    and r.get("academicYear") == academic_year
                    and int(r.get("quarter", 0)) == q
                    and r.get("subject") in subjects_in_report
                )
            ] + records
            # Ensure academic year / grade record exists in each matched student.
            by_uid = {s["uid"]: s for s in dataset["students"]}
            for rec in records:
                student = by_uid.get(rec["studentUid"])
                if not student:
                    continue
                records_list = student.setdefault("academicRecords", [])
                if not any(x.get("academicYear") == academic_year for x in records_list):
                    records_list.append(
                        {
                            "academicYear": academic_year,
                            "standard": rec["actualGrade"],
                            "subjects": {"kannada": None, "maths": None, "english": None},
                        }
                    )
                student["latestReportQuarter"] = max(
                    [int(r.get("quarter", 0)) for r in dataset["reports"] if r.get("studentUid") == student["uid"]]
                )
            # store centre if unknown
            if not any(c["id"] == centre_id for c in dataset["centres"]):
                dataset["centres"].append(centre)
            dataset["meta"].setdefault("reports", {}).setdefault(centre_id, {})[
                f"{academic_year}-q{q}"
            ] = {"filename": filename, "importedAt": now_iso()}
        dataset["updatedAt"] = now_iso()
        write_dataset(conn, dataset)
        conn.execute(
            "INSERT INTO import_log (imported_at, kind, filename, academic_year, quarter, centre_id, summary) VALUES (?,?,?,?,?,?,?)",
            (
                dataset["updatedAt"],
                kind,
                filename,
                academic_year,
                parsed.get("quarter"),
                (parsed.get("centre") or {}).get("id"),
                json.dumps(public_preview.get("summary", {}), ensure_ascii=False),
            ),
        )
        conn.commit()
    finally:
        conn.close()
    public_preview["applied"] = True
    return public_preview
