import { CURRENT_ACADEMIC_YEAR, SUBJECT_IDS, getLadder } from "../data/students";
import type { Student } from "../types";
import { formatAcademicYear, formatDate, scoreTone } from "../lib/format";
import { useAllCentres } from "../lib/dataStore";
import { Icon } from "./Icon";
import { ProfileSection } from "./ProfileSection";

export function StudentOverviewSection({ student }: { student: Student }) {
  const centres = useAllCentres();
  const centre = centres.find(
    (item) => item.id.toLowerCase() === student.centreId.toLowerCase(),
  );

  return (
    <section
      id="overview"
      className="panel profile-panel overview-panel"
      aria-labelledby="overview-title"
    >
      <div className="section-head">
        <div>
          <p className="section-kicker">Student summary</p>
          <h2 id="overview-title">Current snapshot</h2>
          <p className="section-sub">
            Started school, joined Project SparkL, current academic year and what they are doing
            now.
          </p>
        </div>
      </div>

      <div className="snapshot-grid snapshot-grid--student" aria-label="Student journey snapshot">
        <article className="snapshot-tile">
          <span className="snapshot-label">Started school</span>
          <strong className="snapshot-value">
            {formatAcademicYear(student.startedSchoolYear)}
          </strong>
          <span className="snapshot-sub">Began Std 1</span>
        </article>

        <article className="snapshot-tile snapshot-tile--joined">
          <span className="snapshot-label">Joined Project SparkL</span>
          <strong className="snapshot-value">
            {formatAcademicYear(student.joinedAcademicYear)}
          </strong>
          <span className="snapshot-sub">Joined {formatDate(student.joinedOn)}</span>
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
      </div>

      <div className="now-callout" role="note">
        <span className="now-callout-label">What they are doing now</span>
        <p>{student.currentStatus}</p>
      </div>

      <div className="overview-meta-strip" aria-label="Profile context">
        <span>
          <Icon name="centres" size={13} />
          <a
            className="centre-inline-link"
            href={`#/centres/${encodeURIComponent(student.centreId)}`}
          >
            {student.centreName} <Icon name="arrow-right" size={11} />
          </a>
          {centre ? <em>{centre.area}</em> : null}
        </span>
      </div>
    </section>
  );
}

export function StudentMarksSection({
  student,
  open,
  onToggle,
}: {
  student: Student;
  open: boolean;
  onToggle: () => void;
}) {
  const marks = student.currentMarks;
  const missingSubjects = SUBJECT_IDS.filter((subject) => !marks.subjects[subject]).map(
    (subject) => getLadder(subject).label,
  );
  const missingText = missingSubjects.length
    ? ` · ${missingSubjects.join(", ")} not recorded`
    : "";

  return (
    <ProfileSection
      id="marks-remarks"
      kicker="Marks & remarks"
      title="Current marks and remarks"
      sub={`${marks.quarterLabel} marks for Kannada, Maths and English in Academic year ${formatAcademicYear(marks.academicYear)}.`}
      meta={`Overall ${marks.overallPercent === null ? "—" : `${marks.overallPercent}%`} · ${marks.recordedSubjectCount} of ${SUBJECT_IDS.length} subjects recorded`}
      open={open}
      onToggle={onToggle}
      className="marks-panel"
    >
      <div className="marks-overview marks-overview--compact">
        <div className="marks-overall">
          <span className="marks-overall-label">Overall · recorded subjects</span>
          <div className="marks-overall-value">
            <strong>{marks.overallPercent === null ? "—" : marks.overallPercent}</strong>
            {marks.overallPercent === null ? null : <span>%</span>}
          </div>
          <span className="marks-overall-sub">
            {marks.recordedSubjectCount} of {SUBJECT_IDS.length} subjects recorded
            {missingText}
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
            <dt>Quarter</dt>
            <dd>{marks.quarterLabel}</dd>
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
                  No {label} mark or remark is recorded for this quarter. Nothing has been
                  estimated.
                </p>
              </article>
            );
          }
          const percent =
            entry.marksObtained === null
              ? 0
              : Math.round((entry.marksObtained / entry.maxMarks) * 100);
          const tone = scoreTone(percent);
          return (
            <article className="mark-card" key={subject}>
              <div className="mark-card-head">
                <h3>{label}</h3>
              </div>
              {entry.marksObtained === null ? (
                <p className="mark-missing">No mark is recorded for {label} this quarter.</p>
              ) : (
                <>
                  <p className="mark-value">
                    <strong>{entry.marksObtained}</strong>
                    <span>/ {entry.maxMarks}</span>
                  </p>
                  <div
                    className={`mark-track mark-track--${tone}`}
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

      <p className="panel-footnote">
        Marks are out of 100 per subject. Missing marks are never estimated or replaced with zero.
      </p>
    </ProfileSection>
  );
}
