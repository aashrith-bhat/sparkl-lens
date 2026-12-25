import {
  ACADEMIC_YEARS,
  CENTRES,
  DONOR_PORTAL_PLACEHOLDER,
  EDUCATORS,
  MONITORING_FIELD_DEFINITIONS,
  OBSERVATION_CATEGORIES,
  PROFILE_ASSUMPTIONS,
  ROLE_MODEL,
  STUDENT_DATA,
  STUDENTS,
  SUBJECT_IDS,
  TASK3_ASSUMPTIONS,
  TASK4_ASSUMPTIONS,
  getLadder,
  getMonitoringRecord,
  totalSessionsForEducator,
} from "../data/students";
import {
  MEDIA_PLACEHOLDER_NOTES,
  SIMULATED_MEDIA_BY_UID,
} from "../data/simulatedMedia";
import type { ProfileAssumptions } from "../types";
import { SESSION_TTL_MINUTES } from "../lib/auth";
import { formatAcademicYear } from "../lib/format";
import { useRoleSession } from "../lib/role";
import { Icon } from "../components/Icon";
import { PageHeader, SimulatedBanner } from "../components/ui";

const PROFILE_ASSUMPTION_ROWS: Array<{ key: keyof ProfileAssumptions; label: string }> = [
  { key: "uidLookup", label: "UID-first lookup" },
  { key: "centres", label: "Centre directory" },
  { key: "studentProfile", label: "Student profile order" },
  { key: "marksAndStage", label: "Marks, remarks & stage" },
  { key: "progressDateRange", label: "Custom progress date range" },
  { key: "exams", label: "Exam subject performance" },
  { key: "tracker", label: "Tracker remarks" },
  { key: "educators", label: "Educator profiles" },
  { key: "phoneNumbers", label: "Educator phone numbers" },
];

