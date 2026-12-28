import { CENTRES, EDUCATORS, STUDENTS } from "../data/students";
import type { CentreInfo, Educator, Student } from "../types";

export interface CentreSnapshot {
  centre: CentreInfo;
  students: Student[];
  educators: Educator[];
}

export interface StandardCount {
  standard: number;
  count: number;
}

export interface CentreYearSummary {
  academicYear: string;
  students: Student[];
  count: number;
  standards: StandardCount[];
}

export function snapshotStudentsForYear(students: Student[], academicYear: string): Student[] {
  return students.filter((student) =>
    student.academicRecords.some((record) => record.academicYear === academicYear),
  );
}

export function standardForYear(student: Student, academicYear: string): number | null {
  return (
    student.academicRecords.find((record) => record.academicYear === academicYear)?.standard ?? null
  );
}

export function standardBreakdown(students: Student[], academicYear: string): StandardCount[] {
  const counts = new Map<number, number>();
  for (const student of students) {
    const standard = standardForYear(student, academicYear);
    if (standard === null) continue;
    counts.set(standard, (counts.get(standard) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([standard, count]) => ({ standard, count }))
    .sort((a, b) => a.standard - b.standard);
}

export function centreYearSummary(
  centre: CentreInfo,
  academicYear: string,
  allStudents: Student[] = STUDENTS,
): CentreYearSummary {
  const students = snapshotStudentsForYear(
    allStudents
      .filter((student) => student.centreId === centre.id)
      .sort((a, b) => a.uid.localeCompare(b.uid)),
    academicYear,
  );
  return {
    academicYear,
    students,
    count: students.length,
    standards: standardBreakdown(students, academicYear),
  };
}

export function centreSnapshot(
  centre: CentreInfo,
  allEducators: Educator[] = EDUCATORS,
  allStudents: Student[] = STUDENTS,
): CentreSnapshot {
  const students = allStudents
    .filter((student) => student.centreId === centre.id)
    .sort((a, b) => a.uid.localeCompare(b.uid));
  const educators = allEducators
    .filter((educator) => educator.centreId === centre.id)
    .sort((a, b) => a.educatorId.localeCompare(b.educatorId));
  return {
    centre,
    students,
    educators,
  };
}

export function allCentreSnapshots(
  allEducators: Educator[] = EDUCATORS,
  allStudents: Student[] = STUDENTS,
  allCentres: CentreInfo[] = CENTRES,
): CentreSnapshot[] {
  return allCentres
    .map((centre) => centreSnapshot(centre, allEducators, allStudents))
    .sort((a, b) => a.centre.name.localeCompare(b.centre.name));
}
