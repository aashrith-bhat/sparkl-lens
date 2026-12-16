export type SubjectId = "kannada" | "english" | "maths";

export interface SubjectGrade {
  level: number;
  levelName: string;
  assessedOn: string;
}

export interface AcademicYearRecord {
  academicYear: string;
  standard: number;
  subjects: Record<SubjectId, SubjectGrade | null>;
}

export interface Student {
  uid: string;
  displayName: string;
  recordType: "simulated";
  centreId: string;
  centreName: string;
  homeLanguage: string | null;
  currentStandard: number;
  academicRecords: AcademicYearRecord[];
}

export interface CentreInfo {
  id: string;
  name: string;
  shortName: string;
  area: string;
}

export interface LevelDefinition {
  level: number;
  name: string;
  benchmarkStandard: number;
}

export interface SubjectLadder {
  label: string;
  description: string;
  levels: LevelDefinition[];
}

export interface FieldDefinition {
  key: string;
  group: string;
  type: string;
  required: boolean;
  description: string;
}

export interface StudentDataset {
  schemaVersion: string;
  title: string;
  task: string;
  generatedOn: string;
  dataStatus: string;
  notice: string;
  sourceNotes: string[];
  scope: string;
  academicYears: string[];
  centres: CentreInfo[];
  fieldList: FieldDefinition[];
  skillGradeMethod: {
    summary: string;
    subjects: Record<SubjectId, SubjectLadder>;
  };
  students: Student[];
}
