# Project SparkL Lens — Student, Skill Educator & Centre Records

A React 19 + TypeScript + Vite workspace for Project SparkL staff, backed locally by a private Python/SQLite service. It displays anonymized Shankara child records (fictional names, UIDs and dates of birth), subject sections, Skill Grade & Stage baselines and quarterly academic reports, alongside the remaining simulated demo centres.

> **Local prototype security.** The Python backend and SQLite database are local and private, not production infrastructure. Staff sign in with the shared password (`sparkl` by default; set `SPARKL_STAFF_PASSWORD` to change it). Real child records are kept server-side in `server/data/sparkl.sqlite` (excluded from git), never in the frontend bundle or browser storage. Before production, move to individual Google Workspace sign-in, hosted private storage, audit logging, consent/retention policies and India data-residency review.

## Run locally

Prerequisites: Node.js and Python 3 with `openpyxl` installed (`pip install openpyxl`).

```bash
cd datahub
npm install

# Terminal 1 — local private backend (http://127.0.0.1:8787, proxied by Vite at /api)
npm run backend

# Terminal 2 — frontend
npm run dev
```

Open **http://localhost:5180**. Sign in with password **`sparkl`** and choose **Authorised head** (to import workbooks) or **Skill Educator (staff)**.

The local database is created on first backend start. To seed it from the supplied workbooks, use **Import data** in the app as Authorised head, or run the parser directly:

```python
import sys; sys.path.insert(0, "server")
import importer
from pathlib import Path
importer.apply_import("children-details", Path("Shankara Children Details.xlsx").read_bytes(), "Shankara Children Details.xlsx", "2026-27")
importer.apply_import("quarter-report", Path("2. Shankara 1st Quarter Academic Report.xlsx").read_bytes(), "2. Shankara 1st Quarter Academic Report.xlsx", "2026-27", 1)
importer.apply_import("quarter-report", Path("2. Shankara 2nd Quarter Academic Report.xlsx").read_bytes(), "2. Shankara 2nd Quarter Academic Report.xlsx", "2026-27", 2)
```

The current local database was seeded with the 2026-27 academic year. The supplied filenames do not state an academic year; the uploader chooses it in **Import data**.

## NGO workbook imports (Authorised head only)

Two `.xlsx` importers are available:

1. **Children Details** — reads `All Children` and `Sections`.
   - Replaces the centre's roster from the workbook: UID, name, date of birth, gender, date enrolled in PS, exit date, centre, Actual Grade, and baseline Skill Grade & Stage for Kannada, Math and English.
   - Reads sections by subject/Skill Educator and creates the linked Skill Educator records.
   - **Mother Tongue is deliberately not copied or displayed.**
   - Dates stored as ambiguous text such as `16/6/16` are parsed day-first with a visible note; values are never silently guessed or corrected.
2. **Quarterly Academic Report** — reads the `Kannada`, `Math` and `English` sheets.
   - Stores Actual Grade, Start Skill Grade & Stage (annual baseline), Tested Skill Grade & Stage, Performance % or Absent, the full multiline remark, row order and the section/Skill Educator mapped from the Sections sheet.
   - Preserves report values and remarks exactly as supplied. Absent is stored separately from numeric 0%.

Every upload is **previewed before anything is saved**. The preview shows:

- an assessment level: **Looks good**, **Check**, **Drastic — review**, or **Blocked**;
- summary counts and the exact list of records/fields that will change;
- notes and discrepancies for the uploader (for example ambiguous dates, DOB/age mismatch, Start baseline or Actual Grade mismatch, Tested lower than Start, unusually large stage jumps, Absent rows whose Tested stage advanced, large performance changes, or removal of many roster students);
- confirmation is required before importing a preview with drastic flags.

Nothing is auto-corrected. In the supplied Shankara workbooks the importer flags, among other things, a DOB that makes a Grade 3 child about one year old, Q2 Absent rows whose Tested Skill Grade advanced, and a Q2 Kannada jump from `PL S1` to `G3 S1`.

Imported previews, applied changes and successful imports are logged in `import_log`; the Import page shows recent imports.

## Website behaviour

