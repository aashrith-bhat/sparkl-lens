import {
  ACADEMIC_YEARS,
  CENTRES,
  OBSERVATION_CATEGORIES,
  STUDENT_DATA,
  STUDENTS,
  SUBJECT_IDS,
  TASK3_ASSUMPTIONS,
  getLadder,
} from "../data/students";
import { formatAcademicYear } from "../lib/format";
import { Icon } from "../components/Icon";
import { PageHeader, SimulatedBanner } from "../components/ui";

export function DataNotesPage() {
  const method = STUDENT_DATA.skillGradeMethod;

  return (
    <>
      <PageHeader
        eyebrow="Prototype notes"
        title="Data notes & field list"
        subline="How the simulated directory, attendance, learning and observation records are structured; which labels are placeholders; and what still needs confirmation before real use."
        actions={
          <a className="btn" href="#/students">
            <Icon name="arrow-left" size={14} /> Back to directory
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
                <p className="section-sub">Simulated student data; public centre names only.</p>
              </div>
              <span className="sim-chip">Simulated</span>
            </div>
            <ul className="note-list">
              {STUDENT_DATA.sourceNotes.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
            <p className="source-foot">
              Scope: {STUDENT_DATA.scope} The dataset has {STUDENTS.length} simulated students across{" "}
              {CENTRES.length} centres and {ACADEMIC_YEARS.length} academic years (
              {ACADEMIC_YEARS.map(formatAcademicYear).join(", ")}). The same JSON file drives both the
              directory and the profiles.
            </p>
          </section>

          <section className="panel" aria-labelledby="fields-title">
            <div className="section-head">
              <div>
                <h2 id="fields-title">Chosen fields</h2>
                <p className="section-sub">
                  Personal, academic, attendance, learning-progress and observation fields used by
                  the prototype views.
                </p>
              </div>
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
              Fields not included: photographs, guardian names, phone numbers, addresses, date of
              birth and case notes. Missing values such as home language are stored as{" "}
              <code>null</code> and shown as “Not recorded” rather than filled with guesses.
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
              profile shows “No record” and does not estimate a level.
            </p>
          </section>

          <section className="panel" aria-labelledby="task3-notes-title">
            <div className="section-head">
              <div>
                <h2 id="task3-notes-title">Task 3 · Attendance, learning levels and observations</h2>
                <p className="section-sub">
                  Sample record structure, clearly marked placeholder labels and assumptions that
                  still need confirmation from SparkL or staff.
                </p>
              </div>
              <span className="sim-chip">Task 3</span>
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
                <strong>School standard vs learning level:</strong> {TASK3_ASSUMPTIONS.schoolStandard}
              </li>
            </ul>
            <h3 className="notes-subtitle">Observation categories (from the brief)</h3>
            <div className="category-chip-list">
              {OBSERVATION_CATEGORIES.map((category) => (
                <span className="category-pill" key={category.id}>
                  {category.label}
                </span>
              ))}
            </div>
            <p className="source-foot">
              Sample coverage: {STUDENTS.filter((student) => student.attendanceSessions.length > 0).length}{" "}
              of {STUDENTS.length} students have attendance entries,{" "}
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
                Scope is limited to the student directory, profile, attendance views, learning
                progress/assessments and structured educator observations. There is no separate
                educator portal or donor portal here.
              </li>
              <li>
                Simulated sample records are read-only except for adding observations, which are
                stored only in this browser’s localStorage. The prototype does not edit attendance
                or learning records, import files or run assessments.
              </li>
              <li>
                Authentication is not implemented. The “Authorised staff view” badge marks the
                intended audience, but a real deployment must add staff sign-in, role-based access,
                consent handling and audit logging before any real child data is stored.
              </li>
              <li>
                Missing information is shown explicitly as “Not recorded” or “No record” rather than
                estimated; real data would need an agreed validation and review process.
              </li>
              <li>
                The prototype displays the earlier six-level ladder labels and benchmark standards
                as placeholders and does not calculate a skill grade from attendance, observations
                or other subjects. Confirm current SparkL ladder labels, starting/ending capture
                rules and periodic assessment formats with staff before real use.
              </li>
            </ul>
            <div className="notes-actions">
              <a className="btn btn-primary" href="#/students">
                Open the student directory <Icon name="arrow-right" size={14} />
              </a>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
