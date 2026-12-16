import { ACADEMIC_YEARS, CENTRES, STUDENT_DATA, STUDENTS, SUBJECT_IDS, getLadder } from "../data/students";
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
        subline="How the simulated records are structured, why these fields were chosen, how SparkL’s skill-grade method is shown and what remains limited in this prototype."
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
                  A small set of personal and academic fields needed for this directory and profile.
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

          <section className="panel" aria-labelledby="limitations-title">
            <div className="section-head">
              <div>
                <h2 id="limitations-title">Scope &amp; remaining limitations</h2>
                <p className="section-sub">What this prototype does and does not do yet.</p>
              </div>
            </div>
            <ul className="note-list">
              <li>
                Scope is limited to the student directory, search, centre filter and multi-year
                student profile. There is no educator portal or donor portal here.
              </li>
              <li>
                Records are read-only simulated samples: the prototype does not add, edit or import
                student records, and it does not run assessments.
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
                The prototype displays SparkL’s existing skill-grade ladder names and benchmark
                standards; it does not replace the skill-grade assessment method.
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
