import {
  ACADEMIC_YEARS,
  CENTRES,
  EDUCATORS,
  MONITORING_FIELD_DEFINITIONS,
  OBSERVATION_CATEGORIES,
  ROLE_MODEL,
  STUDENT_DATA,
  STUDENTS,
  SUBJECT_IDS,
  TASK3_ASSUMPTIONS,
  getMonitoringRecord,
} from "../data/students";
import { MEDIA_PLACEHOLDER_NOTES, SIMULATED_MEDIA_BY_UID } from "../data/simulatedMedia";
import { formatAcademicYear } from "../lib/format";
import { useRoleSession } from "../lib/role";
import { Icon } from "../components/Icon";
import { PageHeader } from "../components/ui";

export function DataNotesPage() {
  const roleSession = useRoleSession();
  const canOpenEducatorDirectory = roleSession.roleDef.canOpenEducatorDirectory;
  const canOpenEducatorView = roleSession.roleDef.canOpenEducatorView;
  const testCount = STUDENTS.reduce((total, student) => total + student.tests.length, 0);
  const trackerCount = STUDENTS.reduce(
    (total, student) => total + student.trackerEntries.length,
    0,
  );
  const mediaItems = Object.values(SIMULATED_MEDIA_BY_UID).flat();
  const photoCount = mediaItems.filter((item) => item.kind === "photo").length;
  const videoCount = mediaItems.length - photoCount;
  const studentsWithMedia = Object.values(SIMULATED_MEDIA_BY_UID).filter(
    (items) => items.length > 0,
  ).length;

  return (
    <>
      <PageHeader
        eyebrow="Workspace notes"
        title="Data notes &amp; field list"
        subline="How the Project SparkL staff workspace organises student, centre and skill educator records, marks, tests, skill grades, gallery items, observations and access rules."
        actions={
          <a className="btn" href="#/students">
            <Icon name="arrow-left" size={14} /> Back to student directory
          </a>
        }
      />

      <div className="notes-grid">
        <div className="notes-stack">
          <section className="panel" aria-labelledby="records-source-title">
            <div className="section-head">
              <div>
                <h2 id="records-source-title">Where these records come from</h2>
                <p className="section-sub">
                  Student and skill educator records; public centre names.
                </p>
              </div>
              <span className="year-count">{STUDENTS.length} students</span>
            </div>
            <ul className="note-list">
              {STUDENT_DATA.sourceNotes.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
            <p className="source-foot">
              Scope: {STUDENT_DATA.scope} The dataset has {STUDENTS.length} students across{" "}
              {CENTRES.length} centres and {ACADEMIC_YEARS.length} academic years (
              {ACADEMIC_YEARS.map(formatAcademicYear).join(", ")}), plus {EDUCATORS.length}{" "}
              skill educators, {testCount} test records and {trackerCount} tracker remarks.
              Imported records are saved separately in this browser and appear alongside these
              built-in records.
            </p>
          </section>

          <section className="panel" aria-labelledby="structure-title">
            <div className="section-head">
              <div>
                <h2 id="structure-title">Current record structure</h2>
                <p className="section-sub">
                  The rules used across the student, centre and skill educator pages.
                </p>
              </div>
            </div>
            <ul className="note-list">
              <li>
                <strong>Subjects:</strong> Kannada, Maths and English — in that order throughout
                the workspace.
              </li>
              <li>
                <strong>Marks &amp; remarks:</strong> marks are shown by quarter out of 100 with no
                letter bands. The current report is Quarter 2 sample report. Overall class remarks
                are not displayed. Score bars are green at 35 or above and red below 35.
              </li>
              <li>
                <strong>Progress filters:</strong> beginning date, ending date, academic year and
                quarter filter Tests and date-wise tracker remarks. Filters reset on reload and do
                not edit records.
              </li>
              <li>
                <strong>Tests:</strong> Tests 1, 2, 3 and 4 are grouped by academic year and shown
                in quarter order within each year. Opening a test shows its overall score and test
                remark.
              </li>
              <li>
                <strong>Academic record by year:</strong> each subject shows a start skill grade,
                skill grades at Tests 1–4 and an end skill grade for each academic year. A year
                selector lets you view one academic year or all years.
              </li>
              <li>
                <strong>Student profiles:</strong> focus on marks and remarks, progress filters,
                tests grouped by year, tracker remarks, academic skill grades, gallery and
                observations.
              </li>
              <li>
                <strong>Student directory:</strong> shows student, centre, standard, quarter and
                the year joined Project SparkL.
              </li>
              <li>
                <strong>Centre directory:</strong> each centre card has an academic-year dropdown
                showing how many students were there and which standards they were in. Student and
                skill educator name lists are not shown on directory cards.
              </li>
              <li>
                <strong>Centre profile:</strong> students can be viewed by academic year with
                counts by standard. A centre Gallery shows photos and videos for children who belong
                to that centre, grouped and filterable by child, media type and subject.
              </li>
              <li>
                <strong>Skill Educator directory &amp; profile:</strong> filters are academic year,
                centre and subject. Profiles show academic year, centre and subject. The directory
                lists Skill Educator ID, name, centre, academic year and subjects.
              </li>
              <li>
                <strong>Gallery:</strong> adding a photo or video requires an academic year,
                centre, child and subject. Student galleries and the centre gallery filter by media
                type and subject, and each card and preview shows its subject and academic year.
              </li>
              <li>
                <strong>Import data:</strong> Authorised head can import Students, Skill Educators
                and Centres from CSV or JSON files. Imported records are saved in this browser’s
                localStorage, appear alongside built-in records across directories and profiles,
                and can be cleared per category from the Import data page. Skill Educators cannot
                open Import data.
              </li>
              <li>
                <strong>Observations:</strong> {TASK3_ASSUMPTIONS.observations}
              </li>
              <li>
                <strong>School standard vs skill grade:</strong> {TASK3_ASSUMPTIONS.schoolStandard}
              </li>
            </ul>
            {SUBJECT_IDS.length ? (
              <>
                <h3 className="notes-subtitle">Observation categories</h3>
                <div className="category-chip-list">
                  {OBSERVATION_CATEGORIES.map((category) => (
                    <span className="category-pill" key={category.id}>
                      {category.label}
                    </span>
                  ))}
                </div>
              </>
            ) : null}
            <p className="source-foot">
              Coverage: {STUDENTS.filter((student) => student.observations.length > 0).length} of{" "}
              {STUDENTS.length} students have observations;{" "}
              {STUDENTS.filter((student) => student.tests.length > 0).length} have test records
              and {STUDENTS.filter((student) => student.trackerEntries.length > 0).length} have
              tracker remarks. Records without entries show explicit not-recorded states rather
              than blank results or invented values.
            </p>
          </section>

          <section className="panel" aria-labelledby="fields-title">
            <div className="section-head">
              <div>
                <h2 id="fields-title">Chosen fields</h2>
                <p className="section-sub">
                  Student, marks, tests, tracker, academic skill-grade, observation, skill educator
                  and centre fields used by the workspace views.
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
              Not included in the student records: real photographs or videos, real phone numbers,
              guardian names, addresses, date of birth or sensitive case notes. Photos &amp; videos
              in this build are illustrated gallery samples kept separately in the gallery data
              module, plus browser-only demo uploads; no real media files are stored. Missing
              values such as a missing subject mark are stored as <code>null</code> and shown as
              “Not recorded” rather than filled with guesses.
            </p>
          </section>

          <section className="panel" aria-labelledby="media-notes-title">
            <div className="section-head">
              <div>
                <h2 id="media-notes-title">Photos &amp; videos</h2>
                <p className="section-sub">
                  Per-child gallery and centre gallery with illustrated samples and a browser-only
                  demo upload.
                </p>
              </div>
              <span className="placeholder-pill">{studentsWithMedia} students with samples</span>
            </div>
            <p className="side-copy">
              <strong>{MEDIA_PLACEHOLDER_NOTES.status}.</strong> {MEDIA_PLACEHOLDER_NOTES.summary}
            </p>
            <ul className="note-list">
              <li>
                <strong>Gallery samples:</strong> {mediaItems.length} illustrated items (
                {photoCount} photos and {videoCount} videos) across {studentsWithMedia} of{" "}
                {STUDENTS.length} students. {MEDIA_PLACEHOLDER_NOTES.coverage}
              </li>
              <li>
                <strong>Student gallery:</strong> each student profile has a Photos &amp; videos
                section (above Observations) and a jump link, media-type filters (All / Photos /
                Videos), a subject filter (Kannada / Maths / English), responsive cards, a photo
                lightbox with previous/next browsing and a preview for videos.
              </li>
              <li>
                <strong>Centre gallery:</strong> each centre profile has a Gallery section for
                children who belong to that centre. Items are grouped by child and can be filtered
                by child, media type and subject.
              </li>
              <li>
                <strong>Adding media:</strong> {MEDIA_PLACEHOLDER_NOTES.uploadNote} No real child
                media should be uploaded.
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

          <section className="panel" aria-labelledby="task4-notes-title">
            <div className="section-head">
              <div>
                <h2 id="task4-notes-title">Skill Educator monitoring &amp; staff access</h2>
                <p className="section-sub">
                  The head-only Skill Educator view, the five monitoring fields and staff sign-in
                  access.
                </p>
              </div>
            </div>
            {canOpenEducatorView ? (
              <>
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
                  Coverage: {EDUCATORS.length} skill educators;{" "}
                  {EDUCATORS.filter((educator) => getMonitoringRecord(educator.educatorId)).length}{" "}
                  monitoring records and{" "}
                  {EDUCATORS.filter((educator) => !getMonitoringRecord(educator.educatorId)).length}{" "}
                  skill educator with no record yet (SPK-EDU-007, Arjun Menon — explicit “No monitoring
                  record yet” state, never zeroes). SPK-EDU-006 (Farah Begum) has one field, Teaching
                  creativity, stored as not recorded and shown as “Not recorded”. No scores, ratings,
                  rankings or recommendations are calculated.
                </p>
              </>
            ) : (
              <div className="callout" role="note">
                <strong>Authorised head only.</strong> Monitoring field definitions, coverage and
                named monitoring states are available only in the head-only Skill Educator view.
                Skill Educator (staff) cannot open that view or read its records. The access rules
                below apply to every signed-in role.
              </div>
            )}

            <h3 className="notes-subtitle">Staff access &amp; roles</h3>
            <ul className="note-list">
              {ROLE_MODEL.roles.map((role) => (
                <li key={role.id}>
                  <strong>{role.label}:</strong> {role.summary}
                </li>
              ))}
              <li>
                <strong>Every route is locked:</strong> opening any URL while signed out shows only
                the sign-in screen. Staff enter the shared password and choose a staff role before
                any app page or record loads.
              </li>
              <li>
                <strong>Route-level checks:</strong> Skill Educator routes and Skill Educator view
                routes are checked when the route renders. A signed-in Skill Educator (staff)
                opening those links directly sees an access-denied page; menu hiding is not the
                security check.
              </li>
              <li>
                <strong>Not production security:</strong> {ROLE_MODEL.securityCaveat}
              </li>
              <li>
                <strong>Local additions:</strong> Authorised head can add or remove browser-local
                demo skill educators and add browser-local demo gallery photos/videos. Skill
                Educators cannot upload photos or videos. Demo observations and demo gallery
                uploads stay in this browser only; uploads disappear on reload and are never sent
                to a server.
              </li>
            </ul>
          </section>

          <section className="panel" aria-labelledby="limitations-title">
            <div className="section-head">
              <div>
                <h2 id="limitations-title">Scope &amp; remaining limitations</h2>
                <p className="section-sub">What this workspace does and does not do yet.</p>
              </div>
            </div>
            <ul className="note-list">
              <li>
                The shared-password sign-in gate is a browser-only access gate, not production
                authentication: there are no real staff accounts, server-side checks or audit logs,
                and anyone who knows the shared password can choose either staff role. Real
                Workspace sign-in, server-side authorisation, consent handling and audit logging
                are required before storing real records or child media.
              </li>
              <li>
                There is no live Project SparkL tracker, assessment or media-storage connection.
                Tracker remarks and gallery samples are placeholders. Real child photos and videos
                would need consent, moderation, secure private storage, signed playback,
                transcoding and access controls before going live.
              </li>
              <li>
                Started-school years, quarters, marks, remarks, test names, tracker remarks, skill
                educator backgrounds, caseloads and skill-grade sequences are placeholders pending
                confirmation from Project SparkL staff.
              </li>
              <li>
                Missing information is shown explicitly as “Not recorded” or “No record” rather
                than estimated; real data would need an agreed validation and review process.
              </li>
            </ul>
            <div className="notes-actions">
              <a className="btn btn-primary" href="#/students">
                Open the student directory <Icon name="arrow-right" size={14} />
              </a>
              {canOpenEducatorDirectory ? (
                <a className="btn" href="#/educators">
                  Open the skill educator directory <Icon name="arrow-right" size={14} />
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
