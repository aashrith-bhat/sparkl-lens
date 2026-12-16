import raw from "./students.json";
import type {
  CentreInfo,
  ObservationCategory,
  Student,
  StudentDataset,
  SubjectId,
  SubjectLadder,
  Task3Assumptions,
} from "../types";

export const STUDENT_DATA = raw as unknown as StudentDataset;
export const STUDENTS: Student[] = STUDENT_DATA.students;
export const CENTRES: CentreInfo[] = STUDENT_DATA.centres;
export const ACADEMIC_YEARS: string[] = STUDENT_DATA.academicYears;
export const SUBJECT_IDS: SubjectId[] = ["kannada", "english", "maths"];
export const OBSERVATION_CATEGORIES: ObservationCategory[] = STUDENT_DATA.observationCategories;
export const TASK3_ASSUMPTIONS: Task3Assumptions = STUDENT_DATA.task3Assumptions;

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
