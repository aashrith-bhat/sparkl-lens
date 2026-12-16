# SparkL Lens — Student Directory & Profile (Task 2)

An offline-ready web prototype where an **authorised staff user** can find a student by name or UID, filter by centre, and open a profile showing personal information and academic records grouped by **academic year**.

This app lives in `datahub/` and implements the Task 2 scope only: **student directory and profile**. It does not include educator or donor portals. The earlier assessment app remains untouched at the repository root.

> **All student records are simulated.** No real child names, photographs, contact details or identifying information are used. The “Authorised staff view” badge marks the intended audience; authentication is not implemented in this prototype and is listed as a remaining limitation.

---

## Screens

<p align="center">
  <img src="docs/screens/directory.png" alt="SparkL Lens student directory with name or UID search, centre filter and simulated student rows" width="920" />
</p>

| | |
|:---:|:---:|
| <img src="docs/screens/profile.png" alt="Simulated student profile grouped by academic year with SparkL skill-grade subject ladders" width="440" /> | <img src="docs/screens/profile-missing.png" alt="Profile showing a missing subject record clearly marked" width="440" /> |
| <img src="docs/screens/directory-filtered.png" alt="Directory filtered by centre and name search" width="440" /> | <img src="docs/screens/data-notes.png" alt="Data notes page listing chosen fields, skill-grade ladders and limitations" width="440" /> |

<p align="center">
  <img src="docs/screens/directory-mobile.png" alt="Student directory on a phone" width="230" />
  <img src="docs/screens/profile-mobile.png" alt="Student profile on a phone" width="230" />
</p>

---

## What it does

- **Student directory** (`#/students`)
  - Live search by **name or UID** (partial and case-insensitive matches work).
  - **Centre selector** built from the centres represented in the simulated records.
  - Search and centre filter combine with AND logic; clearing the centre filter restores the matching records and **Clear filters** resets both controls.
  - Clear labels, a result count, active-filter summary and a no-match empty state with recovery buttons.
  - Filters and search are kept in the URL (`#/students?q=…&centre=…`) so Back from a profile restores the directory view.
- **Student profile** (`#/students/<UID>`)
  - Chosen personal fields: simulated name, UID, centre, current standard, home language and record type label.
  - Academic information grouped in separate cards for **2025–26, 2024–25 and 2023–24**.
  - Each recorded subject shows its Skill grade as a **Level 1–6** on SparkL’s existing subject ladder, the level name, the benchmark for the student’s standard in that year, the gap to benchmark and the recorded date.
  - Missing data is explicit: a missing subject shows **“No record”**, a missing academic year shows **“No record on file”** and missing home language shows **“Not recorded”**. Nothing is estimated.
  - Back button returns to the filtered directory results when the profile was opened from a search/filter.
- **Data notes** (`#/about`)
  - Summary of the simulated data, source notes, field list, full skill-grade ladders, scope and remaining limitations.
- **Offline-ready PWA**
  - The production build is installable and caches the app shell and bundled simulated record file.

---

## Simulated data and chosen fields

The single source of truth for the prototype is [`src/data/students.json`](src/data/students.json). It is imported directly by the app and contains the field list, skill-grade ladders and:

- **12 simulated students** across **6 Need Base India centres** in Bengaluru (2 per centre).
- **3 academic years** on record: **2025–26, 2024–25 and 2023–24** (32 academic-year records in total).
- **3 subjects** with skill-grade records: **Kannada, English and Maths**.
- Deliberate gaps to exercise missing-data handling: one student has no home language recorded, several have a subject with no record in a specific year, and newer students have no record for 2023–24.

Fields used:

| Group | Field | Why it is included |
|---|---|---|
| Personal | `uid` | Stable anonymous identifier for UID search and profile links |
| Personal | `displayName` | Fictional name shown in the directory and profile |
| Personal | `recordType` | Explicit `simulated` label on every record |
| Personal | `centreId`, `centreName` | Centre filter and profile display |
| Personal | `homeLanguage` | Learning-context field; `null` shown as “Not recorded” |
| Personal | `currentStandard` | Standard shown in the directory and profile summary |
| Academic | `academicRecords` | One entry per academic year with a record on file |
| Academic | `academicYear`, `standard` | Keeps each year distinct and records the standard for that year |
| Academic | `subjects` | Kannada, English and Maths entries; `null` means no record for that subject |
| Skill grade | `level`, `levelName`, `assessedOn` | SparkL skill-grade level (1–6), level name and recorded date |

