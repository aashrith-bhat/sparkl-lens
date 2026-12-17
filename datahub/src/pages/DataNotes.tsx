import {
  ACADEMIC_YEARS,
  CENTRES,
  EDUCATORS,
  OBSERVATION_CATEGORIES,
  PROFILE_ASSUMPTIONS,
  STUDENT_DATA,
  STUDENTS,
  SUBJECT_IDS,
  TASK3_ASSUMPTIONS,
  getLadder,
  totalSessionsForEducator,
} from "../data/students";
import type { ProfileAssumptions } from "../types";
import { formatAcademicYear } from "../lib/format";
import { Icon } from "../components/Icon";
import { PageHeader, SimulatedBanner } from "../components/ui";

const PROFILE_ASSUMPTION_ROWS: Array<{ key: keyof ProfileAssumptions; label: string }> = [
  { key: "uidLookup", label: "UID-first lookup" },
  { key: "studentProfile", label: "Student profile order" },
  { key: "marksAndStage", label: "Marks, remarks & stage" },
  { key: "progressDateRange", label: "Custom progress date range" },
  { key: "exams", label: "Exam subject performance" },
  { key: "tracker", label: "Tracker remarks" },
  { key: "media", label: "Photos & videos placeholders" },
  { key: "educators", label: "Educator profiles" },
  { key: "phoneNumbers", label: "Educator phone numbers" },
];

export function DataNotesPage() {
  const method = STUDENT_DATA.skillGradeMethod;
  const examCount = STUDENTS.reduce((total, student) => total + student.exams.length, 0);
  const trackerCount = STUDENTS.reduce(
    (total, student) => total + student.trackerEntries.length,
    0,
  );
  const mediaCount = STUDENTS.reduce((total, student) => total + student.mediaItems.length, 0);
  const totalSessions = EDUCATORS.reduce(
    (total, educator) => total + totalSessionsForEducator(educator),
    0,
  );
  const sessionLogCount = EDUCATORS.reduce(
    (total, educator) => total + educator.sessions.length,
    0,
  );

  return (
    <>
      <PageHeader
        eyebrow="Prototype notes"
        title="Data notes & field list"
        subline="How the simulated UID-first directory, student and educator profiles, marks, exams, tracker remarks, media placeholders and earlier attendance, learning and observation records are structured; which labels are placeholders; and what still needs confirmation before real use."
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
              remarks, {mediaCount} media placeholder slots, {totalSessions} sample sessions across
              educator caseloads and {sessionLogCount} recent session-log entries. The same JSON
              file drives the directory, profiles and these notes.
            </p>
          </section>

          <section className="panel" aria-labelledby="fields-title">
            <div className="section-head">
              <div>
                <h2 id="fields-title">Chosen fields</h2>
                <p className="section-sub">
                  Personal, enrolment, current snapshot, marks, exam, tracker, media, educator,
                  academic, attendance, learning-progress and observation fields used by the
                  prototype views.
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
              Not included: real photographs or videos, real phone numbers, guardian names,
              addresses, date of birth or sensitive case notes. Photos and videos are simulated
              placeholder tiles with no media files; educator phone numbers are non-dialable
              placeholder strings. Missing values such as home language or a missing subject mark
              are stored as <code>null</code> and shown as “Not recorded” rather than filled with
              guesses.
            </p>
          </section>

          <section className="panel" aria-labelledby="profile-assumptions-title">
            <div className="section-head">
              <div>
                <h2 id="profile-assumptions-title">
                  UID lookup, profile, progress, tracker, media &amp; educator assumptions
                </h2>
                <p className="section-sub">
                  What the newer profile features mean in this prototype and what still needs
                  confirmation from SparkL staff.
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
              {STUDENTS.length} simulated students have exam records,{" "}
              {STUDENTS.filter((student) => student.trackerEntries.length > 0).length} have
              tracker remarks and{" "}
              {STUDENTS.filter((student) => student.mediaItems.length > 0).length} have media
              placeholders. Deepa Nair (SPK-FB-002) is the sparse example with no exams, tracker
              remarks or media placeholders; Arjun Menon (SPK-EDU-007) is the newly joined educator
              with no caseload or session log yet.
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

          <section className="panel" aria-labelledby="limitations-title">
            <div className="section-head">
              <div>
                <h2 id="limitations-title">Scope &amp; remaining limitations</h2>
                <p className="section-sub">What this prototype does and does not do yet.</p>
              </div>
            </div>
            <ul className="note-list">
              <li>
                Scope covers the UID-first student lookup and directory, redesigned student
                profile, attendance, learning progress/assessments, structured observations, exam
                performance with a view-only date range, tracker remark samples, media placeholder
                slots, and educator directory/profiles. There is no separate donor portal.
              </li>
              <li>
                Simulated records are read-only. Only newly added observations are saved, using
                this browser’s localStorage. The custom progress beginning/end dates filter the
                current view and reset on reload; they do not edit exam or tracker records.
              </li>
              <li>
                There is no live SparkL tracker, assessment or media connection. Tracker remarks
                and Photos and videos tiles are simulated placeholders only; real media upload
                needs consent, moderation, secure storage and access controls.
              </li>
              <li>
                Authentication is not implemented. The “Authorised staff view” badge marks the
                intended audience, but a real deployment must add staff sign-in, role-based access,
                consent handling and audit logging before any real child or staff data is stored.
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
              <a className="btn" href="#/educators">
                Open the educator directory <Icon name="arrow-right" size={14} />
              </a>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
