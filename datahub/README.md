# SparkL Lens — Student Directory, Profile, Attendance & Learning Records

An offline-ready web prototype for an **authorised staff user** to find a simulated student by name or UID, filter by centre, open a profile, and follow one student-record journey through:

- **Directory and profile** — student directory and multi-year profile.
- **Attendance, learning levels and observations** — monthly and yearly attendance, starting/ending learning levels, periodic assessment results and structured educator observations.

This app lives in `datahub/`. The earlier assessment app remains untouched at the repository root.

> **All student records are simulated.** No real child names, photographs, videos, contact details or identifying information are used. The “Authorised staff view” badge marks the intended audience; authentication is not implemented in this prototype and is listed as a remaining limitation.

---

## Screens

### Directory, profile and data notes

<p align="center">
  <img src="docs/screens/directory.png" alt="SparkL Lens student directory with name or UID search, centre filter and simulated student rows" width="920" />
</p>

| | |
|:---:|:---:|
| <img src="docs/screens/profile.png" alt="Simulated student profile grouped by academic year with skill-grade subject levels" width="440" /> | <img src="docs/screens/profile-missing.png" alt="Profile showing a missing subject record clearly marked" width="440" /> |
| <img src="docs/screens/directory-filtered.png" alt="Directory filtered by centre and name search" width="440" /> | <img src="docs/screens/data-notes.png" alt="Data notes page listing fields, assumptions and limitations" width="440" /> |

### Attendance, learning levels and observations

| | |
|:---:|:---:|
| <img src="docs/screens/attendance.png" alt="Yearly attendance view with monthly totals and attended/missed legend" width="440" /> | <img src="docs/screens/attendance-month.png" alt="Monthly attendance view with session dates and statuses" width="440" /> |
| <img src="docs/screens/learning-progress.png" alt="Starting and ending learning levels and periodic assessment results" width="440" /> | <img src="docs/screens/observations.png" alt="Structured educator observations form and saved observation list" width="440" /> |

<p align="center">
  <img src="docs/screens/directory-mobile.png" alt="Student directory on a phone" width="230" />
  <img src="docs/screens/profile-mobile.png" alt="Student profile on a phone" width="230" />
</p>

---

## What it does

### Directory and profile

- **Student directory** (`#/students`)
  - Live search by **name or UID** (partial and case-insensitive matches work).
  - **Centre selector** built from the centres represented in the simulated records.
  - Search and centre filter combine with AND logic; clearing the centre filter restores the matching records and **Clear filters** resets both controls.
  - Filters and search are kept in the URL (`#/students?q=…&centre=…`) so Back from a profile restores the directory view.
- **Student profile** (`#/students/<UID>`)
  - Chosen personal fields: simulated name, UID, centre, current standard, home language and record type label.
  - Academic-year skill-grade cards for **2025–26, 2024–25 and 2023–24**, shown above the attendance and learning views.
  - Back button returns to the filtered directory results when opened from a search/filter.
  - In-page jump navigation connects **Academic years → Attendance → Learning & assessments → Observations**.

### Attendance, learning levels and observations

- **Attendance — monthly and yearly views** (`#attendance` on a student profile)
  - Select an **academic year** (June–April) and switch between **Year view** and **Month view**.
  - Year view shows recorded sessions, attended, missed and attendance rate, a monthly breakdown for all months in the academic year, and a clear total row.
  - Month view shows the selected month name and year, monthly totals, the session-date list and an **Attended** or **Missed** status pill on every row.
  - Months with no entries show **“No entries recorded”**; a month or year with no entries shows a helpful empty state and never a fake 0% attendance result.
  - For a record with no attendance in the selected year, a button switches to another year that has entries when available.
- **Learning progress and periodic assessments** (`#learning-progress`)
  - Select an **academic year**; the school standard is shown separately as context only, never as a learning level.
  - **Starting and ending levels** are shown explicitly for **Kannada, English and Maths**, with level number, level name and recorded date. Missing levels show “No record”.
  - **Periodic assessment results** are grouped by period (**Period 1, Period 2, Period 3**) with the assessment date, sample date window and stored per-subject results. A missing subject result shows “No record for this period”.
  - Starting/ending levels and periodic results are presented in separate subsections — the prototype does **not** calculate one from the other.
  - A visible note marks level names and period labels as **placeholders pending SparkL confirmation**.
- **Structured educator observations** (`#observations`)
  - A form with **Category** (all six brief categories), **Date** and **Observation note**.
  - Categories: **General development, Behaviour, Memory, Language proficiency, Comprehension, Conceptual understanding**.
  - Validation rejects an empty note or future date; after saving, the new entry appears immediately in the record with its category, date, note and an **Added in this browser** label.
  - Saved observations are stored locally in this browser (`localStorage`) per simulated student and persist after reload. Sample observations from the JSON remain labelled **Sample observation**.
  - No author names, student names in notes, photographs or sensitive case details are requested; the form includes a plain-language reminder.
