import type { QuarterlyReport, Student, SubjectId } from "../types";

export const REPORT_SUBJECTS: SubjectId[] = ["kannada", "maths", "english"];

export const REPORT_SUBJECT_LABELS: Record<SubjectId, string> = {
  kannada: "Kannada",
  maths: "Math",
  english: "English",
};

export type PerformanceBandKey = "absent" | "zero" | "orange" | "yellow" | "green" | "missing";

export interface PerformanceBand {
  key: PerformanceBandKey;
  label: string;
  shortLabel: string;
}

export const PERFORMANCE_BANDS: Array<{ key: PerformanceBandKey; label: string; range: string; color: string }> = [
  { key: "absent", label: "0 / Absent", range: "Absent or 0%", color: "Gray" },
  { key: "orange", label: "1–35", range: "1% to 35%", color: "Orange" },
  { key: "yellow", label: "36–69", range: "36% to 69%", color: "Yellow" },
  { key: "green", label: "70–100", range: "70% to 100%", color: "Green" },
];

export function formatPerformance(report: Pick<QuarterlyReport, "isAbsent" | "performancePercent">): string {
  if (report.isAbsent) return "Absent";
  if (report.performancePercent === null || report.performancePercent === undefined) return "Not recorded";
  return `${formatNumber(report.performancePercent)}%`;
}

export function formatNumber(value: number): string {
  return Number.isInteger(value) ? String(value) : String(Math.round(value * 10) / 10);
}

export function performanceBand(
  report: Pick<QuarterlyReport, "isAbsent" | "performancePercent">,
): PerformanceBand {
  if (report.isAbsent) return { key: "absent", label: "0 / Absent (gray)", shortLabel: "Absent" };
  const value = report.performancePercent;
  if (value === null || value === undefined) {
    return { key: "missing", label: "Not recorded (gray)", shortLabel: "Not recorded" };
  }
  if (value === 0) return { key: "zero", label: "0 / Absent (gray)", shortLabel: "0%" };
  if (value <= 35) return { key: "orange", label: "1–35 (orange)", shortLabel: "1–35" };
  if (value <= 69) return { key: "yellow", label: "36–69 (yellow)", shortLabel: "36–69" };
  return { key: "green", label: "70–100 (green)", shortLabel: "70–100" };
}

export function performanceClass(report: Pick<QuarterlyReport, "isAbsent" | "performancePercent">): string {
  const key = performanceBand(report).key;
  if (key === "absent" || key === "zero" || key === "missing") return "report-band--gray";
  return `report-band--${key}`;
}

const SKILL_RE = /^(PL|G[1-5])\s*S([1-4])$/;

export interface ParsedSkill {
  grade: string;
  stage: number;
}

export function parseSkillCode(code: string | null | undefined): ParsedSkill | null {
  const match = SKILL_RE.exec((code ?? "").trim().toUpperCase());
  if (!match) return null;
  return { grade: match[1], stage: Number(match[2]) };
}

export function skillStageIndex(subject: SubjectId, code: string | null | undefined): number | null {
  const parsed = parseSkillCode(code);
  if (!parsed) return null;
  const { grade, stage } = parsed;
  if (subject === "maths") {
    if (grade === "PL") return null;
    return (Number(grade.slice(1)) - 1) * 4 + (stage - 1);
  }
  if (grade === "PL") return stage - 1;
  const preLevelStages = subject === "kannada" ? 3 : 2;
  return preLevelStages + (Number(grade.slice(1)) - 1) * 4 + (stage - 1);
}

export function skillProgressionDelta(
  subject: SubjectId,
  startSkill: string,
  endSkill: string,
): number | null {
  const start = skillStageIndex(subject, startSkill);
  const end = skillStageIndex(subject, endSkill);
  if (start === null || end === null) return null;
  return end - start;
}

export function stageDeltaLabel(delta: number | null): string {
  if (delta === null) return "Not comparable";
  if (delta === 0) return "No stage change";
  return `${delta > 0 ? "+" : ""}${delta} ${Math.abs(delta) === 1 ? "stage" : "stages"}`;
}

