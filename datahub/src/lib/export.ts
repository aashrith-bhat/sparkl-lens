import { CENTRE_BY_ID, CENTRES } from "../data/centres";
import type { Child, Database, Educator } from "../types";
import { tenureLabel } from "./format";

function downloadFile(filename: string, content: string, mime: string): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function csvCell(value: string | number | boolean | null | undefined): string {
  if (value === null || value === undefined) return "";
  const text = String(value);
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

function buildCsv(rows: Array<Record<string, string | number | boolean | null | undefined>>): string {
  if (!rows.length) return "";
  const headers = Object.keys(rows[0]);
  const lines = [headers.join(",")];
  for (const row of rows) {
    lines.push(headers.map((header) => csvCell(row[header])).join(","));
  }
  return `\uFEFF${lines.join("\r\n")}`;
}

function safeDate(): string {
  return new Date().toISOString().slice(0, 10);
}

export function exportChildrenCsv(children: Child[]): void {
  const rows = children.map((child) => ({
    code: child.code,
    name: child.name,
    gender: child.gender,
    date_of_birth: child.dateOfBirth,
    standard: child.standard,
    centre: CENTRE_BY_ID[child.centreId]?.name ?? child.centreId,
    school: child.school,
    joined_on: child.joinedOn,
    home_language: child.homeLanguage,
    guardian_name: child.guardianName,
    guardian_relation: child.guardianRelation,
    guardian_phone: child.guardianPhone,
    area: child.addressArea,
    status: child.status,
    notes: child.notes,
    demo_record: child.isDemo,
    last_updated: child.updatedAt,
  }));
  downloadFile(`sparkl-children-${safeDate()}.csv`, buildCsv(rows), "text/csv;charset=utf-8");
}

export function exportEducatorsCsv(educators: Educator[]): void {
  const rows = educators.map((educator) => ({
    code: educator.code,
    name: educator.name,
    role: educator.role,
    centres: educator.centreIds.map((id) => CENTRE_BY_ID[id]?.shortName ?? id).join("; "),
    joined_on: educator.joinedOn,
    tenure: tenureLabel(educator.joinedOn),
    status: educator.status,
    qualification: educator.qualification,
    languages: educator.languages.join("; "),
    subjects_taught: Array.from(new Set(educator.teaching.map((entry) => entry.subject))).join("; "),
    levels_taught: Array.from(
      new Set(educator.teaching.flatMap((entry) => entry.levels)),
    ).join("; "),
    teaching_focus: educator.teaching.map((entry) => `${entry.subject}: ${entry.focus}`).join(" | "),
    phone: educator.phone,
    email: educator.email,
    demo_record: educator.isDemo,
    last_updated: educator.updatedAt,
  }));
  downloadFile(`sparkl-educators-${safeDate()}.csv`, buildCsv(rows), "text/csv;charset=utf-8");
}

export function exportCentresCsv(): void {
  const rows = CENTRES.map((centre) => ({
    centre: centre.name,
    partner: centre.partner,
    collaborated_since: centre.collaborationSince,
    area: centre.area,
    school: centre.school,
    address: centre.address,
    focus: centre.focus,
    source: centre.sourceUrl,
  }));
  downloadFile(`sparkl-centres-${safeDate()}.csv`, buildCsv(rows), "text/csv;charset=utf-8");
}

export function exportJson(db: Database): void {
  const payload = {
    product: "SparkL DataHub",
    exportedAt: new Date().toISOString(),
    note: "Fictional demo records unless edited by the NGO.",
    data: db,
  };
  downloadFile(
    `sparkl-datahub-backup-${safeDate()}.json`,
    JSON.stringify(payload, null, 2),
    "application/json",
  );
}