export function DataNotesPage() {
  const roleSession = useRoleSession();
  const canOpenEducatorDirectory = roleSession.roleDef.canOpenEducatorDirectory;
  const method = STUDENT_DATA.skillGradeMethod;
  const examCount = STUDENTS.reduce((total, student) => total + student.exams.length, 0);
  const trackerCount = STUDENTS.reduce(
    (total, student) => total + student.trackerEntries.length,
    0,
  );
  const totalSessions = EDUCATORS.reduce(
    (total, educator) => total + totalSessionsForEducator(educator),
    0,
  );
  const sessionLogCount = EDUCATORS.reduce(
    (total, educator) => total + educator.sessions.length,
    0,
  );
  const simulatedMediaItems = Object.values(SIMULATED_MEDIA_BY_UID).flat();
  const simulatedPhotoCount = simulatedMediaItems.filter((item) => item.kind === "photo").length;
  const simulatedVideoCount = simulatedMediaItems.length - simulatedPhotoCount;
  const studentsWithSeededMedia = Object.values(SIMULATED_MEDIA_BY_UID).filter(
    (items) => items.length > 0,
  ).length;

  return (
    <>
      <PageHeader
        eyebrow="Prototype notes"
        title="Data notes &amp; field list"
        subline="How the login-protected prototype organises simulated UID-first student, educator and centre records, the Photos &amp; videos placeholder, marks, exams, tracker remarks, earlier attendance, learning and observation records, the Authorised-head Educators directory and Educator view, and the labelled donor portal placeholder; plus what still needs confirmation before real use."
        actions={
          <a className="btn" href="#/students">
            <Icon name="arrow-left" size={14} /> Back to student directory
          </a>
        }
      />

      <SimulatedBanner>{STUDENT_DATA.notice}</SimulatedBanner>

      <div className="notes-grid">
        <div className="notes-stack">
          <section className="panel" aria-labelledby="records-source-title">
            <div className="section-head">
              <div>
                <h2 id="records-source-title">Where these records come from</h2>
                <p className="section-sub">
                  Simulated student and educator data; public centre names only.
                </p>
              </div>
              <span className="sim-chip">Simulated</span>
            </div>
            <ul className="note-list">
              {STUDENT_DATA.sourceNotes.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
            <p className="source-foot">
              Scope: {STUDENT_DATA.scope} The dataset has {STUDENTS.length} simulated students
              across {CENTRES.length} centres and {ACADEMIC_YEARS.length} academic years (
              {ACADEMIC_YEARS.map(formatAcademicYear).join(", ")}), plus {EDUCATORS.length}{" "}
              simulated educators. It stores {examCount} exam records, {trackerCount} tracker
              remarks, {totalSessions} sample sessions across educator caseloads and{" "}
              {sessionLogCount} recent session-log entries. Task 4 adds schema{" "}
              {STUDENT_DATA.schemaVersion} educator monitoring fields:{" "}
              {MONITORING_FIELD_DEFINITIONS.length} monitoring field definitions,{" "}
              {EDUCATORS.filter((educator) => getMonitoringRecord(educator.educatorId)).length}{" "}
              simulated monitoring records and a signed-in staff role model. A donor portal
              placeholder chip at the top right of the header (<code>
                {DONOR_PORTAL_PLACEHOLDER.route}
              </code>
              ) adds copy only — no donor data, metrics or actions. The same JSON file drives the
              directory, profiles and these notes. Authorised head can also add browser-local demo
              educators from the Educators directory; those are stored separately in this browser
              (never in the JSON) and receive the next <code>SPK-EDU-…</code> ID.
            </p>
          </section>

          <section className="panel" aria-labelledby="fields-title">
            <div className="section-head">
              <div>
                <h2 id="fields-title">Chosen fields</h2>
                <p className="section-sub">
                  Personal, enrolment, current snapshot, marks, exam, tracker, educator, academic,
                  attendance, learning-progress and observation fields used by the prototype
                  views.
                </p>
              </div>
              <span className="year-count">{STUDENT_DATA.fieldList.length} fields</span>
            </div>
            <div className="table-scroll">
              <table className="field-table">
                <thead>
                  <tr>
                    <th scope="col">Field</th>
                    <th scope="col">Group</th>
                    <th scope="col">Type</th>
                    <th scope="col">Why it is included</th>
                  </tr>
                </thead>
                <tbody>
                  {STUDENT_DATA.fieldList.map((field) => (
                    <tr key={field.key}>
                      <td>
                        <code>{field.key}</code>
                      </td>
                      <td>{field.group}</td>
                      <td className="nowrap">{field.type}</td>
                      <td>{field.description}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="source-foot">
              Not included in the student JSON: real photographs or videos, real phone numbers,
              guardian names, addresses, date of birth or sensitive case notes. Photos &amp; videos
              in this build are simulated sample media kept separately in the gallery data module,
              plus browser-only demo uploads; no real media files are stored. Educator phone
              numbers are non-dialable placeholder strings. Missing values such as home language or
              a missing subject mark are stored as <code>null</code> and shown as “Not recorded”
              rather than filled with guesses. The original {STUDENT_DATA.fieldList.length} field
              definitions are unchanged; the five Task 4 monitoring fields are listed in the Task 4
              section below.
            </p>
          </section>

          <section className="panel" aria-labelledby="profile-assumptions-title">
            <div className="section-head">
              <div>
                <h2 id="profile-assumptions-title">
                  UID lookup, profile, progress, tracker &amp; educator assumptions
                </h2>
                <p className="section-sub">
                  What the newer profile and centre directory features mean in this prototype and
                  what still needs confirmation from SparkL staff.
                </p>
              </div>
              <span className="placeholder-pill">Placeholders pending confirmation</span>
            </div>
            <ul className="note-list">
              {PROFILE_ASSUMPTION_ROWS.map((row) => (
                <li key={row.key}>
                  <strong>{row.label}:</strong> {PROFILE_ASSUMPTIONS[row.key]}
                </li>
              ))}
            </ul>
            <p className="source-foot">
              Coverage: {STUDENTS.filter((student) => student.exams.length > 0).length} of{" "}
              {STUDENTS.length} simulated students have exam records and{" "}
              {STUDENTS.filter((student) => student.trackerEntries.length > 0).length} have
              tracker remarks. Deepa Nair (SPK-FB-002) is the sparse example with no exams or
              tracker remarks; Arjun Menon (SPK-EDU-007) is the newly joined educator with no
              caseload or session log yet.
            </p>
          </section>

          <section className="panel" aria-labelledby="method-title">
            <div className="section-head">
              <div>
                <h2 id="method-title">Skill-grade method</h2>
                <p className="section-sub">
                  SparkL’s six-level subject ladders, kept as the method used to record learning
                  levels in each academic year.
                </p>
              </div>
            </div>
            <p className="side-copy">{method.summary}</p>
            <div className="ladder-grid">
              {SUBJECT_IDS.map((subject) => {
                const ladder = getLadder(subject);
                return (
                  <article className="ladder-card" key={subject}>
                    <h3>{ladder.label}</h3>
                    <p>{ladder.description}</p>
                    <ol className="ladder-levels">
                      {ladder.levels.map((levelItem) => (
                        <li key={levelItem.level}>
                          <span className="ladder-level-number">Level {levelItem.level}</span>
                          <strong>{levelItem.name}</strong>
                          <span className="ladder-benchmark">
                            Std {levelItem.benchmarkStandard} benchmark
                          </span>
                        </li>
                      ))}
                    </ol>
                  </article>
                );
              })}
            </div>
            <p className="source-foot">
              Benchmark for a year is the highest level whose benchmark standard is at or below the
              student’s standard in that academic year. When a subject has no recorded level, the
              profile shows “No record” and does not estimate a level. Marks out of 100 and exam
              percentages in the newer profile sections are separate sample school-mark fields and
              are never converted into a skill level.
            </p>
          </section>

          <section className="panel" aria-labelledby="task3-notes-title">
            <div className="section-head">
              <div>
                <h2 id="task3-notes-title">Attendance, learning levels and observations</h2>
                <p className="section-sub">
                  Retained sample record structure, placeholder labels and assumptions that still
                  need confirmation from SparkL or staff.
                </p>
              </div>
              <span className="sim-chip">Record notes</span>
            </div>
            <ul className="note-list">
              <li>
                <strong>Attendance:</strong> {TASK3_ASSUMPTIONS.attendance}
              </li>
              <li>
                <strong>Starting and ending levels:</strong> {TASK3_ASSUMPTIONS.learningLevels}
              </li>
              <li>
                <strong>Periodic assessments:</strong> {TASK3_ASSUMPTIONS.periodicAssessments}
              </li>
              <li>
                <strong>Observations:</strong> {TASK3_ASSUMPTIONS.observations}
              </li>
              <li>
                <strong>School standard vs learning level:</strong>{" "}
                {TASK3_ASSUMPTIONS.schoolStandard}
              </li>
            </ul>
            <h3 className="notes-subtitle">Observation categories</h3>
            <div className="category-chip-list">
              {OBSERVATION_CATEGORIES.map((category) => (
                <span className="category-pill" key={category.id}>
                  {category.label}
                </span>
              ))}
            </div>
            <p className="source-foot">
              Sample coverage:{" "}
              {STUDENTS.filter((student) => student.attendanceSessions.length > 0).length} of{" "}
              {STUDENTS.length} students have attendance entries,{" "}
              {STUDENTS.filter((student) => student.learningProgress.length > 0).length} have a
              learning-progress record and{" "}
              {STUDENTS.filter((student) => student.observations.length > 0).length} have sample
              observations. Records without entries show explicit not-recorded states rather than
              blank results or invented levels.
            </p>
          </section>

          <section className="panel" aria-labelledby="task4-notes-title">
            <div className="section-head">
              <div>
                <h2 id="task4-notes-title">
                  Task 4 — Staff login, Educator view, monitoring fields, two roles &amp; donor
                  placeholder
                </h2>
                <p className="section-sub">
                  The head-only Educator view, the five stated monitoring fields, the shared-password
                  staff login and two signed-in roles that protect it, and the separate donor portal
                  placeholder. All monitoring values are fictional sample placeholders; donor
                  requirements are undefined.
                </p>
              </div>
              <span className="sim-chip">Simulated</span>
            </div>
            <h3 className="notes-subtitle">Five stated monitoring fields</h3>
            <div className="table-scroll">
              <table className="field-table">
                <thead>
                  <tr>
                    <th scope="col">Field</th>
                    <th scope="col">Key</th>
                    <th scope="col">What it captures</th>
                    <th scope="col">Placeholder note</th>
                  </tr>
                </thead>
                <tbody>
                  {MONITORING_FIELD_DEFINITIONS.map((field) => (
                    <tr key={field.key}>
                      <td>
                        <strong>{field.label}</strong>
                      </td>
                      <td>
                        <code>{field.key}</code>
                      </td>
                      <td>{field.summary}</td>
                      <td>{field.placeholderNote}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="source-foot">
              Coverage: {EDUCATORS.length} existing simulated educators;{" "}
              {EDUCATORS.filter((educator) => getMonitoringRecord(educator.educatorId)).length}{" "}
              simulated monitoring records (SPK-EDU-001 to SPK-EDU-006) and{" "}
              {EDUCATORS.filter((educator) => !getMonitoringRecord(educator.educatorId)).length}{" "}
              educator with no record yet (SPK-EDU-007, Arjun Menon — explicit “No monitoring record
              yet” state, never zeroes). SPK-EDU-006 (Farah Begum) has one field, Teaching
              creativity, stored as not recorded and shown as “Not recorded”. Every record carries a
              simulated label; no scores, ratings, rankings or recommendations are calculated.
            </p>
            <h3 className="notes-subtitle">
              Donor portal placeholder — undefined, no donor data
            </h3>
            <p className="side-copy">
              <strong>
                Top-right placeholder chip (<code>{DONOR_PORTAL_PLACEHOLDER.route}</code>, not in
                the main menu):
              </strong>{" "}
              {DONOR_PORTAL_PLACEHOLDER.lead} {DONOR_PORTAL_PLACEHOLDER.panelBody}
            </p>
            <ul className="note-list">
              {DONOR_PORTAL_PLACEHOLDER.notIncluded.map((item) => (
                <li key={item}>{item}</li>
              ))}
              <li>
                <strong>Separate from working records:</strong> {DONOR_PORTAL_PLACEHOLDER.boundaryNote}{" "}
                The placeholder opens only inside the signed-in app and is not connected to any
                student, educator, centre or gallery record.
              </li>
            </ul>
            <h3 className="notes-subtitle">Staff login, two roles &amp; staff-record access rule</h3>
            <ul className="note-list">
              <li>
                <strong>Signed-in roles (prototype):</strong> Authorised head (NGO head / admin; can
                open the Educators directory and profiles and the Educator view, plus Students,
                Centres, Data notes and Photos &amp; videos for every child) · Educator (staff) (can
                view Students, Centres, Data notes and Photos &amp; videos for every child; Educators
                and Educator view hidden from the menu and blocked on direct links). There is no
                public or signed-out viewer role — every page requires staff sign-in.
              </li>
              <li>
                <strong>Every route is locked:</strong> opening any URL while signed out (including
                a fresh or incognito tab) shows only the sign-in screen. Staff enter the shared
                prototype password and choose a staff role before any app page or record loads.
                After sign-in, the requested page opens if the chosen role can access it; otherwise
                the app opens Students.
              </li>
              <li>
                <strong>Why Educator (staff) cannot open Educators:</strong> an Educator (staff)
                user is one of the staff in that directory, so the Educators directory/profiles and
                Educator view are reserved for Authorised head. Student, centre, Data notes and
                gallery pages remain available, including photos &amp; videos for any child and the
                demo upload.
              </li>
              <li>
                <strong>Session &amp; role-aware menu:</strong> the session role and expiry are
                stored in this browser (<code>localStorage</code>, key{" "}
                <code>{ROLE_MODEL.storageKey}</code>) with a {SESSION_TTL_MINUTES}-minute sliding
                expiry. Reloads and new tabs in the same browser stay signed in; navigation and
                normal activity renew the timer, and Sign out clears it. After sign-in the top
                navigation shows only sections the staff role can open: Students, Centres, Data
                notes (and Photos &amp; videos inside student profiles) for both roles; Educators and
                Educator view (HEAD) only for Authorised head. The{" "}
                <code>#/sign-in</code> route becomes the Session &amp; staff role page while signed
                in; switching role signs out first so the password is required again. The donor
                placeholder chip stays at the top right inside the app.
              </li>
              <li>
                <strong>Route-level check:</strong> Educator routes (
                <code>#/educators</code>, <code>#/educators/&lt;educatorId&gt;</code>) and Educator
                view routes (<code>#/educator-view</code>,{" "}
                <code>#/educator-view/&lt;educatorId&gt;</code>) are still checked when the route
                renders, before any staff or monitoring content mounts. A signed-in Educator
                opening any of these URLs directly, or reloading, sees an access-denied page with a
                “Switch to Authorised head” action. Hiding the menu link is not the security check.
                Centre pages still open for both roles; for Educator (staff) their linked educator
                profiles are shown as summary text only (no profile links).
              </li>
              <li>
                <strong>Not production security:</strong> {ROLE_MODEL.securityCaveat}
              </li>
              <li>
                <strong>Scope:</strong> Educators directory/profiles and the Educator view are
                Authorised-head only. Authorised head can add or remove browser-local demo educators
                (stored in localStorage key <code>sparkl-lens-added-educators-v1</code>); they appear
                in the directory, centre profiles and Educator view with an “Added locally” label.
                Students, Centres, Data notes and Photos &amp; videos for every child are available
                to every signed-in staff member. Student and educator profiles are compact,
                collapsible sections rather than one long page; student sections run in the order
                Marks &amp; remarks, Progress date range, Subject performance, All exams, Date-wise
                remarks, Academic years, Attendance, Learning levels, Photos &amp; videos and
                Observations. The donor portal is a separate top-right placeholder chip with no
                donor or protected records. No monitoring data entry, editing or export workflow is
                included.
              </li>
              <li>
                <strong>Donor portal placeholder:</strong> {TASK4_ASSUMPTIONS.scopeNote}
              </li>
            </ul>
          </section>

          <section className="panel" aria-labelledby="media-notes-title">
            <div className="section-head">
              <div>
                <h2 id="media-notes-title">Photos &amp; videos placeholder — simulated media only</h2>
                <p className="section-sub">
                  A per-child gallery placeholder with sample media and a browser-only demo upload.
                  No real child photos or videos and no cloud media service are connected yet.
                </p>
              </div>
              <span className="placeholder-pill">Placeholder</span>
            </div>
            <p className="side-copy">
              <strong>{MEDIA_PLACEHOLDER_NOTES.status}.</strong> {MEDIA_PLACEHOLDER_NOTES.summary}
            </p>
            <ul className="note-list">
              <li>
                <strong>Simulated samples:</strong> {simulatedMediaItems.length} illustrated sample
                items ({simulatedPhotoCount} photos and {simulatedVideoCount} videos) across{" "}
                {studentsWithSeededMedia} of {STUDENTS.length} simulated students.{" "}
                {MEDIA_PLACEHOLDER_NOTES.coverage}
              </li>
              <li>
                <strong>How the gallery works:</strong> Each student profile has a Photos &amp;
                videos section near the bottom (above Observations) and a jump link, filter tabs
                (All / Photos / Videos), responsive cards (horizontal swipe strip on phones), a
                photo lightbox with previous/next browsing, and a modal preview for videos (seeded
                videos use a labelled simulated clip player rather than a real video file).
              </li>
              <li>
                <strong>Demo upload:</strong> {MEDIA_PLACEHOLDER_NOTES.uploadNote} Staff can search
                all simulated children by UID or name, so an upload can be added to the currently
                open child or to a different child. The signed-in role label is recorded as the
                uploader for the demonstration. No real child media should be uploaded.
              </li>
              <li>
                <strong>Not included yet:</strong>
                <ul className="note-sublist">
                  {MEDIA_PLACEHOLDER_NOTES.notIncluded.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </li>
              <li>
                <strong>Next step:</strong> {MEDIA_PLACEHOLDER_NOTES.nextStep}
              </li>
            </ul>
          </section>

          <section className="panel" aria-labelledby="limitations-title">
            <div className="section-head">
              <div>
                <h2 id="limitations-title">Scope &amp; remaining limitations</h2>
                <p className="section-sub">What this prototype does and does not do yet.</p>
              </div>
            </div>
            <ul className="note-list">
              <li>
                Scope covers the shared-password staff login gate (every route locked when signed
                out) with a compact mobile login, compact phone header/menu, the UID-first student
                lookup and directory, compact collapsible student and educator profiles, the
                reordered student sections (Marks &amp; remarks → Progress → Subject performance →
                All exams → Date-wise remarks → earlier records → Photos &amp; videos →
                Observations), browser-local demo educator creation for Authorised head, the
                Photos &amp; videos placeholder with simulated media and browser-only demo upload,
                attendance, learning progress/assessments, structured observations, exam
                performance with a view-only date range, tracker remark samples, educator
                directory/profiles, the centre directory with linked centre profiles, the head-only
                Educator view with five simulated monitoring fields, and a clearly labelled donor
                portal placeholder inside the signed-in app (no donor data, metrics or actions).
              </li>
              <li>
                Simulated source records are read-only. Only newly added observations and
                browser-local demo educators are saved in this browser’s localStorage, alongside the
                prototype login session. Demo photo/video uploads stay in browser memory for the
                current session only and disappear on reload; they are never uploaded or persisted.
                The custom progress beginning/end dates filter the current view and reset on reload;
                they do not edit exam or tracker records.
              </li>
              <li>
                There is no live SparkL tracker, assessment or media-storage connection. Tracker
                remarks and gallery samples are simulated only. Real child photos and videos would
                need consent, moderation, secure private storage, signed playback, transcoding and
                access controls before going live.
              </li>
              <li>
                <strong>Staff login, records &amp; roles:</strong> the whole app is gated by the
                shared prototype password and a {SESSION_TTL_MINUTES}-minute sliding session stored
                in this browser (<code>localStorage</code>, key <code>{ROLE_MODEL.storageKey}</code>
                ). This is a prototype gate, not authentication or production security: the password
                is checked in the browser, there are no real staff accounts, server-side checks or
                audit logs, and anyone who knows the shared password can choose either staff role.
                There is no public or signed-out viewer role; every page requires staff sign-in.
                Authorised head can open the Educators directory/profiles, add or remove local demo
                educators, and open Educator view; Educator (staff) can open Students, Centres, Data
                notes and Photos &amp; videos for every child, while Educators/Educator view are
                hidden from the menu and blocked at route level. Added local educators are a demo
                aid only, not a real staff account or HR record. Centre-linked educator profiles are summary-only (no profile links)
                for Educator (staff). Real Workspace sign-in, server-side authorisation, consent
                handling and audit logging are required before storing real records or child
                media. The donor portal placeholder is visible only inside the signed-in app and
                contains no protected or donor data.
              </li>
              <li>
                <strong>Donor portal placeholder:</strong> donor requirements and functions have
                not yet been defined and need Project SparkL input. The placeholder chip at the top
                right links to <code>{DONOR_PORTAL_PLACEHOLDER.route}</code> (not in the main menu)
                and intentionally contains no donor metrics, impact measures, records, dashboards,
                reports, sign-in, forms or actions, and is kept separate from the working student,
                educator, centre and gallery records.
              </li>
              <li>
                <strong>Educator monitoring placeholders:</strong> the five monitoring field
                definitions (Attendance, Language proficiency, Teaching creativity, Quality of
                documentation, Achievement of learning targets), the sample monitoring period and
                all six sample monitoring records are fictional placeholders pending SparkL
                confirmation. They are not SparkL findings, appraisals or judgements about any real
                educator. No monitoring score, rating, ranking or recommendation is calculated, and
                there is no monitoring data entry or export. SPK-EDU-007 (Arjun Menon) has no
                record yet and is shown with an explicit empty state.
              </li>
              <li>
                Started-school years, current stages, marks, grade bands, remarks, exam names,
                tracker remarks, educator backgrounds, caseload totals and session logs are
                simulated placeholders pending confirmation from SparkL staff. Session-log entries
                are a recent sample and are not an exhaustive attendance record.
              </li>
              <li>
                Missing information is shown explicitly as “Not recorded” or “No record” rather
                than estimated; real data would need an agreed validation and review process.
              </li>
              <li>
                The prototype displays the earlier six-level ladder labels and benchmark standards
                as placeholders and does not calculate a skill grade from attendance, observations,
                marks or other subjects. Confirm current SparkL ladder labels, starting/ending
                capture rules, periodic assessment formats and current stage/mark terminology with
                staff before real use.
              </li>
            </ul>
            <div className="notes-actions">
              <a className="btn btn-primary" href="#/students">
                Open the student directory <Icon name="arrow-right" size={14} />
              </a>
              {canOpenEducatorDirectory ? (
                <a className="btn" href="#/educators">
                  Open the educator directory <Icon name="arrow-right" size={14} />
                </a>
              ) : null}
              <a className="btn" href="#/centres">
                Open the centre directory <Icon name="arrow-right" size={14} />
              </a>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
