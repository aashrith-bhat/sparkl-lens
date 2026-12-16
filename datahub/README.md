# SparkL Lens — data manager

An offline-first **data management app** for Project SparkL, built around the six Need Base India shelter homes where SparkL runs its foundational learning programme in Bengaluru.

This is a separate app in `datahub/`. The earlier assessment app remains untouched at the repository root.

---

## Screens

<p align="center">
  <img src="docs/screens/overview.png" alt="SparkL Lens overview: six centres, 152 children and 18 educators, with global search in the top bar" width="920" />
</p>

<p align="center">
  <img src="docs/screens/search.png" alt="SparkL Lens global search showing grouped results for Snehghar across centres, children and educators" width="920" />
</p>

| | |
|:---:|:---:|
| <img src="docs/screens/centres.png" alt="Six centres with collaboration timeline" width="440" /> | <img src="docs/screens/children.png" alt="Searchable children database" width="440" /> |
| <img src="docs/screens/educator.png" alt="Educator profile with tenure, subjects taught and SparkL journey" width="440" /> | <img src="docs/screens/settings.png" alt="Supabase sync, exports and offline behaviour" width="440" /> |

<p align="center">
  <img src="docs/screens/overview-mobile.png" alt="SparkL Lens overview on a phone" width="250" />
  <img src="docs/screens/children-mobile.png" alt="Children list on a phone" width="250" />
</p>

---

## What it does

- **Overview** — active children, centres, educators, profile completeness, children by centre, data health, recent updates and programme context.
- **Global search** — search every child, educator, centre and section from the top bar (press `/` or `Ctrl/Cmd+K`), or open the full search page. Results are grouped and link straight to profiles.
- **Centres** — searchable directory of the six SparkL centres with researched names, addresses, schools, collaboration years and milestones, plus direct links to each centre's children and educators.
- **Children** — searchable, filterable database of simulated child records; add, edit, archive, restore and export.
- **Educators** — simulated educator records with role, centres, tenure, subjects and levels taught, training and a journey timeline.
- **Connected records** — child profiles link to their centre and centre educators; centres link to children and educators; educator profiles link to centres, centre children and educator peers. Filters stay in the URL so Back restores the list.
- **Sync & settings** — optional Supabase database sync, offline behaviour, CSV/JSON export, demo reset and data sources.
- **Offline PWA** — installable build with a cached app shell and local data. Changes queue and sync when a connection returns.

---

## Search and connected records

SparkL Lens treats records as a connected graph rather than isolated tables:

- Press **`/`** anywhere outside a text field, or **`Ctrl/Cmd+K`**, to open the global search dialog. Results are grouped into Centres, Children, Educators and Sections; use **↑/↓** and **Enter**, or click a result. The **Search all results** link opens `#/search?q=…` with the complete list.
- Children can be searched by name, record code, standard, school, guardian, language, area, status or notes. Educators match name, code, role, qualification, languages, centres, subjects/levels/focus and journey entries. Centres match name, code, area, address, school, partner, focus, history and milestones.
- From a **child profile**, open the centre, its educators, other children at the centre, or the filtered Children/Educators lists.
- From a **centre profile**, open any child or educator while keeping a **Back to centre** return link.
- From an **educator profile**, open their centre(s), children at their centre (or a per-centre breakdown for the programme team), and other educators they work with.
- The Children, Educators and Centres lists keep their search/filter query in the URL, so returning from a profile restores the same view.

---

## The six centres (researched)

