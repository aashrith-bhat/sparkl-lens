import { CENTRES, EDUCATORS, STUDENTS, totalSessionsForEducator } from "../data/students";
import type { CentreInfo, Educator, Student } from "../types";

export interface CentreSnapshot {
  centre: CentreInfo;
  students: Student[];
  educators: Educator[];
  totalSessions: number;
}

export function centreSnapshot(
  centre: CentreInfo,
  allEducators: Educator[] = EDUCATORS,
): CentreSnapshot {
  const students = STUDENTS.filter((student) => student.centreId === centre.id).sort(
    (a, b) => a.uid.localeCompare(b.uid),
  );
  const educators = allEducators
    .filter((educator) => educator.centreId === centre.id)
    .sort((a, b) => a.educatorId.localeCompare(b.educatorId));
  return {
    centre,
    students,
    educators,
    totalSessions: educators.reduce(
      (total, educator) => total + totalSessionsForEducator(educator),
      0,
    ),
  };
}

export function allCentreSnapshots(allEducators: Educator[] = EDUCATORS): CentreSnapshot[] {
  return CENTRES.map((centre) => centreSnapshot(centre, allEducators)).sort((a, b) =>
    a.centre.name.localeCompare(b.centre.name),
  );
}
