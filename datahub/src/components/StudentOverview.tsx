import {
  CURRENT_ACADEMIC_YEAR,
  SUBJECT_IDS,
  getCentre,
  getLadder,
} from "../data/students";
import type { Student } from "../types";
import { formatAcademicYear, formatDate, plural } from "../lib/format";
import { Icon } from "./Icon";
import { MissingValue } from "./ui";

function gradeTone(grade: string | null): "above" | "at" | "below" {
  if (grade === "A+" || grade === "A") return "above";
  if (grade === "B") return "at";
  return "below";
}

export function StudentOverviewSection({ student }: { student: Student }) {
  const centre = getCentre(student.centreId);
  const marks = student.currentMarks;
  const missingSubjects = SUBJECT_IDS.filter((subject) => !marks.subjects[subject]).map(
    (subject) => getLadder(subject).label,
  );

  return (
    <>
      <section
        id="overview"
        className="panel profile-panel overview-panel"
        aria-labelledby="overview-title"
      >
        <div className="section-head">
          <div>
            <p className="section-kicker">Started, joined &amp; now</p>
            <h2 id="overview-title">Basic information and current snapshot</h2>
            <p className="section-sub">
              When the student started school, when they joined SparkL, and what they are doing
              now at their centre.
            </p>
          </div>
          <span className="sample-pill">Simulated profile</span>
        </div>

        <div className="snapshot-grid" aria-label="Student journey snapshot">
          <article className="snapshot-tile">
            <span className="snapshot-label">Started school</span>
            <strong className="snapshot-value">
              {formatAcademicYear(student.startedSchoolYear)}
            </strong>
            <span className="snapshot-sub">
              Began Std 1 · sample year derived from current standard
            </span>
            <span className="snapshot-flag">
              <Icon name="alert" size={11} /> Placeholder year
            </span>
          </article>

          <article className="snapshot-tile snapshot-tile--joined">
            <span className="snapshot-label">Joined SparkL</span>
            <strong className="snapshot-value">
              {formatAcademicYear(student.joinedAcademicYear)}
            </strong>
            <span className="snapshot-sub">
              Joined {formatDate(student.joinedOn)} · first year on file
            </span>
          </article>

          <article className="snapshot-tile">
            <span className="snapshot-label">Currently in</span>
            <strong className="snapshot-value snapshot-value--text">
              Academic year {formatAcademicYear(CURRENT_ACADEMIC_YEAR)}
            </strong>
            <span className="snapshot-sub">
              Std {student.currentStandard} · {student.centreName}
            </span>
          </article>

          <article className="snapshot-tile snapshot-tile--stage">
            <span className="snapshot-label">Current stage</span>
            <strong className="snapshot-value snapshot-value--text">
              {student.currentStage.label}
            </strong>
            <span className="snapshot-sub">{student.currentStage.description}</span>
            <span className="snapshot-flag">
              <Icon name="alert" size={11} /> Placeholder stage label
            </span>
          </article>
        </div>

        <div className="now-callout" role="note">
          <span className="now-callout-label">What they are doing now</span>
          <p>{student.currentStatus}</p>
        </div>

        <div className="basic-info-block">
          <h3>Basic information</h3>
          <dl className="basic-info-grid">
            <div>
              <dt>Student name</dt>
              <dd>{student.displayName}</dd>
            </div>
            <div>
              <dt>UID</dt>
              <dd className="mono">{student.uid}</dd>
            </div>
            <div>
              <dt>Centre</dt>
              <dd>
                <a
                  className="centre-inline-link"
                  href={`#/centres/${encodeURIComponent(student.centreId)}`}
                >
                  {student.centreName} <Icon name="arrow-right" size={11} />
                </a>
                {centre ? <span className="detail-sub">{centre.area}</span> : null}
              </dd>
            </div>
            <div>
              <dt>Home language</dt>
              <dd>{student.homeLanguage ?? <MissingValue />}</dd>
            </div>
            <div>
              <dt>Record type</dt>
              <dd>Simulated demo record (fictional)</dd>
            </div>
          </dl>
        </div>

        <p className="panel-footnote">
          Started-school year, current stage labels and the “doing now” summary are simulated
          sample structures. The started-school year is derived from current standard and
          academic year; confirm SparkL’s official stage and enrolment labels before real use.
        </p>
      </section>

      <section
        id="marks-remarks"
        className="panel profile-panel marks-panel"
        aria-labelledby="marks-title"
      >
        <div className="section-head">
          <div>
            <p className="section-kicker">Marks &amp; remarks</p>
            <h2 id="marks-title">Current marks and remarks</h2>
            <p className="section-sub">
              Sample current-term marks and remarks for Kannada, English and Maths in Academic year{" "}
              {formatAcademicYear(marks.academicYear)}.
            </p>
          </div>
          <span className="sample-pill">Simulated marks</span>
        </div>

        <div className="marks-overview">
          <div className="marks-overall">
            <span className="marks-overall-label">Overall · recorded subjects</span>
            <div className="marks-overall-value">
              <strong>{marks.overallPercent === null ? "—" : marks.overallPercent}</strong>
              {marks.overallPercent === null ? null : <span>%</span>}
              {marks.overallGrade ? (
                <span className={`grade-pill grade-pill--${gradeTone(marks.overallGrade)}`}>
                  Grade {marks.overallGrade}
                </span>
              ) : null}
            </div>
            <span className="marks-overall-sub">
              {marks.recordedSubjectCount} of {SUBJECT_IDS.length} subjects recorded
              {missingSubjects.length
                ? ` · ${missingSubjects.join(", ")} ${missingSubjects.length === 1 ? "is" : "are"} not recorded`
                : ""}
            </span>
          </div>

          <dl className="marks-facts">
            <div>
              <dt>Total marks</dt>
              <dd>
                {marks.totalMarksObtained === null
                  ? "Not recorded"
                  : `${marks.totalMarksObtained} / ${marks.totalMaxMarks}`}
              </dd>
            </div>
            <div>
              <dt>Subjects recorded</dt>
              <dd>
                {marks.recordedSubjectCount} of {SUBJECT_IDS.length}
              </dd>
            </div>
            <div>
              <dt>Term</dt>
              <dd>{marks.termLabel}</dd>
            </div>
            <div>
              <dt>Updated</dt>
              <dd>{formatDate(marks.updatedOn)}</dd>
            </div>
          </dl>
        </div>

        <div className="marks-grid">
          {SUBJECT_IDS.map((subject) => {
            const label = getLadder(subject).label;
            const entry = marks.subjects[subject];
            if (!entry) {
              return (
                <article className="mark-card mark-card--missing" key={subject}>
                  <div className="mark-card-head">
                    <h3>{label}</h3>
                    <span className="missing-mark">Not recorded</span>
                  </div>
                  <p className="mark-missing">
                    No {label} mark or remark is stored for this term. Nothing has been estimated.
                  </p>
                </article>
              );
            }
            const percent =
              entry.marksObtained === null
                ? 0
                : Math.round((entry.marksObtained / entry.maxMarks) * 100);
            return (
              <article className="mark-card" key={subject}>
                <div className="mark-card-head">
                  <h3>{label}</h3>
                  {entry.grade ? (
                    <span className={`grade-pill grade-pill--${gradeTone(entry.grade)}`}>
                      Grade {entry.grade}
                    </span>
                  ) : (
                    <span className="missing-mark">No grade</span>
                  )}
                </div>
                {entry.marksObtained === null ? (
                  <p className="mark-missing">No mark is recorded for {label} this term.</p>
                ) : (
                  <>
                    <p className="mark-value">
                      <strong>{entry.marksObtained}</strong>
                      <span>/ {entry.maxMarks}</span>
                    </p>
                    <div
                      className="mark-track"
                      role="img"
                      aria-label={`${label}: ${entry.marksObtained} out of ${entry.maxMarks} marks`}
                    >
                      <span style={{ width: `${Math.min(100, percent)}%` }} />
                    </div>
                    <p className="mark-remark">
                      {entry.remark ?? "No remark is recorded for this subject."}
                    </p>
                  </>
                )}
              </article>
            );
          })}
        </div>

        <div className="overall-remark">
          <span className="overall-remark-label">Overall class remark</span>
          <p>{marks.overallRemark}</p>
        </div>

        <p className="panel-footnote">
          Marks are out of 100 per subject. Grade bands (A+ 90–100, A 80–89, B 65–79, C 50–64, D
          35–49, E below 35) and the term label are simulated placeholders pending SparkL
          confirmation. Overall percentage uses recorded subjects only; missing marks are not
          estimated or replaced with zero. {plural(marks.recordedSubjectCount, "subject")} recorded
          this term.
        </p>
      </section>
    </>
  );
}
