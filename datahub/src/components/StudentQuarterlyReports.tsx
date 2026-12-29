import { useState } from "react";
import type { QuarterlyReport, Student, SubjectId } from "../types";
import { useAllReports } from "../lib/dataStore";
import { formatAcademicYear, plural } from "../lib/format";
import {
  REPORT_SUBJECTS,
  REPORT_SUBJECT_LABELS,
  formatPerformance,
  quarterLabel,
  reportsForStudent,
} from "../lib/reports";
import { Icon } from "./Icon";
import { ProfileSection } from "./ProfileSection";

interface ReportGroup {
  key: string;
  academicYear: string;
  quarter: number;
  items: QuarterlyReport[];
}

const SUBJECT_ORDER: Record<SubjectId, number> = { kannada: 0, maths: 1, english: 2 };

function groupReportsByQuarter(reports: QuarterlyReport[]): ReportGroup[] {
  const groups = new Map<string, ReportGroup>();
  for (const report of reports) {
    const key = `${report.academicYear}-q${report.quarter}`;
    const existing = groups.get(key);
    if (existing) existing.items.push(report);
    else {
      groups.set(key, {
        key,
        academicYear: report.academicYear,
        quarter: report.quarter,
        items: [report],
      });
    }
  }
  return [...groups.values()]
    .map((group) => ({
      ...group,
      items: [...group.items].sort(
        (a, b) => (SUBJECT_ORDER[a.subject] ?? 9) - (SUBJECT_ORDER[b.subject] ?? 9),
      ),
    }))
    .sort((a, b) => {
      const yearCompare = b.academicYear.localeCompare(a.academicYear);
      if (yearCompare !== 0) return yearCompare;
      return b.quarter - a.quarter;
    });
}

function reportOptionLabel(group: ReportGroup): string {
  return `${quarterLabel(group.quarter)} · Academic year ${formatAcademicYear(group.academicYear)}`;
}

function attendanceState(record: QuarterlyReport | undefined): "present" | "absent" | "unreported" {
  if (!record) return "unreported";
  return record.isAbsent ? "absent" : "present";
}

function attendanceLabel(state: "present" | "absent" | "unreported"): string {
  if (state === "present") return "Present";
  if (state === "absent") return "Absent";
  return "Not reported";
}

function totalBarTone(report: QuarterlyReport): "gray" | "orange" | "green" {
  if (report.isAbsent) return "gray";
  const value = report.performancePercent;
  if (value === null || value === undefined || value === 0) return "gray";
  if (value < 35) return "orange";
  return "green";
}

function totalBarWidth(report: QuarterlyReport): number {
  if (report.isAbsent) return 100;
  if (report.performancePercent === null || report.performancePercent === undefined) return 0;
  return Math.max(0, Math.min(100, report.performancePercent));
}


function useReportSelection(groups: ReportGroup[]) {
  const years = [...new Set(groups.map((group) => group.academicYear))].sort().reverse();
  const latestYear = years[0] ?? "";
  const latestQuarter =
    groups.find((group) => group.academicYear === latestYear)?.quarter ?? null;
  const [selectedYear, setSelectedYear] = useState(latestYear);
  const [selectedQuarter, setSelectedQuarter] = useState<number | null>(latestQuarter);
  const activeYear = years.includes(selectedYear) ? selectedYear : latestYear;
  const yearGroups = groups
    .filter((group) => group.academicYear === activeYear)
    .sort((a, b) => b.quarter - a.quarter);
  const activeGroup =
    yearGroups.find((group) => group.quarter === selectedQuarter) ?? yearGroups[0];

  const chooseYear = (year: string) => {
    setSelectedYear(year);
    const firstForYear = groups.find((group) => group.academicYear === year);
    setSelectedQuarter(firstForYear?.quarter ?? null);
  };
  const chooseQuarter = (quarter: number | null) => setSelectedQuarter(quarter);

  return { years, yearGroups, activeYear, activeGroup, chooseYear, chooseQuarter };
}

