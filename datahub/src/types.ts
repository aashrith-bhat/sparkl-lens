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

export type AttendanceStatus = "attended" | "missed";

export interface AttendanceSession {
  date: string;
  status: AttendanceStatus;
}

export type ObservationCategoryId =
  | "general-development"
  | "behaviour"
  | "memory"
  | "language-proficiency"
  | "comprehension"
  | "conceptual-understanding";

export interface ObservationCategory {
  id: ObservationCategoryId;
  label: string;
}

export interface Observation {
  id: string;
  date: string;
  category: ObservationCategoryId;
  note: string;
  recordedBy?: string;
  /** Set in the browser for observations added locally through the form. */
  isLocal?: boolean;
}

export interface StoredLevel {
  level: number;
  levelName: string;
}

export interface DatedLevel extends StoredLevel {
  recordedOn: string;
}

export interface PeriodicAssessment {
  periodId: string;
  periodLabel: string;
  placeholder: boolean;
  windowStart: string;
  windowEnd: string;
  assessedOn: string;
  results: Record<SubjectId, StoredLevel | null>;
}

export interface LearningProgressRecord {
  academicYear: string;
  startingLevels: Record<SubjectId, DatedLevel | null>;
  endingLevels: Record<SubjectId, DatedLevel | null>;
  periodicAssessments: PeriodicAssessment[];
}

export interface Task3Assumptions {
  status: string;
  attendance: string;
  learningLevels: string;
  periodicAssessments: string;
  observations: string;
  schoolStandard: string;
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
  attendanceSessions: AttendanceSession[];
  learningProgress: LearningProgressRecord[];
  observations: Observation[];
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
  observationCategories: ObservationCategory[];
  task3Assumptions: Task3Assumptions;
  students: Student[];
}
