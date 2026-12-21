# SparkL Lens — UID-First Student, Educator & Centre Records Prototype

An offline-ready React 19 + TypeScript + Vite web prototype for an **authorised staff user**. **UID is the primary way to find and open a student record.** The prototype includes redesigned student and educator profiles, a directory and profiles for the six partner centres, current marks and remarks, exam subject performance with a custom view date range, dated tracker remarks, retained academic-year, attendance, learning and observation views, a **head-only Educator view** with five simulated monitoring fields protected by a **simulated role switch** with a role-aware top menu, and a separate **donor portal placeholder** chip at the top right (donor requirements undefined; no donor data, metrics or actions). **Staff records — the Educators directory/profiles and the Educator view — are limited to Authorised head; Educator (staff) and General viewer can view Students, Centres and Data notes.**

> **All records are simulated.** No real child or staff names, photographs, videos, phone numbers, contact details or identifying information are used. Educator phone numbers are deliberately non-dialable placeholder strings. The header’s role chip drives a **simulated role switch** (Authorised head / Educator (staff) / General viewer). The top menu lists only sections the chosen role can open: Students, Centres and Data notes for every role; Educators and Educator view only for Authorised head. Educator (staff) cannot browse the Educators directory/profiles because they are one of the staff in it; General viewer is blocked from Educators and Educator view as well. Direct URLs are still route-guarded. It is **not authentication** and this prototype is **not production-secure** — see [Simulated roles & access rule](#simulated-roles--access-rule). The separate **Donor portal** chip at the top right opens a labelled placeholder page only and contains no donor data, metrics or actions.

This app lives in `datahub/`. The earlier assessment app at the repository root remains untouched.

- **Live prototype:** [`https://sparkl-lens.netlify.app`](https://sparkl-lens.netlify.app) — Netlify project `sparkl-lens`, public production site
- **Data source of truth:** [`src/data/students.json`](src/data/students.json) (`schemaVersion: "4.0"`)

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

### Task 4 — head-only Educator view, simulated role switch & donor portal placeholder

<p align="center">
  <em>Authorised head — Educator view list with monitoring records</em><br />
  <img src="docs/screens/datahub-educator-view-list.png" alt="Educator view list for the Authorised head role showing seven simulated educators and their monitoring record status" width="920" />
</p>

| | |
|:---:|:---:|
| <img src="docs/screens/datahub-educator-view-profile.png" alt="Kavya Hegde monitoring profile with placeholder record and period panel" width="440" /> | <img src="docs/screens/datahub-educator-view-fields.png" alt="Five Simulated monitoring field cards: Attendance, Language proficiency, Teaching creativity, Quality of documentation, Achievement of learning targets" width="440" /> |
| <img src="docs/screens/datahub-educator-view-missing.png" alt="Farah Begum monitoring profile showing Teaching creativity as Not recorded while four fields remain recorded" width="440" /> | <img src="docs/screens/datahub-educator-view-norecord.png" alt="Arjun Menon monitoring profile showing No monitoring record yet with five Not recorded labels" width="440" /> |
| <img src="docs/screens/datahub-signin-simulated.png" alt="Simulated role switch page with Authorised head, Educator (staff) and General viewer cards" width="440" /> | <img src="docs/screens/datahub-head-denied.png" alt="Head-access-denied page shown to a non-head role on the Educator view routes" width="440" /> |

<p align="center">
  <em>Mobile — Educator view list and monitoring profile</em><br />
  <img src="docs/screens/datahub-mobile-educator-view.png" alt="Educator view on mobile with simulated educators and record status" width="230" />
  &nbsp;&nbsp;
  <img src="docs/screens/datahub-mobile-educator-profile.png" alt="Educator monitoring profile on mobile" width="230" />
</p>

<p align="center">
  <em>Staff-record restriction — Educators directory/profiles are limited to Authorised head (shown here for General viewer)</em><br />
  <img src="docs/screens/datahub-educators-denied.png" alt="Access-denied page for Educators directory when General viewer opens #/educators directly" width="920" />
</p>

<p align="center">
  <em>Donor portal — placeholder chip at top right (no donor data, metrics or actions)</em><br />
  <img src="docs/screens/datahub-donor-portal.png" alt="Donor portal placeholder stating that donor requirements and functions are not yet defined and need Project SparkL input, with no donor data, metrics or actions" width="920" />
</p>

<p align="center">
  <em>Mobile — Donor portal placeholder</em><br />
  <img src="docs/screens/datahub-mobile-donor-portal.png" alt="Donor portal placeholder on mobile" width="230" />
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

### Educator directory and profiles — `#/educators`, `#/educators/<Educator ID>` (Authorised head only)

> **Access restriction:** the Educators directory and educator profiles are limited to **Authorised head**. **Educator (staff)** (they are one of the staff in that directory) and **General viewer** do not see the Educators menu item, and direct `#/educators` or `#/educators/<Educator ID>` URLs show a denied page (“This section needs an authorised head”) with no educator records loaded. The Authorised head opens them from the menu; Educator view links remain available to Authorised head.

- **Educator directory** leads with an **Educator ID** lookup (`SPK-EDU-001` style) plus secondary name/centre browse and summary tiles (7 simulated educators, 6 centres, 232 sessions completed across sample caseloads, 12 linked students taught).
- **Educator profile** sections:
  1. **Role snapshot & contact details** (`#educator-overview`) — started with SparkL date, current role and centre, sessions completed (sum of sample caseload counts), most recent session, current focus, basic information and **simulated phone numbers** (labelled “Simulated”; non-dialable `+91 00000 …` placeholder strings, not `tel:` links; missing alternate number shown explicitly).
  2. **Basic background & experience** (`#educator-background`) — simulated qualifications, prior experience, languages, subjects/teaching focus and background.
  3. **Teaching approach & methods** (`#teaching-approach`) — how the educator has taught, current teaching focus and method tags.
  4. **Students taught** (`#students-taught`) — caseload cards with simulated student name, UID link, centre/standard, sessions taught, last session date, focus and a link to the student profile with a return path.
  5. **Recent session & session history** (`#sessions`) — session summary tiles (sessions completed, students taught, recent log count, most recent date), a detailed most-recent-session card (date, weekday, subject, group, duration, students, approach, note) and the recent sample session log newest first.
- **Sparse/newly joined example:** Arjun Menon (`SPK-EDU-007`) has no caseload, zero sessions, no recent session, a primary simulated phone only and explicit empty states throughout.
- Session totals are sample caseload counts; the recent session log is explicitly a subset, not an exhaustive attendance history.

### Role-aware menu, staff-record restrictions & simulated role switch — `#/educator-view`, `#/educator-view/<Educator ID>`, `#/sign-in`

The Educator view is the Task 4 head-only monitoring area; it and the staff Educators directory/profiles above are the two **staff-record sections** limited to the **Authorised head** simulated role.

- **Header role chip & simulated sign-in (`#/sign-in`):** the old static “Authorised staff view” pill is replaced by a clickable role chip (lock icon + `Role: …` or `Not signed in: General viewer` + `Switch` link). The sign-in page is a **prototype role switch, not authentication** — three cards: **Authorised head** (Staff records allowed — Educators directory/profiles + Educator view), **Educator (staff)** (Students, centres & notes only; Educators + Educator view hidden from the menu and blocked) and **General viewer** (same restrictions; also the default when nobody is signed in), plus an access-rule-by-route table and a prominent “Not production security” notice. Choosing a role stores it in this tab only (`sessionStorage`, key `sparkl-lens-task4-role`). If the role can open the previous local page it returns there; otherwise (for example switching from Authorised head to General viewer while on an Educator profile or Educator view profile) it opens Students instead of an inaccessible page. “Sign out (simulated)” clears the stored role.
- **Role-aware top navigation:** the top menu lists only sections the chosen role can open. Every role sees **Students · Centres · Data notes**. **Educators** and **Educator view (HEAD)** are added to the menu only for **Authorised head**. Educator (staff) can view the student directory, centre records and Data notes, but not the Educators directory/profiles (they are one of the staff in that directory) or Educator view; General viewer is also blocked from Educators and Educator view. The separate **Donor portal PLACEHOLDER** chip sits at the top right of the header (not in the main menu) for every role. Switching roles updates the menu immediately; “Educator directory” action links on student/centre/Data notes pages are hidden for non-head roles.
- **Route-level check:** `#/educators`, `#/educators/<educatorId>`, `#/educator-view` and `#/educator-view/<educatorId>` are still checked in `App.tsx` when the route renders, before any educator/monitoring component or data mounts. A visitor who is not signed in, General viewer or Educator (staff) who opens any of these URLs directly (or reloads after switching away from Authorised head) sees the corresponding **access-denied page**: “This section needs an authorised head” for Educators directory/profiles, or “This view needs an authorised head” for Educator view, with the current simulated role, why direct links do not bypass the check, “Switch role (simulated)” and “Back to Students”. Hiding the menu link is not the security check — direct URLs stay guarded. Switching away from Authorised head revokes access on the next render and on reload.
- **Educator view list (`#/educator-view`):** simulated banner, head-only strip, four neutral count tiles (7 simulated educators · 6 monitoring records · 1 no record yet · 5 stated monitoring fields), name/centre filters and a table/cards sorted by Educator ID. Each row shows name + UID, centre, role, monitoring-record status (Simulated record · `SPK-MON-00x`, with “1 field Not recorded” where relevant, or “No record yet”), recorded date and an open link to the monitoring profile. No rankings, scores, averages or comparisons are shown.
- **Monitoring profile (`#/educator-view/<Educator ID>`):** breadcrumb, educator identity (name, ID, role, centre, start date) with **Back to Educator view** (restores list filters via a safe `from` path) and **Open staff profile** (existing shared `#/educators/<id>` page). A simulated banner explains all values are fictional placeholders. The **Monitoring record & period** panel shows record ID, placeholder period (“Term 2, 2025–26”, from “Sample monitoring period · Term 2, 2025–26 (placeholder)”), placeholder recorded date (24 Mar 2026), field-set note and placeholder caveats. Below it, **five monitoring field cards** in order:
  1. **Attendance** — sample count value plus detail note.
  2. **Language proficiency** — languages used for teaching plus a plain-language note; no rating scale.
  3. **Teaching creativity** — qualitative sample note; no score.
  4. **Quality of documentation** — qualitative sample note; no score.
  5. **Achievement of learning targets** — sample targets and recorded evidence; placeholders pending SparkL confirmation.
  Each card carries a **Simulated** chip, a detail note and a placeholder caveat line. Missing entries show a dashed **“Not recorded”** box; nothing is estimated or set to zero.
- **Sample coverage & states:** six fictional records for SPK-EDU-001 to SPK-EDU-006, plus **SPK-EDU-007 Arjun Menon** with no monitoring record — his profile shows “No monitoring record yet”, explains he joined on 12 Jan 2026, and lists the five field labels with “Not recorded”, never zeroes. **SPK-EDU-006 Farah Begum** has **Teaching creativity** stored as `not-recorded` and shown as “Not recorded” while the other four fields remain recorded. Unknown Educator IDs show a clear not-found panel with a link back to the Educator view.

### Donor portal placeholder — `#/donor-portal`

The Donor portal is a **clearly labelled placeholder chip at the top right of the header** (with a **PLACEHOLDER** tag, not in the main menu) linking to `#/donor-portal`. It is separate from the working student, educator, centre and head-only staff records (Educators directory/profiles and Educator view).

- **What the page says:** eyebrow “PLACEHOLDER · NOT A WORKING FEATURE”, title “Donor portal — placeholder”, and the lead “This space is reserved for a future donor area. Donor requirements and functions have not yet been defined and need input from Project SparkL.” It shows “Nothing is shown here on purpose.”, a **Not yet defined** pill, four open questions for Project SparkL (audience/access, what donors could see vs. what stays private, privacy/consent/data-sharing, reporting/ownership) and a closing note that the page will be replaced by a reviewed design once donor needs are defined.
- **No donor data or actions:** the page states that this prototype makes no assumptions about donor needs. There are no donor metrics, impact figures or indicators; no donor records, profiles, accounts or sign-in; no dashboards, reports, charts, exports or downloads; and no donations, messages, forms or other actions. `donorPortalPlaceholder.records` and `donorPortalPlaceholder.actions` are empty arrays, and the only links on the page are navigation links (**Back to Students**, **Read data notes**).
- **Separate and role-independent:** the placeholder opens in every simulated role (default visitor, General viewer, Educator (staff) and Authorised head). It contains no student, educator, centre or monitoring data and is not affected by the head-only Educator view rule. A nested path such as `#/donor-portal/anything` shows the generic not-found page.

### Centre directory and profiles — `#/centres`, `#/centres/<centreId>`

- **Centres** is a primary navigation section for every role alongside Students and Data notes (the menu adds Educators and Educator view only for Authorised head).
- **Centre directory** (`#/centres`) lists all six Need Base India partner homes as cards with centre name, area, simulated student count, educator count, sample sessions completed, linked student/educator names and an **Open centre profile** link. Summary tiles show 6 centres, 12 students, 7 educators and 232 sample sessions completed. The header “Educator directory” action is shown only to Authorised head.
- **Centre profile** (`#/centres/<centreId>`, e.g. `#/centres/rainbow`, `#/centres/snehghar`) has:
  - **Overview** — area, simulated students, educators and sessions completed snapshot; an "About this centre" summary and simulated-data note. For non-head roles the copy notes that full staff educator profiles are limited to Authorised head.
  - **Students at this centre** — linked student cards with avatar, name, UID, standard, current stage, joined SparkL year, home language, current academic year and an **Open student profile** link.
  - **Educators at this centre** — linked educator cards with name, Educator ID, role, start date, sessions completed, students taught, current focus and an **Open educator profile** link for Authorised head. For Educator (staff) and General viewer, names and summary details remain part of the centre record but are static (no educator profile links) with a “Staff profile: Authorised head only” note.
- **Linked journeys:** student and educator links from a centre profile carry a return path so Back returns to that centre profile. Student and educator profiles link their centre name back to the centre profile. (Educator profile links are only available to Authorised head.)
- **Sparse/newly joined case:** Snehghar Home groups two educators — Kavya Hegde (44 sessions) and newly joined Arjun Menon (0 sessions, 0 students taught). Counts are derived from the existing simulated records; nothing is inferred.
- Unknown centre IDs show a clear not-found state with a link back to the centre directory.
- Centre names and areas follow the earlier public centre research; all linked people, counts and session totals are simulated.

### Data notes — `#/about`

- Simulated-data notice, source notes, current dataset totals and coverage.
- Full 51-field list (`fieldList`) with group, type and purpose.
- New assumptions for UID lookup, centre directory grouping, profile ordering, marks/stages, custom progress date range, exams, tracker, educator profiles and phone numbers.
- Earlier assumptions for attendance, learning levels, periodic assessments, observations and school standard vs learning level.
- **Task 4 notes:** the five monitoring fields with their placeholder caveats, coverage of the six simulated monitoring records and the no-record/missing-field examples, the role-aware menu and simulated roles/staff-record access rule (Educators directory/profiles and Educator view limited to Authorised head; Educator (staff) and General viewer keep Students, Centres and Data notes; not-production-security caveat), and the donor portal placeholder notes (top-right chip, requirements not yet defined; no donor data, metrics or actions; separate from working records).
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

## Simulated data — schema 4.0

`src/data/students.json` contains:

- **12 simulated students** across **6 Need Base India centres** (2 per centre), **3 academic years** (2025–26, 2024–25, 2023–24) and 32 academic-year records.
- **51 original field definitions** plus **5 monitoring field definitions** (`monitoringFieldDefinitions`), skill-grade ladders, observation categories, `task3Assumptions`, `profileAssumptions`, `task4Assumptions`, `roleModel` and `donorPortalPlaceholder`.
- **Task 4 additions (schema 4.0):** `monitoringFieldDefinitions` (Attendance, Language proficiency, Teaching creativity, Quality of documentation, Achievement of learning targets — with summary, sample format, placeholder note and what is not shown), `educatorMonitoring` (**6 simulated monitoring records** for `SPK-EDU-001` to `SPK-EDU-006`; 30 field entries = 29 `recorded` + 1 `not-recorded`), `roleModel` (three simulated roles, protected routes, denied-page copy and security caveat), `task4Assumptions` (including the donor placeholder scope note) and `donorPortalPlaceholder` (placeholder copy, open questions and not-included lists, with **empty `records` and `actions` arrays** — no donor data, metrics or actions). Existing students, educators and centres are unchanged.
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
- **Arjun Menon (`SPK-EDU-007`)** — newly joined simulated educator with zero caseload/sessions and only a primary simulated phone number; also has **no monitoring record yet** in the Educator view (explicit empty state listing the five field labels as “Not recorded”).
- **Farah Begum (`SPK-EDU-006`)** — monitoring record with **Teaching creativity** stored as `not-recorded` and shown as “Not recorded” while the other four fields remain recorded.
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
12. **Task 4 — Educator monitoring, role-aware menu & simulated roles** — the five monitoring field labels follow the brief, but their meanings, evidence, who records them, any scales and the monitoring cycle are placeholders pending SparkL confirmation. All six monitoring records are fictional samples for layout/state testing only; no scores, ratings, rankings or recommendations are calculated. The role switch (Authorised head / Educator (staff) / General viewer) is simulated in `sessionStorage` (`sparkl-lens-task4-role`) and is **not authentication or production security**. The top menu follows the chosen role: Students, Centres and Data notes for every role; Educators directory/profiles and Educator view only for Authorised head. Educator (staff) cannot view the Educators directory/profiles because they are one of the staff in it; General viewer is also blocked from Educators and Educator view. Direct URLs are still route-guarded and centre-linked educator cards are static (no profile links) for non-head roles. The simulated monitoring period (“Term 2, 2025–26”) and recorded date (24 Mar 2026) are placeholders.
13. **Donor portal placeholder** — the top-right header chip labelled “Donor portal” + “Placeholder” links to `#/donor-portal` as a labelled placeholder only. Donor requirements and functions have not yet been defined and need Project SparkL input; donor audience, metrics, records, access, reporting and data-sharing are undefined. No donor data, impact measures, dashboards, reports, sign-in, forms or actions are included, and the placeholder is kept separate from the student, educator and centre records.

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
- **Kavya Hegde (`SPK-EDU-001`) — Authorised head only:** full educator profile, simulated phones, 44 sessions, 2 students taught and recent session log. As Educator (staff) or General viewer, Educators is hidden from the menu and direct `#/educators/SPK-EDU-001` URLs show the denied page.
- **Arjun Menon (`SPK-EDU-007`):** newly joined educator empty caseload/session states and missing alternate phone state (Authorised head only).
- **Role-aware menu:** default visitor / General viewer sees **Students · Centres · Data notes**; Educator (staff) sees the same three sections and can open the student directory and centre records, but not Educators or Educator view; Authorised head sees **Students · Educators · Centres · Educator view (HEAD) · Data notes**. The top-right **Donor portal PLACEHOLDER** chip is visible to every role.
- **Centres:** open **Centres** in the navigation, or try `#/centres`, `#/centres/rainbow` and `#/centres/snehghar`. As a non-head role, centre educator cards show summary text with no profile links (“Staff profile: Authorised head only”).
- **Donor portal placeholder:** open the **Donor portal PLACEHOLDER** chip at the top right of the header or go to `#/donor-portal` (it is not in the main menu). It states donor requirements/functions are not yet defined, lists open questions and contains no donor data, metrics, dashboards, records, forms or actions; it opens in every role and is separate from the student/educator records.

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

- **Task 4 implemented & checked (21 December 2026):** **30/30 checks passed** in the Task 4 verification harness (Playwright + production preview build + offline PWA reload):
  - **4.1 fields & simulated records** — five stated monitoring fields in order on the profile; Simulated banner and a Simulated chip on all five cards; 6 sample records + 1 no-record educator + 1 `not-recorded` field; existing counts unchanged (12 students, 7 educators, 6 centres).
  - **4.2 Educator view** — head opens the list (7 rows, record-status column, sorted by Educator ID, neutral count tiles 7/6/1/5) and any profile; row opens profile carrying `from` filters and Back restores the filtered list; unknown ID shows not-found; Open staff profile reaches `#/educators/SPK-EDU-001`; missing field (SPK-EDU-006) shows “Not recorded”; no-record educator (SPK-EDU-007) shows the empty state with five “Not recorded” labels and no zeroes; no ratings/stars/score elements.
  - **4.3 role-aware menu & staff-record access** — default visitor / General viewer sees only Students · Centres · Data notes in the menu (no Educators, no Educator view) and no “Educator directory” action on the student page; direct `#/educator-view`, `#/educator-view/SPK-EDU-001`, `#/educators` and `#/educators/SPK-EDU-001` URLs are all denied with role named and no protected data mounted. Educator (staff) sees the same three-item menu, is blocked on direct Educators and Educator view URLs, can open Students (12 rows) and Centres (6 cards); centre profile educator links are replaced with static names/restricted notes (0 links, 2 restricted notes on Snehghar). Authorised head sees the full five-item menu including Educators and Educator view (HEAD), opens Educators directory (7 rows) + profile and Educator view list/profile. Switching from head on an Educator view profile to General viewer, or on an educator profile to Educator (staff), opens Students (no denied page) and hides both staff sections; manually opened URLs + reload stay denied; sign-in, denied page and Data notes show role rules and the “not authentication / not production security” notices.
  - **4.4 donor portal placeholder** — **Donor portal** appears as a **PLACEHOLDER** chip at the top right of the header, not in the main menu, and becomes active on `#/donor-portal`; the page shows “Donor portal — placeholder” and states that donor requirements and functions have not yet been defined and need Project SparkL input (4 open questions); 0 tables/forms/buttons/inputs/charts/value tiles, 2 navigation links only (`#/students`, `#/about`); opens for default visitor, Educator (staff) and Authorised head with no denied page and no monitoring/student/educator/centre data; mobile 390px no horizontal overflow; offline reload opens the placeholder.
  - **4.5 & regression** — full flow with zero console/page errors; mobile 390px sign-in, Educator list (cards), profile and donor placeholder with no horizontal overflow; **production build reloads offline** (service worker) with Educator view list + profile and donor placeholder working.
  - **Live screenshots captured** in `docs/screens/` for all Task 4 screens (`datahub-educator-view-list.png`, `datahub-educator-view-profile.png`, `datahub-educator-view-fields.png`, `datahub-educator-view-missing.png`, `datahub-educator-view-norecord.png`, `datahub-signin-simulated.png`, `datahub-head-denied.png`, `datahub-educators-denied.png`, `datahub-donor-portal.png`, mobile variants including `datahub-mobile-donor-portal.png`, and the Task 4 Data notes section); educator directory/profile screenshots are captured in the Authorised head role, centre screenshots show the restricted non-head centre view, and earlier screenshots were re-captured with the role-aware header, top-right donor placeholder chip and role chip.
- **Earlier build — 189 automated desktop + mobile browser assertions passed** in `test-task4.cjs` (temporary local Playwright harness): dataset integrity and removal of media fields; UID lookup exact/case-insensitive/partial/unknown/empty; browse name + centre filters and URL state; Back restore; all profile section order; overview, marks, exams, custom date range filtering/invalid/empty/reset/reload reset; tracker matching JSON; absence of photos/videos section/links/media elements; Project SparkL colour palette tokens; missing-data profiles; retained academic years, attendance, learning levels, observations (validation, persistence, isolation); educator directory/ID lookup/filters; educator profiles, phone safety, caseload links/back path, recent session and log, sparse educator; **centre directory cards and summary, Rainbow and Snehghar centre profiles, linked student/educator journeys and return paths, centre inline links, unknown centre state**; Data notes including centre-directory assumptions; unknown routes; duplicate IDs; zero horizontal overflow and zero console errors at 1440px and 390px, including four-tab mobile navigation.
- **12 offline PWA assertions passed** in `test-task4-offline.cjs` for the earlier build: cached profile overview, marks, exam performance, tracker, palette, date-range filtering, retained sections, client-side navigation to educator profile, centre directory and Rainbow centre profile offline, and UID lookup to sparse profile all work with no unexpected console errors.
- Build verified with `npm run build` (TypeScript `tsc --noEmit` + Vite production build + PWA service worker).
- **Live Netlify deployment:** the Task 4 build is deployed to `https://sparkl-lens.netlify.app` (site `sparkl-lens`, Netlify API zip deploy of `dist/`) and checked live for the role-aware header/menu (Students, Centres, Data notes for default visitor and Educator (staff); full menu for Authorised head), top-right Donor portal PLACEHOLDER chip, simulated sign-in, Educators directory/profiles and Educator view list/profile for Authorised head, denied pages for non-head direct `#/educators` and `#/educator-view` URLs, static centre-linked educator cards for non-head roles and the donor portal placeholder with no donor data or actions.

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
      students.json        schema 4.0 simulated students, educators, monitoring records, role model, donor placeholder copy and metadata
      students.ts          typed dataset access and helper functions (incl. monitoring records and donor placeholder copy)
    lib/
      attendance.ts        academic-year/month grouping and attendance totals
      centres.ts           derives centre snapshots (students, educators, sessions)
      format.ts            date, academic-year, weekday and initials formatting
      observations.ts      local observation storage and category labels
      progress.ts          date-range/exam/tracker filtering and subject summaries
      role.ts              simulated role switch session + role-aware path access + safe next-path helper (not authentication)
      router.ts            hash router + return-link helpers
      skillGrades.ts       benchmark/level calculation and per-year snapshots
    components/
      AppShell.tsx         role-aware header menu, top-right donor chip, simulated-data labels, footer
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
      CentreProfile.tsx      centre overview, linked students; linked educator cards (static summary for non-head roles)
      EducatorView.tsx       head-only Educator view list + monitoring profile (five fields, missing/no-record states)
      SignIn.tsx             simulated role switch (Authorised head / Educator (staff) / General viewer)
      HeadAccessDenied.tsx   head-only access-denied page (Educators directory and Educator view variants) naming the current simulated role
      DonorPortal.tsx        labelled donor portal placeholder (undefined requirements; no donor data, metrics or actions)
      DataNotes.tsx        fields, assumptions, method, coverage, Task 4 + donor placeholder notes and limitations
      NotFound.tsx         unknown-route recovery
    App.tsx                routes + route-level head-only guards for #/educators, #/educators/<id>, #/educator-view and #/educator-view/<id>; #/donor-portal placeholder
    main.tsx
    styles.css
    types.ts
  README.md
netlify.toml               Netlify build config (base = datahub)
```

Earlier task submission folders (`task2-submission/`, `task3-submission/`) are snapshots of previous iterations and are not the current prototype.

---

## Prototype limits

- **Simulated role switch only — not authentication / not production security.** The header role chip and `#/sign-in` page switch a simulated role stored in this browser tab (`sessionStorage`, key `sparkl-lens-task4-role`); there are no passwords, accounts, server-side checks or audit logs, and anyone can switch roles. The top menu lists only sections the chosen role can open: Students, Centres and Data notes for every role; Educators directory/profiles and Educator view only for Authorised head. Educator (staff) cannot browse the Educators directory because they are one of the staff in it, and General viewer is also blocked from Educators and Educator view. Route-level checks still stop the protected educator directory/profile and Educator view pages rendering for non-head roles in the prototype (including direct URLs and reloads); centre-linked educator cards are static summary text (no profile links) for non-head roles. Student and centre records and Data notes stay open, and the separate top-right donor portal placeholder is open to every role with no donor or protected data. Real staff sign-in, server-side authorisation, consent handling and audit logging are required before storing real records.
- **Educator monitoring values are simulated placeholders.** The five monitoring field definitions, the placeholder monitoring period (Term 2, 2025–26; sample date 24 Mar 2026) and the six sample monitoring records are fictional samples pending SparkL confirmation; they are not SparkL findings, appraisals or judgements about any real educator. No scores, ratings, rankings or recommendations are calculated, and there is no monitoring data entry, editing or export. SPK-EDU-007 has no record yet; SPK-EDU-006 has Teaching creativity marked “Not recorded”.
- Student, educator, centre, exam, tracker and monitoring records are read-only. Only observations added through the form are saved locally in this browser’s `localStorage` (`sparkl-lens-task3-observations-v1`).
- The progress date range filters the current view only and is not saved. There is no live SparkL tracker or exam import connection.
- The temporary photos/videos section is removed for now; no real photos, videos or phone numbers are stored. Educator phone strings are non-dialable.
- All stage labels, marks, grade bands, remarks, exams, tracker rows, started-school years, educator backgrounds, caseload totals and session logs are simulated placeholders pending confirmation from SparkL staff.
- **Donor portal is a placeholder only — not a working donor area.** The top-right header chip **Donor portal PLACEHOLDER** (not in the main menu) links to `#/donor-portal`. Donor requirements and functions have not yet been defined and need Project SparkL input. The placeholder is independent of the staff-record access rule and is kept separate from the student, educator and centre records. It contains no donor data, metrics, impact measures, dashboards, reports, sample records, sign-in, forms or actions; `donorPortalPlaceholder.records` and `actions` are empty. When donor needs are defined, the placeholder should be replaced by a reviewed design.