function QuarterlyReportStrip({
  report,
  subjectYearReports,
}: {
  report: QuarterlyReport;
  subjectYearReports: QuarterlyReport[];
}) {
  const currentAttendance = report.isAbsent ? "absent" : "present";
  const tone = totalBarTone(report);
  const totalWidth = totalBarWidth(report);

  return (
    <article className={`report-strip-card report-subject-card--${report.subject}`}>
      <header className="report-strip-head">
        <div>
          <h4>{REPORT_SUBJECT_LABELS[report.subject]}</h4>
          <span className="report-strip-sub">
            {quarterLabel(report.quarter)} · {formatAcademicYear(report.academicYear)}
          </span>
        </div>
        <div className="report-strip-grade-badge">
          <span className="fact-label">Actual Grade</span>
          <strong>Grade {report.actualGrade}</strong>
        </div>
      </header>

      <div className="report-strip-bar report-strip-total">
        <div className="report-strip-bar-head">
          <span className="report-strip-label">Total performance</span>
          <span className={`report-strip-total-value report-strip-total-value--${tone}`}>
            {formatPerformance(report)}
          </span>
        </div>
        <div
          className={`total-bar total-bar--${tone}`}
          role="img"
          aria-label={`Total performance for ${REPORT_SUBJECT_LABELS[report.subject]} on a 0 to 100 scale: ${formatPerformance(report)}`}
        >
          <span className="total-bar-fill" style={{ width: `${totalWidth}%` }} />
        </div>
      </div>

      <div className="report-strip-bar">
        <div className="report-strip-bar-head">
          <span className="report-strip-label">Attendance by quarter</span>
          <span className="report-strip-bar-value">{attendanceLabel(currentAttendance)}</span>
        </div>
        <div
          className="attendance-bar"
          role="img"
          aria-label={`Attendance by quarter for ${REPORT_SUBJECT_LABELS[report.subject]}: ${[1, 2, 3, 4]
            .map((quarter) => {
              const state = attendanceState(subjectYearReports.find((item) => item.quarter === quarter));
              return `Q${quarter} ${attendanceLabel(state)}`;
            })
            .join(", ")}`}
        >
          {[1, 2, 3, 4].map((quarter) => {
            const record = subjectYearReports.find((item) => item.quarter === quarter);
            const state = attendanceState(record);
            const isCurrent = quarter === report.quarter;
            return (
              <span
                key={quarter}
                className={`attendance-seg attendance-seg--${state}${isCurrent ? " is-current" : ""}`}
                title={`Q${quarter}: ${attendanceLabel(state)}${isCurrent ? " (selected quarter)" : ""}`}
              >
                <span className="attendance-seg-label">Q{quarter}</span>
              </span>
            );
          })}
        </div>
      </div>

      <div className="report-strip-bar">
        <div className="report-strip-bar-head">
          <span className="report-strip-label">Skill progress by quarter</span>
          <span className="report-strip-bar-value report-strip-bar-value--codes">
            <span>{report.startSkill}</span>
            <Icon name="arrow-right" size={11} />
            <span>{report.testedSkill}</span>
          </span>
        </div>

        <div className="quarter-skill-row" aria-label="Tested Skill Grade and Stage by quarter">
          {[1, 2, 3, 4].map((quarter) => {
            const record = subjectYearReports.find((item) => item.quarter === quarter);
            const isCurrent = quarter === report.quarter;
            return (
              <div
                className={`quarter-skill-cell${isCurrent ? " is-current" : ""}${
                  record ? "" : " quarter-skill-cell--missing"
                }`}
                key={quarter}
                title={
                  record
                    ? `Q${quarter} tested stage: ${record.testedSkill}`
                    : `Q${quarter}: not reported`
                }
              >
                <span>Q{quarter}</span>
                <strong>{record ? record.testedSkill : "—"}</strong>
              </div>
            );
          })}
        </div>

      </div>
    </article>
  );
}

