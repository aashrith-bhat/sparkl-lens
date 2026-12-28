import {
  ACADEMIC_YEARS,
  CURRENT_ACADEMIC_YEAR,
  OBSERVATION_CATEGORIES,
  SUBJECT_IDS,
  getLadder,
} from "../data/students";
import type {
  AcademicYearRecord,
  AcademicYearSubjectSkills,
  CentreInfo,
  CurrentMarks,
  Educator,
  Observation,
  ObservationCategoryId,
  SkillLevelEntry,
  Student,
  SubjectId,
  SubjectMark,
  TestRecord,
  TestSubjectResult,
  TrackerEntry,
} from "../types";
import { todayInput } from "./format";

export type ImportKind = "students" | "educators" | "centres";
export type ImportFormat = "json" | "csv";

export interface ImportContext {
  students: Student[];
  educators: Educator[];
  centres: CentreInfo[];
  academicYears: string[];
}

export interface ImportResult<T> {
  records: T[];
  errors: string[];
  warnings: string[];
  format: ImportFormat;
}

const VALID_SUBJECTS: SubjectId[] = ["kannada", "maths", "english"];
const SUBJECT_ALIASES: Record<string, SubjectId> = {
  kannada: "kannada",
  maths: "maths",
  math: "maths",
  mathematics: "maths",
  english: "english",
};

function clean(value: unknown): string {
  if (value == null) return "";
  return String(value).trim();
}

function normalizeKey(key: string): string {
  return key.trim().toLowerCase().replace(/[\s_-]+/g, "");
}

function parseDateLike(value: unknown): string | null {
  const text = clean(value);
  if (/^\d{4}-\d{2}-\d{2}$/.test(text)) return text;
  const match = /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/.exec(text);
  if (match) {
    const day = match[1].padStart(2, "0");
    const month = match[2].padStart(2, "0");
    return `${match[3]}-${month}-${day}`;
  }
  return null;
}

function academicYearForDate(isoDate: string): string {
  const year = Number(isoDate.slice(0, 4));
  const month = Number(isoDate.slice(5, 7));
  const startYear = month >= 6 ? year : year - 1;
  return `${startYear}-${String((startYear + 1) % 100).padStart(2, "0")}`;
}

function isAcademicYearLabel(value: string): boolean {
  return /^\d{4}-\d{2}$/.test(value);
}

function deriveStartedSchoolYear(academicYear: string, standard: number): string {
  const year = Number(academicYear.slice(0, 4));
  const startYear = year - Math.max(0, standard - 1);
  return `${startYear}-${String((startYear + 1) % 100).padStart(2, "0")}`;
}

function deriveAcademicYears(joinedOn: string, knownYears: string[]): string[] {
  const year = Number(joinedOn.slice(0, 4));
  const month = Number(joinedOn.slice(5, 7));
  const startYear = month >= 6 ? year : year - 1;
  const years = knownYears.length ? knownYears : ACADEMIC_YEARS;
  const matching = years.filter((item) => Number(item.slice(0, 4)) >= startYear);
  return matching.length ? matching : [years[0] ?? CURRENT_ACADEMIC_YEAR];
}

function slugify(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;
  const input = text.replace(/^\uFEFF/, "");
  for (let index = 0; index < input.length; index += 1) {
    const char = input[index];
    if (inQuotes) {
      if (char === '"') {
        if (input[index + 1] === '"') {
          field += '"';
          index += 1;
        } else {
          inQuotes = false;
        }
      } else {
        field += char;
      }
      continue;
    }
    if (char === '"') {
      inQuotes = true;
    } else if (char === ",") {
      row.push(field);
      field = "";
    } else if (char === "\n") {
      row.push(field);
      field = "";
      rows.push(row);
      row = [];
    } else if (char !== "\r") {
      field += char;
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows.filter((cells) => cells.some((cell) => cell.trim().length > 0));
}

function csvObjects(text: string): { objects: Record<string, string>[]; error?: string } {
  const rows = parseCsv(text);
  if (rows.length < 1) return { objects: [], error: "The CSV file is empty." };
  if (rows.length === 1) {
    return { objects: [], error: "The CSV file needs a header row and at least one data row." };
  }
  const headers = rows[0].map(normalizeKey);
  if (headers.every((header) => !header)) {
    return { objects: [], error: "The CSV header row is empty." };
  }
  const objects = rows.slice(1).map((cells) => {
    const record: Record<string, string> = {};
    headers.forEach((header, index) => {
      if (header) record[header] = clean(cells[index] ?? "");
    });
    return record;
  });
  return { objects };
}

function extractJsonRecords(text: string, kind: ImportKind): { items: unknown[]; error?: string } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return { items: [], error: "The file is not valid JSON." };
  }
  if (Array.isArray(parsed)) return { items: parsed };
  if (parsed && typeof parsed === "object") {
    const object = parsed as Record<string, unknown>;
    const candidateKeys =
      kind === "students"
        ? ["students"]
        : kind === "educators"
          ? ["educators"]
          : ["centres", "centers"];
    for (const key of candidateKeys) {
      if (Array.isArray(object[key])) return { items: object[key] as unknown[] };
    }
    if ("uid" in object || "educatorId" in object || "id" in object || "name" in object) {
      return { items: [object] };
    }
  }
  return {
    items: [],
    error:
      kind === "students"
        ? "JSON must be an array or an object containing a students array."
        : kind === "educators"
          ? "JSON must be an array or an object containing an educators array."
          : "JSON must be an array or an object containing a centres array.",
  };
}

