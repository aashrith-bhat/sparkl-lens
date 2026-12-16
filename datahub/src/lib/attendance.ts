import type { AttendanceSession, AttendanceStatus } from "../types";
import { formatDate, formatWeekday } from "./format";

export interface AcademicMonth {
  key: string;
  label: string;
  shortLabel: string;
  year: number;
  monthIndex: number;
}

export interface AttendanceSummary {
  total: number;
  attended: number;
  missed: number;
  rate: number | null;
}

export interface MonthAttendance extends AcademicMonth {
  total: number;
  attended: number;
  missed: number;
  rate: number | null;
}

export const ATTENDANCE_STATUS_LABEL: Record<AttendanceStatus, string> = {
  attended: "Attended",
  missed: "Missed",
};

/**
 * Attendance dates are grouped into academic years running June to April,
 * matching the academic-year labels used elsewhere in the profile.
 */
export function academicYearForDate(isoDate: string): string {
  const [year, month] = isoDate.split("-").map(Number);
  const startYear = month >= 6 ? year : year - 1;
  return `${startYear}-${String((startYear + 1) % 100).padStart(2, "0")}`;
}

export function monthsForAcademicYear(academicYear: string): AcademicMonth[] {
  const startYear = Number(academicYear.slice(0, 4));
  const specs: Array<{ monthIndex: number; year: number }> = [
    { monthIndex: 5, year: startYear },
    { monthIndex: 6, year: startYear },
    { monthIndex: 7, year: startYear },
    { monthIndex: 8, year: startYear },
    { monthIndex: 9, year: startYear },
    { monthIndex: 10, year: startYear },
    { monthIndex: 11, year: startYear },
    { monthIndex: 0, year: startYear + 1 },
    { monthIndex: 1, year: startYear + 1 },
    { monthIndex: 2, year: startYear + 1 },
    { monthIndex: 3, year: startYear + 1 },
  ];
  return specs.map(({ monthIndex, year }) => {
    const date = new Date(year, monthIndex, 1);
    return {
      key: `${year}-${String(monthIndex + 1).padStart(2, "0")}`,
      label: new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric" }).format(date),
      shortLabel: new Intl.DateTimeFormat("en-GB", { month: "short", year: "numeric" }).format(date),
      year,
      monthIndex,
    };
  });
}

export function sessionsForAcademicYear(
  sessions: AttendanceSession[],
  academicYear: string,
): AttendanceSession[] {
  return sessions
    .filter((session) => academicYearForDate(session.date) === academicYear)
    .sort((a, b) => a.date.localeCompare(b.date));
}

export function sessionsForMonth(
  sessions: AttendanceSession[],
  monthKey: string,
): AttendanceSession[] {
  return sessions
    .filter((session) => session.date.startsWith(`${monthKey}-`))
    .sort((a, b) => a.date.localeCompare(b.date));
}

export function summarizeAttendance(sessions: AttendanceSession[]): AttendanceSummary {
  const attended = sessions.filter((session) => session.status === "attended").length;
  const missed = sessions.filter((session) => session.status === "missed").length;
  const total = attended + missed;
  return {
    total,
    attended,
    missed,
    rate: total ? Math.round((attended / total) * 100) : null,
  };
}

export function monthlyAttendance(
  sessions: AttendanceSession[],
  academicYear: string,
): MonthAttendance[] {
  const yearSessions = sessionsForAcademicYear(sessions, academicYear);
  return monthsForAcademicYear(academicYear).map((month) => ({
    ...month,
    ...summarizeAttendance(sessionsForMonth(yearSessions, month.key)),
  }));
}

export function defaultMonthForYear(sessions: AttendanceSession[], academicYear: string): string {
  const months = monthlyAttendance(sessions, academicYear);
  const withEntries = months.filter((month) => month.total > 0);
  if (withEntries.length) return withEntries[withEntries.length - 1].key;
  return months[0]?.key ?? `${academicYear.slice(0, 4)}-06`;
}

export function formatSessionDate(isoDate: string): string {
  const weekday = formatWeekday(isoDate);
  const date = formatDate(isoDate);
  return weekday ? `${weekday}, ${date}` : date;
}