- **Student directory**: UID-first lookup, dynamic sample UIDs, filters for name, centre, academic year and Actual Grade. Shankara's duplicate simulated records are replaced by anonymized backend records (11 children with fictional names, UIDs and dates of birth).
- **Student profile (imported records)**: UID, Actual Grade, enrolment, DOB, gender and centre; Quarterly subject reports with academic-year and subject dropdowns; click any Q1-Q4 block in Attendance or Skill progress on a subject card to switch that quarter across all subjects; Remarks keeps independent academic-year, quarter and subject dropdowns. Each subject strip has Actual Grade at top right, a 0-100 total performance bar (gray for Absent/0, orange below 35%, green from 35%), a Q1-Q4 attendance bar (Present/Absent/Not reported as recorded in the report), and a tested stage per quarter aligned to Q1-Q4. A separate **Remarks** section with its own academic-year, quarter and subject dropdowns holds the complete subject remarks. The Observations section has been removed from student profiles.
- **Centre profile**: snapshot, subject sections by Skill Grade & Stage with member children, quarterly report table (quarter/subject switcher, NGO columns and row order, colour bands, long remarks), students by Actual Grade, Skill Educators and gallery.
- **Skill Educator profile**: imported staff (from the Sections sheet) get assigned-section cards and linked student caseloads; unsupplied fields are shown as not recorded.
- **Performance bands** from the NGO legend: `0 / Absent` gray, `1–35` orange, `36–69` yellow, `70–100` green. The app styles literal `Absent` in gray explicitly.
- **Skill Grade & Stage** is never recalculated from Performance %, and **Actual Grade** is never treated as a Skill Grade. Start Skill Grade & Stage is the annual baseline repeated on each quarter report.
- **Simulated demo records** for the other partner homes keep their older marks/tests/tracker sections; imported Shankara records do not use those legacy fields.

## Local backend and security

- `server/server.py` serves `/api/auth/sign-in`, `/api/auth/sign-out`, `/api/dataset`, `/api/import/preview`, `/api/import/apply` and `/api/health`.
- Passwords are checked on the server and exchanged for an opaque, expiring token. Tokens are stored hashed in SQLite. Import endpoints require the `head` role server-side.
- `server/importer.py` contains the workbook parsers, preview logic, discrepancy checks and apply logic.
- Real child data, the SQLite database and uploaded workbook contents are not stored in `src/`, `dist/` or browser storage. The built `dist/` bundle contains only code and the simulated demo dataset for other centres.
- `server/data/` and `server/__pycache__/` are git-ignored.

## Build

```bash
npm run build
```

Static build only; in local development/preview `/api` is proxied to the local Python backend (`vite.config.ts`). A future production deployment needs a hosted private backend at the same `/api` path (or `VITE_API_BASE`); the static bundle alone cannot serve the imported child dataset.

## Current limits

- Real data currently covers Shankara from the supplied three workbooks (academic year 2026-27 by import choice). Q1 and Q2 are loaded; Q3/Q4 and historical years are not supplied.
- Full structured rubric definitions for every grade/stage are not supplied; the workbooks only contain partial embedded rubric images. No rubric content is invented.
- The shared-password local backend is not production authentication. Google Workspace sign-in, server-side staff identities/audit logs, encryption, consent, retention and India data-residency review remain before production use.
- Gallery media remains demo/browser-local; no real child photos or videos are stored. The Observations section has been removed from student profiles.


## Netlify deployment (safe public demo)

`netlify.toml` at the repository root deploys `datahub/dist` and the serverless function `netlify/functions/api.mjs` to the `sparkl-lens` Netlify site. The function serves the same anonymized dataset as the local app (`netlify/functions/dataset.mjs`), with fictional student names, UIDs, dates of birth and educator names/IDs, so quarterly subject reports and remarks look the same on Netlify and locally. Workbook import endpoints return a clear "available only in the local private backend" message.

Identifiable workbook records are not uploaded to Netlify. A public demo-mode banner is shown automatically when the Netlify function returns `meta.demoMode = true`. To handle identifiable child data online, a proper private backend/database and the NGO's security, consent, retention and India data-residency requirements must be agreed first.
