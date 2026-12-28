import { useMemo, useState, type ChangeEvent } from "react";
import type { CentreInfo, Educator, Student } from "../types";
import {
  IMPORT_TEMPLATES,
  parseCentreImport,
  parseEducatorImport,
  parseStudentImport,
  type ImportContext,
  type ImportFormat,
  type ImportKind,
} from "../lib/dataImport";
import { useAllEducators } from "../lib/educatorStore";
import {
  clearImportedCategory,
  getImportedCentres,
  getImportedEducators,
  getImportedStudents,
  upsertImportedCentres,
  upsertImportedEducators,
  upsertImportedStudents,
  useImportVersion,
} from "../lib/importStore";
import { useAcademicYears, useAllCentres, useAllStudents } from "../lib/dataStore";
import { plural } from "../lib/format";
import { Icon } from "../components/Icon";
import { PageHeader } from "../components/ui";

interface CategoryState {
  fileName: string;
  result: {
    format: ImportFormat;
    records: unknown[];
    errors: string[];
    warnings: string[];
  } | null;
  readError: string;
  status: string;
}

const EMPTY_STATE: Record<ImportKind, CategoryState> = {
  centres: { fileName: "", result: null, readError: "", status: "" },
  educators: { fileName: "", result: null, readError: "", status: "" },
  students: { fileName: "", result: null, readError: "", status: "" },
};

const KIND_COPY: Record<
  ImportKind,
  { title: string; label: string; kicker: string; description: string }
> = {
  centres: {
    title: "Centres",
    label: "centres",
    kicker: "Import · Centres",
    description:
      "Add or update partner homes. Each centre needs a name; id, short name and area are optional.",
  },
  educators: {
    title: "Skill Educators",
    label: "skill educators",
    kicker: "Import · Skill Educators",
    description:
      "Add or update Skill Educators. Each record needs a display name and a matching centre. New centres should be imported first.",
  },
  students: {
    title: "Students",
    label: "students",
    kicker: "Import · Students",
    description:
      "Add or update student records. Each record needs a display name, standard (1–8) and a matching centre. New centres should be imported first.",
  },
};

function importedCount(kind: ImportKind): number {
  if (kind === "students") return getImportedStudents().length;
  if (kind === "educators") return getImportedEducators().length;
  return getImportedCentres().length;
}

function previewLabel(kind: ImportKind, record: unknown): string {
  if (kind === "centres") {
    const centre = record as CentreInfo;
    return `${centre.name} (${centre.id}) · ${centre.area}`;
  }
  if (kind === "educators") {
    const educator = record as Educator;
    const subjects = educator.subjectIds
      .map((subject) => subject.charAt(0).toUpperCase() + subject.slice(1))
      .join(", ");
    return `${educator.displayName} (${educator.educatorId}) · ${educator.centreName} · ${subjects || "subjects not recorded"}`;
  }
  const student = record as Student;
  return `${student.displayName} (${student.uid}) · ${student.centreName} · Std ${student.currentStandard}`;
}

