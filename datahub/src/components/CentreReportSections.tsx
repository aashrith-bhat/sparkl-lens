import { useMemo, useState } from "react";
import type { CentreInfo, Section, Student, SubjectId } from "../types";
import { useAllReports, useAllSections, useAllStudents } from "../lib/dataStore";
import { useRoleSession } from "../lib/role";
import { formatAcademicYear, plural } from "../lib/format";
import {
  PERFORMANCE_BANDS,
  REPORT_SUBJECTS,
  REPORT_SUBJECT_LABELS,
  formatPerformance,
  performanceBand,
  performanceClass,
  quarterLabel,
} from "../lib/reports";
import { Icon } from "./Icon";

function studentLink(uid: string): string {
  return `#/students/${encodeURIComponent(uid)}`;
}

export function CentreSectionsSection({
  centre,
  academicYear,
}: {
  centre: CentreInfo;
  academicYear: string;
}) {
  const allSections = useAllSections();
  const allStudents = useAllStudents();
  const roleSession = useRoleSession();
  const canOpenEducator = roleSession.roleDef.canOpenEducatorDirectory;
  const sections = allSections.filter(
    (section) =>
      section.centreId.toLowerCase() === centre.id.toLowerCase() &&
      section.academicYear === academicYear,
  );
  const studentById = new Map(allStudents.map((student) => [student.uid.toLowerCase(), student]));

  return (
    <section
      id="centre-sections"
      className="panel profile-panel centre-sections-panel"
      aria-labelledby="centre-sections-title"
    >
      <div className="section-head">
        <div>
          <p className="section-kicker">Subject sections &amp; Skill Educators</p>
          <h2 id="centre-sections-title">Sections by Skill Grade &amp; Stage</h2>
          <p className="section-sub">
            Sections are formed by children&rsquo;s Skill Grade, not by school grade or child count.
            Each section has one Skill Educator and can include children from different Actual Grades.
          </p>
        </div>
        <span className="year-count">
          {plural(sections.length, "section")} · Academic year {formatAcademicYear(academicYear)}
        </span>
      </div>

      {sections.length === 0 ? (
        <div className="task3-empty">
          <span className="empty-mark">
            <Icon name="educators" size={20} />
          </span>
          <div>
            <h3>No subject sections on file</h3>
            <p>
              Import a Children Details workbook with its Sections sheet for {centre.name} to see
              subject groups and Skill Educator assignments here. Nothing is inferred from school
              grades.
            </p>
          </div>
        </div>
      ) : (
        <div className="section-subject-list">
          {REPORT_SUBJECTS.map((subject) => {
            const subjectSections = sections.filter((section) => section.subject === subject);
            if (!subjectSections.length) return null;
            const maxStudents = Math.max(...subjectSections.map((section) => section.studentUids.length), 1);
            return (
              <div className="section-subject-group" key={subject}>
                <div className="section-subject-head">
                  <h3>{REPORT_SUBJECT_LABELS[subject]}</h3>
                  <span className="year-count">{plural(subjectSections.length, "section")}</span>
                </div>
                <div className="section-card-grid">
                  {subjectSections.map((section) => (
                    <SectionCard
                      key={section.id}
                      section={section}
                      studentById={studentById}
                      maxStudents={maxStudents}
                      canOpenEducator={canOpenEducator}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <p className="panel-footnote">
        Section names, skill levels, Skill Educator names and section membership come from the
        Sections sheet of the Children Details workbook. Only the first name is supplied for each
        Skill Educator in the current sheet.
      </p>
    </section>
  );
}

function SectionCard({
  section,
  studentById,
  maxStudents,
  canOpenEducator,
}: {
  section: Section;
  studentById: Map<string, Student>;
  maxStudents: number;
  canOpenEducator: boolean;
}) {
  const width = Math.max(8, Math.round((section.studentUids.length / maxStudents) * 100));
  return (
    <article className="section-card">
      <div className="section-card-head">
        <div>
          <span className="fact-label">Section level</span>
          <h4>{section.label || section.baselineSkill}</h4>
        </div>
        <span className="skill-code skill-code--badge">{section.baselineSkill}</span>
      </div>

      <div className="section-card-tutor">
        <span className="fact-label">Skill Educator</span>
        {canOpenEducator ? (
          <a
            className="centre-inline-link"
            href={`#/educators/${encodeURIComponent(section.educatorId)}`}
          >
            {section.educatorName} <Icon name="arrow-right" size={11} />
          </a>
        ) : (
          <strong>{section.educatorName}</strong>
        )}
      </div>

      <div className="section-load" aria-label={`${section.studentUids.length} students in this section`}>
        <div className="section-load-head">
          <span className="fact-label">Children in section</span>
          <strong>{plural(section.studentUids.length, "student")}</strong>
        </div>
        <div className="section-load-track" aria-hidden="true">
          <span style={{ width: `${width}%` }} />
        </div>
      </div>

      <div className="section-members">
        {section.studentUids.map((uid) => {
          const student = studentById.get(uid.toLowerCase());
          return (
            <a className="section-member" href={studentLink(uid)} key={uid}>
              <span>{student?.displayName ?? uid}</span>
              <small>Grade {student?.actualGrade ?? student?.currentStandard ?? "—"}</small>
            </a>
          );
        })}
      </div>
    </article>
  );
}

export function CentreReportsSection({
  centre,
  academicYear,
}: {
  centre: CentreInfo;
  academicYear: string;
}) {
  const allReports = useAllReports();
  const centreReports = allReports.filter(
    (report) =>
      report.centreId.toLowerCase() === centre.id.toLowerCase() &&
      report.academicYear === academicYear,
  );
  const quarters = [...new Set(centreReports.map((report) => report.quarter))].sort((a, b) => a - b);
  const [selectedQuarter, setSelectedQuarter] = useState<number | null>(null);
  const [selectedSubject, setSelectedSubject] = useState<SubjectId>("kannada");

  const activeQuarter =
    selectedQuarter !== null && quarters.includes(selectedQuarter)
      ? selectedQuarter
      : (quarters[quarters.length - 1] ?? null);
  const activeSubject = REPORT_SUBJECTS.includes(selectedSubject) ? selectedSubject : "kannada";

  const rows = useMemo(() => {
    if (activeQuarter === null) return [];
    return centreReports
      .filter((report) => report.quarter === activeQuarter && report.subject === activeSubject)
      .sort((a, b) => {
        const rowOrder = (a.rowOrder ?? 0) - (b.rowOrder ?? 0);
        if (rowOrder !== 0) return rowOrder;
        return a.studentName.localeCompare(b.studentName);
      });
  }, [centreReports, activeQuarter, activeSubject]);

  const sourceFile = rows[0]?.sourceFile ?? centreReports[0]?.sourceFile;

  return (
    <section
      id="centre-reports"
      className="panel profile-panel centre-reports-panel"
      aria-labelledby="centre-reports-title"
    >
      <div className="section-head">
        <div>
          <p className="section-kicker">Quarterly academic reports</p>
          <h2 id="centre-reports-title">Quarterly report view</h2>
          <p className="section-sub">
            The NGO quarterly academic report for {centre.shortName}, subject by subject, exactly as
            imported. The table keeps the report&rsquo;s row order, columns, multiline remarks and
            performance colour bands.
          </p>
        </div>
        <span className="year-count">
          {plural(centreReports.length, "subject report")} on file
        </span>
      </div>

      {centreReports.length === 0 ? (
        <div className="task3-empty">
          <span className="empty-mark">
            <Icon name="book" size={20} />
          </span>
          <div>
            <h3>No quarterly reports imported yet</h3>
            <p>
              No Quarterly Academic Report workbook has been imported for {centre.name} in Academic
              year {formatAcademicYear(academicYear)}. Report rows will appear here immediately
              after the Authorised head imports the workbook.
            </p>
          </div>
        </div>
      ) : (
        <>
          <div className="report-toolbar">
            <label className="compact-field">
              <span>Quarter</span>
              <select
                className="select"
                value={activeQuarter ?? ""}
                onChange={(event) => setSelectedQuarter(Number(event.target.value))}
                aria-label="Choose report quarter"
              >
                {quarters.map((quarter) => (
                  <option key={quarter} value={quarter}>
                    {quarterLabel(quarter)}
                  </option>
                ))}
              </select>
            </label>
            <div className="report-subject-tabs" role="tablist" aria-label="Report subject">
              {REPORT_SUBJECTS.map((subject) => (
                <button
                  key={subject}
                  type="button"
                  role="tab"
                  aria-selected={activeSubject === subject}
                  className={activeSubject === subject ? "is-active" : ""}
                  onClick={() => setSelectedSubject(subject)}
                >
                  {REPORT_SUBJECT_LABELS[subject]}
                </button>
              ))}
            </div>
            <span className="report-toolbar-note">
              {activeQuarter !== null
                ? `${REPORT_SUBJECT_LABELS[activeSubject]} · ${quarterLabel(activeQuarter)} · ${formatAcademicYear(academicYear)}`
                : ""}
            </span>
          </div>

          <div className="ngo-report-sheet">
            <div className="ngo-report-title">
              <span className="ngo-report-centre">{centre.shortName}</span>
              <span className="ngo-report-heading">
                {REPORT_SUBJECT_LABELS[activeSubject]} Academic Overview
                {activeQuarter !== null ? ` · ${quarterLabel(activeQuarter)}` : ""}
              </span>
              <span className="ngo-report-year">Academic year {formatAcademicYear(academicYear)}</span>
            </div>
            <div className="table-scroll">
              <table className="ngo-report-table">
                <thead>
                  <tr>
                    <th scope="col">SL No</th>
                    <th scope="col">Student Name</th>
                    <th scope="col">Actual Grade</th>
                    <th scope="col">Start Skill Grade &amp; Stage</th>
                    <th scope="col">Tested Skill Grade &amp; Stage</th>
                    <th scope="col">Performance %</th>
                    <th scope="col">Remarks</th>
                    <th scope="col">Skill Educator</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((report, index) => (
                    <tr key={report.id}>
                      <td className="nowrap">{index + 1}</td>
                      <td>
                        <a className="student-link-inline" href={studentLink(report.studentUid)}>
                          {report.studentName}
                        </a>
                        <span className="cell-sub mono">{report.studentUid}</span>
                      </td>
                      <td className="nowrap">Grade {report.actualGrade}</td>
                      <td className="nowrap">
                        <span className="skill-code">{report.startSkill}</span>
                      </td>
                      <td className="nowrap">
                        <span className="skill-code">{report.testedSkill}</span>
                      </td>
                      <td className="report-performance-cell">
                        <span
                          className={`report-band-pill ${performanceClass(report)}`}
                          title={performanceBand(report).label}
                        >
                          {formatPerformance(report)}
                        </span>
                      </td>
                      <td className="ngo-report-remarks">
                        <p className="report-remarks">{report.remarks || "Not recorded"}</p>
                      </td>
                      <td className="nowrap">
                        {report.educatorName ? (
                          <>
                            <span className="cell-main">{report.educatorName}</span>
                            <span className="cell-sub">Section</span>
                          </>
                        ) : (
                          <span className="muted">Not recorded</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="report-legend report-legend--inline" aria-label="Performance colour bands">
            <span className="report-legend-title">Performance bands</span>
            <ul className="report-legend-list">
              {PERFORMANCE_BANDS.map((band) => (
                <li key={band.key}>
                  <span
                    className={`report-swatch report-band--${band.key === "absent" ? "gray" : band.key}`}
                    aria-hidden="true"
                  />
                  <span>
                    <strong>{band.label}</strong> — {band.color}
                  </span>
                </li>
              ))}
            </ul>
          </div>
          {sourceFile ? (
            <p className="panel-footnote">
              Source: {sourceFile}. Values are shown exactly as imported; discrepancies (for example
              an Absent row whose Tested Skill Grade advanced) are flagged during import and are not
              silently corrected.
            </p>
          ) : null}
        </>
      )}
    </section>
  );
}
