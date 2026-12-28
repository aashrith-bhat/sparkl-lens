import { DEFAULT_PROGRESS_RANGE, SUBJECT_IDS, getLadder } from "../data/students";
import type { Student, SubjectId, TestRecord, TrackerEntry } from "../types";

export interface DateRange {
  start: string;
  end: string;
}

export function isValidDateRange(start: string, end: string): boolean {
  return Boolean(start && end && start <= end);
}

export function academicYearForDate(isoDate: string): string {
  const [year, month] = isoDate.split("-").map(Number);
  const startYear = month >= 6 ? year : year - 1;
  return `${startYear}-${String((startYear + 1) % 100).padStart(2, "0")}`;
}

/** Quarter 1: Jun–Sep · Quarter 2: Oct–Dec · Quarter 3: Jan–Mar · Quarter 4: Apr–May. */
export function quarterForDate(isoDate: string): 1 | 2 | 3 | 4 {
  const month = Number(isoDate.slice(5, 7));
  if (month >= 6 && month <= 9) return 1;
  if (month >= 10 && month <= 12) return 2;
  if (month >= 1 && month <= 3) return 3;
  return 4;
}

/** The full range covers all dated test and tracker rows stored for a student. */
export function fullRangeForStudent(student: Student): DateRange {
  const dates = [
    ...student.tests.map((test) => test.testDate),
    ...student.trackerEntries.map((entry) => entry.date),
  ].sort();
  if (!dates.length) return { ...DEFAULT_PROGRESS_RANGE };
  return { start: dates[0], end: dates[dates.length - 1] };
}

export function testsInRange(tests: TestRecord[], start: string, end: string): TestRecord[] {
  if (!isValidDateRange(start, end)) return [];
  return tests.filter((test) => test.testDate >= start && test.testDate <= end);
}

export function testInPeriod(test: TestRecord, academicYear: string, quarter: string): boolean {
  if (academicYear !== "all" && test.academicYear !== academicYear) return false;
  if (quarter !== "all" && test.quarter !== Number(quarter)) return false;
  return true;
}

export function trackerInRange(
  entries: TrackerEntry[],
  start: string,
  end: string,
): TrackerEntry[] {
  if (!isValidDateRange(start, end)) return [];
  return entries.filter((entry) => entry.date >= start && entry.date <= end);
}

export function trackerInPeriod(
  entry: TrackerEntry,
  academicYear: string,
  quarter: string,
): boolean {
  if (academicYear !== "all" && academicYearForDate(entry.date) !== academicYear) return false;
  if (quarter !== "all" && quarterForDate(entry.date) !== Number(quarter)) return false;
  return true;
}

export function sortTestsNewestFirst(tests: TestRecord[]): TestRecord[] {
  return [...tests].sort((a, b) => {
    if (a.testDate !== b.testDate) return b.testDate.localeCompare(a.testDate);
    return b.id.localeCompare(a.id);
  });
}

export function sortTrackerNewestFirst(entries: TrackerEntry[]): TrackerEntry[] {
  return [...entries].sort((a, b) => {
    if (a.date !== b.date) return b.date.localeCompare(a.date);
    return b.id.localeCompare(a.id);
  });
}

export interface PerformanceEntry {
  testId: string;
  testName: string;
  quarter: number;
  academicYear: string;
  testDate: string;
  marksObtained: number;
  maxMarks: number;
  percent: number;
}

export interface SubjectPerformanceSummary {
  subject: SubjectId;
  label: string;
  entries: PerformanceEntry[];
  latest: PerformanceEntry | null;
  previous: PerformanceEntry | null;
  /** Latest percent minus the previous recorded percent; null when there is no earlier result. */
  change: number | null;
  averagePercent: number | null;
  bestPercent: number | null;
  missingCount: number;
}

export function subjectPerformance(
  tests: TestRecord[],
  subject: SubjectId,
): SubjectPerformanceSummary {
  const ordered = [...tests].sort((a, b) => {
    if (a.testDate !== b.testDate) return a.testDate.localeCompare(b.testDate);
    return a.id.localeCompare(b.id);
  });
  const entries: PerformanceEntry[] = [];
  let missingCount = 0;

  for (const test of ordered) {
    const result = test.results[subject];
    if (!result || result.marksObtained === null) {
      missingCount += 1;
      continue;
    }
    const maxMarks = result.maxMarks || 100;
    entries.push({
      testId: test.id,
      testName: test.testName,
      quarter: test.quarter,
      academicYear: test.academicYear,
      testDate: test.testDate,
      marksObtained: result.marksObtained,
      maxMarks,
      percent: Math.round((result.marksObtained / maxMarks) * 100),
    });
  }

  const latest = entries.length ? entries[entries.length - 1] : null;
  const previous = entries.length > 1 ? entries[entries.length - 2] : null;
  const percents = entries.map((entry) => entry.percent);

  return {
    subject,
    label: getLadder(subject).label,
    entries,
    latest,
    previous,
    change: latest && previous ? latest.percent - previous.percent : null,
    averagePercent: percents.length
      ? Math.round(percents.reduce((total, value) => total + value, 0) / percents.length)
      : null,
    bestPercent: percents.length ? Math.max(...percents) : null,
    missingCount,
  };
}

export function allSubjectPerformance(tests: TestRecord[]): SubjectPerformanceSummary[] {
  return SUBJECT_IDS.map((subject) => subjectPerformance(tests, subject));
}