export function ImportPage() {
  const students = useAllStudents();
  const educators = useAllEducators();
  const centres = useAllCentres();
  const academicYears = useAcademicYears();
  const importVersion = useImportVersion();
  const [states, setStates] = useState<Record<ImportKind, CategoryState>>(EMPTY_STATE);

  const context = useMemo<ImportContext>(
    () => ({ students, educators, centres, academicYears }),
    [students, educators, centres, academicYears],
  );

  const updateState = (kind: ImportKind, patch: Partial<CategoryState>) => {
    setStates((current) => ({ ...current, [kind]: { ...current[kind], ...patch } }));
  };

  const handleFile = async (kind: ImportKind, event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    updateState(kind, { fileName: file.name, result: null, readError: "", status: "" });
    let text = "";
    try {
      text = await file.text();
    } catch {
      updateState(kind, { readError: "Could not read that file. Choose another file and try again." });
      return;
    }
    if (!text.trim()) {
      updateState(kind, { readError: "The selected file is empty." });
      return;
    }
    let result;
    if (kind === "centres") result = parseCentreImport(text);
    else if (kind === "educators") result = parseEducatorImport(text, context);
    else result = parseStudentImport(text, context);
    updateState(kind, {
      result: {
        format: result.format,
        records: result.records,
        errors: result.errors,
        warnings: result.warnings,
      },
      readError: "",
      status: "",
    });
  };

  const handleImport = (kind: ImportKind) => {
    const state = states[kind];
    if (!state.result || state.result.errors.length || state.result.records.length === 0) return;
    const records = state.result.records;
    let outcome: { added: number; updated: number };
    if (kind === "centres") {
      outcome = upsertImportedCentres(records as CentreInfo[]);
    } else if (kind === "educators") {
      outcome = upsertImportedEducators(records as Educator[]);
    } else {
      outcome = upsertImportedStudents(records as Student[]);
    }
    const total = outcome.added + outcome.updated;
    updateState(kind, {
      fileName: "",
      result: null,
      readError: "",
      status: `Imported ${plural(total, KIND_COPY[kind].label.replace(/s$/, ""), KIND_COPY[kind].label)}: ${outcome.added} added, ${outcome.updated} updated. Saved in this browser only.`,
    });
  };

  const handleClear = (kind: ImportKind) => {
    const count = importedCount(kind);
    if (!count) return;
    if (
      !window.confirm(
        `Remove all ${count} imported ${KIND_COPY[kind].label} from this browser? Built-in records are not removed.`,
      )
    ) {
      return;
    }
    clearImportedCategory(kind);
    updateState(kind, {
      fileName: "",
      result: null,
      readError: "",
      status: `Cleared imported ${KIND_COPY[kind].label}. Built-in records remain.`,
    });
  };

  const categories: ImportKind[] = ["students", "educators", "centres"];

  return (
    <>
      <PageHeader
        eyebrow="Authorised head · Local data import"
        title="Import data"
        subline="Import records for students, Skill Educators and centres from CSV or JSON files. Imported records are saved in this browser only and appear alongside built-in records across the app."
        actions={
          <a className="btn" href="#/students">
            <Icon name="arrow-left" size={14} /> Back to student directory
          </a>
        }
      />

      <div className="role-callout" role="note">
        <span className="badge">Authorised head only</span>
        <span>
          Imported records stay in this browser’s local storage; nothing is uploaded to a server.
          Records are matched by Centre ID, Student UID or Skill Educator ID, so importing an
          existing ID updates that imported record. Use CSV templates below or JSON arrays (or a
          JSON object containing <code>students</code>, <code>educators</code> or{" "}
          <code>centres</code>). Import centres before importing students or Skill Educators that
          reference a new centre.
        </span>
      </div>

      <div className="import-stack">
        {categories.map((kind) => {
          const copy = KIND_COPY[kind];
          const state = states[kind];
          const template = IMPORT_TEMPLATES[kind];
          const count = importedCount(kind);
          const result = state.result;
          const canImport = Boolean(
            result && result.errors.length === 0 && result.records.length > 0,
          );
          const errorList = result?.errors.slice(0, 20) ?? [];
          void importVersion;
          return (
            <section
              key={kind}
              className="panel import-card"
              aria-labelledby={`import-${kind}-title`}
            >
              <div className="import-card-head">
                <div>
                  <p className="section-kicker">{copy.kicker}</p>
                  <h2 id={`import-${kind}-title`}>{copy.title}</h2>
                  <p className="section-sub">{copy.description}</p>
                </div>
                <span className="year-count">
                  {count ? `${count} imported in this browser` : "No imported records"}
                </span>
              </div>

              <div className="import-actions">
                <label className="btn btn-primary import-file-button">
                  <Icon name="upload" size={14} /> Choose CSV or JSON file
                  <input
                    type="file"
                    className="sr-only"
                    accept=".csv,.json,text/csv,application/json"
                    onChange={(event) => void handleFile(kind, event)}
                    aria-label={`Import ${copy.title} file`}
                  />
                </label>
                <a
                  className="btn"
                  href={`data:text/csv;charset=utf-8,${encodeURIComponent(template.csv)}`}
                  download={template.filename}
                >
                  <Icon name="download" size={14} /> Download CSV template
                </a>
                {count > 0 ? (
                  <button
                    type="button"
                    className="btn btn-ghost import-clear-button"
                    onClick={() => handleClear(kind)}
                  >
                    Clear imported {copy.label}
                  </button>
                ) : null}
                {state.fileName ? (
                  <span className="import-file-name">
                    <Icon name="book" size={13} /> {state.fileName}
                  </span>
                ) : null}
              </div>

              <p className="import-format-note">{template.note}</p>

              {state.readError ? (
                <p className="form-error" role="alert">
                  {state.readError}
                </p>
              ) : null}

              {state.status ? (
                <p className="form-success" role="status">
                  <Icon name="check" size={14} /> {state.status}
                </p>
              ) : null}

              {result ? (
                <div className="import-preview" aria-live="polite">
                  <div className="import-preview-head">
                    <strong>
                      Preview · {result.format.toUpperCase()} · {plural(result.records.length, "valid record")}
                    </strong>
                    {result.errors.length ? (
                      <span className="import-pill import-pill--error">
                        {plural(result.errors.length, "error")} — fix before importing
                      </span>
                    ) : (
                      <span className="import-pill import-pill--ok">Ready to import</span>
                    )}
                  </div>

                  {result.warnings.length ? (
                    <ul className="import-warning-list">
                      {result.warnings.slice(0, 8).map((warning) => (
                        <li key={warning}>{warning}</li>
                      ))}
                      {result.warnings.length > 8 ? (
                        <li>…and {result.warnings.length - 8} more warnings.</li>
                      ) : null}
                    </ul>
                  ) : null}

                  {errorList.length ? (
                    <ul className="import-error-list" role="alert">
                      {errorList.map((error) => (
                        <li key={error}>{error}</li>
                      ))}
                      {result.errors.length > errorList.length ? (
                        <li>…and {result.errors.length - errorList.length} more errors.</li>
                      ) : null}
                    </ul>
                  ) : null}

                  {result.records.length ? (
                    <ul className="import-record-preview">
                      {result.records.slice(0, 6).map((record, index) => (
                        <li key={index}>{previewLabel(kind, record)}</li>
                      ))}
                      {result.records.length > 6 ? (
                        <li>…and {result.records.length - 6} more records.</li>
                      ) : null}
                    </ul>
                  ) : null}

                  <div className="import-preview-actions">
                    <button
                      type="button"
                      className="btn btn-primary"
                      disabled={!canImport}
                      onClick={() => handleImport(kind)}
                    >
                      <Icon name="upload" size={14} /> Import {plural(result.records.length, copy.label.replace(/s$/, ""), copy.label)}
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost"
                      onClick={() =>
                        updateState(kind, {
                          fileName: "",
                          result: null,
                          readError: "",
                          status: "",
                        })
                      }
                    >
                      Cancel preview
                    </button>
                  </div>
                </div>
              ) : null}
            </section>
          );
        })}
      </div>
    </>
  );
}
