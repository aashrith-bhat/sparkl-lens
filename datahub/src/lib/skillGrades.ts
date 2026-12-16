import { SUBJECT_IDS, getLadder } from "../data/students";
import type { AcademicYearRecord, SubjectGrade, SubjectId, SubjectLadder } from "../types";

export interface SubjectSnapshot {
  subject: SubjectId;
  label: string;
  ladder: SubjectLadder;
  grade: SubjectGrade | null;
  expectedLevel: number;
  expectedLevelName: string;
  /** Benchmark level minus the recorded level: positive means below benchmark. */
  gap: number | null;
}

export function expectedLevelFor(ladder: SubjectLadder, standard: number): number {
  let expected = 1;
  for (const level of ladder.levels) {
    if (level.benchmarkStandard <= standard) expected = level.level;
  }
  return expected;
}

export function levelNameFor(ladder: SubjectLadder, level: number): string {
  return ladder.levels.find((item) => item.level === level)?.name ?? "";
}

export function snapshotsForRecord(record: AcademicYearRecord): SubjectSnapshot[] {
  return SUBJECT_IDS.map((subject) => {
    const ladder = getLadder(subject);
    const grade = record.subjects[subject] ?? null;
    const expectedLevel = expectedLevelFor(ladder, record.standard);
    return {
      subject,
      label: ladder.label,
      ladder,
      grade,
      expectedLevel,
      expectedLevelName: levelNameFor(ladder, expectedLevel),
      gap: grade ? expectedLevel - grade.level : null,
    };
  });
}

export function recordedSubjectCount(record: AcademicYearRecord): number {
  return SUBJECT_IDS.filter((subject) => record.subjects[subject] !== null).length;
}

export function academicYearRange(records: AcademicYearRecord[]): string {
  if (!records.length) return "No records";
  const years = records.map((record) => record.academicYear).sort();
  const first = years[0].replace("-", "–");
  const last = years[years.length - 1].replace("-", "–");
  return first === last ? first : `${first} – ${last}`;
}
