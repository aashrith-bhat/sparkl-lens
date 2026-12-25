import { useMemo, useState } from "react";
import { ACADEMIC_YEARS, TASK3_ASSUMPTIONS } from "../data/students";
import type { Student } from "../types";
import {
  ATTENDANCE_STATUS_LABEL,
  defaultMonthForYear,
  formatSessionDate,
  monthlyAttendance,
  sessionsForAcademicYear,
  sessionsForMonth,
  summarizeAttendance,
  type AttendanceSummary,
} from "../lib/attendance";
import { formatAcademicYear } from "../lib/format";
import { Icon } from "./Icon";
import { ProfileSection } from "./ProfileSection";

type AttendanceView = "year" | "month";

export function AttendanceSection({
  student,
  open,
  onToggle,
}: {
  student: Student;
  open: boolean;
  onToggle: () => void;
}) {
  const defaultYear = ACADEMIC_YEARS[0] ?? "2025-26";
  const [year, setYear] = useState(defaultYear);
  const [view, setView] = useState<AttendanceView>("year");
  const [monthKey, setMonthKey] = useState(() =>
    defaultMonthForYear(student.attendanceSessions, defaultYear),
  );

  const yearSessions = useMemo(
    () => sessionsForAcademicYear(student.attendanceSessions, year),
    [student.attendanceSessions, year],
  );
  const monthRows = useMemo(
    () => monthlyAttendance(student.attendanceSessions, year),
    [student.attendanceSessions, year],
  );
  const selectedMonth = monthRows.find((item) => item.key === monthKey) ?? monthRows[0];
  const monthSessions = useMemo(
    () => sessionsForMonth(yearSessions, selectedMonth?.key ?? ""),
    [yearSessions, selectedMonth?.key],
  );
  const yearSummary = summarizeAttendance(yearSessions);
  const monthSummary = summarizeAttendance(monthSessions);
  const yearLabel = formatAcademicYear(year);

  const countByYear = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const item of ACADEMIC_YEARS) {
      counts[item] = sessionsForAcademicYear(student.attendanceSessions, item).length;
    }
    return counts;
  }, [student.attendanceSessions]);

  const otherYearsWithEntries = ACADEMIC_YEARS.filter(
    (item) => item !== year && countByYear[item] > 0,
  );

  const changeYear = (nextYear: string) => {
    setYear(nextYear);
    setMonthKey(defaultMonthForYear(student.attendanceSessions, nextYear));
  };

  return (
    <ProfileSection
      id="attendance"
      kicker="Earlier records · Attendance"
      title="Monthly and yearly attendance"
      sub="Simulated session entries. Choose an academic year, then switch between the year summary and a single month."
      pill={<span className="sample-pill">Simulated sample</span>}
      meta={`${student.attendanceSessions.length} simulated session ${
        student.attendanceSessions.length === 1 ? "entry" : "entries"
      } · year and month views`}
      open={open}
      onToggle={onToggle}
      className="attendance-panel"
    >
      <div className="task3-controls">
        <label className="compact-field">
          <span>Academic year</span>
          <select
            className="select"
            value={year}
            onChange={(event) => changeYear(event.target.value)}
            aria-label="Attendance academic year"
          >
            {ACADEMIC_YEARS.map((item) => (
              <option key={item} value={item}>
                Academic year {formatAcademicYear(item)}
                {countByYear[item] > 0
                  ? ` · ${countByYear[item]} entr${countByYear[item] === 1 ? "y" : "ies"}`
                  : " · no entries"}
              </option>
            ))}
          </select>
        </label>

        <div className="view-toggle" role="group" aria-label="Attendance view">
          <button
            type="button"
            className={view === "year" ? "is-active" : ""}
            aria-pressed={view === "year"}
            onClick={() => setView("year")}
          >
            Year view
          </button>
          <button
            type="button"
            className={view === "month" ? "is-active" : ""}
            aria-pressed={view === "month"}
            onClick={() => setView("month")}
          >
            Month view
          </button>
        </div>

        {view === "month" ? (
          <label className="compact-field">
            <span>Month</span>
            <select
              className="select"
              value={selectedMonth?.key ?? monthKey}
              onChange={(event) => setMonthKey(event.target.value)}
              aria-label="Attendance month"
            >
              {monthRows.map((item) => (
                <option key={item.key} value={item.key}>
                  {item.label}
                  {item.total > 0 ? ` · ${item.total} entr${item.total === 1 ? "y" : "ies"}` : " · no entries"}
                </option>
              ))}
            </select>
          </label>
        ) : null}
      </div>

      {yearSessions.length === 0 ? (
        <div className="task3-empty">
          <span className="empty-mark">
            <Icon name="calendar" size={20} />
          </span>
          <div>
            <h3>No attendance entries for Academic year {yearLabel}</h3>
            <p>
              No attendance dates are recorded for this student in Academic year {yearLabel}. This
              period is shown as not recorded — it is not treated as 0% attendance or as missed
              sessions.
            </p>
            {otherYearsWithEntries.length ? (
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => changeYear(otherYearsWithEntries[0])}
              >
                View Academic year {formatAcademicYear(otherYearsWithEntries[0])} (
                {countByYear[otherYearsWithEntries[0]]} entries)
              </button>
            ) : (
              <p className="source-foot">
                No attendance dates are recorded for this simulated student in any academic year.
              </p>
            )}
          </div>
        </div>
      ) : view === "year" ? (
        <>
          <p className="view-context" role="status">
            Showing <strong>Academic year {yearLabel}</strong> · Year view (June–April)
          </p>
          <AttendanceTiles summary={yearSummary} scopeLabel={`Academic year ${yearLabel}`} />
          <AttendanceLegend />
          <div className="table-scroll">
            <table className="attendance-table">
              <caption className="sr-only">
                Monthly attendance for Academic year {yearLabel}
              </caption>
              <thead>
                <tr>
                  <th scope="col">Month</th>
                  <th scope="col" className="num">
                    Sessions
                  </th>
                  <th scope="col" className="num">
                    Attended
                  </th>
                  <th scope="col" className="num">
                    Missed
                  </th>
                  <th scope="col" className="num">
                    Rate
                  </th>
                </tr>
              </thead>
              <tbody>
                {monthRows.map((row) => (
                  <tr key={row.key} className={row.total === 0 ? "is-empty" : ""}>
                    <th scope="row">
                      <span className="month-name">{row.label}</span>
                      {row.total > 0 ? (
                        <button
                          type="button"
                          className="text-btn"
                          onClick={() => {
                            setMonthKey(row.key);
                            setView("month");
                          }}
                          aria-label={`Open ${row.label} in month view`}
                        >
                          Open month
                        </button>
                      ) : null}
                    </th>
                    {row.total > 0 ? (
                      <>
                        <td className="num">{row.total}</td>
                        <td className="num">
                          <span className="cell-status">
                            <span className="status-dot status-dot--attended" />
                            {row.attended}
                          </span>
                        </td>
                        <td className="num">
                          <span className="cell-status">
                            <span className="status-dot status-dot--missed" />
                            {row.missed}
                          </span>
                        </td>
                        <td className="num">{row.rate}%</td>
                      </>
                    ) : (
                      <td colSpan={4} className="attendance-empty-cell">
                        No entries recorded
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <th scope="row">Academic year {yearLabel} total</th>
                  <td className="num">{yearSummary.total}</td>
                  <td className="num">{yearSummary.attended}</td>
                  <td className="num">{yearSummary.missed}</td>
                  <td className="num">{yearSummary.rate}%</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </>
      ) : (
        <>
          <p className="view-context" role="status">
            Showing <strong>{selectedMonth?.label}</strong> · Month view in Academic year{" "}
            {yearLabel}
          </p>
          {monthSessions.length === 0 ? (
            <div className="task3-empty">
              <span className="empty-mark">
                <Icon name="calendar" size={20} />
              </span>
              <div>
                <h3>No attendance entries for {selectedMonth?.label}</h3>
                <p>
                  No sessions are recorded for this month in Academic year {yearLabel}. This month
                  is not counted as absent, and no attendance rate is shown.
                </p>
                <button type="button" className="btn btn-sm" onClick={() => setView("year")}>
                  Back to year summary
                </button>
              </div>
            </div>
          ) : (
            <>
              <AttendanceTiles
                summary={monthSummary}
                scopeLabel={`${selectedMonth?.label} attendance`}
              />
              <AttendanceLegend />
              <div className="session-list" role="list" aria-label={`Sessions in ${selectedMonth?.label}`}>
                {monthSessions.map((session) => (
                  <div className="session-row" role="listitem" key={session.date}>
                    <span className="session-date">
                      {formatSessionDate(session.date)}
                    </span>
                    <span className={`attendance-pill attendance-pill--${session.status}`}>
                      <span className={`status-dot status-dot--${session.status}`} />
                      {ATTENDANCE_STATUS_LABEL[session.status]}
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}
        </>
      )}

      <p className="task3-footnote">{TASK3_ASSUMPTIONS.attendance}</p>
    </ProfileSection>
  );
}

function AttendanceTiles({
  summary,
  scopeLabel,
}: {
  summary: AttendanceSummary;
  scopeLabel: string;
}) {
  return (
    <div className="attendance-summary" aria-label={`${scopeLabel} totals`}>
      <div className="attendance-tile">
        <span className="attendance-tile-label">Sessions recorded</span>
        <span className="attendance-tile-value num">{summary.total}</span>
        <span className="attendance-tile-sub">Dates listed in the sample</span>
      </div>
      <div className="attendance-tile">
        <span className="attendance-tile-label">Attended</span>
        <span className="attendance-tile-value num">{summary.attended}</span>
        <span className="attendance-tile-sub">Marked attended</span>
      </div>
      <div className="attendance-tile">
        <span className="attendance-tile-label">Missed</span>
        <span className="attendance-tile-value num">{summary.missed}</span>
        <span className="attendance-tile-sub">Marked missed</span>
      </div>
      <div className="attendance-tile">
        <span className="attendance-tile-label">Attendance rate</span>
        <span className="attendance-tile-value num">
          {summary.rate === null ? "—" : `${summary.rate}%`}
        </span>
        <span className="attendance-tile-sub">Attended ÷ recorded sessions</span>
      </div>
    </div>
  );
}

function AttendanceLegend() {
  return (
    <div className="attendance-legend" aria-label="Attendance status legend">
      <span>
        <span className="status-dot status-dot--attended" /> Attended — present in a recorded
        session
      </span>
      <span>
        <span className="status-dot status-dot--missed" /> Missed — absent from a recorded session
      </span>
    </div>
  );
}
