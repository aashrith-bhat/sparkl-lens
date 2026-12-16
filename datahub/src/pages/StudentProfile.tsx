import { ACADEMIC_YEARS, getCentre, getStudent } from "../data/students";
import type { AcademicYearRecord } from "../types";
import { formatAcademicYear, formatDate, plural } from "../lib/format";
import { safeFromPath, useHashRoute } from "../lib/router";
import {
  recordedSubjectCount,
  snapshotsForRecord,
  type SubjectSnapshot,
} from "../lib/skillGrades";
import { Icon } from "../components/Icon";
import { MissingValue, PageHeader, SimulatedBanner } from "../components/ui";
import { AttendanceSection } from "../components/AttendanceSection";
import { LearningSection } from "../components/LearningSection";
import { ObservationsSection } from "../components/ObservationsSection";

function scrollToSection(id: string): void {
  const target = document.getElementById(id);
  if (!target) return;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
}

export function StudentProfilePage({ uid }: { uid: string }) {
  const route = useHashRoute();
  const student = getStudent(uid);

  if (!student) {
    return (
      <>
        <div className="crumb">
          <a href="#/students">Directory</a>
          <span aria-hidden="true">/</span>
          <span>{uid}</span>
        </div>
        <PageHeader
          title="Student not found"
          subline={`No simulated student record matches the UID “${uid}”.`}
        />
        <div className="panel">
          <div className="empty-state">
            <span className="empty-mark">
              <Icon name="search" size={24} />
            </span>
            <h2>UID not in the simulated directory</h2>
            <p>
              Check the UID from the directory, or return to the student list to search by name or
              UID again. UIDs in this prototype look like SPK-RB-001.
            </p>
            <div className="empty-actions">
              <a className="btn btn-primary" href="#/students">
                <Icon name="arrow-left" size={14} /> Back to student directory
              </a>
            </div>
          </div>
        </div>
      </>
    );
  }

  const from = safeFromPath(route.query.get("from"));
  const backHref = from ? `#${from}` : "#/students";
  const backLabel = from && from.includes("?") ? "Back to results" : "Back to directory";
  const centre = getCentre(student.centreId);
  const yearsOnFile = student.academicRecords.length;

  return (
    <>
      <div className="crumb">
        <a href="#/students">Directory</a>
        <span aria-hidden="true">/</span>
        <span>{student.uid}</span>
      </div>

      <PageHeader
        eyebrow={`Student profile · Simulated record · ${student.centreName}`}
        title={student.displayName}
        subline={
          <>
            UID <span className="mono">{student.uid}</span> · Std {student.currentStandard} ·{" "}
            {student.centreName} · {plural(yearsOnFile, "academic year")} on file
          </>
        }
        actions={
          <a className="btn" href={backHref}>
            <Icon name="arrow-left" size={14} /> {backLabel}
          </a>
        }
      />

      <SimulatedBanner>
        Simulated student record — this fictional profile stores only the chosen directory,
        attendance, learning and observation fields. It contains no photograph, guardian contact
        details, address or real child’s information.
      </SimulatedBanner>

      <nav className="record-jump" aria-label="Student record sections">
        <button type="button" onClick={() => scrollToSection("academic-years")}>
          Academic years
        </button>
        <button type="button" onClick={() => scrollToSection("attendance")}>
          Attendance
        </button>
        <button type="button" onClick={() => scrollToSection("learning-progress")}>
          Learning &amp; assessments
        </button>
        <button type="button" onClick={() => scrollToSection("observations")}>
          Observations
        </button>
      </nav>

      <div className="profile-layout">
        <aside className="profile-personal" aria-label="Personal details">
          <section className="panel personal-card">
            <div className="section-head">
              <div>
                <h2>Personal details</h2>
                <p className="section-sub">Chosen fields for the directory and profile.</p>
              </div>
              <span className="sim-chip">Simulated</span>
            </div>

            <dl className="detail-list">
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
                  {student.centreName}
                  {centre ? <span className="detail-sub">{centre.area}</span> : null}
                </dd>
              </div>
              <div>
                <dt>Current standard</dt>
                <dd>Std {student.currentStandard}</dd>
              </div>
              <div>
                <dt>Home language</dt>
                <dd>
                  {student.homeLanguage ?? <MissingValue />}
                </dd>
              </div>
              <div>
                <dt>Record type</dt>
                <dd>Simulated demo record (fictional)</dd>
              </div>
            </dl>

            <p className="privacy-note">
              <Icon name="alert" size={13} />
              <span>
                Prototype scope: student directory, profile, attendance, learning progress and
                educator observations. No real child records, photographs, contact details or
                identifying information are stored here.
              </span>
            </p>
          </section>
        </aside>

        <div
          className="profile-academic"
          id="academic-years"
          role="region"
          aria-label="Academic record by year"
        >
          <div className="section-head academic-head">
            <div>
              <h2>Academic record by year</h2>
              <p className="section-sub">
                Each academic year is shown separately. Skill grades use SparkL’s existing
                six-level subject ladders; missing entries are marked, not invented.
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
              <span className="legend-step legend-step--benchmark" aria-hidden="true" /> Benchmark
              for the year’s standard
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
        </div>
      </div>

      <div className="task3-stack">
        <AttendanceSection student={student} />
        <LearningSection student={student} />
        <ObservationsSection student={student} />
      </div>
    </>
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
