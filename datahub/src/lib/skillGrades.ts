import { SUBJECT_IDS, getLadder } from "../data/students";
import type {
  AcademicYearRecord,
  AcademicYearSubjectSkills,
  SubjectId,
} from "../types";

export interface SubjectSkillSnapshot {
  subject: SubjectId;
  label: string;
  skills: AcademicYearSubjectSkills | null;
}

export function snapshotsForRecord(record: AcademicYearRecord): SubjectSkillSnapshot[] {
  return SUBJECT_IDS.map((subject) => ({
    subject,
    label: getLadder(subject).label,
    skills: record.subjects[subject] ?? null,
  }));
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