All six are operated by **Need Base India**. SparkL works in 6 of its 10 Bengaluru shelter homes. Centre facts were researched from [projectsparkl.org/centres](https://www.projectsparkl.org/centres) and the individual centre pages, accessed **December 2026**.

| Centre | SparkL since | Area | School |
|---|---:|---|---|
| Snehghar Home | 2020 | Shanthinagar | Akkithimmanahalli Government Higher Primary School |
| Shankara Build Pro Boys Home | 2022 | Shanthinagar | Government Higher Primary School, Shanthinagar |
| Lakshya Udaan Home | 2023 | Siddhapura | Government Higher Primary School, Siddhapura |
| Champion Boys Home | 2024 | Koramangala | Government Primary School, KSRP Police Ground |
| Rainbow Home for Girls | 2024 | Jalahalli | Government Higher Primary School, Jalahalli village |
| Free Basics Girls Home | 2024 | S.R. Puram | Government Primary Girls School, S.R. Puram |

The app also records centre history from the public pages, for example:

- Snehghar began with online sessions in 2021; one Skills Educator was deployed in 2022 with a 27-child pilot.
- Lakshya Udaan began after-school classes in 2023 with 40 children and two Skills Educators.
- Rainbow Home focuses on bridging three-to-four-year functional grade gaps for secondary readiness.
- Free Basics Girls Home is the newest centre and uses community Skills Educators for maths and language fluency.

Programme context on the Overview page — GLAD/NIMHANS diagnosis, weekly educator interactions, twice-yearly intensive training and FLN in Kannada, English and Maths — comes from [The Program](https://www.projectsparkl.org/program/module) and [Our Approach](https://www.projectsparkl.org/about/approach).

---

## Simulated data

All child and educator records are **fictional demo data** and are labelled as such throughout the app.

- **152 children** across the six homes (27, 24, 38, 22, 23, 18).
- **18 educators**: 16 centre-based plus a Programme Lead and Training Coordinator.
- Child profiles include name, code, gender, date of birth, standard, school, centre, join date, home language, guardian details, area, status and notes.
- A small number of fields are deliberately blank to demonstrate data-health checks and the "needs review" filters.
- Educator profiles include role, centres, join date, status, qualification, languages, contact details, subjects/levels/focus taught, and a generated journey of join date, trainings, milestones and role changes.
- Phone numbers are masked demo values and emails use the reserved `.example` domain.

Reset the demo data any time from **Sync & settings → Restore demo records**.

---

## Run it

```bash
cd datahub
npm install
npm run dev
```

Open **http://localhost:5180**.

Production build and offline preview:

```bash
npm run build
npm run preview
```

Open **http://localhost:4180**, load once online, then reload so the service worker controls the page. After that the app shell and data work offline.

---

## Online sync (Supabase)

The app is local-first. Until sync is configured, everything stays in the browser and is stored under the legacy key `sparkl-datahub-v1`, kept so existing local records survive the SparkL Lens rename.

To connect the shared database:

1. Create a Supabase project and note the project URL and anon public key.
2. Run [`sql/schema.sql`](sql/schema.sql) in the Supabase SQL editor. It creates:
   - `centres` (seeded with the six researched centres)
   - `children` and `educators` (JSONB payload + `updated_at`)
   - read-friendly `children_directory` and `educators_directory` views
   - prototype RLS policies for the anon key
3. Open **Sync & settings** in the app, paste the URL and key, and choose **Save & test connection**.
4. The app uploads local changes in batches, then pulls remote updates. It syncs automatically after changes, on reconnect, and refreshes from the server every 60 seconds while online.

### Sync behaviour

- **Local-first:** every add/edit sets the record to "Local" and writes to `localStorage`.
- **Push then pull:** pending children and educators upload first; remote rows then merge by `updatedAt` (newer wins).
- **Offline:** edits stay local; the offline banner appears and changes sync when the connection returns.
- **Manual controls:** **Sync now** retries immediately; connection and sync errors are shown in Settings.

### Prototype security boundary

The anon key is public in the browser. The included RLS policies allow anyone with the key to read and write child and educator rows. Add Supabase Auth, per-centre access rules, backups and a retention policy before storing real child data.

---

## Data and privacy

- Demo records are fictional; replace them with consented NGO records before real use.
- Real child records are sensitive. Use a dedicated device profile, export backups, and clear local data when a device changes hands.
- The app does not store photographs, audio or assessment scores.
- If sync is configured, the selected records are stored in the NGO's Supabase project.
- Only administrative fields are collected. Avoid case notes or sensitive details in the notes field.

---

## Project structure

```
datahub/
  src/
    data/
      centres.ts     six researched centres + programme notes
      seed.ts        deterministic simulated children and educators
    lib/
      analytics.ts   completeness, centre stats, recent activity
      export.ts      CSV and JSON export
      format.ts      dates, tenure, age
      router.ts      hash router and return-link helpers
      search.ts      cross-record search across children, educators, centres, sections
      store.ts       localStorage store and actions
      sync.ts        Supabase push/pull
      useOnline.ts   online/offline hook
    components/      layout, global search dialog, icons, sync manager, toasts, UI primitives
    pages/           Overview, Centres, CentreDetail, Children, ChildDetail,
                     ChildForm, Educators, EducatorDetail, EducatorForm, Settings, Search
    styles.css
  public/            fonts and PWA icons
  sql/schema.sql     Supabase schema and prototype RLS
```

---

## Prototype limits

- No authentication or role-based access; the Supabase policies are permissive.
- No CSV import yet (export only); records are added through the forms.
- Pull is full-table merge (newer `updatedAt` wins); no field-level conflict resolution or deletion tombstones.
- The data is simulated, not real NGO data.
- Centre facts can change; re-check the public Project SparkL pages before presenting them as current.
- This app deliberately does **not** include assessment scoring. That remains in the root SparkL Lens assessment app.
