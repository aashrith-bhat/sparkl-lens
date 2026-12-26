# SparkL Lens

> **Two versions live in this repository**
>
> - **v2 - SparkL Lens Data Hub (`datahub/`, current NGO focus):** a login-protected, offline-ready prototype with UID-first student lookup, student/educator/centre directories and profiles, current marks and remarks, exam subject performance with a custom progress date range, dated tracker remarks, retained multi-year academic, attendance, learning-level and observation views, a **Photos & videos placeholder gallery** on every student profile (simulated sample media plus browser-session-only demo upload from phone or PC), a **head-only Educator view** with five simulated monitoring fields protected by a role-aware menu, and a separate labelled **donor portal placeholder** chip at the top right inside the app. There is **no General viewer**: every route requires sign-in with the shared prototype password and a choice of **Educator (staff)** or **Authorised head (NGO head / admin)**; sessions last 60 minutes after the last activity. Staff records — Educators directory/profiles and Educator view — are shown only to Authorised head. All records and gallery media are simulated; the login is a prototype gate, not production security. Live at [sparkl-lens.netlify.app](https://sparkl-lens.netlify.app). See [`datahub/README.md`](datahub/README.md).
> - **v1 — SparkL Lens assessment app (this root app):** the earlier verbal + written assessment prototype, preserved here unchanged.
>
> Run v2 with `cd datahub && npm install && npm run dev` (port 5180). Run the assessment app below with `npm run dev` (port 5173).

A local-first field assessment app for **Project SparkL**. It supports the existing verbal/reading assessment and adds a **paper-first written assessment** for Kannada, English and Maths.

The field context is two NGO school visits a year, roughly eight hours of one-on-one time, one laptop, one phone and unreliable internet. SparkL Lens is therefore built to work offline first: the app shell is cached, written pages are photographed and stored on the device, and records upload to Supabase when a connection returns.

> This is a prototype, not a validated SparkL assessment. The levels, written tasks, rubric and fluency thresholds are drafts. Written evidence is teacher-marked, not handwriting OCR.

---

## The field workflow

1. **Before the visit** — install the app on the laptop while internet is available. Optionally configure Supabase.
2. **At the school** — open the installed app. No connection is required for the verbal or written workflow.
3. **One-on-one written check** — the child writes on paper. The volunteer photographs the page, marks three criteria and moves to the next task.
4. **One-on-one verbal check** — use the existing automatic or educator-assisted reading flow.
5. **Later** — when the laptop or phone has internet, queued written reports and page photos upload to Supabase.

A written check is three short tasks and should take roughly **8–10 minutes per child**. A verbal quick check is roughly **5 minutes**.

### Devices

- The **laptop** is the primary device. Use its webcam or choose a photo from its filesystem.
- The **phone** can run the same installed app and use its camera. It syncs its own records when online.
- Offline transfer of photos from the phone to the laptop is **not automatic**. If the laptop has a camera, capture there; otherwise let the phone sync directly when internet returns.

---

## Screens

### Data Hub (v2) — student, educator & centre records

Live prototype: [sparkl-lens.netlify.app](https://sparkl-lens.netlify.app) · [Data Hub README](datahub/README.md)

<p align="center">
  <img src="datahub/docs/screens/datahub-directory.png" alt="UID-first student directory with UID lookup panel, summary tiles and secondary browse list in the signed-in Authorised head header" width="920" />
</p>

| | |
|:---:|:---:|
| <img src="datahub/docs/screens/datahub-student-overview.png" alt="Compact student overview with current snapshot, status and sticky section bar" width="440" /> | <img src="datahub/docs/screens/datahub-student-marks.png" alt="Marks and remarks section with overall percentage, subject cards, marks and class remark" width="440" /> |
| <img src="datahub/docs/screens/datahub-student-progress.png" alt="Progress date range with expanded subject performance cards" width="440" /> | <img src="datahub/docs/screens/datahub-student-exams.png" alt="All exams section with expandable exam rows; first exam open with subject marks" width="440" /> |
| <img src="datahub/docs/screens/datahub-student-tracker.png" alt="Date-wise tracker remarks with three recent remarks and Show all button" width="440" /> | <img src="datahub/docs/screens/datahub-student-observations.png" alt="Observations section at the bottom of the student profile with add-observation form" width="440" /> |
| <img src="datahub/docs/screens/datahub-educator-directory.png" alt="Educator directory with Educator ID lookup, Add educator action, summary tiles and browse list" width="440" /> | <img src="datahub/docs/screens/datahub-educator-profile.png" alt="Compact collapsible educator profile with role snapshot, contact card and collapsed sections" width="440" /> |
| <img src="datahub/docs/screens/datahub-centre-directory.png" alt="Centre directory listing all six Need Base India partner homes with students, educators and session totals" width="440" /> | <img src="datahub/docs/screens/datahub-centre-profile.png" alt="Rainbow Home for Girls centre profile with linked simulated students and educators" width="440" /> |

### Mobile revamp — compact menu, cards, profiles & gallery

<p align="center">
  <img src="datahub/docs/screens/datahub-mobile-menu.png" alt="Phone header menu open with signed-in Authorised head role, navigation links, donor placeholder and sign out" width="230" />
  &nbsp;&nbsp;
  <img src="datahub/docs/screens/datahub-mobile-directory.png" alt="Phone student directory with compact brand header and menu button" width="230" />
  &nbsp;&nbsp;
  <img src="datahub/docs/screens/datahub-mobile-directory-cards.png" alt="Phone student directory cards with compact header and balanced two-column metadata tiles" width="230" />
</p>

<p align="center">
  <img src="datahub/docs/screens/datahub-mobile-profile.png" alt="Phone student profile with sticky horizontally scrollable section bar and compact two-column snapshot tiles" width="230" />
  &nbsp;&nbsp;
  <img src="datahub/docs/screens/datahub-mobile-gallery.png" alt="Phone Photos and videos gallery as a horizontal swipe strip" width="230" />
  &nbsp;&nbsp;
  <img src="datahub/docs/screens/datahub-mobile-observations.png" alt="Phone Observations section with compact add-observation form" width="230" />
</p>

<p align="center">
  <img src="datahub/docs/screens/datahub-mobile-educator-profile.png" alt="Phone educator profile with compact overview and collapsed sections" width="230" />
  &nbsp;&nbsp;
  <img src="datahub/docs/screens/datahub-mobile-add-educator.png" alt="Phone Add a new educator demo dialog" width="230" />
  &nbsp;&nbsp;
  <img src="datahub/docs/screens/datahub-mobile-student-card.png" alt="Single phone student card with UID, badge, name, 2×2 metadata grid and Open profile action" width="230" />
</p>

### Build 5 — staff login, 60-minute session & Photos and videos placeholder

<p align="center">
  <img src="datahub/docs/screens/datahub-login.png" alt="Compact SparkL Lens login screen with shared prototype password field and Educator / Authorised head role choice" width="920" />
</p>

| | |
|:---:|:---:|
| <img src="datahub/docs/screens/datahub-media-gallery.png" alt="Photos and videos gallery placeholder near the bottom of the student profile with simulated samples and filter tabs" width="440" /> | <img src="datahub/docs/screens/datahub-media-upload.png" alt="Demo Add photo or video dialog with child search, local preview, caption and Demo only notice" width="440" /> |
| <img src="datahub/docs/screens/datahub-media-lightbox.png" alt="Photo lightbox preview with simulated placeholder details" width="440" /> | <img src="datahub/docs/screens/datahub-media-empty.png" alt="Empty Photos and videos state for a simulated student" width="440" /> |
| <img src="datahub/docs/screens/datahub-add-educator.png" alt="Add a new educator demo dialog for the Authorised head" width="440" /> | <img src="datahub/docs/screens/datahub-session.png" alt="Session and staff role page with current session and two-role access table" width="440" /> |

<p align="center">
  <em>Mobile — login, gallery placeholder and demo upload</em><br />
  <img src="datahub/docs/screens/datahub-mobile-login.png" alt="Compact staff login on mobile" width="230" />
  &nbsp;&nbsp;
  <img src="datahub/docs/screens/datahub-mobile-gallery.png" alt="Photos and videos gallery placeholder on mobile" width="230" />
  &nbsp;&nbsp;
  <img src="datahub/docs/screens/datahub-mobile-media-upload.png" alt="Demo upload dialog on mobile" width="230" />
</p>

### Task 4 — head-only Educator view, sign-in & donor portal placeholder

<p align="center">
  <em>Signed-in Authorised head — Educator view list with monitoring records</em><br />
  <img src="datahub/docs/screens/datahub-educator-view-list.png" alt="Signed-in Authorised head Educator view list of seven simulated educators with monitoring record status" width="920" />
</p>

| | |
|:---:|:---:|
| <img src="datahub/docs/screens/datahub-educator-view-profile.png" alt="Kavya Hegde monitoring profile with placeholder record and period" width="440" /> | <img src="datahub/docs/screens/datahub-educator-view-fields.png" alt="Five simulated monitoring field cards: Attendance, Language proficiency, Teaching creativity, Quality of documentation, Achievement of learning targets" width="440" /> |
| <img src="datahub/docs/screens/datahub-head-denied.png" alt="Access-denied page for Educator (staff) on the Educator view routes" width="440" /> | <img src="datahub/docs/screens/datahub-educators-denied.png" alt="Access-denied page for Educator (staff) on the Educators directory" width="440" /> |
| <img src="datahub/docs/screens/datahub-educator-view-missing.png" alt="Farah Begum profile showing Teaching creativity as Not recorded" width="440" /> | <img src="datahub/docs/screens/datahub-educator-view-norecord.png" alt="Arjun Menon profile showing No monitoring record yet with five Not recorded field labels" width="440" /> |

<p align="center">
  <em>Donor portal placeholder — inside the signed-in app only; no donor data, metrics or actions</em><br />
  <img src="datahub/docs/screens/datahub-donor-portal.png" alt="Donor portal placeholder stating donor requirements and functions are not yet defined and need Project SparkL input" width="920" />
</p>

<p align="center">
  <em>Mobile — Educator view and donor placeholder</em><br />
  <img src="datahub/docs/screens/datahub-mobile-educator-view.png" alt="Educator view list on mobile" width="230" />
  &nbsp;&nbsp;
  <img src="datahub/docs/screens/datahub-mobile-donor-portal.png" alt="Donor portal placeholder on mobile" width="230" />
</p>

### Assessment app (v1)

#### Verbal assessment

<p align="center">
  <img src="docs/screens/overview.png" alt="Cohort overview" width="920" />
</p>

| | |
|:---:|:---:|
| <img src="docs/screens/assess.png" alt="Verbal assessment setup" width="440" /> | <img src="docs/screens/auto-setup.png" alt="Automatic versus educator-assisted mode" width="440" /> |
| <img src="docs/screens/auto-session.png" alt="Child reading a Kannada word aloud" width="440" /> | <img src="docs/screens/auto-maths.png" alt="Maths item with a number pad" width="440" /> |
| <img src="docs/screens/reports.png" alt="Reports dashboard" width="440" /> | <img src="docs/screens/report.png" alt="Detailed verbal report" width="440" /> |
| <img src="docs/screens/session.png" alt="Educator-assisted item" width="440" /> | <img src="docs/screens/result.png" alt="Educator result screen" width="440" /> |

#### Written assessment

| | |
|:---:|:---:|
| <img src="docs/screens/written-home.png" alt="Written checks home with history and sync status" width="440" /> | <img src="docs/screens/written-setup.png" alt="Written check setup with learner and task preview" width="440" /> |
| <img src="docs/screens/written-session.png" alt="Written task with page photo and teacher rubric" width="440" /> | <img src="docs/screens/written-report.png" alt="Written report with page photos and rubric" width="440" /> |

#### Evidence

| | |
|:---:|:---:|
| <img src="docs/screens/learner-profile.png" alt="Learner profile with verbal and written evidence" width="440" /> | <img src="docs/screens/evidence.png" alt="Evidence library" width="440" /> |

---

## Tech stack

- React 19 + TypeScript, built with Vite 6.
- Installable PWA with a generated service worker and offline app shell.
- `localStorage` for learner, verbal and written metadata.
- **IndexedDB** for compressed written-page photos.
- Optional **Supabase** sync: REST for written records and Storage for photos.
- Browser Web Speech API for verbal reading capture.
- A child-operated number pad for maths answers and counting.
- Locally bundled fonts and the five source PDFs.

---

## Run it

```bash
npm install
npm run dev
```

Open **http://localhost:5173**.

For the installable/offline build:

```bash
npm run build
npm run preview
```

Open **http://localhost:4173**. Load it once online, then use it offline. The app registers the service worker only in the production build.

To test offline:

1. Open the preview URL once and wait for the app to load.
2. Reload once so the service worker controls the page.
3. Disconnect the network and reload.
4. Navigate to **Written** and complete a check. It should save locally.

---

## What is in it

| Screen | What it does |
| --- | --- |
| **Overview** | Cohort snapshot, learners with the widest gap, level spread, recent verbal reports and the evidence anchor. |
| **Assess** | Automatic or educator-assisted verbal assessment, with a browser/microphone/network preflight. |
| **Automatic session** | Child-led reading assessment. Speech handles reading, sounds and comprehension; maths uses a number pad. |
| **Written** | Dashboard of written checks, offline/sync status, page-photo counts and recent reports. |
| **Written setup** | Choose learner and subject, preview the three draft written tasks, and start a check. |
| **Written session** | One task at a time. Photograph the page, mark three criteria, add a note, then save and move on. |
| **Written report** | Band, rubric score, page photos, per-criterion marks, teacher note and next step. |
| **Reports** | Verbal reports dashboard with fluency mix, breakdowns, quick-check flags and filters. |
| **Learner profile** | Verbal subject cards and progress chart, plus the latest written evidence and links to both reports. |
| **Settings** | Grading, level map, item bank, **Supabase sync**, exports, privacy and reset. |

The app ships with **12 seeded learners**, **55 seeded verbal reports** and **8 speech trials**. Written checks start empty. The data is fictional and can be reset in **Settings → Data & privacy**.

---

## Written assessment

### Why paper first

Handwriting recognition for Kannada, especially children's akshara and early writing, is not reliable enough to score automatically. The written module therefore treats the page itself as the evidence:

1. The child writes on paper.
2. The volunteer photographs the page.
3. The app compresses and stores the image locally.
4. The volunteer marks three criteria from **0 to 2**.
5. The report stores the photo, marks and note.

This works offline, works for Kannada, and keeps the teacher in control.

### Draft tasks

Each subject has a three-task sample:

- **Kannada** — letters, words, one sentence
- **English** — letters, words, one sentence
- **Maths** — numbers, sums, number names

Each task has three criteria such as accuracy, formation, spacing, sentence structure, spelling or working. Scores are **0 = not yet**, **1 = partly**, **2 = secure**.

Draft band thresholds:

- **Secure:** 75% or more of available marks
- **Developing:** 45–74%
- **Emerging:** below 45%

These tasks and thresholds are a starting point. They should be reviewed by a Kannada educator and SparkL before a real visit.

### What is not automatic

- No handwriting OCR.
- No automatic scoring of written answers.
- No claim that a photo proves a child's full writing ability.
- No replacement for a teacher's judgement.

---

## Verbal assessment

The existing verbal flow remains:

- Six draft rungs per subject.
- Quick check: two items per rung, one to clear, up to four attempts.
- Full ladder: three items per rung, two to clear by default.
- Child-led automatic speech scoring, with an educator-assisted fallback.
- Accuracy, pace, pauses and confidence, with low-confidence items flagged.
- Detailed verbal reports and the existing reports dashboard.

Speech recognition uses the browser's Web Speech API. It may need network access, Chrome and a secure context. It is not offline speech recognition and has not been validated on the cohort. Maths uses the number pad and does not need speech.

---

## Offline and sync

### Offline

- The production build is an installable PWA.
- Workbox precaches the HTML, JS, CSS, fonts and icons.
- Learner metadata and written records live in `localStorage`.
- Written page photos live in IndexedDB as compressed JPEGs.
- The app requests persistent storage when a written check starts, where the browser supports it.

### Sync

Written records are marked **Queued** when saved. If Supabase is configured:

- Records and photos upload when online.
- The app tries pending uploads automatically after a new record and when the connection returns.
- **Sync now** in Written or Settings retries immediately.

Setup is in [`supabase/README.md`](supabase/README.md), with the SQL in [`supabase/schema.sql`](supabase/schema.sql).

**Current scope:** upload from the field device to Supabase. Pulling records back onto a second device, authentication and deletion policies are not implemented yet. The included RLS policies are permissive for a college prototype and must be tightened before real child data is uploaded.

---

## Data and privacy

- Learner records use anonymous codes, not names.
- Written page photos are sensitive child records. Keep the device protected and clear local data when it changes hands.
- Photos stay in this browser unless Supabase sync is configured.
- The Supabase anon key is stored in this browser. It is a public key, not a secret; RLS is the protection boundary.
- No audio is stored. Browser speech recognition may process audio externally.
- Consent is recorded as a flag, not a signed document.
- A JSON backup includes written metadata but **not** the page photos. Use Supabase or a device backup for the images.

---

## Project structure

```
src/
  data/
    curriculum.ts    verbal ladders and item bank
    written.ts       written task sets, criteria and bands
    evidence.ts      research content
    seed.ts          demo learners and verbal reports
  lib/
    autoAssess.ts    verbal transcript scoring and fluency
    reporting.ts     verbal report narrative
    photoStore.ts    IndexedDB photo storage and compression
    sync.ts          Supabase upload queue
    store.ts         localStorage app state
    useSpeech.ts     browser speech capture
  pages/
    Assess, Session, AutoSession, Reports, ReportDetail
    Written, WrittenSetup, WrittenSession, WrittenReport
    Learners, LearnerDetail, SpeechLab, Evidence, Settings
  components/
    SyncManager, PhotoCapture, shell, ladders, modal, toast, icons
supabase/
  schema.sql         written table, photo bucket and prototype RLS
  README.md          sync setup
public/
  docs/              five source PDFs
  fonts/             locally served fonts
  icon-*.png         PWA icons
docs/screens/        screenshots
```

---

## Prototype limits and next steps

- Validate the written rubric and task set with a Kannada educator.
- Add editable written task sets per class or standard.
- Run a real 8-hour visit and measure minutes per child, photo quality and sync reliability.
- Add a proper Supabase auth and RLS model before child data leaves the device.
- Add two-way sync and photo pull for a second device.
- Add import/restore for written photos.
- Test on the actual laptop, phone, camera and shared Wi-Fi/hotspot.
- Agree consent, retention and deletion policies with the NGO.
- Do not treat verbal or written results as validated learning outcomes yet.

---

## Credits

- Built from **Project SparkL — Team Syndicate**, Tasks 1–4 and the Skill Map (October–November 2026).
- Interface: **Instrument Sans**; reading content and level names: **Literata**; Kannada: **Noto Serif Kannada** and **Noto Sans Kannada**.
- No analytics or tracking. Browser speech recognition and optional Supabase sync are the only network-backed features.

---

© 2026 Team Syndicate — Project SparkL. Prototype for college review; not intended for production use.
