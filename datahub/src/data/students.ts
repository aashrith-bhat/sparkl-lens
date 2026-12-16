import raw from "./students.json";
import type { CentreInfo, Student, StudentDataset, SubjectId, SubjectLadder } from "../types";

export const STUDENT_DATA = raw as unknown as StudentDataset;
export const STUDENTS: Student[] = STUDENT_DATA.students;
export const CENTRES: CentreInfo[] = STUDENT_DATA.centres;
export const ACADEMIC_YEARS: string[] = STUDENT_DATA.academicYears;
export const SUBJECT_IDS: SubjectId[] = ["kannada", "english", "maths"];

export function getCentre(centreId: string): CentreInfo | undefined {
  return CENTRES.find((centre) => centre.id === centreId);
}

export function getStudent(uid: string): Student | undefined {
  const needle = uid.trim().toLowerCase();
  return STUDENTS.find((student) => student.uid.toLowerCase() === needle);
}

export function getLadder(subject: SubjectId): SubjectLadder {
  return STUDENT_DATA.skillGradeMethod.subjects[subject];
}
