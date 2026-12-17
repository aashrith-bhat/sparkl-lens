import { DEFAULT_PROGRESS_RANGE, SUBJECT_IDS, getLadder } from "../data/students";
import type { ExamRecord, Student, SubjectId, TrackerEntry } from "../types";

export interface DateRange {
  start: string;
  end: string;
}

export function isValidDateRange(start: string, end: string): boolean {
  return Boolean(start && end && start <= end);
}

/** The full range covers all dated exam and tracker rows stored for a student. */
export function fullRangeForStudent(student: Student): DateRange {
  const dates = [
    ...student.exams.map((exam) => exam.examDate),
    ...student.trackerEntries.map((entry) => entry.date),
  ].sort();
  if (!dates.length) return { ...DEFAULT_PROGRESS_RANGE };
  return { start: dates[0], end: dates[dates.length - 1] };
}

export function examsInRange(exams: ExamRecord[], start: string, end: string): ExamRecord[] {
  if (!isValidDateRange(start, end)) return [];
  return exams.filter((exam) => exam.examDate >= start && exam.examDate <= end);
}

export function trackerInRange(
  entries: TrackerEntry[],
  start: string,
  end: string,
): TrackerEntry[] {
  if (!isValidDateRange(start, end)) return [];
  return entries.filter((entry) => entry.date >= start && entry.date <= end);
}

export function sortExamsNewestFirst(exams: ExamRecord[]): ExamRecord[] {
  return [...exams].sort((a, b) => {
    if (a.examDate !== b.examDate) return b.examDate.localeCompare(a.examDate);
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
  examId: string;
  examName: string;
  examType: string;
  academicYear: string;
  examDate: string;
  marksObtained: number;
  maxMarks: number;
  percent: number;
  grade: string | null;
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
  exams: ExamRecord[],
  subject: SubjectId,
): SubjectPerformanceSummary {
  const ordered = [...exams].sort((a, b) => {
    if (a.examDate !== b.examDate) return a.examDate.localeCompare(b.examDate);
    return a.id.localeCompare(b.id);
  });
  const entries: PerformanceEntry[] = [];
  let missingCount = 0;

  for (const exam of ordered) {
    const result = exam.results[subject];
    if (!result || result.marksObtained === null) {
      missingCount += 1;
      continue;
    }
    const maxMarks = result.maxMarks || 100;
    entries.push({
      examId: exam.id,
      examName: exam.examName,
      examType: exam.examType,
      academicYear: exam.academicYear,
      examDate: exam.examDate,
      marksObtained: result.marksObtained,
      maxMarks,
      percent: Math.round((result.marksObtained / maxMarks) * 100),
      grade: result.grade,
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

export function allSubjectPerformance(exams: ExamRecord[]): SubjectPerformanceSummary[] {
  return SUBJECT_IDS.map((subject) => subjectPerformance(exams, subject));
}
