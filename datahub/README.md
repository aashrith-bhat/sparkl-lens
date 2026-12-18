# SparkL Lens — UID-First Student, Educator & Centre Records Prototype

An offline-ready React 19 + TypeScript + Vite web prototype for an **authorised staff user**. **UID is the primary way to find and open a student record.** The prototype includes redesigned student and educator profiles, a directory and profiles for the six partner centres, current marks and remarks, exam subject performance with a custom view date range, dated tracker remarks, and retained academic-year, attendance, learning and observation views.

> **All records are simulated.** No real child or staff names, photographs, videos, phone numbers, contact details or identifying information are used. Educator phone numbers are deliberately non-dialable placeholder strings. The “Authorised staff view” badge marks the intended audience only — authentication is not implemented.

This app lives in `datahub/`. The earlier assessment app at the repository root remains untouched.

- **Live prototype:** [`https://sparkl-lens.netlify.app`](https://sparkl-lens.netlify.app) — Netlify project `sparkl-lens`, public production site
- **Data source of truth:** [`src/data/students.json`](src/data/students.json) (`schemaVersion: "3.0"`)

---

## Screens

<p align="center">
  <img src="docs/screens/datahub-directory.png" alt="UID-first student directory with UID lookup panel, summary tiles and secondary browse list" width="920" />
</p>

| | |
|:---:|:---:|
| <img src="docs/screens/datahub-student-overview.png" alt="Student profile snapshot: started school, joined SparkL, current year, stage, centre and what they are doing now" width="440" /> | <img src="docs/screens/datahub-student-marks.png" alt="Current marks and remarks by subject with overall grade and class remark" width="440" /> |
| <img src="docs/screens/datahub-student-progress.png" alt="Custom progress date range and recent exam subject performance" width="440" /> | <img src="docs/screens/datahub-student-tracker.png" alt="Date-wise tracker remarks filtered by the progress date range" width="440" /> |
| <img src="docs/screens/datahub-educator-directory.png" alt="Educator directory with Educator ID lookup, summary tiles and browse list" width="440" /> | <img src="docs/screens/datahub-educator-profile.png" alt="Educator profile with start date, role, simulated phone numbers, caseload and sessions" width="440" /> |
| <img src="docs/screens/datahub-centre-directory.png" alt="Centre directory listing all six Need Base India partner homes with students, educators and session totals" width="440" /> | <img src="docs/screens/datahub-centre-profile.png" alt="Rainbow Home for Girls centre profile with linked simulated students and educators" width="440" /> |

<p align="center">
  <em>Mobile — UID-first student lookup and student profile</em><br />
  <img src="docs/screens/datahub-mobile-directory.png" alt="UID-first student lookup on mobile" width="230" />
  &nbsp;&nbsp;
  <img src="docs/screens/datahub-mobile-profile.png" alt="Ananya Rao student profile on mobile" width="230" />
</p>

---

## What it does

### UID-first student lookup — `#/students`

- The directory leads with a **Find a student by UID** panel (the primary lookup).
- Enter a full UID such as `SPK-RB-001` and choose **Open profile** to go straight to that simulated student’s profile; lookup is case-insensitive.
- Start typing a partial UID to see matching simulated UIDs; clicking a match opens that profile.
- Sample UIDs are available when the field is empty or no match exists.
- Clear validation states: empty UID, partial UID with suggestions, live no-match note, and a `role="alert"` error for unknown UIDs. Lookup ignores the browse filters.
- **Secondary browse list:** all 12 simulated students sorted by UID, with UID shown before name, centre, standard, current stage and joined SparkL year. Filter by name and/or centre, with clear empty-state recovery actions.
- Lookup and browse state are kept in the URL (`uid`, `q`, `centre`), so Back from a profile restores the directory state.

### Redesigned student profile — `#/students/<UID>`

1. **Started school, joined SparkL & current snapshot** (`#overview`)
   - Basic information: simulated name, UID, centre, home language and simulated record type.
   - **Started school** year (sample placeholder derived from current standard and academic year, with a "Placeholder year" flag).
   - **Joined SparkL** year and date.
   - **Currently in** current academic year, school standard and centre.
   - **Current stage** label with description and "Placeholder stage label" flag.
   - **What they are doing now** summary sentence.
2. **Current marks and remarks** (`#marks-remarks`)
   - Sample current-term marks and remarks for Kannada, English and Maths: marks out of 100, sample grade, progress bar and subject remark.
   - Overall percentage (recorded subjects only), total marks, subject count, term label, updated date and overall class remark.
   - Missing subject marks show **Not recorded** and are never estimated or replaced with zero.
3. **Progress date range** (`#progress-range`) — examiner/admin view control
   - **Beginning date** and **End date** inputs filter the exam subject performance and tracker remarks below.
   - Live summary of how many exams and tracker remarks fall in the range, plus **Reset to full range**.
   - Invalid ranges (beginning after end) show an explicit validation alert and helpful error states; a valid range with no data shows an empty state with reset.
   - Filtering is view-only: it does not edit any record and resets when the page reloads.
4. **Recent exam subject performance** (`#exam-performance`)
   - Subject performance cards for Kannada, English and Maths: latest recorded mark/grade, change from previous recorded result, range average, best in range, missing-result count and every recorded result in the range (oldest to newest rows with bars).
   - **All exams in this range:** every sample exam card newest first with exam name, date, academic year, type, overall %/grade (recorded subjects only), per-subject marks/grade/remark and exam remark.
   - Missing subject results are skipped in averages and overall percentage, and shown explicitly as "No result recorded" / "No … result recorded for this exam".
5. **Date-wise tracker remarks** (`#tracker`)
   - Dated simulated tracker rows with date, weekday, focus pill, specific remark and source label.
   - Uses the same custom progress date range; empty range and no-tracker-data states each explain what happened.
   - Clearly labelled simulated tracker samples: there is no live tracker connection.

> **Photos and videos section removed for now.** Following the latest request, the temporary photos/videos placeholder section, its navigation entry, data fields and styles have been removed. The profile now ends with Observations.

Retained earlier sections sit below the new profile snapshot:

- **Academic record by year** (`#academic-years`) — 2025–26, 2024–25 and 2023–24 cards with six-level skill-grade subject cards, benchmarks, explicit missing-year and missing-subject states. School standard is only school-grade context.
- **Attendance** (`#attendance`) — academic-year and month view toggle, monthly/yearly totals, sessions with Attended/Missed pills, explicit empty states and no fake 0% attendance rate.
- **Learning levels** (`#learning-progress`) — starting and ending levels for Kannada, English and Maths, plus Period 1 / Period 2 / Period 3 periodic assessment results; placeholder labels pending SparkL confirmation. Starting/ending levels and periodic results are not calculated from each other.
- **Observations** (`#observations`) — six-category form with validation (empty note rejected), date and note; new observations persist in this browser’s `localStorage` per simulated student and stay isolated from other students. This is now the final profile section.
- **Jump navigation** connects Overview → Marks & remarks → Exams → Tracker → Academic years → Attendance → Learning levels → Observations.
- Profile links carry a safe return path so Back restores the directory state, or the educator profile when arriving from an educator caseload/session link.

### Educator directory and profiles — `#/educators`, `#/educators/<Educator ID>`

- **Educator directory** leads with an **Educator ID** lookup (`SPK-EDU-001` style) plus secondary name/centre browse and summary tiles (7 simulated educators, 6 centres, 232 sessions completed across sample caseloads, 12 linked students taught).
- **Educator profile** sections:
  1. **Role snapshot & contact details** (`#educator-overview`) — started with SparkL date, current role and centre, sessions completed (sum of sample caseload counts), most recent session, current focus, basic information and **simulated phone numbers** (labelled “Simulated”; non-dialable `+91 00000 …` placeholder strings, not `tel:` links; missing alternate number shown explicitly).
  2. **Basic background & experience** (`#educator-background`) — simulated qualifications, prior experience, languages, subjects/teaching focus and background.
  3. **Teaching approach & methods** (`#teaching-approach`) — how the educator has taught, current teaching focus and method tags.
  4. **Students taught** (`#students-taught`) — caseload cards with simulated student name, UID link, centre/standard, sessions taught, last session date, focus and a link to the student profile with a return path.
  5. **Recent session & session history** (`#sessions`) — session summary tiles (sessions completed, students taught, recent log count, most recent date), a detailed most-recent-session card (date, weekday, subject, group, duration, students, approach, note) and the recent sample session log newest first.
- **Sparse/newly joined example:** Arjun Menon (`SPK-EDU-007`) has no caseload, zero sessions, no recent session, a primary simulated phone only and explicit empty states throughout.
- Session totals are sample caseload counts; the recent session log is explicitly a subset, not an exhaustive attendance history.

### Centre directory and profiles — `#/centres`, `#/centres/<centreId>`

- **Centres** is now a primary navigation tab alongside Students, Educators and Data notes.
- **Centre directory** (`#/centres`) lists all six Need Base India partner homes as cards with centre name, area, simulated student count, educator count, sample sessions completed, linked student/educator names and an **Open centre profile** link. Summary tiles show 6 centres, 12 students, 7 educators and 232 sample sessions completed.
- **Centre profile** (`#/centres/<centreId>`, e.g. `#/centres/rainbow`, `#/centres/snehghar`) has:
  - **Overview** — area, simulated students, educators and sessions completed snapshot; an "About this centre" summary and simulated-data note.
  - **Students at this centre** — linked student cards with avatar, name, UID, standard, current stage, joined SparkL year, home language, current academic year and an **Open student profile** link.
  - **Educators at this centre** — linked educator cards with name, Educator ID, role, start date, sessions completed, students taught, current focus and an **Open educator profile** link.
- **Linked journeys:** student and educator links from a centre profile carry a return path so Back returns to that centre profile. Student and educator profiles link their centre name back to the centre profile.
- **Sparse/newly joined case:** Snehghar Home groups two educators — Kavya Hegde (44 sessions) and newly joined Arjun Menon (0 sessions, 0 students taught). Counts are derived from the existing simulated records; nothing is inferred.
- Unknown centre IDs show a clear not-found state with a link back to the centre directory.
- Centre names and areas follow the earlier public centre research; all linked people, counts and session totals are simulated.

### Data notes — `#/about`

- Simulated-data notice, source notes, current dataset totals and coverage.
- Full 51-field list (`fieldList`) with group, type and purpose.
- New assumptions for UID lookup, centre directory grouping, profile ordering, marks/stages, custom progress date range, exams, tracker, educator profiles and phone numbers.
- Earlier assumptions for attendance, learning levels, periodic assessments, observations and school standard vs learning level.
- Scope and remaining limitations, including a note that the temporary photos/videos placeholder section has been removed for now.

---

## Colour palette — inspired by Project SparkL

The UI palette takes colour inspiration from the public Project SparkL website at [`https://www.projectsparkl.org/`](https://www.projectsparkl.org/):

| Role | Colour | Source inspiration |
|---|---|---|
| Page background / warm cream | `#fdf6f0` (`--bg`, `--cream`) | Site cream background |
| Ink / dark surfaces | `#2d2b2b` (`--ink`, `--charcoal`, `--forest`) | Site charcoal panels, text and buttons |
| Primary accent / highlights | `#ebd76f` (`--gold`) | Site gold buttons, labels and metrics |
| Light gold hover/tint | `#f2e299` (`--gold-light`) | Site gold-light accent |
| Dusty rose / borders & badges | `#cd9999` (`--pink`) | Site pink sections and borders |
| Soft rose tints | `#f5e8e8` / `#f6e9e8` equivalents via `--sage`, `--surface-3` | Site blush backgrounds |
| Deep rose for links & emphasis | `#8a4e59` (`--forest-3`, derived from the site pink for readable contrast) | Site dusty-rose family |

Gold is used for primary call-to-action fills and focus accents, charcoal for dark lookup/active surfaces, cream for the app canvas and dusty-rose tints for cards, badges and highlight states. Semantic success/warning/error colours remain muted and accessible within the same warm palette.

---

## Simulated data — schema 3.0

`src/data/students.json` contains:

- **12 simulated students** across **6 Need Base India centres** (2 per centre), **3 academic years** (2025–26, 2024–25, 2023–24) and 32 academic-year records.
- **51 field definitions**, skill-grade ladders, observation categories, `task3Assumptions` and `profileAssumptions`.
- **Student additions:** `startedSchoolYear`, `joinedOn`, `joinedAcademicYear`, `currentStatus`, `currentStage`, `currentMarks`, `exams`, `trackerEntries`.
- **Exams:** 60 simulated exams (Term 1 tests and Annual exams; 6 for three-year students, 4 for two-year students; none for the sparse example) with per-subject marks/grade/remark and overall totals.
- **Tracker:** 48 dated tracker rows with focus and specific remark.
- **Earlier records retained:** 256 attendance sessions, 11 learning-progress records, 16 sample observations.
- **7 simulated educators** with roles, centres, start dates, simulated phone numbers, qualifications, prior experience, languages, subject labels, backgrounds, teaching approaches/methods, caseloads and recent session logs. Caseload counts total **232 sample sessions**; recent logs contain 6 × 4 = **24 session entries** and Arjun has 0.
- **Centres:** the existing six centre records (`id`, `name`, `shortName`, `area`) drive the centre directory and profiles; student, educator and session counts are derived from the simulated student and educator records. `profileAssumptions.centres` documents the grouping.
- **Removed for now:** `mediaItems` and its three field definitions are no longer in the dataset, schema types, profile UI or styles.

### Deliberate missing-data examples

- **Deepa Nair (`SPK-FB-002`)** — sparse/new-record example: no exams, no tracker remarks, no attendance, no learning-progress record and no observations. Profile shows helpful empty states in those sections while still showing overview, marks, joined/started years and missing 2023–24 academic year.
- **Sagar Kumar (`SPK-CH-002`)** — no Kannada current mark/remark and missing Kannada results in both 2025–26 exams; 2024–25 Kannada results still show. Overall marks/percent use recorded subjects only.
- **Rohan Verma (`SPK-SN-002`)** — missing English results in both 2024–25 exams; exam cards and English performance show missing results explicitly.
- **Imran Pasha (`SPK-SK-002`)** — attendance is recorded only for 2024–25; tracker has 2 entries; attendance default year shows an empty state with a switch action.
- **Naveen Patil (`SPK-LU-002`)** — missing 2024–25 Maths result remains explicit.
- **Arjun Menon (`SPK-EDU-007`)** — newly joined simulated educator with zero caseload/sessions and only a primary simulated phone number.
- Students new to the programme have no 2023–24 academic-year record; missing years and subjects are always marked, never invented.

### Placeholder assumptions to confirm with SparkL staff

1. **UID lookup** — UID is the primary student lookup; educator profiles use a separate simulated Educator ID.
2. **Started-school year** — sample placeholder derived from current standard and academic year.
3. **Current stages** — Foundation, Skill building, Guided application and Independent learning are sample labels pending confirmation.
4. **Term, marks, grade bands and remarks** — sample Term 2 report, marks out of 100, grade bands (A+ 90–100, A 80–89, B 65–79, C 50–64, D 35–49, E below 35) and remarks are placeholders.
5. **Exams** — Term 1 test and Annual exam names, dates and subject results are simulated sample structures. Ranges are view-only and reset on reload.
6. **Tracker** — rows are simulated samples with a date, focus and specific remark; no live connection or import exists yet.
7. **Centre directory and profiles** — the six centres follow the earlier public Need Base India research; linked students, educators and session totals are simulated and read-only, with no real centre contact details stored.
8. **Educator profiles** — backgrounds, qualifications, caseloads, session totals and recent session logs are fictional. Session totals come from caseload counts; recent log entries are not exhaustive.
9. **Phone numbers** — deliberately non-dialable sample strings (for example `+91 00000 01001`), never linked with `tel:`.
10. **Earlier placeholder labels** — six-level ladder labels, Period 1/2/3 labels, starting/ending levels and the June–April attendance grouping still need confirmation.
11. **Photos and videos** — intentionally removed for now; no real media files are stored or displayed.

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

Open **http://localhost:4180**. Load once online to register the service worker; then the app shell and simulated student and educator records, marks, exams and tracker samples work offline.

Suggested checks:

- **UID lookup:** `SPK-RB-001`, `SPK-SN-002`, `SPK-FB-002`; try partial `SPK-RB`, lowercase `spk-sn-002` and unknown `SPK-XX-999`.
- **Ananya Rao (`SPK-RB-001`):** full student profile, custom progress date range, exam performance, tracker filter, retained attendance/learning/observation sections and no photos/videos section. Add an observation and reload.
- **Deepa Nair (`SPK-FB-002`):** sparse empty states for exams, tracker and earlier records.
- **Sagar Kumar (`SPK-CH-002`) / Rohan Verma (`SPK-SN-002`):** missing subject marks/results.
- **Kavya Hegde (`SPK-EDU-001`):** full educator profile, simulated phones, 44 sessions, 2 students taught and recent session log.
- **Arjun Menon (`SPK-EDU-007`):** newly joined educator empty caseload/session states and missing alternate phone state.
- **Centres:** open **Centres** in the navigation, or try `#/centres`, `#/centres/rainbow` and `#/centres/snehghar`.

---

## Netlify deployment

Repository-root `netlify.toml` configures:

- Base directory: `datahub`
- Build command: `npm run build`
- Publish directory: `dist` (relative to `datahub`, i.e. `datahub/dist`)
- Node environment: `22`

The live project was created in the Netlify UI with the Ego Lite browser and published as a **Netlify Drop** deployment from a zip of the production build (`datahub/dist`):

- **Project:** `sparkl-lens` in `aashrith’s team`
- **Live URL:** `https://sparkl-lens.netlify.app`
- **Visibility:** Public (production and Deploy Previews)
- **Project overview:** `https://app.netlify.com/projects/sparkl-lens/overview`
- **Last deploy source:** Netlify Drop (`datahub/dist` zip)

`netlify.toml` is included for future Git-linked builds or CLI deploys; the Drop deployment does not need it.

---

## Tested journeys

- **189 automated desktop + mobile browser assertions passed** in `test-task4.cjs` (temporary local Playwright harness): dataset integrity and removal of media fields; UID lookup exact/case-insensitive/partial/unknown/empty; browse name + centre filters and URL state; Back restore; all profile section order; overview, marks, exams, custom date range filtering/invalid/empty/reset/reload reset; tracker matching JSON; absence of photos/videos section/links/media elements; Project SparkL colour palette tokens; missing-data profiles; retained academic years, attendance, learning levels, observations (validation, persistence, isolation); educator directory/ID lookup/filters; educator profiles, phone safety, caseload links/back path, recent session and log, sparse educator; **centre directory cards and summary, Rainbow and Snehghar centre profiles, linked student/educator journeys and return paths, centre inline links, unknown centre state**; Data notes including centre-directory assumptions; unknown routes; duplicate IDs; zero horizontal overflow and zero console errors at 1440px and 390px, including four-tab mobile navigation.
- **12 offline PWA assertions passed** in `test-task4-offline.cjs`: cached profile overview, marks, exam performance, tracker, palette, date-range filtering, retained sections, client-side navigation to educator profile, centre directory and Rainbow centre profile offline, and UID lookup to sparse profile all work with no unexpected console errors.
- Build verified with `npm run build` (TypeScript `tsc --noEmit` + Vite production build + PWA service worker).
- **Live Netlify verification:** updated build redeployed to `https://sparkl-lens.netlify.app` via Netlify Drop, checked live for the centre navigation/directory/profile routes, removed photos/videos section, Project SparkL palette, UID-first lookup, profile sections, educator profiles and active service worker.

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
      students.json        schema 3.0 simulated students, educators and metadata
      students.ts          typed dataset access and helper functions
    lib/
      attendance.ts        academic-year/month grouping and attendance totals
      centres.ts           derives centre snapshots (students, educators, sessions)
      format.ts            date, academic-year, weekday and initials formatting
      observations.ts      local observation storage and category labels
      progress.ts          date-range/exam/tracker filtering and subject summaries
      router.ts            hash router + return-link helpers
      skillGrades.ts       benchmark/level calculation and per-year snapshots
    components/
      AppShell.tsx         header, navigation, simulated-data labels, footer
      AcademicYearsSection.tsx  multi-year skill-grade cards
      AttendanceSection.tsx     monthly/yearly attendance views and empty states
      LearningSection.tsx       starting/ending levels and periodic results
      ObservationsSection.tsx   form, validation and saved observation list
      StudentOverview.tsx       started/joined/current snapshot + marks/remarks
      StudentProgressSection.tsx  date-range control, exams/performance and tracker
      Icon.tsx             inline icon set
      ui.tsx               page header, avatar, simulated banner, missing value
    pages/
      Directory.tsx        UID-first student lookup + secondary browse
      StudentProfile.tsx   ordered profile composition and jump navigation
      EducatorDirectory.tsx  Educator ID lookup + secondary browse
      EducatorProfile.tsx    educator overview, background, approach, caseload, sessions
      CentreDirectory.tsx    six-centre directory cards and summary
      CentreProfile.tsx      centre overview, linked students and linked educators
      DataNotes.tsx        fields, assumptions, method, coverage and limitations
      NotFound.tsx         unknown-route recovery
    App.tsx
    main.tsx
    styles.css
    types.ts
  README.md
netlify.toml               Netlify build config (base = datahub)
```

Earlier task submission folders (`task2-submission/`, `task3-submission/`) are snapshots of previous iterations and are not the current prototype.

---

## Prototype limits

- Authentication, role-based access, consent handling and audit logging are not implemented; the staff badge marks the intended audience only.
- Student, educator, centre, exam and tracker records are read-only. Only observations added through the form are saved locally in this browser’s `localStorage` (`sparkl-lens-task3-observations-v1`).
- The progress date range filters the current view only and is not saved. There is no live SparkL tracker or exam import connection.
- The temporary photos/videos section is removed for now; no real photos, videos or phone numbers are stored. Educator phone strings are non-dialable.
- All stage labels, marks, grade bands, remarks, exams, tracker rows, started-school years, educator backgrounds, caseload totals and session logs are simulated placeholders pending confirmation from SparkL staff.
- No separate donor portal is included.
