import {
  ACADEMIC_YEARS,
  ROLE_MODEL,
  STUDENT_DATA,
  SUBJECT_IDS,
  getLadder,
} from "../data/students";
import { formatAcademicYear, formatDate, plural } from "../lib/format";
import {
  useAcademicYears,
  useAllCentres,
  useAllReports,
  useAllSections,
  useAllStudents,
  useImportLog,
} from "../lib/dataStore";
import { useAllEducators } from "../lib/educatorStore";
import { useRoleSession } from "../lib/role";
import { PERFORMANCE_BANDS, REPORT_SUBJECT_LABELS } from "../lib/reports";
import { Icon } from "../components/Icon";
import { PageHeader } from "../components/ui";

interface FieldNote {
  key: string;
  group: string;
  type: string;
  description: string;
}

const IMPORTED_FIELDS: FieldNote[] = [
  { key: "uid", group: "Student", type: "string", description: "NGO UID from Children Details (for example, centre initials + enrolment year + sequence). Primary lookup key." },
  { key: "displayName", group: "Student", type: "string", description: "Student name exactly as supplied in All Children." },
  { key: "dateOfBirth", group: "Student", type: "date", description: "Date of birth from Children Details. Ambiguous or unusual dates are flagged in the import preview but kept as supplied." },
  { key: "gender", group: "Student", type: "string", description: "Gender from Children Details." },
  { key: "dateEnrolled", group: "Student", type: "date", description: "Date enrolled in Project SparkL (PS) from Children Details." },
  { key: "exitDate", group: "Student", type: "date | null", description: "Exit date from PS, or null when the sheet shows no exit." },
  { key: "centreId / centreName", group: "Student", type: "string", description: "Centre from Children Details; links the child to the centre profile." },
  { key: "actualGrade", group: "Student", type: "number", description: "The child's grade in regular school. Shown separately from Skill Grade & Stage." },
  { key: "assignedSkills", group: "Baseline", type: "subject → Skill Grade & Stage", description: "Annual baseline for Kannada, Math and English from Children Details, e.g. G2 S4 or PL S1." },
  { key: "academicYear / quarter", group: "Report", type: "string / 1–4", description: "Reporting year and quarter for each subject report." },
  { key: "actualGrade (report)", group: "Report", type: "number", description: "Actual Grade on the quarterly report row; kept as supplied even if it differs from the current roster." },
  { key: "startSkill", group: "Report", type: "Skill Grade & Stage", description: "Start Skill Grade & Stage — annual baseline at the beginning of the academic year, repeated on each quarter report." },
  { key: "testedSkill", group: "Report", type: "Skill Grade & Stage", description: "Tested Skill Grade & Stage at the end of the quarter, e.g. G3 S1, PL S3." },
  { key: "performancePercent", group: "Report", type: "number | null", description: "Performance % from the report sheet. Null when the row is marked Absent." },
  { key: "isAbsent", group: "Report", type: "boolean", description: "True when the report writes 'Absent'. Kept separate from numeric 0%." },
  { key: "remarks", group: "Report", type: "multiline text", description: "Full qualitative remark from the report, preserving line breaks; never shortened or rewritten." },
  { key: "educatorId / sectionId", group: "Report", type: "reference", description: "Section and Skill Educator from the Sections sheet for the child's subject and baseline level." },
  { key: "sections", group: "Sections", type: "record", description: "Subject, academic year, section label, baseline skill level, one Skill Educator and member student UIDs, copied from the Sections sheet." },
  { key: "reports", group: "Report", type: "record", description: "One quarterly subject row per student per quarter (Kannada, Math, English)." },
];

function formatTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function DataNotesPage() {
  const roleSession = useRoleSession();
  const canOpenEducatorDirectory = roleSession.roleDef.canOpenEducatorDirectory;
  const students = useAllStudents();
  const centres = useAllCentres();
  const educators = useAllEducators();
  const reports = useAllReports();
  const sections = useAllSections();
  const academicYears = useAcademicYears();
  const importLog = useImportLog();
  const importedStudents = students.filter((student) => student.recordType === "imported");
  const simulatedStudents = students.length - importedStudents.length;
  const reportYears = [...new Set(reports.map((report) => report.academicYear))].sort().reverse();
  const latestImport = importLog[0];

  return (
    <>
      <PageHeader
        eyebrow="Workspace notes"
        title="Data notes &amp; field list"
        subline="How the Project SparkL workspace stores NGO workbook data, quarterly subject reports, Skill Grade & Stage, Actual Grade, sections, Skill Educators and access rules."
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
                  Anonymized workbook records use fictional names, UIDs and dates of birth; other centres
                  remain simulated demo records.
                </p>
              </div>
              <span className="year-count">{plural(students.length, "student")} in workspace</span>
            </div>
            <ul className="note-list">
              <li>
                <strong>Anonymized backend records:</strong> {plural(importedStudents.length, "student")} from the
                Shankara workbooks, stored server-side in <code>datahub/server/data/sparkl.sqlite</code> and served
                only to signed-in staff through the authenticated <code>/api</code>. Student names, UIDs and dates of
                birth, and the two Skill Educator names and IDs, are replaced with fictional values. Report grades,
                skills, performance, attendance and remarks are retained for the anonymized demo copy.
              </li>
              <li>
                <strong>Simulated demo records:</strong> {plural(simulatedStudents, "student")} for the other partner
                homes. Where an imported centre exists (currently Shankara), its duplicate simulated students,
                educators and baseline records are replaced by the backend data.
              </li>
              <li>
                <strong>Quarterly subject reports:</strong> {plural(reports.length, "subject report row")} imported
                {reportYears.length ? ` for ${reportYears.map(formatAcademicYear).join(", ")}` : ""}, across{" "}
                {plural(sections.length, "subject section")}.
              </li>
              <li>
                <strong>Source workbooks:</strong> <code>Shankara Children Details.xlsx</code> (All Children +
                Sections) and the 1st and 2nd Quarter Academic Report workbooks.
              </li>
              {latestImport ? (
                <li>
                  <strong>Latest import:</strong> {latestImport.filename} on {formatTime(latestImport.imported_at)}
                  {latestImport.academic_year ? ` · ${latestImport.academic_year}` : ""}
                  {latestImport.quarter ? ` · Quarter ${latestImport.quarter}` : ""}.
                </li>
              ) : null}
            </ul>
            <p className="source-foot">
              Academic years in the workspace: {academicYears.map(formatAcademicYear).join(", ")}. Built-in demo
              academic years: {ACADEMIC_YEARS.map(formatAcademicYear).join(", ")}. Imported report dates are
              governed by the academic year chosen by the uploader; the report filenames themselves do not state a
              year.
            </p>
          </section>

          <section className="panel" aria-labelledby="structure-title">
            <div className="section-head">
              <div>
                <h2 id="structure-title">Record rules used across the site</h2>
                <p className="section-sub">
                  What the student, centre, report and import screens do with the NGO data.
                </p>
              </div>
            </div>
            <ul className="note-list">
              <li>
                <strong>Subjects:</strong> Kannada, Math and English — in that order throughout the workspace.
                The NGO sheets use <em>Math</em>.
              </li>
              <li>
                <strong>Actual Grade:</strong> the child&rsquo;s grade in regular school. It is shown on the
                student summary, directory, report table and section member list, and is separate from Skill Grade
                &amp; Stage.
              </li>
              <li>
                <strong>Mother Tongue:</strong> present in the source Children Details sheet but deliberately not
                stored in the app dataset or shown in the UI.
              </li>
              <li>
                <strong>Skill Grade &amp; Stage:</strong> languages show Pre-Level (PL) through Grade 4; Math shows
                Grade 1 through Grade 5. Each grade has stages such as <code>G2 S4</code> or <code>PL S1</code>.
                Actual Grade and Skill Grade &amp; Stage are never treated as the same thing.
              </li>
              <li>
                <strong>Quarterly report columns:</strong> Student Name, Actual Grade, Start Skill Grade &amp;
                Stage, Tested Skill Grade &amp; Stage, Performance %, Remarks — plus the mapped Skill Educator in
                the centre report view. The view keeps the sheet&rsquo;s row order.
              </li>
              <li>
                <strong>Start vs Tested:</strong> Start Skill Grade &amp; Stage is the annual baseline from the
                beginning of the academic year and is repeated on each quarter report. Tested is the end-of-quarter
                value. Quarter 2 Start deliberately matches the annual baseline, not Quarter 1 Tested.
              </li>
              <li>
                <strong>Performance bands:</strong> Gray for 0 / Absent, orange for 1–35, yellow for 36–69, green
                for 70–100. <em>Absent</em> is stored as its own state, separate from 0%, and is shown in gray.
                The legacy simulated demo profiles keep their older green/red bar styling.
              </li>
              <li>
                <strong>No recalculation:</strong> Performance %, Tested Skill Grade &amp; Stage and Absent are
                independent recorded fields. The app does not derive one from another and never edits a value or
                remark.
              </li>
              <li>
                <strong>Quarterly report strip:</strong> academic-year and subject dropdowns filter the quarterly reports; clicking a Q1-Q4 block in attendance or skill progress switches that quarter across all subjects. Remarks has independent academic-year, quarter and subject filters. Each
                subject shows its Actual Grade, a 0-100 total performance bar, a Q1-Q4 attendance bar and the
                tested Skill Grade &amp; Stage for each quarter. Full remarks are not shown inside these report strips.
              </li>
              <li>
                <strong>Long remarks:</strong> preserved as multiline text, including line breaks, in the
                separate Remarks section on the student profile and in the centre report table.
              </li>
              <li>
                <strong>Sections:</strong> formed by children&rsquo;s Skill Grade, not by Actual Grade or child
                count. Each section has one Skill Educator and may mix children from different Actual Grades.
                Sections, baseline skill levels and educator assignments come from the Sections sheet.
              </li>
              <li>
                <strong>Skill Educators:</strong> Skill Educators imported from the Sections sheet are linked to their
                subject sections and caseload. Only first names are supplied in the Sections sheet, so other
                profile fields are shown as not recorded.
              </li>
              <li>
                <strong>Student profile:</strong> snapshot tiles for Actual Grade, enrolment, date of birth,
                gender and centre; then Quarterly subject reports, Remarks and Photos &amp; videos. The
                Observations section has been removed from student profiles. Simulated demo students keep the older
                marks/results/tracker sections.
              </li>
              <li>
                <strong>Centre profile:</strong> snapshot, subject sections by Skill Grade with Skill Educators,
                quarterly report table with quarter/subject switcher, students by Actual Grade, Skill Educators
                and centre gallery.
              </li>
              <li>
                <strong>Import data:</strong> Authorised head only. Two workbook importers (Children Details and
                Quarterly Academic Report) preview every workbook before anything is saved. Preview shows a
                good / check / drastic / blocked assessment, summary counts, notes and discrepancies, and the
                exact changes that will be made. Values are then stored exactly as supplied.
              </li>
              <li>
                <strong>Gallery:</strong> simulated gallery samples remain for demonstration; no real child photos
                or videos are stored. The Observations section has been removed from student profiles.
              </li>
            </ul>
          </section>

          <section className="panel" aria-labelledby="bands-title">
            <div className="section-head">
              <div>
                <h2 id="bands-title">Performance colour bands</h2>
                <p className="section-sub">Taken from the Graph sheet legend and report conditional formatting.</p>
              </div>
            </div>
            <div className="report-legend">
              <ul className="report-legend-list">
                {PERFORMANCE_BANDS.map((band) => (
                  <li key={band.key}>
                    <span
                      className={`report-swatch report-band--${band.key === "absent" ? "gray" : band.key}`}
                      aria-hidden="true"
                    />
                    <span>
                      <strong>{band.label}</strong> — {band.color} ({band.range})
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            <p className="panel-footnote">
              Verified on the Q1 and Q2 workbooks. The workbook conditional formatting only covers numeric
              ranges, so the app explicitly styles the text <code>Absent</code> in the same gray as 0.
            </p>
          </section>

          <section className="panel" aria-labelledby="fields-title">
            <div className="section-head">
              <div>
                <h2 id="fields-title">Imported record fields</h2>
                <p className="section-sub">
                  Fields used by the NGO workbook import and the quarterly report views.
                </p>
              </div>
              <span className="year-count">{IMPORTED_FIELDS.length} fields</span>
            </div>
            <div className="table-scroll">
              <table className="field-table">
                <thead>
                  <tr>
                    <th scope="col">Field</th>
                    <th scope="col">Group</th>
                    <th scope="col">Type</th>
                    <th scope="col">Meaning</th>
                  </tr>
                </thead>
                <tbody>
                  {IMPORTED_FIELDS.map((field) => (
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
              Subject labels in the imported model:{" "}
              {SUBJECT_IDS.map((subject) => REPORT_SUBJECT_LABELS[subject]).join(", ")}. The demo ladder labels
              are {SUBJECT_IDS.map((subject) => getLadder(subject).label).join(", ")}.
            </p>
          </section>

          <section className="panel" aria-labelledby="privacy-title">
            <div className="section-head">
              <div>
                <h2 id="privacy-title">Privacy, access &amp; import checks</h2>
                <p className="section-sub">Local private backend now; production controls still to complete.</p>
              </div>
            </div>
            <ul className="note-list">
              <li>
                <strong>Where the dataset lives:</strong> the anonymized local dataset is in server-side SQLite at{" "}
                <code>datahub/server/data/sparkl.sqlite</code>, excluded from git by <code>.gitignore</code>. The
                Netlify function serves a copy of the same anonymized dataset so both versions show the same
                quarterly reports. Identifiable source records are not embedded in the frontend bundle or browser
                storage.
              </li>
              <li>
                <strong>Staff access:</strong> the local backend verifies the staff password and issues an opaque
                expiring session token. Import endpoints require the Authorised head role server-side, not just a
                hidden menu link. {ROLE_MODEL.securityCaveat}
              </li>
              <li>
                <strong>Discrepancy flags shown to the uploader:</strong> DOB formats and age/grade mismatch (for
                example a DOB that makes a Grade 3 child about 1 year old), missing or mismatched roster rows,
                Start baseline or Actual Grade mismatch, Tested lower than Start, unusually large stage jumps, an
                Absent row whose Tested stage advanced, a large performance change, and roster replacement
                removing many existing children all produce a clear note. Drastic changes require confirmation.
              </li>
              <li>
                <strong>Nothing auto-corrected:</strong> unusual supplied values (for example a date of birth
                that implies a Grade 3 child is about one year old, Absent Q2 rows whose Tested stage still
                advanced, and a very large Kannada stage jump) are stored as supplied and remain visible in
                the data; the preview flags them for NGO review.
              </li>
              <li>
                <strong>Anonymization scope:</strong> all 11 child names, UIDs and dates of birth and both Skill
                Educator names and IDs were changed. The centre name, grades, skill stages, performance, attendance
                flags, sections and qualitative remarks are kept so the reports display normally. Narrative remarks
                can still contain contextual details, so treat this copy as sensitive and keep the shared login.
              </li>
              <li>
                <strong>Not production security yet:</strong> the shared password, local SQLite file and public
                Netlify demo function are for this prototype. Before handling identifiable child data in
                production, move to the NGO-approved Google Workspace sign-in, hosted private database/storage,
                audit logging, encryption, access review, retention policy, consent handling and India
                data-residency requirements.
              </li>
            </ul>
            <p className="source-foot">
              {canOpenEducatorDirectory
                ? "You are signed in with the Authorised head role and can open Import data."
                : "Skill Educator staff cannot open Import data or the Skill Educators directory; those routes are guarded."}
            </p>
          </section>

          <section className="panel" aria-labelledby="limitations-title">
            <div className="section-head">
              <div>
                <h2 id="limitations-title">Scope &amp; remaining limitations</h2>
                <p className="section-sub">What this local build does and does not do yet.</p>
              </div>
            </div>
            <ul className="note-list">
              <li>
                Imported data currently covers Shankara from the supplied three workbooks. Other centres remain
                simulated demo records until their workbooks are imported.
              </li>
              <li>
                The full rubric definitions for every Skill Grade &amp; Stage were supplied only as partial
                embedded images in the workbooks. A structured rubric library can be added once the NGO supplies
                the full matrix; no rubric content is invented.
              </li>
              <li>
                Academic year for the supplied reports is chosen at import time (currently 2026-27). Quarter 3
                and Quarter 4 reports, historical years, and end-of-year promotion/rollover rules are not yet
                supplied.
              </li>
              {STUDENT_DATA.sourceNotes.length ? (
                <li>
                  Legacy simulated demo profiles still carry older marks/tests/tracker sample content for the
                  other centres; those fields are not used for imported NGO records.
                </li>
              ) : null}
              <li>
                Gallery media is not part of the workbook import and no real child photos or videos are stored.
              </li>
            </ul>
            <div className="notes-actions">
              <a className="btn btn-primary" href="#/students">
                Open the student directory <Icon name="arrow-right" size={14} />
              </a>
              <a className="btn" href="#/centres">
                Open the centre directory <Icon name="arrow-right" size={14} />
              </a>
              {canOpenEducatorDirectory ? (
                <a className="btn" href="#/import">
                  Open workbook import <Icon name="arrow-right" size={14} />
                </a>
              ) : null}
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