export function StudentQuarterlyReportsSection({
  student,
  open,
  onToggle,
}: {
  student: Student;
  open: boolean;
  onToggle: () => void;
}) {
  const allReports = useAllReports();
  const reports = reportsForStudent(allReports, student.uid);
  const groups = groupReportsByQuarter(reports);
  const { years, yearGroups, activeYear, activeGroup, chooseYear, chooseQuarter } =
    useReportSelection(groups);
  const [subjectFilter, setSubjectFilter] = useState<"all" | SubjectId>("all");
  const visibleReports = activeGroup
    ? subjectFilter === "all"
      ? activeGroup.items
      : activeGroup.items.filter((report) => report.subject === subjectFilter)
    : [];

  return (
    <ProfileSection
      id="quarterly-reports"
      kicker="NGO quarterly academic reports"
      title="Quarterly subject reports"
      sub="Choose a quarter to see each subject as a compact strip: Actual Grade, total performance bar, attendance by quarter and Skill Grade & Stage progress by quarter. Remarks are kept in the separate Remarks section."
      pill={<span className="year-count">{plural(reports.length, "subject report")}</span>}
      meta={
        activeGroup
          ? `${reportOptionLabel(activeGroup)} · ${plural(activeGroup.items.length, "subject")}`
          : "No quarterly reports imported yet"
      }
      open={open}
      onToggle={onToggle}
      className="quarterly-reports-section"
    >
      {reports.length === 0 || !activeGroup ? (
        <div className="task3-empty">
          <span className="empty-mark">
            <Icon name="book" size={20} />
          </span>
          <div>
            <h3>No quarterly reports on file</h3>
            <p>
              No quarterly academic report rows have been imported for {student.displayName} yet.
              Import the quarterly report workbook from Import data; values are never estimated from
              other fields.
            </p>
          </div>
        </div>
      ) : (
        <>
          <div className="report-quarter-controls">
            <div className="report-quarter-selects">
              <label className="compact-field">
                <span>Academic year</span>
                <select
                  className="select"
                  value={activeYear}
                  onChange={(event) => chooseYear(event.target.value)}
                  aria-label="Select academic year for quarterly report"
                >
                  {years.map((year) => (
                    <option key={year} value={year}>
                      {formatAcademicYear(year)}
                    </option>
                  ))}
                </select>
              </label>
              <label className="compact-field">
                <span>Quarterly report</span>
                <select
                  className="select"
                  value={activeGroup.quarter}
                  onChange={(event) => chooseQuarter(Number(event.target.value))}
                  aria-label="Select which quarterly report to show"
                >
                  {yearGroups.map((group) => (
                    <option key={group.key} value={group.quarter}>
                      {quarterLabel(group.quarter)}
                    </option>
                  ))}
                </select>
              </label>
              <label className="compact-field">
                <span>Subject</span>
                <select
                  className="select"
                  value={subjectFilter}
                  onChange={(event) =>
                    setSubjectFilter(event.target.value as "all" | SubjectId)
                  }
                  aria-label="Select subject for quarterly report"
                >
                  <option value="all">All subjects</option>
                  {REPORT_SUBJECTS.map((subject) => (
                    <option key={subject} value={subject}>
                      {REPORT_SUBJECT_LABELS[subject]}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <span className="year-count">
              {plural(groups.length, "quarter")} on file · showing{" "}
              {reportOptionLabel(activeGroup)}
            </span>
          </div>

          <div className="report-key-list" aria-label="Bar colour key">
            <div className="report-attendance-key">
              <span className="report-attendance-key-title">Total bar:</span>
              <span>
                <i className="attendance-key total-key--gray" aria-hidden="true" /> Absent / 0%
              </span>
              <span>
                <i className="attendance-key total-key--orange" aria-hidden="true" /> Below 35%
              </span>
              <span>
                <i className="attendance-key total-key--green" aria-hidden="true" /> 35% and above
              </span>
            </div>
            <div className="report-attendance-key">
              <span className="report-attendance-key-title">Quarter attendance (Q1–Q4):</span>
              <span>
                <i className="attendance-key attendance-seg--present" aria-hidden="true" /> Present
              </span>
              <span>
                <i className="attendance-key attendance-seg--absent" aria-hidden="true" /> Absent
              </span>
              <span>
                <i className="attendance-key attendance-seg--unreported" aria-hidden="true" /> Not
                reported
              </span>
            </div>
          </div>

          {visibleReports.length === 0 ? (
            <div className="task3-empty">
              <span className="empty-mark">
                <Icon name="book" size={20} />
              </span>
              <div>
                <h3>No report row for this subject</h3>
                <p>
                  No {subjectFilter === "all" ? "" : REPORT_SUBJECT_LABELS[subjectFilter] + " "}
                  report is recorded for {reportOptionLabel(activeGroup)}. Choose another subject
                  or quarter.
                </p>
              </div>
            </div>
          ) : (
            <div
              className={`report-subject-grid report-strip-grid${
                visibleReports.length === 1 ? " report-strip-grid--single" : ""
              }`}
              key={`${activeGroup.key}-${subjectFilter}`}
            >
              {visibleReports.map((report) => (
                <QuarterlyReportStrip
                  key={report.id}
                  report={report}
                  subjectYearReports={reports.filter(
                    (item) =>
                      item.subject === report.subject &&
                      item.academicYear === report.academicYear,
                  )}
                />
              ))}
            </div>
          )}

          <p className="panel-footnote">
            Values come directly from the uploaded NGO workbook. The total bar shows the reported
            Performance % on an unlabelled 0–100 scale: gray for Absent / 0%, orange when below
            35%, green from 35% upward. The attendance bar marks a quarter gray when the report
            records <strong>Absent</strong> and green when a subject result is recorded; no separate
            attendance register is supplied. The skill progress row shows the tested stage for each
            quarter. Nothing is recalculated.
          </p>
        </>
      )}
    </ProfileSection>
  );
}

export function StudentRemarksSection({
  student,
  open,
  onToggle,
}: {
  student: Student;
  open: boolean;
  onToggle: () => void;
}) {
  const allReports = useAllReports();
  const reports = reportsForStudent(allReports, student.uid);
  const groups = groupReportsByQuarter(reports);
  const { years, yearGroups, activeYear, activeGroup, chooseYear, chooseQuarter } =
    useReportSelection(groups);
  const [subjectFilter, setSubjectFilter] = useState<"all" | SubjectId>("all");
  const visibleRemarks = activeGroup
    ? subjectFilter === "all"
      ? activeGroup.items
      : activeGroup.items.filter((report) => report.subject === subjectFilter)
    : [];

  return (
    <ProfileSection
      id="remarks"
      kicker="Qualitative remarks"
      title="Remarks"
      sub="Full subject remarks from the quarterly academic report, kept separate from the quarterly report strip."
      pill={<span className="year-count">{plural(reports.length, "remark")}</span>}
      meta={
        activeGroup
          ? `${reportOptionLabel(activeGroup)} · ${plural(activeGroup.items.length, "remark")}`
          : "No remarks imported yet"
      }
      open={open}
      onToggle={onToggle}
      className="student-remarks-section"
    >
      {reports.length === 0 || !activeGroup ? (
        <div className="task3-empty">
          <span className="empty-mark">
            <Icon name="book" size={20} />
          </span>
          <div>
            <h3>No remarks on file</h3>
            <p>
              Subject remarks imported from the quarterly academic report will appear here.
            </p>
          </div>
        </div>
      ) : (
        <>
          <div className="report-quarter-controls">
            <div className="report-quarter-selects">
              <label className="compact-field">
                <span>Academic year</span>
                <select
                  className="select"
                  value={activeYear}
                  onChange={(event) => chooseYear(event.target.value)}
                  aria-label="Select academic year for remarks"
                >
                  {years.map((year) => (
                    <option key={year} value={year}>
                      {formatAcademicYear(year)}
                    </option>
                  ))}
                </select>
              </label>
              <label className="compact-field">
                <span>Quarter for remarks</span>
                <select
                  className="select"
                  value={activeGroup.quarter}
                  onChange={(event) => chooseQuarter(Number(event.target.value))}
                  aria-label="Select quarter for remarks"
                >
                  {yearGroups.map((group) => (
                    <option key={group.key} value={group.quarter}>
                      {quarterLabel(group.quarter)}
                    </option>
                  ))}
                </select>
              </label>
              <label className="compact-field">
                <span>Subject</span>
                <select
                  className="select"
                  value={subjectFilter}
                  onChange={(event) =>
                    setSubjectFilter(event.target.value as "all" | SubjectId)
                  }
                  aria-label="Select subject for remarks"
                >
                  <option value="all">All subjects</option>
                  {REPORT_SUBJECTS.map((subject) => (
                    <option key={subject} value={subject}>
                      {REPORT_SUBJECT_LABELS[subject]}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <span className="year-count">
              {plural(visibleRemarks.length, "subject remark")}
            </span>
          </div>

          {visibleRemarks.length === 0 ? (
            <div className="task3-empty">
              <span className="empty-mark">
                <Icon name="book" size={20} />
              </span>
              <div>
                <h3>No remark for this subject</h3>
                <p>
                  No {subjectFilter === "all" ? "" : REPORT_SUBJECT_LABELS[subjectFilter] + " "}
                  remark is recorded for {reportOptionLabel(activeGroup)}. Choose another subject
                  or quarter.
                </p>
              </div>
            </div>
          ) : (
            <div className="student-remarks-list">
              {visibleRemarks.map((report) => (
                <article
                  className={`student-remark-card student-remark-card--${report.subject}`}
                  key={report.id}
                >
                  <header className="student-remark-head">
                    <h4>{REPORT_SUBJECT_LABELS[report.subject]}</h4>
                    <span>
                      {quarterLabel(report.quarter)} · {formatAcademicYear(report.academicYear)} ·{" "}
                      {formatPerformance(report)}
                    </span>
                  </header>
                  <p className="report-remarks">{report.remarks || "Not recorded"}</p>
                </article>
              ))}
            </div>
          )}

          <p className="panel-footnote">
            Remarks are shown exactly as supplied in the report, including line breaks. Nothing is
            shortened or rewritten.
          </p>
        </>
      )}
    </ProfileSection>
  );
}