- **Data notes** (`#/about`)
  - Simulated-data notice, source notes, full field list, skill-grade ladders, attendance, learning and observation assumptions, observation categories and remaining limitations.

---

## Simulated data and chosen fields

The single source of truth is [`src/data/students.json`](src/data/students.json) (`schemaVersion: "2.0"`). It contains the field list, skill-grade ladders, assumption notes and:

- **12 simulated students** across **6 Need Base India centres** in Bengaluru (2 per centre).
- **3 academic years** on record: **2025–26, 2024–25 and 2023–24** (32 academic-year records in total).
- **Attendance:** 256 simulated session entries across selected students and academic years, with `attended` and `missed` statuses grouped by calendar month and academic year (June–April).
- **Learning progress:** 11 students have an explicit 2025–26 progress record with starting/ending levels for Kannada, English and Maths and three periodic assessment entries.
- **Observations:** 16 sample observations covering all six brief categories, tied to dates and simulated student records.

### Deliberate missing-data examples

- **Deepa Nair (SPK-FB-002)** — no attendance entries, no learning-progress record and no sample observations; opening her profile shows helpful empty states for all three sections.
- **Imran Pasha (SPK-SK-002)** — attendance is recorded only for 2024–25; the default 2025–26 year shows a friendly empty state with a button to view 2024–25.
- **Sagar Kumar (SPK-CH-002)** — no Kannada starting/ending level or periodic result, shown as “No record”.
- **Rohan Verma (SPK-SN-002)** — Period 2 English result is missing; other periods show the recorded result.
- **Naveen Patil (SPK-LU-002)** — Period 3 Maths result is missing.
- **Kiran Gowda (SPK-SK-001)** and **Bhavana Shetty (SPK-RB-002)** — no sample observations, showing the observations empty state.
- Students new to the programme have no 2023–24 record; Earlier directory and academic-year missing-data cases remain intact.

### Attendance, learning and observation fields

| Group | Field | Purpose |
|---|---|---|
| Attendance | `attendanceSessions[]` | Session `date` and `status` (`attended` or `missed`); empty means not recorded, not absent |
| Learning | `learningProgress[]` | Per academic year: `startingLevels`, `endingLevels` and `periodicAssessments` |
| Learning | `startingLevels.<subject>`, `endingLevels.<subject>` | Stored `level`, `levelName`, `recordedOn`; `null` means no record |
| Assessment | `periodicAssessments[]` | `periodId`, placeholder `periodLabel`, `windowStart`, `windowEnd`, `assessedOn`, per-subject `results` |
| Observations | `observations[]` | `date`, one of six `category` ids, plain-language `note`, simulated `recordedBy` |
| Metadata | `observationCategories`, `task3Assumptions` | Category labels and recorded assumptions/placeholders |

**Not included:** photographs, videos, guardian names, phone numbers, addresses, date of birth and case notes.

Approved real SparkL student records, assessment materials and record formats were not provided for this prototype, so all student, attendance, learning, assessment and observation data are fictional. Centre names and areas follow the earlier public centre research; they are organisational facts, not child data.

---

## attendance, learning and observation assumptions and placeholders

These assumptions are also shown in the prototype and on **Data notes** (`#/about`):

1. **Attendance** — one entry per scheduled session with only `attended` or `missed` status. Monthly totals group by calendar month; yearly totals group by academic year (June–April). Months/years with no entries are shown as not recorded, never assumed absent. Partial attendance, late arrival and excused-absence codes were not provided, so they are not invented.
2. **Starting and ending levels** — stored explicit sample fields, not calculated. Level numbers and names follow the six-level ladder labels from the earlier SparkL Lens prototype and are marked as placeholders pending confirmation of current SparkL materials, terminology and capture rules.
3. **Periodic assessment periods** — **Period 1**, **Period 2** and **Period 3** are placeholder period labels with sample dates and windows. They are not presented as confirmed SparkL assessment periods, and results are not inferred from starting/ending levels or attendance.
4. **School standard is not a learning level** — the enrolled standard (Std 1–8) is shown only as school-grade context; the prototype never equates standard with a skill level or uses it to compute a grade.
5. **Observations** — category labels are exactly the six observation categories shown in the prototype. Sample notes are fictional, plain-language examples with no identifying or sensitive details. Observations added in the prototype are stored only in the browser’s `localStorage` under `sparkl-lens-task3-observations-v1`.
6. **Confirmation needed from SparkL/staff** — current ladder/level labels, the actual starting/ending level capture process, official periodic assessment period names and windows, attendance status definitions, and approved record formats.

---

## Skill-grade method

The prototype represents the earlier skill-grade ladder approach instead of replacing it with letter grades or percentages. These ladder labels are used as **clearly labelled placeholders** and no new skill-grade calculation is added:

| Level | Kannada | English | Maths | Benchmark standard |
|---:|---|---|---|---|
| 1 | Akshara | Letters | Numbers to 9 | Std 1 |
| 2 | Kagunita | Sounds | Numbers to 99 | Std 1 |
| 3 | Words | Words | Add & subtract | Std 1 for Kannada/English; Std 2 for Maths |
| 4 | Clusters | Paragraph | Borrowing | Std 2 |
| 5 | Paragraph | Story | Multiplication | Std 2 for Kannada/English; Std 3 for Maths |
| 6 | Story | Comprehension | Division | Std 3 for Kannada/English; Std 4 for Maths |

