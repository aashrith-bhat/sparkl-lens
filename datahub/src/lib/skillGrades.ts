import { SUBJECT_IDS, getLadder } from "../data/students";
import type { AcademicYearRecord, SubjectGrade, SubjectId, SubjectLadder } from "../types";

export interface SubjectSnapshot {
  subject: SubjectId;
  label: string;
  ladder: SubjectLadder;
  grade: SubjectGrade | null;
  expectedRung: number;
  expectedLevel: string;
  /** Benchmark rung minus the recorded rung: positive means below benchmark. */
  gap: number | null;
}

export function expectedRungFor(ladder: SubjectLadder, standard: number): number {
  let expected = 1;
  for (const rung of ladder.rungs) {
    if (rung.benchmarkStandard <= standard) expected = rung.rung;
  }
  return expected;
}

export function levelNameForRung(ladder: SubjectLadder, rung: number): string {
  return ladder.rungs.find((item) => item.rung === rung)?.name ?? "";
}

export function snapshotsForRecord(record: AcademicYearRecord): SubjectSnapshot[] {
  return SUBJECT_IDS.map((subject) => {
    const ladder = getLadder(subject);
    const grade = record.subjects[subject] ?? null;
    const expectedRung = expectedRungFor(ladder, record.standard);
    return {
      subject,
      label: ladder.label,
      ladder,
      grade,
      expectedRung,
      expectedLevel: levelNameForRung(ladder, expectedRung),
      gap: grade ? expectedRung - grade.rung : null,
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