export function actualGradeOf(student: Student): number {
  return student.actualGrade ?? student.currentStandard;
}

export function dateEnrolledOf(student: Student): string {
  return student.dateEnrolled ?? student.joinedOn;
}

export function sortReports(
  reports: QuarterlyReport[],
  options: { yearDesc?: boolean } = {},
): QuarterlyReport[] {
  const subjectOrder: Record<SubjectId, number> = { kannada: 0, maths: 1, english: 2 };
  return [...reports].sort((a, b) => {
    const yearCompare = options.yearDesc
      ? b.academicYear.localeCompare(a.academicYear)
      : a.academicYear.localeCompare(b.academicYear);
    if (yearCompare !== 0) return yearCompare;
    if (a.quarter !== b.quarter) return a.quarter - b.quarter;
    const subjectCompare = (subjectOrder[a.subject] ?? 9) - (subjectOrder[b.subject] ?? 9);
    if (subjectCompare !== 0) return subjectCompare;
    const rowCompare = (a.rowOrder ?? 0) - (b.rowOrder ?? 0);
    if (rowCompare !== 0) return rowCompare;
    return a.studentName.localeCompare(b.studentName);
  });
}

export function reportsForStudent(reports: QuarterlyReport[], uid: string): QuarterlyReport[] {
  const needle = uid.trim().toLowerCase();
  return sortReports(
    reports.filter((report) => report.studentUid.toLowerCase() === needle),
    { yearDesc: true },
  );
}

export function latestReportQuarter(reports: QuarterlyReport[], uid: string): number | null {
  const quarters = reports
    .filter((report) => report.studentUid.toLowerCase() === uid.trim().toLowerCase())
    .map((report) => report.quarter);
  return quarters.length ? Math.max(...quarters) : null;
}

export function reportsForCentreYear(
  reports: QuarterlyReport[],
  centreId: string,
  academicYear: string,
): QuarterlyReport[] {
  const needle = centreId.toLowerCase();
  return reports.filter(
    (report) =>
      report.centreId.toLowerCase() === needle && report.academicYear === academicYear,
  );
}

export function quarterLabel(quarter: number): string {
  const names = ["", "1st Quarter", "2nd Quarter", "3rd Quarter", "4th Quarter"];
  return names[quarter] ?? `Quarter ${quarter}`;
}

export interface SkillLadderStep {
  code: string;
  grade: string;
  stage: number;
  index: number;
}

export interface SkillLadderGroup {
  grade: string;
  steps: SkillLadderStep[];
}

const SKILL_LADDER_SHAPE: Record<SubjectId, Array<{ grade: string; stages: number }>> = {
  kannada: [
    { grade: "PL", stages: 3 },
    { grade: "G1", stages: 4 },
    { grade: "G2", stages: 4 },
    { grade: "G3", stages: 4 },
    { grade: "G4", stages: 4 },
  ],
  maths: [
    { grade: "G1", stages: 4 },
    { grade: "G2", stages: 4 },
    { grade: "G3", stages: 4 },
    { grade: "G4", stages: 4 },
    { grade: "G5", stages: 4 },
  ],
  english: [
    { grade: "PL", stages: 2 },
    { grade: "G1", stages: 4 },
    { grade: "G2", stages: 4 },
    { grade: "G3", stages: 4 },
    { grade: "G4", stages: 4 },
  ],
};

/** Ordered grade/stage segments for the progress bar, matching skillStageIndex(). */
export function skillLadderGroups(subject: SubjectId): SkillLadderGroup[] {
  const groups: SkillLadderGroup[] = [];
  let index = 0;
  for (const group of SKILL_LADDER_SHAPE[subject]) {
    const steps: SkillLadderStep[] = [];
    for (let stage = 1; stage <= group.stages; stage += 1) {
      steps.push({ code: `${group.grade} S${stage}`, grade: group.grade, stage, index });
      index += 1;
    }
    groups.push({ grade: group.grade, steps });
  }
  return groups;
}