The benchmark shown for a year is the highest level whose benchmark standard is at or below the student’s standard in that academic year. Missing subject entries are shown as missing and are never filled in.

---

## Run it

```bash
cd datahub
npm install
npm run dev
```

Open **http://localhost:5180**.

Production build and preview:

```bash
npm run build
npm run preview
```

Open **http://localhost:4180**. Load once online to register the service worker, then the app shell and bundled simulated records work offline.

Suggested checks:

- **Ananya Rao (`SPK-RB-001`)**: year/month attendance views, starting/ending levels and three periods, sample observations; add an observation and reload to confirm persistence.
- **Rohan Verma (`SPK-SN-002`)**: different attendance totals and a missing Period 2 English result.
- **Deepa Nair (`SPK-FB-002`)**: all three sections empty but helpful; add an observation.
- **Imran Pasha (`SPK-SK-002`)**: no attendance in 2025–26; switch to 2024–25 to see entries.
- **Sagar Kumar (`SPK-CH-002`)**: missing Kannada starting/ending level and periodic result.

---

## Tested journeys

Attendance, learning levels and observations were tested end-to-end with automated browser checks (78 assertions passed) plus manual screenshot review on desktop and mobile:

- Directory → profile journey, record section jump navigation, preserved return link.
- Attendance year view: totals and total row match sample entries; each monthly row matches JSON; months with no entries are marked “No entries recorded”.
- Attendance month view: selected month is clear; summary tile totals and every session date/status match the sample data; empty month and empty year states do not show fake 0% attendance.
- Changing academic year updates selected period and totals; empty-year state offers a year switch where entries exist.
- Learning section: starting/ending level cards for Kannada, English and Maths match sample values and dates; three periodic period cards match stored results; placeholder labels and school-standard distinction are visible; missing year/subject states are explicit.
- Observations: all six categories present; validation rejects an empty note; saving adds the entry with visible category, date and note; reload persists it; local additions are stored per student and do not leak to another record.
- Missing-data case (Deepa Nair), second record with different entries (Rohan Verma), and missing subject/implicit empty cases were checked.
- Data notes includes attendance, learning and observation assumptions, observation categories and new fields.
- Desktop 1440px and mobile 390px have no horizontal page overflow and no console errors.
- Existing directory and profile journeys (name/UID search, no-match state, centre filter, combined filter, profile opening/back links, missing data, mobile cards) still pass (62 assertions). Production PWA offline checks still pass (7 checks).

Companion submission outputs are kept in `task3-submission/`: sample records JSON and PDF, field list CSV, prototype zip, report/test checklist PDF, test checklist CSV and limitations/assumptions note.

---

## Project structure

```text
datahub/
  index.html
  package.json
  vite.config.ts
  public/                  fonts and PWA icons
  src/
    data/
      students.json        personal, academic, attendance, learning and observation sample records
      students.ts          typed access helpers
    lib/
      attendance.ts        academic-year/month grouping and attendance totals
      format.ts            date, academic-year, weekday and initials formatting
      observations.ts      local observation storage and category labels
      router.ts            hash router + return-link helpers
      skillGrades.ts       benchmark/level calculation and per-year snapshots
    components/
      AppShell.tsx         header, navigation, simulated-data labels, footer
      AttendanceSection.tsx   monthly/yearly attendance views and empty states
      LearningSection.tsx     starting/ending levels and periodic results
      ObservationsSection.tsx form, validation and saved observation list
      Icon.tsx             inline icon set
      ui.tsx               page header, avatar, simulated banner, missing value
    pages/
      Directory.tsx        search, centre filter, table + mobile cards, empty state
      StudentProfile.tsx   personal fields, academic-year records, attendance, learning levels and observations
      DataNotes.tsx        fields, skill-grade method, attendance, learning and observation assumptions, limitations
      NotFound.tsx         unknown-route recovery
    App.tsx
    main.tsx
    styles.css
    types.ts
  docs/screens/            directory, profile, attendance, learning and observation screenshots
```

---

## Prototype limits

- Authentication and role-based access are not implemented; the “Authorised staff view” badge marks the intended audience only. Add staff sign-in, consent handling, audit logging and access controls before storing real child data.
- Attendance and learning-progress sample records are read-only; the only saving workflow is adding observations, stored in this browser’s local storage for the prototype.
- Level labels and Period 1/2/3 labels are placeholders pending confirmation from SparkL staff; no skill grade is calculated from attendance, observations or other subjects.
- Attendance status codes are limited to attended/missed; no partial, late or excused status was provided.
- The sample contains 12 simulated students; production use needs approved real records, validation rules, retention rules and a larger dataset.
- Scope is intentionally limited to the student directory, profile, attendance, learning records and educator observations — no separate educator portal or donor portal is included.