function getField(row: Record<string, string>, ...keys: string[]): string {
  for (const key of keys) {
    const value = row[normalizeKey(key)];
    if (value !== undefined && value !== "") return value;
  }
  return "";
}

function splitList(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.map((item) => clean(item)).filter(Boolean);
  }
  const text = clean(value);
  if (!text) return [];
  return text
    .split(/[;,]/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function parseSubjectList(value: unknown): { subjects: SubjectId[]; invalid: string[] } {
  const tokens = splitList(value);
  const invalid: string[] = [];
  for (const token of tokens) {
    const key = token.toLowerCase();
    if (!(key in SUBJECT_ALIASES)) invalid.push(token);
  }
  const subjects = tokens
    .map((token) => SUBJECT_ALIASES[token.toLowerCase()])
    .filter((item): item is SubjectId => Boolean(item));
  return {
    subjects: VALID_SUBJECTS.filter((subject) => subjects.includes(subject)),
    invalid,
  };
}

function findCentre(
  centres: CentreInfo[],
  rawId: unknown,
  rawName: unknown,
): { centre?: CentreInfo; error?: string } {
  const id = clean(rawId).toLowerCase();
  const name = clean(rawName).toLowerCase();
  if (!id && !name) return { error: "centreId or centreName is required." };
  const found = centres.find(
    (centre) =>
      (id && centre.id.toLowerCase() === id) ||
      (name &&
        (centre.name.toLowerCase() === name || centre.shortName.toLowerCase() === name)),
  );
  if (!found) {
    return {
      error: `Unknown centre${id ? ` "${clean(rawId)}"` : ""}${name ? ` ("${clean(rawName)}")` : ""}. Import or check centres first.`,
    };
  }
  return { centre: found };
}

function nextNumericId(prefix: string, existing: Iterable<string>, startAt = 1): string {
  const used = new Set([...existing].map((item) => item.toLowerCase()));
  let max = 0;
  for (const id of used) {
    const match = new RegExp(`^${prefix}(\\d+)$`, "i").exec(id.trim());
    if (match) max = Math.max(max, Number(match[1]));
  }
  let next = Math.max(max + 1, startAt);
  while (used.has(`${prefix}${String(next).padStart(3, "0")}`.toLowerCase())) next += 1;
  return `${prefix}${String(next).padStart(3, "0")}`;
}

function markEntry(
  markValue: unknown,
  remarkValue: unknown,
  maxMarksValue?: unknown,
): { mark: SubjectMark | null; error?: string } {
  if (markValue == null || clean(markValue) === "") {
    return { mark: null };
  }
  const marks = Number(markValue);
  const maxMarks =
    maxMarksValue == null || clean(maxMarksValue) === "" ? 100 : Number(maxMarksValue);
  if (!Number.isFinite(marks) || marks < 0 || marks > maxMarks) {
    return { mark: null, error: `marks must be a number between 0 and ${maxMarks}.` };
  }
  return {
    mark: {
      marksObtained: Math.round(marks * 100) / 100,
      maxMarks,
      remark: clean(remarkValue) || null,
    },
  };
}

function buildMarks(
  subjects: Record<SubjectId, SubjectMark | null>,
  base?: Partial<CurrentMarks>,
): CurrentMarks {
  const recorded = VALID_SUBJECTS.filter((subject) => subjects[subject] !== null);
  const withMarks = recorded.filter((subject) => subjects[subject]?.marksObtained != null);
  const totalObtained = withMarks.length
    ? withMarks.reduce((sum, subject) => sum + (subjects[subject]?.marksObtained ?? 0), 0)
    : null;
  const totalMax = withMarks.length
    ? withMarks.reduce((sum, subject) => sum + (subjects[subject]?.maxMarks ?? 100), 0)
    : null;
  const overall =
    totalObtained !== null && totalMax
      ? Math.round((totalObtained / totalMax) * 100)
      : null;
  const quarter = Number(base?.quarter) >= 1 && Number(base?.quarter) <= 4 ? Number(base!.quarter) : 2;
  return {
    academicYear:
      clean(base?.academicYear) && isAcademicYearLabel(clean(base?.academicYear))
        ? clean(base?.academicYear)
        : CURRENT_ACADEMIC_YEAR,
    quarter,
    quarterLabel: clean(base?.quarterLabel) || `Quarter ${quarter} sample report`,
    updatedOn: parseDateLike(base?.updatedOn) || todayInput(),
    subjects,
    recordedSubjectCount: recorded.length,
    totalMarksObtained: totalObtained,
    totalMaxMarks: totalMax,
    overallPercent: overall,
  };
}

function normalizeSkillEntry(
  value: unknown,
  fallbackDate: string,
): SkillLevelEntry | null {
  if (value == null || value === "") return null;
  if (typeof value === "number" || typeof value === "string") {
    const level = Number(value);
    if (!Number.isFinite(level) || level < 1) return null;
    return { skillLevel: Math.min(6, Math.round(level)), recordedOn: fallbackDate };
  }
  if (typeof value === "object") {
    const obj = value as Record<string, unknown>;
    const level = Number(obj.skillLevel ?? obj.level);
    if (!Number.isFinite(level) || level < 1) return null;
    const date =
      parseDateLike(obj.recordedOn ?? obj.assessedOn ?? obj.date) || fallbackDate;
    return { skillLevel: Math.min(6, Math.round(level)), recordedOn: date };
  }
  return null;
}

function normalizeTestResults(
  raw: unknown,
): Record<SubjectId, TestSubjectResult | null> {
  const source = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const results = {} as Record<SubjectId, TestSubjectResult | null>;
  for (const subject of SUBJECT_IDS) {
    const entry = source[subject];
    if (!entry || typeof entry !== "object") {
      results[subject] = null;
      continue;
    }
    const obj = entry as Record<string, unknown>;
    const mark = obj.marksObtained ?? obj.marks ?? obj.score;
    if (mark == null || clean(mark) === "") {
      results[subject] = null;
      continue;
    }
    const marks = Number(mark);
    const maxMarks = Number(obj.maxMarks ?? 100) || 100;
    if (!Number.isFinite(marks)) {
      results[subject] = null;
      continue;
    }
    results[subject] = {
      marksObtained: marks,
      maxMarks,
      remark: clean(obj.remark) || null,
    };
  }
  return results;
}

function normalizeTests(raw: unknown, defaultYear: string): TestRecord[] {
  if (!Array.isArray(raw)) return [];
  const tests: TestRecord[] = [];
  raw.forEach((item, index) => {
    if (!item || typeof item !== "object") return;
    const obj = item as Record<string, unknown>;
    const quarterRaw = Number(obj.quarter ?? obj.testNumber ?? index + 1);
    const quarter = quarterRaw >= 1 && quarterRaw <= 4 ? quarterRaw : ((index % 4) + 1);
    const academicYear =
      clean(obj.academicYear) && isAcademicYearLabel(clean(obj.academicYear))
        ? clean(obj.academicYear)
        : defaultYear;
    const testDate = parseDateLike(obj.testDate ?? obj.date) || todayInput();
    const results = normalizeTestResults(obj.results);
    const present = SUBJECT_IDS.map((subject) => results[subject]).filter(
      (result): result is TestSubjectResult =>
        Boolean(result && result.marksObtained != null),
    );
    const totalObtained = present.length
      ? present.reduce((sum, result) => sum + (result.marksObtained ?? 0), 0)
      : null;
    const totalMax = present.length
      ? present.reduce((sum, result) => sum + result.maxMarks, 0)
      : null;
    tests.push({
      id: clean(obj.id) || `test-import-${index + 1}-${quarter}-${academicYear}`,
      testName: clean(obj.testName) || `Test ${quarter}`,
      quarter,
      academicYear,
      testDate,
      results,
      recordedSubjects: present.length,
      totalMarksObtained: totalObtained,
      totalMaxMarks: totalMax,
      overallPercent:
        totalObtained !== null && totalMax
          ? Math.round((totalObtained / totalMax) * 100)
          : null,
      remark: clean(obj.remark) || "Imported test remark.",
    });
  });
  return tests;
}

function normalizeTracker(raw: unknown): TrackerEntry[] {
  if (!Array.isArray(raw)) return [];
  const entries: TrackerEntry[] = [];
  raw.forEach((item, index) => {
    if (!item || typeof item !== "object") return;
    const obj = item as Record<string, unknown>;
    const date = parseDateLike(obj.date);
    if (!date) return;
    entries.push({
      id: clean(obj.id) || `tracker-import-${index + 1}-${date}`,
      date,
      focus: clean(obj.focus) || "General remark",
      remark: clean(obj.remark) || "",
      source: clean(obj.source) || "Imported tracker",
    });
  });
  return entries;
}

function normalizeObservations(raw: unknown): Observation[] {
  if (!Array.isArray(raw)) return [];
  const validCategories = new Set(OBSERVATION_CATEGORIES.map((category) => category.id));
  const observations: Observation[] = [];
  raw.forEach((item, index) => {
    if (!item || typeof item !== "object") return;
    const obj = item as Record<string, unknown>;
    const date = parseDateLike(obj.date);
    const note = clean(obj.note);
    if (!date || !note) return;
    const rawCategory = clean(obj.category) as ObservationCategoryId;
    const category = validCategories.has(rawCategory) ? rawCategory : "general-development";
    observations.push({
      id: clean(obj.id) || `obs-import-${index + 1}-${date}`,
      date,
      category,
      note,
      recordedBy: clean(obj.recordedBy) || "Authorised head import",
    });
  });
  return observations;
}

function normalizeAcademicRecords(
  raw: unknown,
  defaultYear: string,
  defaultStandard: number,
): AcademicYearRecord[] {
  if (!Array.isArray(raw) || raw.length === 0) {
    return [
      {
        academicYear: defaultYear,
        standard: defaultStandard,
        subjects: { kannada: null, maths: null, english: null },
      },
    ];
  }
  const records: AcademicYearRecord[] = [];
  raw.forEach((item) => {
    if (!item || typeof item !== "object") return;
    const obj = item as Record<string, unknown>;
    const academicYear = clean(obj.academicYear);
    const standard = Number(obj.standard);
    if (!isAcademicYearLabel(academicYear) || !Number.isFinite(standard)) return;
    const rawSubjects =
      obj.subjects && typeof obj.subjects === "object"
        ? (obj.subjects as Record<string, unknown>)
        : {};
    const subjects = {} as Record<SubjectId, AcademicYearSubjectSkills | null>;
    for (const subject of SUBJECT_IDS) {
      const rawSubject = rawSubjects[subject];
      if (!rawSubject || typeof rawSubject !== "object") {
        subjects[subject] = null;
        continue;
      }
      const subjectObj = rawSubject as Record<string, unknown>;
      const startDate = `${academicYear.slice(0, 4)}-06-20`;
      const endDate = `${Number(academicYear.slice(0, 4)) + 1}-04-15`;
      const rawTests =
        subjectObj.testSkills && typeof subjectObj.testSkills === "object"
          ? (subjectObj.testSkills as Record<string, unknown>)
          : {};
      const testSkills = {
        test1: normalizeSkillEntry(rawTests.test1, `${academicYear.slice(0, 4)}-09-12`),
        test2: normalizeSkillEntry(rawTests.test2, `${academicYear.slice(0, 4)}-12-10`),
        test3: normalizeSkillEntry(
          rawTests.test3,
          `${Number(academicYear.slice(0, 4)) + 1}-02-12`,
        ),
        test4: normalizeSkillEntry(
          rawTests.test4,
          `${Number(academicYear.slice(0, 4)) + 1}-04-10`,
        ),
      };
      const startSkill = normalizeSkillEntry(subjectObj.startSkill ?? subjectObj.start, startDate);
      const endSkill = normalizeSkillEntry(subjectObj.endSkill ?? subjectObj.end, endDate);
      subjects[subject] =
        startSkill || endSkill || Object.values(testSkills).some(Boolean)
          ? { startSkill, testSkills, endSkill }
          : null;
    }
    records.push({ academicYear, standard, subjects });
  });
  return records.length
    ? records
    : [
        {
          academicYear: defaultYear,
          standard: defaultStandard,
          subjects: { kannada: null, maths: null, english: null },
        },
      ];
}

function resultFormat(text: string): ImportFormat {
  const trimmed = text.trim();
  return trimmed.startsWith("{") || trimmed.startsWith("[") ? "json" : "csv";
}

export function parseCentreImport(text: string): ImportResult<CentreInfo> {
  const format = resultFormat(text);
  const errors: string[] = [];
  const warnings: string[] = [];
  let rawItems: unknown[] = [];
  if (format === "json") {
    const extracted = extractJsonRecords(text, "centres");
    if (extracted.error) return { records: [], errors: [extracted.error], warnings, format };
    rawItems = extracted.items;
  } else {
    const csv = csvObjects(text);
    if (csv.error) return { records: [], errors: [csv.error], warnings, format };
    rawItems = csv.objects;
  }
  if (rawItems.length === 0) {
    return { records: [], errors: ["No centre records found in the file."], warnings, format };
  }
  const records: CentreInfo[] = [];
  const seen = new Set<string>();
  rawItems.forEach((item, index) => {
    const rowLabel = `Record ${index + 1}`;
    if (!item || typeof item !== "object") {
      errors.push(`${rowLabel}: expected a centre object.`);
      return;
    }
    const obj = item as Record<string, unknown>;
    const name = clean(obj.name ?? obj.centreName);
    const rawId = clean(obj.id ?? obj.centreId);
    const area = clean(obj.area ?? obj.centreArea) || "Not recorded";
    const shortName =
      clean(obj.shortName ?? obj.shortname) || name.split(/\s+/)[0] || name;
    if (!name) {
      errors.push(`${rowLabel}: name is required.`);
      return;
    }
    const id = rawId || slugify(name);
    if (!id) {
      errors.push(`${rowLabel}: id is required or name must contain letters/numbers.`);
      return;
    }
    const normalizedId = id.toLowerCase();
    if (seen.has(normalizedId)) {
      errors.push(`${rowLabel}: duplicate centre id "${id}" in this file.`);
      return;
    }
    seen.add(normalizedId);
    records.push({ id: normalizedId, name, shortName, area });
  });
  return { records, errors, warnings, format };
}

export function parseEducatorImport(
  text: string,
  context: ImportContext,
): ImportResult<Educator> {
  const format = resultFormat(text);
  const errors: string[] = [];
  const warnings: string[] = [];
  let rawItems: unknown[] = [];
  if (format === "json") {
    const extracted = extractJsonRecords(text, "educators");
    if (extracted.error) return { records: [], errors: [extracted.error], warnings, format };
    rawItems = extracted.items;
  } else {
    const csv = csvObjects(text);
    if (csv.error) return { records: [], errors: [csv.error], warnings, format };
    rawItems = csv.objects;
  }
  if (rawItems.length === 0) {
    return {
      records: [],
      errors: ["No Skill Educator records found in the file."],
      warnings,
      format,
    };
  }
  const existingIds = new Set(context.educators.map((educator) => educator.educatorId.toLowerCase()));
  const seen = new Set<string>();
  const usedIds = new Set(existingIds);
  const records: Educator[] = [];
  rawItems.forEach((item, index) => {
    const rowLabel = `Record ${index + 1}`;
    if (!item || typeof item !== "object") {
      errors.push(`${rowLabel}: expected a Skill Educator object.`);
      return;
    }
    const obj = item as Record<string, unknown>;
    const csv = format === "csv" ? (obj as Record<string, string>) : null;
    const displayName = clean(obj.displayName ?? obj.name ?? (csv ? getField(csv, "displayName", "name") : ""));
    if (!displayName) {
      errors.push(`${rowLabel}: displayName is required.`);
      return;
    }
    const providedId = clean(
      obj.educatorId ?? (csv ? getField(csv, "educatorId", "id") : ""),
    );
    const educatorId = providedId
      ? providedId.toUpperCase()
      : nextNumericId("SPK-EDU-", usedIds);
    const normalId = educatorId.toLowerCase();
    if (seen.has(normalId)) {
      errors.push(`${rowLabel}: duplicate Educator ID "${educatorId}" in this file.`);
      return;
    }
    seen.add(normalId);
    usedIds.add(normalId);
    if (existingIds.has(normalId)) {
      warnings.push(`${rowLabel}: Skill Educator ID ${educatorId} already exists and will be updated.`);
    }
    const centreResult = findCentre(
      context.centres,
      obj.centreId ?? (csv ? getField(csv, "centreId") : ""),
      obj.centreName ?? obj.centre ?? (csv ? getField(csv, "centreName", "centre") : ""),
    );
    if (!centreResult.centre) {
      errors.push(`${rowLabel}: ${centreResult.error}`);
      return;
    }
    const joinedRaw = obj.joinedOn ?? obj.startDate ?? (csv ? getField(csv, "joinedOn", "startDate") : "");
    const joinedOn = joinedRaw ? parseDateLike(joinedRaw) : todayInput();
    if (!joinedOn) {
      errors.push(`${rowLabel}: joinedOn must be a valid date (YYYY-MM-DD).`);
      return;
    }
    const rawYears =
      obj.academicYears ?? (csv ? getField(csv, "academicYears", "year", "years") : "");
    const parsedYears = splitList(rawYears);
    if (parsedYears.some((year) => !isAcademicYearLabel(year))) {
      errors.push(`${rowLabel}: academicYears must use YYYY-YY labels such as 2025-26.`);
      return;
    }
    const academicYears = parsedYears.length
      ? [...new Set(parsedYears)].sort().reverse()
      : deriveAcademicYears(joinedOn, context.academicYears);
    const rawSubjects =
      obj.subjectIds ?? obj.subjects ?? (csv ? getField(csv, "subjectIds", "subjects", "subject") : "");
    const parsedSubjects = parseSubjectList(rawSubjects);
    if (parsedSubjects.invalid.length) {
      errors.push(
        `${rowLabel}: unknown subject(s) ${parsedSubjects.invalid.join(", ")}. Use Kannada, Maths or English.`,
      );
      return;
    }
    const defaultPhone = `+91 00000 0${1000 + context.educators.length + index + 1}`;
    let phoneNumbers: Educator["phoneNumbers"] = [{ label: "Primary", number: defaultPhone }];
    if (Array.isArray(obj.phoneNumbers) && obj.phoneNumbers.length) {
      const parsedPhones = obj.phoneNumbers
        .map((phone) => {
          if (!phone || typeof phone !== "object") return null;
          const p = phone as Record<string, unknown>;
          const number = clean(p.number ?? p.phone);
          if (!number) return null;
          return { label: clean(p.label) || "Primary", number };
        })
        .filter((phone): phone is { label: string; number: string } => phone !== null);
      if (parsedPhones.length) phoneNumbers = parsedPhones;
    } else if (csv) {
      const phone = getField(csv, "phone", "phoneNumber", "phoneNumbers");
      if (phone) phoneNumbers = [{ label: "Primary", number: phone.split(/[;,]/)[0].trim() }];
    }
    const rawCaseload = obj.caseload;
    let caseload: Educator["caseload"] = [];
    if (Array.isArray(rawCaseload)) {
      caseload = rawCaseload
        .map((entry) => {
          if (!entry || typeof entry !== "object") return null;
          const e = entry as Record<string, unknown>;
          const studentUid = clean(e.studentUid ?? e.uid ?? e.student);
          if (!studentUid) return null;
          return { studentUid: studentUid.toUpperCase(), focus: clean(e.focus) || "Imported caseload" };
        })
        .filter((entry): entry is { studentUid: string; focus: string } => entry !== null);
    } else if (csv) {
      const studentUids = splitList(getField(csv, "studentUids", "students", "caseload"));
      caseload = studentUids.map((studentUid) => ({
        studentUid: studentUid.toUpperCase(),
        focus: "Imported caseload",
      }));
    }
    records.push({
      educatorId,
      displayName,
      recordType: "imported",
      centreId: centreResult.centre.id,
      centreName: centreResult.centre.name,
      joinedOn,
      academicYears,
      subjectIds: parsedSubjects.subjects,
      phoneNumbers,
      qualifications:
        clean(obj.qualifications ?? (csv ? getField(csv, "qualifications") : "")) ||
        "Not recorded — imported",
      priorExperience:
        clean(obj.priorExperience ?? (csv ? getField(csv, "priorExperience", "experience") : "")) ||
        "Not recorded — imported",
      languages: splitList(obj.languages ?? (csv ? getField(csv, "languages") : "")),
      background:
        clean(obj.background ?? (csv ? getField(csv, "background") : "")) ||
        "Imported Skill Educator profile. Background details have not been entered yet.",
      teachingApproach:
        clean(obj.teachingApproach ?? (csv ? getField(csv, "teachingApproach") : "")) ||
        "Not recorded yet.",
      teachingMethods: splitList(
        obj.teachingMethods ?? (csv ? getField(csv, "teachingMethods", "methods") : ""),
      ),
      currentFocus:
        clean(obj.currentFocus ?? obj.focus ?? (csv ? getField(csv, "currentFocus", "focus") : "")) ||
        "Newly imported Skill Educator — current focus to be confirmed.",
      caseload,
    });
  });
  return { records, errors, warnings, format };
}

export function parseStudentImport(
  text: string,
  context: ImportContext,
): ImportResult<Student> {
  const format = resultFormat(text);
  const errors: string[] = [];
  const warnings: string[] = [];
  let rawItems: unknown[] = [];
  if (format === "json") {
    const extracted = extractJsonRecords(text, "students");
    if (extracted.error) return { records: [], errors: [extracted.error], warnings, format };
    rawItems = extracted.items;
  } else {
    const csv = csvObjects(text);
    if (csv.error) return { records: [], errors: [csv.error], warnings, format };
    rawItems = csv.objects;
  }
  if (rawItems.length === 0) {
    return { records: [], errors: ["No student records found in the file."], warnings, format };
  }
  const existingIds = new Set(context.students.map((student) => student.uid.toLowerCase()));
  const seen = new Set<string>();
  const usedIds = new Set(existingIds);
  const records: Student[] = [];
  rawItems.forEach((item, index) => {
    const rowLabel = `Record ${index + 1}`;
    if (!item || typeof item !== "object") {
      errors.push(`${rowLabel}: expected a student object.`);
      return;
    }
    const obj = item as Record<string, unknown>;
    const csv = format === "csv" ? (obj as Record<string, string>) : null;
    const displayName = clean(
      obj.displayName ?? obj.name ?? (csv ? getField(csv, "displayName", "name") : ""),
    );
    if (!displayName) {
      errors.push(`${rowLabel}: displayName is required.`);
      return;
    }
    const providedUid = clean(obj.uid ?? obj.studentUid ?? (csv ? getField(csv, "uid", "studentUid", "studentId") : ""));
    const uid = providedUid ? providedUid.toUpperCase() : nextNumericId("SPK-IMP-", usedIds);
    const normalUid = uid.toLowerCase();
    if (seen.has(normalUid)) {
      errors.push(`${rowLabel}: duplicate student UID "${uid}" in this file.`);
      return;
    }
    seen.add(normalUid);
    usedIds.add(normalUid);
    if (existingIds.has(normalUid)) {
      warnings.push(`${rowLabel}: student UID ${uid} already exists and will be updated.`);
    }
    const centreResult = findCentre(
      context.centres,
      obj.centreId ?? (csv ? getField(csv, "centreId") : ""),
      obj.centreName ?? obj.centre ?? (csv ? getField(csv, "centreName", "centre") : ""),
    );
    if (!centreResult.centre) {
      errors.push(`${rowLabel}: ${centreResult.error}`);
      return;
    }
    const standardRaw =
      obj.currentStandard ??
      obj.standard ??
      (csv ? getField(csv, "standard", "currentStandard") : "");
    const standard = Number(standardRaw);
    if (!Number.isFinite(standard) || standard < 1 || standard > 8) {
      errors.push(`${rowLabel}: standard must be a number from 1 to 8.`);
      return;
    }
    const joinedRaw =
      obj.joinedOn ?? (csv ? getField(csv, "joinedOn", "joinDate") : "");
    const joinedOn = joinedRaw ? parseDateLike(joinedRaw) : todayInput();
    if (!joinedOn) {
      errors.push(`${rowLabel}: joinedOn must be a valid date (YYYY-MM-DD).`);
      return;
    }
    const joinedYearRaw = clean(
      obj.joinedAcademicYear ?? (csv ? getField(csv, "joinedAcademicYear", "joinedYear") : ""),
    );
    const joinedAcademicYear = joinedYearRaw || academicYearForDate(joinedOn);
    if (!isAcademicYearLabel(joinedAcademicYear)) {
      errors.push(`${rowLabel}: joinedAcademicYear must use YYYY-YY format.`);
      return;
    }
    const currentYearRaw = clean(
      obj.currentMarks && typeof obj.currentMarks === "object"
        ? (obj.currentMarks as Record<string, unknown>).academicYear
        : "",
    );
    const currentYear = isAcademicYearLabel(currentYearRaw)
      ? currentYearRaw
      : CURRENT_ACADEMIC_YEAR;
    const startedRaw = clean(
      obj.startedSchoolYear ?? (csv ? getField(csv, "startedSchoolYear") : ""),
    );
    const startedSchoolYear = startedRaw || deriveStartedSchoolYear(currentYear, Math.round(standard));

    const rawMarksObject =
      obj.currentMarks && typeof obj.currentMarks === "object"
        ? (obj.currentMarks as Record<string, unknown>)
        : {};
    const rawMarkSubjects =
      rawMarksObject.subjects && typeof rawMarksObject.subjects === "object"
        ? (rawMarksObject.subjects as Record<string, unknown>)
        : {};
    const subjects = {} as Record<SubjectId, SubjectMark | null>;
    for (const subject of SUBJECT_IDS) {
      const label = getLadder(subject).label;
      const rawSubjectKey = subject === "maths" ? "maths" : subject;
      const subjectSource = rawMarkSubjects[subject];
      let markValue: unknown =
        obj[`${rawSubjectKey}Marks`] ??
        obj[`${rawSubjectKey}Mark`] ??
        obj[`${label.toLowerCase()}Marks`];
      let remarkValue: unknown =
        obj[`${rawSubjectKey}Remark`] ?? obj[`${label.toLowerCase()}Remark`];
      let maxValue: unknown = 100;
      if (subjectSource && typeof subjectSource === "object") {
        const s = subjectSource as Record<string, unknown>;
        markValue = s.marksObtained ?? s.marks ?? markValue;
        remarkValue = s.remark ?? remarkValue;
        maxValue = s.maxMarks ?? maxValue;
      } else if (csv) {
        const prefix = subject === "maths" ? "maths" : subject;
        markValue = getField(
          csv,
          `${prefix}Marks`,
          `${prefix}Mark`,
          `${prefix}`,
          `${label}Marks`,
          `${label}Mark`,
        );
        remarkValue = getField(csv, `${prefix}Remark`, `${label}Remark`);
        maxValue = 100;
      }
      const parsed = markEntry(markValue, remarkValue, maxValue);
      if (parsed.error) {
        errors.push(`${rowLabel}: ${label} ${parsed.error}`);
        return;
      }
      subjects[subject] = parsed.mark;
    }
    const quarterValue = Number(rawMarksObject.quarter ?? 2);
    const quarter = quarterValue >= 1 && quarterValue <= 4 ? quarterValue : 2;
    const currentMarks = buildMarks(subjects, {
      academicYear: currentYear,
      quarter,
      quarterLabel:
        clean(rawMarksObject.quarterLabel) || `Quarter ${quarter} sample report`,
      updatedOn: parseDateLike(rawMarksObject.updatedOn) || todayInput(),
    });
    const currentStatus =
      clean(obj.currentStatus ?? (csv ? getField(csv, "currentStatus", "status") : "")) ||
      `Currently in Std ${Math.round(standard)} at school and attending Project SparkL classes at ${centreResult.centre.name} during Academic year ${currentYear.replace("-", "–")}.`;
    const tests = normalizeTests(obj.tests, currentYear);
    const trackerEntries = normalizeTracker(obj.trackerEntries);
    const academicRecords = normalizeAcademicRecords(
      obj.academicRecords,
      currentYear,
      Math.round(standard),
    );
    const observations = normalizeObservations(obj.observations);
    records.push({
      uid,
      displayName,
      recordType: "imported",
      centreId: centreResult.centre.id,
      centreName: centreResult.centre.name,
      currentStandard: Math.round(standard),
      startedSchoolYear,
      joinedOn,
      joinedAcademicYear,
      currentStatus,
      currentMarks,
      tests,
      trackerEntries,
      academicRecords,
      observations,
    });
  });
  return { records, errors, warnings, format };
}

export const IMPORT_TEMPLATES: Record<ImportKind, { filename: string; csv: string; note: string }> = {
  centres: {
    filename: "centres-template.csv",
    csv: "id,name,shortName,area\nnew-centre-home,New Centre Home,New Centre,Bengaluru\n",
    note: "Required: name. Optional: id (auto-created from name if blank), shortName (defaults to first word), area (defaults to Not recorded).",
  },
  educators: {
    filename: "skill-educators-template.csv",
    csv: "educatorId,displayName,centreId,centreName,joinedOn,academicYears,subjects,currentFocus,languages,qualifications,priorExperience,background,teachingApproach,teachingMethods,studentUids\n,Meera Krishnan,snehghar,Snehghar Home,2026-06-01,2025-26;2024-25,Kannada;Maths,Early literacy support,Kannada;English,B.Ed.,Two years tutoring,Imported profile,Guided practice,Story maps;Echo reading,\n",
    note: "Required: displayName and a matching centreId or centreName. Optional: educatorId (auto-generated if blank), joinedOn, academicYears (semicolon-separated), subjects (Kannada; Maths; English), currentFocus, languages, qualifications, priorExperience, background, teachingApproach, teachingMethods, studentUids (semicolon-separated). Import centres first if new.",
  },
  students: {
    filename: "students-template.csv",
    csv: "uid,displayName,centreId,centreName,standard,joinedOn,joinedAcademicYear,startedSchoolYear,currentStatus,kannadaMarks,mathsMarks,englishMarks,kannadaRemark,mathsRemark,englishRemark\nSPK-IMP-101,Asha Rao,snehghar,Snehghar Home,4,2025-06-05,2025-26,2022-23,,88,91,79,Reads Kannada sentences clearly.,Recalls tables quickly.,Reads short English passages.\n",
    note: "Required: displayName, standard (1–8), and a matching centreId or centreName. Optional: uid (auto-generated if blank), joinedOn, joinedAcademicYear, startedSchoolYear, currentStatus and subject marks/remarks. JSON imports can also include tests, trackerEntries, academicRecords and observations. Import centres first if new.",
  },
};
