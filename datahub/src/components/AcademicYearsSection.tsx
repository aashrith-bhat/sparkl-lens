import { ACADEMIC_YEARS } from "../data/students";
import type { AcademicYearRecord, Student } from "../types";
import { formatAcademicYear, formatDate, plural } from "../lib/format";
import {
  recordedSubjectCount,
  snapshotsForRecord,
  type SubjectSnapshot,
} from "../lib/skillGrades";
import { Icon } from "./Icon";

export function AcademicYearsSection({ student }: { student: Student }) {
  const yearsOnFile = student.academicRecords.length;

  return (
    <section
      id="academic-years"
      className="panel profile-panel academic-section"
      role="region"
      aria-label="Academic record by year"
    >
      <div className="section-head academic-head">
        <div>
          <p className="section-kicker">Academic years</p>
          <h2>Academic record by year</h2>
          <p className="section-sub">
            Each academic year is shown separately. Skill grades use the earlier six-level subject
            ladders; missing entries are marked, not invented.
          </p>
        </div>
        <span className="year-count">
          {yearsOnFile} of {ACADEMIC_YEARS.length} years on file
        </span>
      </div>

      <div className="academic-legend" aria-label="Skill-grade legend">
        <span>
          <span className="legend-step legend-step--filled" aria-hidden="true" /> Recorded level
        </span>
        <span>
          <span className="legend-step legend-step--benchmark" aria-hidden="true" /> Benchmark for
          the year’s standard
        </span>
        <span>No record means no skill-grade entry is stored for that subject.</span>
      </div>

      <div className="year-list">
        {ACADEMIC_YEARS.map((year) => {
          const record = student.academicRecords.find((item) => item.academicYear === year);
          return (
            <AcademicYearCard
              key={year}
              academicYear={year}
              record={record}
              studentName={student.displayName}
            />
          );
        })}
      </div>

      <p className="panel-footnote">
        School standard is shown only as school-grade context, not as a learning level. Level
        labels and benchmarks come from the earlier SparkL Lens prototype and remain placeholders
        pending confirmation.
      </p>
    </section>
  );
}

function AcademicYearCard({
  academicYear,
  record,
  studentName,
}: {
  academicYear: string;
  record: AcademicYearRecord | undefined;
  studentName: string;
}) {
  const headingId = `year-${academicYear}`;

  if (!record) {
    return (
      <section className="panel year-card year-card--missing" aria-labelledby={headingId}>
        <div className="year-head">
          <div>
            <h3 id={headingId}>Academic year {formatAcademicYear(academicYear)}</h3>
            <p className="year-sub">No record on file for {studentName}</p>
          </div>
          <span className="year-badge year-badge--missing">No record on file</span>
        </div>
        <div className="missing-year">
          <Icon name="alert" size={16} />
          <p>
            No academic record is stored for this student in {formatAcademicYear(academicYear)}.
            Nothing has been inferred or filled in.
          </p>
        </div>
      </section>
    );
  }

  const snapshots = snapshotsForRecord(record);
  const recorded = recordedSubjectCount(record);

  return (
    <section className="panel year-card" aria-labelledby={headingId}>
      <div className="year-head">
        <div>
          <h3 id={headingId}>Academic year {formatAcademicYear(academicYear)}</h3>
          <p className="year-sub">
            Enrolled standard for this year: <strong>Std {record.standard}</strong>
          </p>
        </div>
        <span className={`year-badge ${recorded === 3 ? "" : "year-badge--partial"}`}>
          {recorded} of 3 subjects recorded
        </span>
      </div>

      <div className="subject-grid">
        {snapshots.map((snapshot) => (
          <SubjectCard
            key={snapshot.subject}
            snapshot={snapshot}
            standard={record.standard}
            academicYear={academicYear}
          />
        ))}
      </div>
    </section>
  );
}

function SubjectCard({
  snapshot,
  standard,
  academicYear,
}: {
  snapshot: SubjectSnapshot;
  standard: number;
  academicYear: string;
}) {
  const { label, ladder, grade, expectedLevel, expectedLevelName, gap } = snapshot;

  if (!grade) {
    return (
      <article className="subject-card subject-card--missing">
        <div className="subject-card-head">
          <h4>{label}</h4>
          <span className="subject-level-badge subject-level-badge--missing">No record</span>
        </div>
        <p className="subject-missing-title">No {label} record</p>
        <p className="subject-missing-text">
          No skill-grade entry is stored for {label} in {formatAcademicYear(academicYear)}. It has
          not been estimated.
        </p>
      </article>
    );
  }

  const safeGap = gap ?? 0;
  const statusClass = safeGap > 0 ? "below" : safeGap === 0 ? "at" : "above";
  const statusLabel =
    safeGap > 0
      ? `${plural(safeGap, "level")} below Std ${standard} benchmark`
      : safeGap === 0
        ? `At Std ${standard} benchmark`
        : `${plural(Math.abs(safeGap), "level")} above Std ${standard} benchmark`;

  return (
    <article className={`subject-card subject-card--${statusClass}`}>
      <div className="subject-card-head">
        <h4>{label}</h4>
        <span className="subject-level-badge">
          Level {grade.level} of {ladder.levels.length}
        </span>
      </div>

      <p className="subject-level">{grade.levelName}</p>

      <div className="level-track" aria-hidden="true">
        {ladder.levels.map((levelItem) => (
          <span
            key={levelItem.level}
            className={`level-step ${levelItem.level <= grade.level ? "is-filled" : ""} ${
              levelItem.level === expectedLevel ? "is-benchmark" : ""
            }`}
          />
        ))}
      </div>

      <p className="benchmark-line">
        Std {standard} benchmark: <strong>{expectedLevelName}</strong> (Level {expectedLevel})
      </p>

      <div className="subject-card-foot">
        <span className={`grade-pill grade-pill--${statusClass}`}>{statusLabel}</span>
        <span className="assessed-line">
          <Icon name="calendar" size={12} /> Recorded {formatDate(grade.assessedOn)}
        </span>
      </div>
    </article>
  );
}
