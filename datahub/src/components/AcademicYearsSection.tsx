import { useState } from "react";
import type { AcademicYearRecord, AcademicYearSubjectSkills, Student } from "../types";
import { formatAcademicYear, formatDate } from "../lib/format";
import { useAcademicYears } from "../lib/dataStore";
import {
  recordedSubjectCount,
  snapshotsForRecord,
  type SubjectSkillSnapshot,
} from "../lib/skillGrades";
import { Icon } from "./Icon";
import { ProfileSection } from "./ProfileSection";

export function AcademicYearsSection({
  student,
  open,
  onToggle,
}: {
  student: Student;
  open: boolean;
  onToggle: () => void;
}) {
  const academicYears = useAcademicYears();
  const yearsOnFile = student.academicRecords.length;
  const [yearFilter, setYearFilter] = useState("all");
  const visibleYears =
    yearFilter === "all"
      ? academicYears
      : academicYears.filter((year) => year === yearFilter);

  return (
    <ProfileSection
      id="academic-years"
      kicker="Academic years"
      title="Academic record by year"
      sub="Each subject shows the start skill grade, skill grades at Test 1 to Test 4 and the end skill grade. Missing entries are marked, not invented."
      pill={
        <span className="year-count">
          {yearsOnFile} of {academicYears.length} years on file
        </span>
      }
      meta={`${yearsOnFile} of ${academicYears.length} years on file · Kannada, Maths and English skill grades`}
      open={open}
      onToggle={onToggle}
      className="academic-section"
    >
      <div className="academic-year-controls">
        <label className="compact-field">
          <span>Academic year</span>
          <select
            className="select"
            value={yearFilter}
            onChange={(event) => setYearFilter(event.target.value)}
            aria-label="Filter academic record by year"
          >
            <option value="all">All academic years</option>
            {academicYears.map((year) => (
              <option key={year} value={year}>
                Academic year {formatAcademicYear(year)}
              </option>
            ))}
          </select>
        </label>
        <span className="year-context-line">
          Showing {visibleYears.length} {visibleYears.length === 1 ? "year" : "years"}
        </span>
      </div>

      <div className="year-list">
        {visibleYears.map((year) => {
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
        School standard is school context, not a skill grade. Missing skill-grade entries are shown
        as Not recorded and are never estimated.
      </p>
    </ProfileSection>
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

      <div className="subject-grid subject-grid--skills">
        {snapshots.map((snapshot) => (
          <SubjectSkillCard
            key={snapshot.subject}
            snapshot={snapshot}
            academicYear={academicYear}
          />
        ))}
      </div>
    </section>
  );
}

function SubjectSkillCard({
  snapshot,
  academicYear,
}: {
  snapshot: SubjectSkillSnapshot;
  academicYear: string;
}) {
  const { label, skills } = snapshot;

  if (!skills) {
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

  return (
    <article className="subject-card subject-card--skills">
      <div className="subject-card-head">
        <h4>{label}</h4>
        <span className="subject-level-badge">Skill grade</span>
      </div>
      <SkillTimeline skills={skills} />
    </article>
  );
}

function SkillTimeline({ skills }: { skills: AcademicYearSubjectSkills }) {
  const steps: Array<{ key: string; label: string; entry: AcademicYearSubjectSkills["startSkill"] }> =
    [
      { key: "start", label: "Start skill grade", entry: skills.startSkill },
      { key: "test1", label: "Test 1", entry: skills.testSkills.test1 },
      { key: "test2", label: "Test 2", entry: skills.testSkills.test2 },
      { key: "test3", label: "Test 3", entry: skills.testSkills.test3 },
      { key: "test4", label: "Test 4", entry: skills.testSkills.test4 },
      { key: "end", label: "End skill grade", entry: skills.endSkill },
    ];

  return (
    <ol className="skill-timeline" aria-label="Skill grade from start of year through tests to end of year">
      {steps.map((step, index) => (
        <li
          className={`skill-step${step.entry ? "" : " skill-step--missing"}${
            index === 0 || index === steps.length - 1 ? " skill-step--anchor" : ""
          }`}
          key={step.key}
        >
          <span className="skill-step-dot" aria-hidden="true" />
          <span className="skill-step-label">{step.label}</span>
          {step.entry ? (
            <>
              <strong>Skill grade {step.entry.skillLevel}</strong>
              <span className="skill-step-date">{formatDate(step.entry.recordedOn)}</span>
            </>
          ) : (
            <strong className="missing-level">Not recorded</strong>
          )}
        </li>
      ))}
    </ol>
  );
}