**Not included:** photographs, guardian names, phone numbers, addresses, date of birth and case notes.

Approved real SparkL student records were not provided for this prototype, so all student records are fictional. Public centre names and areas follow the earlier SparkL Lens centre research; they are organisational facts, not child data.

---

## Skill-grade method

The prototype **represents** SparkL’s existing skill-grade method instead of replacing it with letter grades or percentages. These are the six-level subject ladders and benchmark standards from the earlier assessment prototype:

| Level | Kannada | English | Maths | Benchmark standard |
|---:|---|---|---|---|
| 1 | Akshara | Letters | Numbers to 9 | Std 1 |
| 2 | Kagunita | Sounds | Numbers to 99 | Std 1 (Maths: Std 1) |
| 3 | Words | Words | Add & subtract | Std 1 for Kannada/English; Std 2 for Maths |
| 4 | Clusters | Paragraph | Borrowing | Std 2 |
| 5 | Paragraph | Story | Multiplication | Std 2 for Kannada/English; Std 3 for Maths |
| 6 | Story | Comprehension | Division | Std 3 for Kannada/English; Std 4 for Maths |

The benchmark shown for a year is the highest level whose benchmark standard is at or below the student’s standard in that academic year. The profile displays the level number, level name, benchmark, whether the student is at/below/above benchmark, and the assessment date. Missing subject entries are shown as missing and are never filled in.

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

Open **http://localhost:4180**. Load once online to register the service worker, then the app shell and simulated records work offline.

---

## Tested journeys

The prototype was checked against the sample records with an automated browser test and manual screenshot review:

- Name search (`Ananya` → 1 result) and UID search (`SPK-LU-002`, lowercase and partial UID) open the correct student profile.
- A search with no match shows a clear empty state with **Clear search** and **Show all 12 students** recovery actions.
- Centre filter (`Rainbow Home for Girls` → 2 students) updates the directory; choosing **All centres** restores all 12 records.
- Combined centre + search works with AND logic and neither control overrides the other; clearing one keeps the other.
- Opening a profile from filtered results shows the correct simulated student, returns to the filtered results, and shows three clearly separated academic-year sections.
- Missing data states (missing subject, missing academic year, missing home language) render clearly without invented values.
- Desktop and mobile layouts have no horizontal overflow; mobile uses student cards and the desktop table is hidden.

The full task report, completed test checklist and limitations note are supplied with the Task 2 submission files.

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
      students.json        field list, skill-grade ladders and 12 simulated students
      students.ts          typed access helpers
    lib/
      format.ts            date, academic-year and initials formatting
      router.ts            hash router + return-link helpers
      skillGrades.ts       benchmark/level calculation and per-year snapshots
    components/
      AppShell.tsx         header, navigation, simulated-data labels, footer
      Icon.tsx             inline icon set
      ui.tsx               page header, avatar, simulated banner, missing value
    pages/
      Directory.tsx        search, centre filter, table + mobile cards, empty state
      StudentProfile.tsx   personal fields and academic records by year
      DataNotes.tsx        field list, skill-grade method, scope and limitations
      NotFound.tsx         unknown-route recovery
    App.tsx
    main.tsx
    styles.css
    types.ts
  docs/screens/            updated Task 2 screenshots
```

---

## Prototype limits

- Authentication and role-based access are not implemented; the “Authorised staff view” badge marks the intended audience only. Add staff sign-in, consent handling, audit logging and access controls before storing real child data.
- Records are read-only simulated samples; there is no add/edit/import workflow or live assessment capture in this Task 2 scope.
- The sample contains 12 simulated students across three academic years; production use needs approved real records, validation rules and a larger dataset.
- SparkL's skill-grade ladders and benchmark standards are represented from the earlier prototype; confirm any future ladder changes with the programme team before real use.
- Scope is intentionally limited to the student directory and profile — no educator portal or donor portal is included.
