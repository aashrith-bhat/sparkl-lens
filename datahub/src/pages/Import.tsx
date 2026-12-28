import { useMemo, useRef, useState, type ChangeEvent } from "react";
import type { ImportChange, ImportPreview, ImportWarning } from "../types";
import { useAllCentres, useDefaultAcademicYear, useImportLog } from "../lib/dataStore";
import { useRoleSession } from "../lib/role";
import { apiRequest } from "../lib/api";
import { refreshBackendData } from "../lib/backendStore";
import { Icon } from "../components/Icon";
import { PageHeader } from "../components/ui";

type SheetImportKind = "children-details" | "quarter-report";

interface SheetState {
  fileName: string;
  loading: boolean;
  preview: ImportPreview | null;
  error: string;
  applying: boolean;
  applied: boolean;
}

const EMPTY_KIND_STATE: SheetState = {
  fileName: "",
  loading: false,
  preview: null,
  error: "",
  applying: false,
  applied: false,
};

const INITIAL_STATES: Record<SheetImportKind, SheetState> = {
  "children-details": { ...EMPTY_KIND_STATE },
  "quarter-report": { ...EMPTY_KIND_STATE },
};

const KIND_COPY: Record<
  SheetImportKind,
  {
    title: string;
    kicker: string;
    description: string;
    button: string;
  }
> = {
  "children-details": {
    title: "Children Details workbook",
    kicker: "Workbook import · Student roster & sections",
    description:
      "Upload the centre’s Children Details .xlsx (All Children + Sections sheets). This replaces the centre’s student roster with the workbook’s rows, including UID, name, date of birth, gender, date enrolled, exit date, centre, Actual Grade, baseline Skill Grade & Stage and subject sections with Skill Educators. Mother Tongue is not copied into the app.",
    button: "Replace centre roster",
  },
  "quarter-report": {
    title: "Quarterly Academic Report workbook",
    kicker: "Workbook import · Kannada / Math / English",
    description:
      "Upload a 1st, 2nd, 3rd or 4th Quarter Academic Report .xlsx. It reads the Kannada, Math and English sheets and saves Actual Grade, Start Skill Grade & Stage, Tested Skill Grade & Stage, Performance % (or Absent), full multiline remarks and each student’s section/Skill Educator.",
    button: "Import quarterly report",
  },
};

const SUMMARY_LABELS: Record<string, string> = {
  incomingStudents: "Students in workbook",
  incomingSections: "Sections",
  incomingEducators: "Skill Educators",
  added: "Added",
  updated: "Updated",
  unchanged: "Unchanged",
  removed: "Removed from roster",
  sectionsAdded: "Sections created/updated",
  sectionsRemoved: "Sections removed",
  fieldChanges: "Field changes",
  drastic: "Drastic flags",
  warnings: "Warnings/notes",
  students: "Students matched",
  subjects: "Subjects",
  rows: "Subject rows",
  absent: "Absent rows",
};

function summaryValue(value: unknown): string {
  if (typeof value === "number") return String(value);
  if (typeof value === "string") return value;
  if (typeof value === "boolean") return value ? "Yes" : "No";
  return "—";
}

function warningText(warning: ImportWarning | string): string {
  if (typeof warning === "string") return warning;
  const prefix = warning.entity ? `${warning.entity}: ` : "";
  return `${prefix}${warning.message}`;
}

function warningLevel(warning: ImportWarning | string): string {
  if (typeof warning === "string") return "warning";
  return warning.level || "warning";
}

function changeValue(value: unknown): string {
  if (value === null || value === undefined || value === "") return "Not recorded";
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}

async function fileToBase64(file: File): Promise<string> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  let binary = "";
  const chunkSize = 0x8000;
  for (let index = 0; index < bytes.length; index += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(index, index + chunkSize));
  }
  return btoa(binary);
}

function formatImportTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function ImportPage() {
  const roleSession = useRoleSession();
  const defaultYear = useDefaultAcademicYear();
  const centres = useAllCentres();
  const importLog = useImportLog();
  const token = roleSession.session?.token ?? "";
  const [academicYear, setAcademicYear] = useState(defaultYear);
  const [quarter, setQuarter] = useState("auto");
  const [centreId, setCentreId] = useState("auto");
  const [states, setStates] = useState<Record<SheetImportKind, SheetState>>(INITIAL_STATES);
  const requestIds = useRef<Record<SheetImportKind, number>>({
    "children-details": 0,
    "quarter-report": 0,
  });
  const stagedFiles = useRef<Record<SheetImportKind, File | null>>({
    "children-details": null,
    "quarter-report": null,
  });

  const yearValid = /^\d{4}-\d{2}$/.test(academicYear.trim());

  const updateState = (kind: SheetImportKind, patch: Partial<SheetState>) => {
    setStates((current) => ({ ...current, [kind]: { ...current[kind], ...patch } }));
  };

  const resetPreviews = () => {
    requestIds.current["children-details"] += 1;
    requestIds.current["quarter-report"] += 1;
    stagedFiles.current["children-details"] = null;
    stagedFiles.current["quarter-report"] = null;
    setStates({
      "children-details": { ...EMPTY_KIND_STATE },
      "quarter-report": { ...EMPTY_KIND_STATE },
    });
  };

  const handleFile = async (kind: SheetImportKind, event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const requestId = Date.now() + Math.random();
    requestIds.current[kind] = requestId;
    updateState(kind, {
      fileName: file.name,
      loading: true,
      preview: null,
      error: "",
      applying: false,
      applied: false,
    });
    if (!/\.(xlsx|xlsm)$/i.test(file.name)) {
      updateState(kind, {
        loading: false,
        error: "Choose an Excel workbook ending in .xlsx (or .xlsm). Legacy .xls files are not supported.",
      });
      return;
    }
    if (!yearValid) {
      updateState(kind, {
        loading: false,
        error: "Enter the academic year in the form 2026-27 before choosing a workbook.",
      });
      return;
    }
    try {
      const fileBase64 = await fileToBase64(file);
      const body: Record<string, unknown> = {
        kind,
        filename: file.name,
        academicYear: academicYear.trim(),
        fileBase64,
      };
      if (kind === "quarter-report") {
        body.quarter = quarter === "auto" ? null : Number(quarter);
        body.centreId = centreId === "auto" ? null : centreId;
      }
      const preview = await apiRequest<ImportPreview>("/import/preview", {
        method: "POST",
        token,
        body,
      });
      if (requestIds.current[kind] !== requestId) return;
      updateState(kind, { loading: false, preview, error: "" });
    } catch (error) {
      if (requestIds.current[kind] !== requestId) return;
      updateState(kind, {
        loading: false,
        error:
          error instanceof Error
            ? error.message
            : "Could not preview that workbook. Check the file and try again.",
      });
    }
  };

  const handleApply = async (kind: SheetImportKind) => {
    const state = states[kind];
    if (!state.preview?.ok || !state.fileName || state.applying || state.applied) return;
    if (state.preview.assessment?.level === "drastic") {
      const confirmed = window.confirm(
        "This preview contains drastic changes or discrepancies. Apply it anyway?\n\nValues will be stored exactly as supplied in the workbook; nothing is silently corrected.",
      );
      if (!confirmed) return;
    }
    updateState(kind, { applying: true, error: "" });
    try {
      // Re-read the chosen file from the input is not possible after reset, so
      // store staged file bytes on the state via a module-level map below.
      const file = stagedFiles.current[kind];
      if (!file) {
        updateState(kind, {
          applying: false,
          error: "Choose the workbook again before importing.",
        });
        return;
      }
      const fileBase64 = await fileToBase64(file);
      const body: Record<string, unknown> = {
        kind,
        filename: file.name,
        academicYear: academicYear.trim(),
        fileBase64,
      };
      if (kind === "quarter-report") {
        body.quarter = quarter === "auto" ? null : Number(quarter);
        body.centreId = centreId === "auto" ? null : centreId;
      }
      const applied = await apiRequest<ImportPreview>("/import/apply", {
        method: "POST",
        token,
        body,
      });
      if (!applied.ok) {
        updateState(kind, {
          applying: false,
          preview: applied,
          error: applied.assessment?.summary || "The workbook could not be imported.",
        });
        return;
      }
      await refreshBackendData();
      updateState(kind, {
        applying: false,
        preview: applied,
        applied: true,
        error: "",
      });
    } catch (error) {
      updateState(kind, {
        applying: false,
        error:
          error instanceof Error
            ? error.message
            : "The workbook could not be imported. Nothing was changed.",
      });
    }
  };

  const handleFileWithStage = (kind: SheetImportKind, event: ChangeEvent<HTMLInputElement>) => {
    stagedFiles.current[kind] = event.target.files?.[0] ?? null;
    void handleFile(kind, event);
  };

  const logRows = useMemo(() => importLog.slice(0, 15), [importLog]);

  return (
    <>
      <PageHeader
        eyebrow="Authorised head · Private workbook import"
        title="Import NGO workbooks"
        subline="Upload the NGO Children Details and Quarterly Academic Report workbooks. Every upload is previewed first with a clear change summary, then stored on the private local backend only after you confirm."
        actions={
          <a className="btn" href="#/students">
            <Icon name="arrow-left" size={14} /> Back to student directory
          </a>
        }
      />

      <div className="role-callout import-private-callout" role="note">
        <span className="badge">Authorised head only · Private backend</span>
        <span>
          Real child records are stored server-side in <code>datahub/server/data/sparkl.sqlite</code>{" "}
          and are never written into the public app bundle or browser storage. Report values and
          remarks are kept exactly as supplied. Discrepancies are shown below for the uploader to
          check; the importer never silently fixes them.{" "}
          <strong>Mother Tongue is deliberately not stored.</strong>
        </span>
      </div>

      <section className="panel import-config-panel" aria-labelledby="import-config-title">
        <div className="section-head">
          <div>
            <p className="section-kicker">Import context</p>
            <h2 id="import-config-title">Academic year &amp; report options</h2>
            <p className="section-sub">
              Check these before choosing a workbook. Preview results reset when you change them.
            </p>
          </div>
        </div>
        <div className="import-config-grid">
          <label className="field">
            <span>Academic year</span>
            <input
              className="input"
              value={academicYear}
              onChange={(event) => {
                setAcademicYear(event.target.value);
                resetPreviews();
              }}
              placeholder="2026-27"
              aria-label="Academic year for the workbook"
            />
            <small className={yearValid ? "import-field-note" : "import-field-note import-field-note--error"}>
              Use the form 2026-27. The supplied filenames do not state the academic year.
            </small>
          </label>
          <label className="field">
            <span>Quarter for a Quarterly Academic Report</span>
            <select
              className="select"
              value={quarter}
              onChange={(event) => {
                setQuarter(event.target.value);
                resetPreviews();
              }}
              aria-label="Quarter for the report workbook"
            >
              <option value="auto">Auto-detect from filename</option>
              <option value="1">1st Quarter</option>
              <option value="2">2nd Quarter</option>
              <option value="3">3rd Quarter</option>
              <option value="4">4th Quarter</option>
            </select>
            <small className="import-field-note">
              Quarter is read from filenames like “2nd Quarter Academic Report”.
            </small>
          </label>
          <label className="field">
            <span>Centre for a Quarterly Academic Report</span>
            <select
              className="select"
              value={centreId}
              onChange={(event) => {
                setCentreId(event.target.value);
                resetPreviews();
              }}
              aria-label="Centre for the report workbook"
            >
              <option value="auto">Auto-detect from filename</option>
              {centres.map((centre) => (
                <option key={centre.id} value={centre.id}>
                  {centre.shortName}
                </option>
              ))}
            </select>
            <small className="import-field-note">
              Children Details reads the centre from the All Children sheet.
            </small>
          </label>
        </div>
      </section>

      <div className="import-stack">
        {(Object.keys(KIND_COPY) as SheetImportKind[]).map((kind) => {
          const copy = KIND_COPY[kind];
          const state = states[kind];
          const preview = state.preview;
          const assessment = preview?.assessment;
          const assessmentLevel = assessment?.level ?? (preview?.ok === false ? "error" : "good");
          const canApply = Boolean(preview?.ok && state.fileName && !state.applied && yearValid);
          const summaryEntries = Object.entries(preview?.summary ?? {}).filter(
            ([key, value]) =>
              key !== "centre" &&
              key !== "academicYear" &&
              key !== "quarter" &&
              (typeof value === "number" || typeof value === "string") &&
              SUMMARY_LABELS[key],
          );
          const changes = preview?.changes ?? [];
          const warnings = preview?.warnings ?? [];
          const errors = preview?.errors ?? [];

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
                  {state.applied ? "Imported" : state.fileName ? "Preview" : "No file chosen"}
                </span>
              </div>

              <div className="import-actions">
                <label className="btn btn-primary import-file-button">
                  <Icon name="upload" size={14} /> Choose Excel workbook (.xlsx)
                  <input
                    type="file"
                    className="sr-only"
                    accept=".xlsx,.xlsm,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                    onChange={(event) => handleFileWithStage(kind, event)}
                    aria-label={`Choose ${copy.title}`}
                  />
                </label>
                {state.fileName ? (
                  <span className="import-file-name">
                    <Icon name="book" size={13} /> {state.fileName}
                  </span>
                ) : null}
                {state.loading ? <span className="import-loading">Reading workbook…</span> : null}
              </div>

              {state.error ? (
                <p className="form-error" role="alert">
                  <Icon name="alert" size={14} /> {state.error}
                </p>
              ) : null}

              {state.applied ? (
                <p className="form-success" role="status">
                  <Icon name="check" size={14} /> Imported to the private backend. Student profiles,
                  centre sections, Skill Educators and quarterly reports now reflect this workbook.
                </p>
              ) : null}

              {preview ? (
                <div className="import-preview" aria-live="polite">
                  <div className={`import-assessment import-assessment--${assessmentLevel}`}>
                    <span className="import-assessment-mark" aria-hidden="true">
                      <Icon
                        name={
                          assessmentLevel === "good"
                            ? "check"
                            : assessmentLevel === "error"
                              ? "alert"
                              : "alert"
                        }
                        size={18}
                      />
                    </span>
                    <div className="import-assessment-copy">
                      <strong>
                        {assessmentLevel === "good"
                          ? "Preview looks consistent"
                          : assessmentLevel === "drastic"
                            ? "Large change or discrepancy detected"
                            : assessmentLevel === "attention"
                              ? "Preview needs a quick check"
                              : "Workbook could not be imported"}
                      </strong>
                      <p>
                        {assessment?.summary ||
                          (preview.ok
                            ? "Review the summary and changes below before importing."
                            : "Fix the errors listed below and upload the workbook again.")}
                      </p>
                    </div>
                    <span className={`import-pill import-pill--${assessmentLevel}`}>
                      {assessmentLevel === "good"
                        ? "Looks good"
                        : assessmentLevel === "drastic"
                          ? "Drastic — review"
                          : assessmentLevel === "attention"
                            ? "Check"
                            : "Blocked"}
                    </span>
                  </div>

                  {summaryEntries.length ? (
                    <div className="import-summary-grid">
                      {summaryEntries.map(([key, value]) => (
                        <div className="import-summary-tile" key={key}>
                          <span>{SUMMARY_LABELS[key]}</span>
                          <strong>{summaryValue(value)}</strong>
                        </div>
                      ))}
                    </div>
                  ) : null}

                  {errors.length ? (
                    <div className="import-block">
                      <h3>Errors — fix these before importing</h3>
                      <ul className="import-error-list" role="alert">
                        {errors.map((error, index) => (
                          <li key={`${index}-${error}`}>{error}</li>
                        ))}
                      </ul>
                    </div>
                  ) : null}

                  {warnings.length ? (
                    <div className="import-block">
                      <h3>
                        Notes &amp; discrepancies to check{" "}
                        <span className="import-count">{warnings.length}</span>
                      </h3>
                      <p className="import-block-note">
                        These are reported for your attention. The workbook values are never
                        changed by the importer.
                      </p>
                      <ul className="import-warning-list">
                        {warnings.map((warning, index) => (
                          <li
                            className={`import-warning import-warning--${warningLevel(warning)}`}
                            key={`${index}-${warningText(warning)}`}
                          >
                            <span className="import-item-badge">
                              {warningLevel(warning) === "info"
                                ? "Info"
                                : warningLevel(warning) === "drastic"
                                  ? "Drastic"
                                  : "Check"}
                            </span>
                            <span>{warningText(warning)}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}

                  {changes.length ? (
                    <div className="import-block">
                      <h3>
                        What this import will change{" "}
                        <span className="import-count">{changes.length}</span>
                      </h3>
                      <ul className="import-change-list">
                        {changes.map((change: ImportChange, index: number) => (
                          <li
                            className={`import-change import-change--${change.level}`}
                            key={`${index}-${change.entity}-${change.message}`}
                          >
                            <span className="import-item-badge">
                              {change.level === "drastic"
                                ? "Drastic"
                                : change.level === "warning"
                                  ? "Changed"
                                  : "New"}
                            </span>
                            <div>
                              <strong>{change.entity}</strong>
                              <p>{change.message}</p>
                              {change.before !== undefined || change.after !== undefined ? (
                                <p className="import-change-values">
                                  <span>{changeValue(change.before)}</span>
                                  <Icon name="arrow-right" size={12} />
                                  <span>{changeValue(change.after)}</span>
                                </p>
                              ) : null}
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : preview.ok && !errors.length ? (
                    <p className="import-no-changes">
                      <Icon name="check" size={14} /> No record values will change — this workbook
                      matches what is already stored for this centre/academic year.
                    </p>
                  ) : null}

                  {preview.ok ? (
                    <div className="import-preview-actions">
                      <button
                        type="button"
                        className={`btn ${assessmentLevel === "drastic" ? "btn-danger" : "btn-primary"}`}
                        disabled={!canApply || state.applying}
                        onClick={() => void handleApply(kind)}
                      >
                        <Icon name="upload" size={14} />{" "}
                        {state.applying
                          ? "Importing to private backend…"
                          : state.applied
                            ? "Imported"
                            : copy.button}
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost"
                        disabled={state.applying}
                        onClick={() => {
                          stagedFiles.current[kind] = null;
                          requestIds.current[kind] += 1;
                          updateState(kind, { ...EMPTY_KIND_STATE });
                        }}
                      >
                        Clear preview
                      </button>
                      {assessmentLevel !== "good" && !state.applied ? (
                        <span className="import-apply-note">
                          {assessmentLevel === "drastic"
                            ? "You will be asked to confirm the drastic flags before importing."
                            : "Check the notes above; values will be stored exactly as supplied."}
                        </span>
                      ) : null}
                    </div>
                  ) : null}

                  {preview.centre || preview.academicYear || preview.quarter ? (
                    <p className="import-preview-context">
                      {preview.centre?.name ? `Centre: ${preview.centre.name}` : null}
                      {preview.academicYear ? ` · Academic year: ${preview.academicYear}` : null}
                      {preview.quarter ? ` · Quarter ${preview.quarter}` : null}
                      {preview.filename ? ` · File: ${preview.filename}` : null}
                    </p>
                  ) : null}
                </div>
              ) : null}
            </section>
          );
        })}
      </div>

      <section className="panel import-history-panel" aria-labelledby="import-history-title">
        <div className="section-head">
          <div>
            <p className="section-kicker">Audit trail</p>
            <h2 id="import-history-title">Recent imports</h2>
            <p className="section-sub">
              Each successful workbook import is recorded on the private backend with its filename,
              centre, academic year and quarter.
            </p>
          </div>
          <span className="year-count">{logRows.length} recent</span>
        </div>
        {logRows.length === 0 ? (
          <div className="task3-empty">
            <span className="empty-mark">
              <Icon name="calendar" size={20} />
            </span>
            <div>
              <h3>No workbook imports yet</h3>
              <p>
                Successful imports will appear here. Previewing a workbook does not create an import
                log entry.
              </p>
            </div>
          </div>
        ) : (
          <div className="table-scroll">
            <table className="student-table import-history-table">
              <thead>
                <tr>
                  <th scope="col">Imported</th>
                  <th scope="col">Workbook</th>
                  <th scope="col">File</th>
                  <th scope="col">Academic year</th>
                  <th scope="col">Quarter</th>
                  <th scope="col">Summary</th>
                </tr>
              </thead>
              <tbody>
                {logRows.map((entry) => (
                  <tr key={entry.id}>
                    <td className="nowrap">{formatImportTime(entry.imported_at)}</td>
                    <td>
                      <span className="cell-main">
                        {entry.kind === "children-details"
                          ? "Children Details"
                          : "Quarterly Academic Report"}
                      </span>
                    </td>
                    <td>
                      <span className="cell-main">{entry.filename}</span>
                    </td>
                    <td className="nowrap">{entry.academic_year || "—"}</td>
                    <td className="nowrap">{entry.quarter ? `Q${entry.quarter}` : "—"}</td>
                    <td>
                      <span className="cell-sub">
                        {Object.entries(entry.summary ?? {})
                          .filter(([key]) =>
                            ["incomingStudents", "rows", "absent", "added", "updated", "removed"].includes(key),
                          )
                          .map(([key, value]) => `${SUMMARY_LABELS[key] ?? key}: ${summaryValue(value)}`)
                          .join(" · ") || "Imported"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
