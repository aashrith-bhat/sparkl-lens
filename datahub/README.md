# SparkL Lens — Student, Educator & Centre Records Prototype

An offline-ready React 19 + TypeScript + Vite web prototype for **Project SparkL staff**. **UID is the primary way to find and open a student record.** The prototype includes a **login gate on every route**, a **Photos & videos placeholder on every student profile**, redesigned student and educator profiles, six partner-centre profiles, current marks and remarks, exam subject performance with a custom view date range, dated tracker remarks, retained academic-year, attendance, learning and observation views, a **head-only Educator view** with five simulated monitoring fields, and a separate **donor portal placeholder** inside the signed-in app.

> **All records and gallery media are simulated — and the login is a prototype gate only.** No real child or staff names, photographs, videos, phone numbers, contact details or identifying information are used. The shared password and 60-minute session are checked in the browser; they are **not production authentication or security**. Real child media must not be uploaded in this build. See [Staff login, session & roles](#staff-login-session--roles) and [Prototype limits](#prototype-limits).

- **Live prototype:** [`https://sparkl-lens.netlify.app`](https://sparkl-lens.netlify.app) — Netlify project `sparkl-lens`
- **Dataset:** [`src/data/students.json`](src/data/students.json) (`schemaVersion: "4.0"`) + separate [`src/data/simulatedMedia.ts`](src/data/simulatedMedia.ts) for gallery samples (no real media files)

---

## Screens

### Latest UI revamp — phone layout, collapsible profiles & Add educator

<p align="center">
  <img src="docs/screens/datahub-student-exams.png" alt="All exams section with compact expandable exam rows; first exam expanded with subject marks and remarks" width="920" />
</p>

| | |
|:---:|:---:|
| <img src="docs/screens/datahub-student-observations.png" alt="Observations section at the bottom of the student profile with compact add-observation form and recorded list" width="440" /> | <img src="docs/screens/datahub-add-educator.png" alt="Add a new educator local demo dialog with name, role, centre, start date and optional current focus" width="440" /> |
| <img src="docs/screens/datahub-educator-profile.png" alt="Compact collapsible educator profile with role snapshot, centre and phone card, and Show sections below" width="440" /> | <img src="docs/screens/datahub-student-subject-performance.png" alt="Expanded subject performance cards for Kannada, English and Maths with latest score, average, best and history" width="440" /> |

<p align="center">
  <em>Mobile — compact menu, student cards, student profile, gallery, observations & Add educator</em><br />
  <img src="docs/screens/datahub-mobile-menu.png" alt="Phone menu open for Authorised head: role, session, navigation, Educator view HEAD, donor placeholder and sign out" width="230" />
  &nbsp;&nbsp;
  <img src="docs/screens/datahub-mobile-directory-cards.png" alt="Phone student directory cards with compact header, 2×2 metadata tiles and Open profile button" width="230" />
  &nbsp;&nbsp;
  <img src="docs/screens/datahub-mobile-profile.png" alt="Phone student profile top with compact header, sticky section bar and two-column snapshot tiles" width="230" />
</p>

<p align="center">
  <img src="docs/screens/datahub-mobile-gallery.png" alt="Phone Photos and videos gallery as a horizontal swipe strip" width="230" />
  &nbsp;&nbsp;
  <img src="docs/screens/datahub-mobile-observations.png" alt="Phone Observations section with compact add-observation form" width="230" />
  &nbsp;&nbsp;
  <img src="docs/screens/datahub-mobile-add-educator.png" alt="Phone Add a new educator demo dialog" width="230" />
</p>

### Staff login, session & Photos and videos placeholder

<p align="center">
  <img src="docs/screens/datahub-login.png" alt="Compact SparkL Lens staff login screen with shared prototype password field and role choice for Educator (staff) or Authorised head" width="920" />
</p>

| | |
|:---:|:---:|
| <img src="docs/screens/datahub-media-gallery.png" alt="Photos and videos gallery placeholder near the bottom of the collapsible student profile with filters and five sample cards" width="440" /> | <img src="docs/screens/datahub-media-empty.png" alt="Empty photos and videos gallery state for a simulated student with an Add first demo photo/video action" width="440" /> |
| <img src="docs/screens/datahub-media-lightbox.png" alt="Photo lightbox showing a simulated reading-circle illustration with date, child, uploader and source details" width="440" /> | <img src="docs/screens/datahub-media-video.png" alt="Simulated video preview modal with play controls and a clear Simulated video no video file label" width="440" /> |
| <img src="docs/screens/datahub-media-upload.png" alt="Add photo or video demo dialog with child search, local file preview, caption and Demo only notice" width="440" /> | <img src="docs/screens/datahub-session.png" alt="Session and staff role page showing the signed-in role, session times, 60-minute inactivity limit and two-role access table" width="440" /> |

<p align="center">
  <em>Mobile — login, gallery placeholder and demo upload dialog</em><br />
  <img src="docs/screens/datahub-mobile-login.png" alt="Compact staff login screen on mobile with password field and role cards" width="230" />
  &nbsp;&nbsp;
  <img src="docs/screens/datahub-mobile-gallery.png" alt="Photos and videos gallery placeholder on a student profile on mobile" width="230" />
  &nbsp;&nbsp;
  <img src="docs/screens/datahub-mobile-media-upload.png" alt="Add photo or video demo dialog on mobile with a selected photo preview" width="230" />
</p>

### Student, educator & centre records

<p align="center">
  <img src="docs/screens/datahub-directory.png" alt="UID-first student directory with UID lookup panel, summary tiles and secondary browse list in the signed-in Authorised head header" width="920" />
</p>

| | |
|:---:|:---:|
| <img src="docs/screens/datahub-student-overview.png" alt="Compact student overview snapshot with sticky section bar and marks section below" width="440" /> | <img src="docs/screens/datahub-student-marks.png" alt="Current marks and remarks with overall percentage, subject cards, marks and class remark" width="440" /> |
| <img src="docs/screens/datahub-student-progress.png" alt="Progress date range and expanded subject performance cards" width="440" /> | <img src="docs/screens/datahub-student-tracker.png" alt="Date-wise tracker remarks with three recent entries and Show all button" width="440" /> |
| <img src="docs/screens/datahub-educator-directory.png" alt="Educator directory with Educator ID lookup, Add educator action, summary tiles and browse list" width="440" /> | <img src="docs/screens/datahub-educator-profile.png" alt="Compact collapsible educator profile with role snapshot, centre and phone card" width="440" /> |
| <img src="docs/screens/datahub-centre-directory.png" alt="Centre directory listing all six Need Base India partner homes with students, educators and session totals" width="440" /> | <img src="docs/screens/datahub-centre-profile.png" alt="Rainbow Home for Girls centre profile with linked simulated students and educators" width="440" /> |

### Head-only Educator view, denied pages & donor placeholder

| | |
|:---:|:---:|
| <img src="docs/screens/datahub-educator-view-list.png" alt="Educator view list for a signed-in Authorised head with seven simulated educators and monitoring record status" width="440" /> | <img src="docs/screens/datahub-educator-view-profile.png" alt="Kavya Hegde monitoring profile with placeholder record and period" width="440" /> |
| <img src="docs/screens/datahub-educator-view-fields.png" alt="Five simulated monitoring field cards: Attendance, Language proficiency, Teaching creativity, Quality of documentation, Achievement of learning targets" width="440" /> | <img src="docs/screens/datahub-educator-view-missing.png" alt="Farah Begum monitoring profile showing Teaching creativity as Not recorded while four fields remain recorded" width="440" /> |
| <img src="docs/screens/datahub-head-denied.png" alt="Educator view access-denied page for signed-in Educator staff with a Switch to Authorised head action" width="440" /> | <img src="docs/screens/datahub-educators-denied.png" alt="Educators directory access-denied page for signed-in Educator staff with no educator records loaded" width="440" /> |
| <img src="docs/screens/datahub-donor-portal.png" alt="Donor portal placeholder page stating that donor requirements and functions are not yet defined, with no donor data, metrics or actions" width="440" /> | <img src="docs/screens/datahub-educator-view-norecord.png" alt="Arjun Menon monitoring profile showing No monitoring record yet with five Not recorded field labels" width="440" /> |

---

## What it does

### Staff login, session & roles

- **Every page is locked until sign-in.** Opening any URL (including a deep link, `#/donor-portal`, or a fresh/incognito tab) while signed out shows only the login screen. No app header, navigation or record data is mounted.
- **Shared prototype password:** `sparkl` for this build. The password is **not displayed on the login page**; the field has a show/hide toggle and clear empty/incorrect password errors.
- **Role choice:** after entering the password, staff choose one of two roles:
  - **Educator (staff):** Students, Centres, Data notes, and Photos & videos for every child (view + demo upload). Educators directory/profiles and Educator view are hidden from the menu and blocked at route level.
  - **Authorised head (NGO head / admin):** everything Educator staff can open, plus the Educators directory/profiles and Educator view.
  - **No General viewer or public mode exists.**
- **60-minute sliding session:** role and expiry are stored in `localStorage` (`sparkl-lens-session-v1`). Reloads and new tabs in the same browser stay signed in. Navigation, clicks, typing, touch and focus renew the expiry (throttled to once every 30 seconds); Sign out clears it. When expired, the app returns to login and remembers the requested page for after sign-in if that role can open it.
- **Role-aware header:** `Signed in: <role> · Session` chip (opens `#/sign-in` as the Session & staff role page while signed in), a **Sign out** button, a compact Simulated label, and the top-right **Donor portal PLACEHOLDER** chip. The main menu lists only sections the role can open.
- **Route-level guards:** direct `#/educators`, `#/educators/<id>`, `#/educator-view` and `#/educator-view/<id>` URLs as Educator show a denied page with **Switch to Authorised head** (signs out, then login with the password returns to the attempted route for a head). No protected records mount.
- **Prototype caveat:** the password and role/session are checked in the browser. This is a shared-password demonstration gate, **not real authentication**.
- **Mobile UI:** on phones the header collapses to a compact brand + menu button (tap for role/session, navigation, donor placeholder and Sign out); the login page hides the removed marketing feature cards and shows only a focused sign-in card. Profile section bars are sticky, horizontally scrollable and auto-scroll the active pill. Directory cards use a compact header (UID + badge on one line, name below), a balanced 2×2 metadata grid and a full-width Open profile button.

### Photos & videos placeholder — every student profile

- **Section on every profile:** `Photos & videos` (`#photos-videos`) sits near the bottom of the collapsible profile, directly above `Observations`, with a jump link in the sticky profile section bar. Every signed-in staff member can open any child's gallery directly by UID. On phones the cards become a horizontal swipe strip.
- **Simulated gallery samples:** 32 illustrated sample items (**23 photos, 9 videos**) across 10 of 12 simulated students, stored separately in `src/data/simulatedMedia.ts` as SVG-style illustrations — **no real photos/videos or binary media files**.
  - Aarav Rao (`SPK-SN-001`): 5 items (3 photos + 2 videos).
  - Kiran Gowda (`SPK-SK-001`): 4 photos, no videos (shows photo-only filtered empty state).
  - Sagar Kumar (`SPK-CH-002`): 1 photo only.
  - Naveen Patil (`SPK-LU-002`) and Deepa Nair (`SPK-FB-002`): empty gallery state.
  - Other students have varied mixes of photos and videos.
- **Gallery UI:** responsive cards (3 columns desktop, 2 tablet; horizontal snap-scroll strip on phones) with photo/video badges, duration badges, date, simulated-sample label, counts and **All / Photos / Videos** filter tabs.
- **Photo lightbox:** click a photo to open a modal with details (date, child, uploader, source), previous/next arrows and keyboard navigation (`←` / `→`), close with Escape, backdrop or ×.
- **Video preview:** seeded videos open in a clearly labelled **Simulated video · no video file** player with play/pause and simulated progress. It is a placeholder preview, not a real video stream.
- **Demo upload (`Add photo/video`):**
  - Choose the child by **UID or name** search (the current child is preselected; another child can be selected). Uploading to another child opens that child's gallery with a success message.
  - Choose a photo or video from a phone camera/library or PC, drag/drop on desktop, preview it locally, add an optional caption, and see the child, file type/size, and uploader role before adding.
  - Validation: missing file, non-media files, empty files and files over 250 MB (demo browser-memory limit) are rejected with clear errors.
  - **Demo only:** the file stays in browser memory for the current session and is **not uploaded or saved**. It is recorded against the signed-in role, appears as a `Demo upload` card, and disappears on reload. No file/caption is written to `localStorage`.
  - The dialog and viewer prominently say not to upload real child photos or videos yet.

### Student directory & profile — `#/students`, `#/students/<UID>`

- **UID-first lookup:** case-insensitive full UID opens the profile immediately; partial UID shows matches; sample UIDs and clear empty/unknown errors. Browse by name and centre as secondary lookup; state is kept in the URL.
- **Student profile order:** a compact Overview summary, then collapsible sections in the requested order: **Marks & remarks** → **Progress date range** → **Subject performance** → **All exams** → **Date-wise tracker remarks** → Academic years → Attendance → Learning levels → **Photos & videos** → **Observations** (add/record an observation last). Marks & remarks, Photos & videos and Observations open initially; the sticky jump bar opens any other section.
- **Overview:** started-school year (placeholder), joined SparkL date/year, current academic year and standard, centre, current stage and “what they are doing now”.
- **Marks, exams & tracker:** current marks/remarks with missing values shown as “Not recorded”; custom view-only beginning/end date range; subject performance cards; compact expandable exam rows (first exam open, others open on tap); date-wise tracker remarks capped to three with Show all. Repeated basic-information blocks from the old overview were removed.
- **Retained sections:** six-level academic-year cards, attendance year/month views, starting/ending learning levels and periodic assessments, and structured observation entry saved in this browser's `localStorage` (`sparkl-lens-task3-observations-v1`). Simulated records are otherwise read-only.

### Educator directory & profiles — `#/educators`, `#/educators/<Educator ID>` (Authorised head only)

- Educator ID lookup and secondary browse with summary tiles (7 simulated educators plus any added locally, 6 centres, 232 sample sessions, 12 linked students). **Add educator** (Authorised head) opens a local demo form, assigns the next `SPK-EDU-…` ID and stores the profile in this browser’s localStorage (`sparkl-lens-added-educators-v1`); it appears in the directory, centre profiles and Educator view with an “Added locally” label and can be removed from its profile.
- Educator profiles are compact and collapsible: Overview (snapshot, focus, centre & simulated phone), Background & approach (merged), Students taught, and Sessions (recent session in detail + earlier log entries folded as expandable rows; repeated session stat tiles removed).
- Arjun Menon (`SPK-EDU-007`) is the newly joined sparse example (zero caseload/sessions, no recent session).
- Educator (staff) cannot open these routes; direct URLs show the denied page.

### Educator view — `#/educator-view`, `#/educator-view/<Educator ID>` (Authorised head only)

- Head-only monitoring area with simulated banner, count tiles (7 educators, 6 monitoring records, 1 no record yet, 5 fields), name/centre filters, table/cards and profiles.
- Five stated monitoring fields on each record card: Attendance, Language proficiency, Teaching creativity, Quality of documentation, Achievement of learning targets — every card labelled Simulated, with placeholder caveats. Missing field shows “Not recorded”; Arjun Menon (`SPK-EDU-007`) shows “No monitoring record yet”. No scores, ratings, rankings or recommendations are calculated.
- Routes are guarded in `App.tsx` before any monitoring data mounts; Educator (staff) gets the denied page.

### Centres — `#/centres`, `#/centres/<centreId>`

- Six Need Base India partner home profiles with derived simulated student/educator/session counts, linked student cards, and linked educator cards for Authorised head.
- For Educator (staff), centre-linked educator cards are static summaries (no profile links) marked “Staff profile: Authorised head only”.
- Student and centre links carry return paths so Back restores the previous view.

### Donor portal placeholder — `#/donor-portal`

- **Inside the signed-in app only:** top-right header chip **Donor portal PLACEHOLDER** (not in the main menu). Signed-out visitors cannot open it.
- Clearly labelled placeholder with no donor data, metrics, impact figures, reports, forms, donor sign-in or actions (`donorPortalPlaceholder.records` and `actions` are empty arrays). Donor requirements still need Project SparkL input.
- Kept separate from student, educator, centre and gallery records.

### Data notes — `#/about`

- Simulated-data notice, source notes, dataset totals, full 51-field list, profile/centre/exam/tracker assumptions and earlier assessment placeholders.
- **Staff login & roles section:** two signed-in roles, locked routes, 60-minute sliding session, route-level checks, shared-password caveat and child-media cautions.
- **Photos & videos placeholder section:** sample counts and coverage, how gallery/lightbox/simulated video/demo upload work, what is not included yet and the next step after the NGO chooses Google Cloud or Cloudflare.
- Task 4 monitoring field notes, donor placeholder boundaries and scope/remaining limitations.

---

## Simulated data — schema 4.0 + simulated media module

`src/data/students.json` remains the student/educator dataset (schema 4.0): 12 simulated students across 6 centres and 3 academic years, 7 simulated educators, 60 exams, 48 tracker rows, 256 attendance sessions, 11 learning-progress records, 16 observations, 51 field definitions, 5 monitoring field definitions, 6 simulated monitoring records, `roleModel` (now two signed-in roles + 60-minute session settings), `task4Assumptions` and the donor placeholder copy. Existing student/educator/centre data is unchanged.

Gallery samples live **outside** `students.json` in [`src/data/simulatedMedia.ts`](src/data/simulatedMedia.ts), keyed by UID and typed in `src/types.ts`. This keeps the boundary clear for future real media: real files must go in private cloud storage with metadata separate from the simulated dataset, never in JSON, frontend bundles, public Netlify output or public buckets.

---

## Run it

```bash
cd datahub
npm install
npm run dev
```

Open **http://localhost:5180**. Sign in with the shared prototype password **`sparkl`** (test-only; not displayed on the login page) and choose **Educator (staff)** or **Authorised head**.

Production build and preview:

```bash
npm run build
npm run preview
```

Open **http://localhost:4180**. The production build registers a service worker for offline app-shell use after first load.

Suggested checks:

1. Open a fresh/incognito window and visit any URL — only the login screen appears. Try a wrong password, then `sparkl`.
2. Sign in as **Educator (staff)** and open **Aarav Rao (`SPK-SN-001`)** → **Photos & videos**: filter photos/videos, open a photo lightbox, play the simulated video preview, and try **Add photo/video** with a local image or video.
3. Check `Naveen Patil (SPK-LU-002)` for the empty gallery, `Kiran Gowda (SPK-SK-001)` for photo-only, and upload to another child by UID/name search.
4. Reload — you stay signed in (60-minute session) while the demo upload disappears.
5. As Educator, open `#/educators` or `#/educator-view` → denied page; switch to Authorised head → password + head role → full Educator view and Educators directory.
6. Open **Data notes** for the gallery and login documentation; check **Donor portal PLACEHOLDER** at top right inside the app only.

---

## Tested journeys

- **Build 5 implementation check (23 December 2026): 49/49 browser checks passed** (Playwright against the production preview build, desktop 1440px + mobile 390×844):
  - **Login & lock:** signed-out login-only state on 11 routes/deep links (including donor/sign-in), no app shell or record data; password not shown on page; empty/incorrect password errors; show/hide toggle; deep-link return after sign-in; 60-minute session TTL stored.
  - **Session:** survives reload and new tab; continues after 50 simulated minutes; sliding renewal on activity and navigation pushes expiry back to 60 minutes; expiry returns to login, clears storage and remembers the requested page; Sign out clears and re-locks.
  - **Roles:** Educator header/nav and denied pages for Educators + Educator view with no data mounted; Switch to Authorised head requires password and returns to attempted route; head full nav, Educators directory/profile and Educator view list/profile; switching role re-checks destination access; old General viewer text absent.
  - **Gallery:** jump link scrolls to section; Aarav 5 items (3 photos/2 videos) with correct filters, badges and labels; photo lightbox details + next/previous + Escape; simulated video player advances without a real `<video>` file; Kiran photo-only filtered empty state; Naveen empty state.
  - **Demo upload:** child preselected; demo-only wording; missing-file and wrong-type validation; local photo preview and upload to current child; `Demo upload`/`This session only` labels; local viewer; no caption/file persisted to `localStorage`; reload clears demo upload but keeps login; name search uploads video to Ananya (`SPK-RB-001`), navigates to her gallery with 6 items and success banner; local video opens in real `<video>` with blob URL; UID search works; Escape cancels; reload returns to 5 seeded items.
  - **Data notes, mobile & header:** gallery/login/role documentation present with no old placeholder/role wording; no horizontal overflow on desktop or mobile login, directory, gallery, lightbox and upload dialog; head header/nav fits at 1440, 1280, 1024 and 768px; zero console/page errors.
- Build verified with `npm run build` (TypeScript `tsc --noEmit` + Vite production build + PWA service worker).
- Production PWA offline check passed: after one online load/sign-in, reloading offline kept the 60-minute session, rendered Aarav Rao's 5-item gallery, allowed offline navigation to Naveen Patil's empty gallery and showed zero console errors.
- Earlier Task 4 evidence is preserved in `task4-submission/` as a historical snapshot; the live app now uses the login gate and two-role model described above.

---

## Project structure

```text
datahub/
  index.html
  package.json
  vite.config.ts
  public/                    fonts and PWA icons
  src/
    data/
      students.json          schema 4.0 simulated students/educators/centres, monitoring records, two-role model, donor placeholder copy
      students.ts            typed dataset access and helper functions
      simulatedMedia.ts      32 simulated gallery samples per UID + media placeholder notes (no real media files)
    lib/
      auth.ts                prototype shared-password check, 60-minute sliding localStorage session + staff session hook
      role.ts                role definitions, route access + safe next-path helpers
      mediaStore.ts          browser-memory demo upload store (session-only, not persisted)
      mediaFormat.ts         duration and file-size formatting
      attendance.ts / centres.ts / format.ts / observations.ts / progress.ts / router.ts / skillGrades.ts
    components/
      AppShell.tsx           signed-in role-aware header (session chip, Sign out), nav, donor chip, footer
      StudentMediaSection.tsx  Photos & videos gallery, filters, lightbox, simulated player, upload orchestration
      MediaUploadDialog.tsx    child search + local file preview + demo upload dialog
      Modal.tsx              accessible portal modal (focus, Escape, backdrop, scroll lock)
      SimulatedMediaArt.tsx  SVG illustration scenes for simulated media
      StudentOverview.tsx / StudentProgressSection.tsx / AcademicYearsSection.tsx / AttendanceSection.tsx / LearningSection.tsx / ObservationsSection.tsx
      Icon.tsx / ui.tsx
    pages/
      Login.tsx              full-screen login gate (password, show/hide, role choice)
      SignIn.tsx             signed-in Session & staff role page at #/sign-in
      StudentProfile.tsx     ordered profile composition incl. Photos & videos + section scroll
      Directory.tsx / EducatorDirectory.tsx / EducatorProfile.tsx / CentreDirectory.tsx / CentreProfile.tsx
      EducatorView.tsx       head-only Educator view list + monitoring profile
      HeadAccessDenied.tsx   denied page for Educator staff on Educators/Educator view routes
      DonorPortal.tsx        labelled placeholder inside the signed-in app (no donor data/actions)
      DataNotes.tsx          field list, assumptions, gallery/login notes, limitations
      NotFound.tsx
    App.tsx                  login gate + route-level guards + session activity renewal
    main.tsx
    styles.css
    types.ts
  README.md
netlify.toml                 Netlify build config (base = datahub)
```

---

## Prototype limits

- **Prototype login only — not production security.** Shared password `sparkl`, role choice and session are all browser-side. There are no real staff accounts, server-side checks, audit logs, rate limiting or consent handling, and anyone who knows the password can choose either role. Real staff sign-in will use individual Google Workspace accounts before any real child data or media is stored.
- **Gallery is a placeholder.** Seeded items are illustrations, not real photos/videos. Demo uploads stay in browser memory only, disappear on reload, are not shared across devices and are limited to 250 MB. There is **no cloud storage, upload API, transcoding, signed URL, thumbnail/EXIF pipeline, moderation or media deletion workflow** yet.
- **Next phase pending NGO decision:** after the NGO confirms Google Cloud vs Cloudflare and the consent/privacy/data-residency rules, replace the placeholder with real private media storage, phone/PC direct upload, transcoded playback, short-lived signed URLs and Head moderation/deletion controls.
- **Donor portal is a placeholder only.** Visible only inside the signed-in app; no donor data, metrics, reports, sign-in or actions. Needs Project SparkL input before any design work.
- **All records are simulated and mostly read-only.** Only new observations persist in `localStorage`; demo gallery uploads persist only for the browser session. Monitoring fields, records, period and dates are fictional placeholders; no scores/ratings are calculated.
- Centre names/areas follow earlier public research; all linked people, counts, session totals, marks, exams, tracker rows and media samples are simulated.
