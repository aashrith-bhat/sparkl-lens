import { useState } from "react";
import {
  PROFILE_ASSUMPTIONS,
  SUBJECT_IDS,
  getLadder,
} from "../data/students";
import {
  centreSnapshot,
  latestYearForCentre,
  standardForYear,
  standardBreakdown,
  snapshotStudentsForYear,
} from "../lib/centres";
import { useAllEducators } from "../lib/educatorStore";
import {
  useAcademicYears,
  useAllCentres,
  useAllReports,
  useAllStudents,
  useDefaultAcademicYear,
} from "../lib/dataStore";
import { actualGradeOf, latestReportQuarter } from "../lib/reports";
import { formatAcademicYear, formatDate, plural } from "../lib/format";
import { safeFromPath, useHashRoute, withFrom } from "../lib/router";
import { useRoleSession } from "../lib/role";
import { Icon } from "../components/Icon";
import { Avatar, PageHeader } from "../components/ui";
import { CentreGallerySection } from "../components/CentreGallerySection";
import { CentreReportsSection, CentreSectionsSection } from "../components/CentreReportSections";

function scrollToSection(id: string): void {
  const target = document.getElementById(id);
  if (!target) return;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
}

const CENTRE_JUMPS: Array<{ id: string; label: string }> = [
  { id: "centre-overview", label: "Overview" },
  { id: "centre-sections", label: "Sections" },
  { id: "centre-reports", label: "Quarterly reports" },
  { id: "centre-students", label: "Students" },
  { id: "centre-educators", label: "Skill Educators" },
  { id: "centre-gallery", label: "Gallery" },
];

function YearSelect({
  centreName,
  value,
  years,
  onChange,
}: {
  centreName: string;
  value: string;
  years: string[];
  onChange: (next: string) => void;
}) {
  return (
    <label className="centre-year-field centre-year-field--inline">
      <span className="field-label">Academic year</span>
      <select
        className="select"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-label={`Academic year for ${centreName}`}
      >
        {years.map((item) => (
          <option key={item} value={item}>
            Academic year {formatAcademicYear(item)}
          </option>
        ))}
      </select>
    </label>
  );
}

export function CentreProfilePage({ centreId }: { centreId: string }) {
  const route = useHashRoute();
  const roleSession = useRoleSession();
  const allEducators = useAllEducators();
  const allStudents = useAllStudents();
  const allCentres = useAllCentres();
  const academicYears = useAcademicYears();
  const allReports = useAllReports();
  const defaultYear = useDefaultAcademicYear();
  const canOpenEducatorDirectory = roleSession.roleDef.canOpenEducatorDirectory;
  const centre = allCentres.find(
    (item) => item.id.toLowerCase() === centreId.trim().toLowerCase(),
  );
  const centreDefaultYear = centre
    ? latestYearForCentre(centre.id, allStudents, defaultYear)
    : defaultYear;
  const [selectedYear, setSelectedYear] = useState(centreDefaultYear);
  const activeYear = academicYears.includes(selectedYear) ? selectedYear : centreDefaultYear;

  if (!centre) {
    return (
      <>
        <div className="crumb">
          <a href="#/centres">Centre directory</a>
          <span aria-hidden="true">/</span>
          <span>{centreId}</span>
        </div>
        <PageHeader
          title="Centre not found"
          subline={`No centre record matches “${centreId}”.`}
        />
        <div className="panel">
          <div className="empty-state">
            <span className="empty-mark">
              <Icon name="centres" size={24} />
            </span>
            <h2>Centre not in the directory</h2>
            <p>
              Check the centre link or return to the centre directory to choose one of the six
              Need Base India partner homes represented in this workspace.
            </p>
            <div className="empty-actions">
              <a className="btn btn-primary" href="#/centres">
                <Icon name="arrow-left" size={14} /> Back to centre directory
              </a>
            </div>
          </div>
        </div>
      </>
    );
  }

  const snapshot = centreSnapshot(centre, allEducators, allStudents);
  const { students, educators } = snapshot;
  const yearStudents = snapshotStudentsForYear(students, activeYear);
  const yearStandards = standardBreakdown(students, activeYear);
  const from = safeFromPath(route.query.get("from"));
  const backHref = from ? `#${from}` : "#/centres";
  const backLabel = from?.startsWith("/students/")
    ? "Back to student profile"
    : from?.startsWith("/educators/")
      ? "Back to skill educator profile"
      : "Back to centre directory";
  const centrePath = `/centres/${centre.id}`;
  const yearLabel = formatAcademicYear(activeYear);

  return (
    <>
      <div className="crumb">
        <a href="#/centres">Centre directory</a>
        <span aria-hidden="true">/</span>
        <span>{centre.name}</span>
      </div>

      <PageHeader
        eyebrow={`Centre profile · ${centre.area}`}
        title={centre.name}
        subline={
          <>
            {centre.shortName} · {centre.area} · {plural(students.length, "student")} on file ·{" "}
            {plural(educators.length, "skill educator")}
          </>
        }
        actions={
          <a className="btn" href={backHref}>
            <Icon name="arrow-left" size={14} /> {backLabel}
          </a>
        }
      />

      <nav className="record-jump" aria-label="Centre profile sections">
        {CENTRE_JUMPS.map((item) => (
          <button key={item.id} type="button" onClick={() => scrollToSection(item.id)}>
            {item.label}
          </button>
        ))}
      </nav>

      <div className="profile-stack">
        <section
          id="centre-overview"
          className="panel profile-panel centre-overview-panel"
          aria-labelledby="centre-overview-title"
        >
          <div className="section-head">
            <div>
              <p className="section-kicker">Centre overview</p>
              <h2 id="centre-overview-title">Centre snapshot &amp; location</h2>
              <p className="section-sub">
                A quick summary of this centre’s area, students, skill educators and academic years.
              </p>
            </div>
            <YearSelect
              centreName={centre.name}
              value={activeYear}
              years={academicYears}
              onChange={setSelectedYear}
            />
          </div>

          <div className="snapshot-grid" aria-label="Centre snapshot">
            <article className="snapshot-tile">
              <span className="snapshot-label">Area</span>
              <strong className="snapshot-value snapshot-value--text">{centre.area}</strong>
              <span className="snapshot-sub">Bengaluru · from public centre research</span>
            </article>
            <article className="snapshot-tile snapshot-tile--stage">
              <span className="snapshot-label">Students in {yearLabel}</span>
              <strong className="snapshot-value">{yearStudents.length}</strong>
              <span className="snapshot-sub">
                {yearStandards.length
                  ? `${plural(yearStandards.length, "actual grade")} represented`
                  : "No students recorded for this year"}
              </span>
            </article>
            <article className="snapshot-tile">
              <span className="snapshot-label">Skill Educators</span>
              <strong className="snapshot-value">{educators.length}</strong>
              <span className="snapshot-sub">
                {educators.length === 1
                  ? "One skill educator profile"
                  : "Skill Educator profiles at this centre"}
              </span>
            </article>
            <article className="snapshot-tile snapshot-tile--joined">
              <span className="snapshot-label">Academic years</span>
              <strong className="snapshot-value">{academicYears.length}</strong>
              <span className="snapshot-sub">
                {academicYears.map(formatAcademicYear).join(" · ")}
              </span>
            </article>
          </div>

          <div className="now-callout" role="note">
            <span className="now-callout-label">About this centre</span>
            <p>
              {centre.name} ({centre.shortName}) is one of the {plural(allCentres.length, "partner home")} in
              the Project SparkL directory, located in {centre.area}. This centre profile groups its{" "}
              {plural(students.length, "student")} and {plural(educators.length, "skill educator")}.{" "}
              {canOpenEducatorDirectory
                ? "Staff can move between the centre, student and skill educator records."
                : "You can move between the centre and student records; full staff skill educator profiles are limited to the Authorised head role."}
            </p>
          </div>

          <p className="panel-footnote">{PROFILE_ASSUMPTIONS.centres}</p>
        </section>

        <CentreSectionsSection centre={centre} academicYear={activeYear} />

        <CentreReportsSection centre={centre} academicYear={activeYear} />

        <section
          id="centre-students"
          className="panel profile-panel"
          aria-labelledby="centre-students-title"
        >
          <div className="section-head">
            <div>
              <p className="section-kicker">Students at this centre</p>
              <h2 id="centre-students-title">Students</h2>
              <p className="section-sub">
                Students enrolled at {centre.name} in Academic year {yearLabel}. Open a student to
                see their full profile and return here afterwards.
              </p>
            </div>
            <div className="centre-year-head">
              <span className="year-count">{plural(yearStudents.length, "student")}</span>
              <YearSelect
                centreName={centre.name}
                value={activeYear}
                years={academicYears}
                onChange={setSelectedYear}
              />
            </div>
          </div>

          {yearStandards.length ? (
            <div className="centre-standard-summary" aria-label={`Students by Actual Grade in ${yearLabel}`}>
              <span className="fact-label">Students by Actual Grade</span>
              <ul className="centre-standard-list">
                {yearStandards.map((item) => (
                  <li key={item.standard}>
                    <span>Grade {item.standard}</span>
                    <strong>{plural(item.count, "student")}</strong>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {yearStudents.length === 0 ? (
            <div className="task3-empty">
              <span className="empty-mark">
                <Icon name="children" size={20} />
              </span>
              <div>
                <h3>No students recorded in Academic year {yearLabel}</h3>
                <p>
                  No student academic record at this centre lists {yearLabel}. Choose another
                  academic year or nothing will be inferred from other years.
                </p>
              </div>
            </div>
          ) : (
            <div className="caseload-grid">
              {yearStudents.map((student) => {
                const studentHref = withFrom(
                  `#/students/${encodeURIComponent(student.uid)}`,
                  centrePath,
                );
                const yearStandard = standardForYear(student, activeYear);
                return (
                  <article className="caseload-card" key={student.uid}>
                    <div className="caseload-head">
                      <Avatar name={student.displayName} size={40} />
                      <div className="caseload-copy">
                        <a className="caseload-link" href={studentHref}>
                          {student.displayName}
                          <Icon name="arrow-right" size={13} />
                        </a>
                        <span className="mono caseload-uid">{student.uid}</span>
                        <span className="caseload-meta">
                          {centre.name} | Actual Grade {yearStandard ?? actualGradeOf(student)}
                        </span>
                      </div>
                    </div>

                    <dl className="caseload-stats">
                      <div>
                        <dt>Latest report</dt>
                        <dd>Quarter {latestReportQuarter(allReports, student.uid) ?? "Not reported"}</dd>
                      </div>
                      <div>
                        <dt>Joined Project SparkL</dt>
                        <dd>{formatAcademicYear(student.joinedAcademicYear)}</dd>
                      </div>
                    </dl>

                    <p className="caseload-focus">
                      <span>Actual Grade in {yearLabel}:</span> Grade {yearStandard ?? actualGradeOf(student)}
                    </p>

                    <a className="caseload-open" href={studentHref}>
                      Open student profile <Icon name="arrow-right" size={13} />
                    </a>
                  </article>
                );
              })}
            </div>
          )}

          <p className="panel-footnote">
            Student counts by year use each student’s academic record. Nothing is inferred for years
            with no stored record.
          </p>
        </section>

        <section
          id="centre-educators"
          className="panel profile-panel"
          aria-labelledby="centre-educators-title"
        >
          <div className="section-head">
            <div>
              <p className="section-kicker">Skill Educators at this centre</p>
              <h2 id="centre-educators-title">Skill Educators</h2>
              <p className="section-sub">
                Skill Educator records based at {centre.name}, with subjects taught, academic years and
                current teaching focus.
                {!canOpenEducatorDirectory
                  ? " Full staff skill educator profiles are limited to the Authorised head role."
                  : ""}
              </p>
            </div>
            <span className="year-count">{plural(educators.length, "skill educator")}</span>
          </div>

          {educators.length === 0 ? (
            <div className="task3-empty">
              <span className="empty-mark">
                <Icon name="educators" size={20} />
              </span>
              <div>
                <h3>No skill educators linked to this centre</h3>
                <p>
                  No skill educator records currently list this centre. Nothing has been inferred from
                  other centres.
                </p>
              </div>
            </div>
          ) : (
            <div className="caseload-grid">
              {educators.map((educator) => {
                const educatorHref = withFrom(
                  `#/educators/${encodeURIComponent(educator.educatorId)}`,
                  centrePath,
                );
                const subjectLabels = SUBJECT_IDS.filter((subject) =>
                  educator.subjectIds.includes(subject),
                ).map((subject) => getLadder(subject).label);
                return (
                  <article className="caseload-card" key={educator.educatorId}>
                    <div className="caseload-head">
                      <Avatar name={educator.displayName} size={40} />
                      <div className="caseload-copy">
                        {canOpenEducatorDirectory ? (
                          <a className="caseload-link" href={educatorHref}>
                            {educator.displayName}
                            <Icon name="arrow-right" size={13} />
                          </a>
                        ) : (
                          <span className="caseload-static-name">{educator.displayName}</span>
                        )}
                        <span className="mono caseload-uid">{educator.educatorId}</span>
                        <span className="caseload-meta">
                          {educator.joinedOn ? `Joined Project SparkL ${formatDate(educator.joinedOn)}` : "Profile from Sections sheet"}
                          {educator.recordType === "local-demo"
                            ? " · Added locally"
                            : educator.recordType === "imported"
                              ? " · Imported"
                              : ""}
                        </span>
                      </div>
                    </div>

                    <dl className="caseload-stats">
                      <div>
                        <dt>Subjects</dt>
                        <dd>{subjectLabels.length ? subjectLabels.join(", ") : "Not recorded"}</dd>
                      </div>
                      <div>
                        <dt>Students taught</dt>
                        <dd>{educator.caseload.length}</dd>
                      </div>
                    </dl>

                    <p className="caseload-focus">
                      <span>Academic years:</span>{" "}
                      {educator.academicYears.length
                        ? educator.academicYears.map(formatAcademicYear).join(", ")
                        : "Not recorded"}
                    </p>
                    <p className="caseload-focus">
                      <span>Current focus:</span> {educator.currentFocus}
                    </p>

                    {canOpenEducatorDirectory ? (
                      <a className="caseload-open" href={educatorHref}>
                        Open skill educator profile <Icon name="arrow-right" size={13} />
                      </a>
                    ) : (
                      <span className="caseload-restricted">Staff profile: Authorised head only</span>
                    )}
                  </article>
                );
              })}
            </div>
          )}

          <p className="panel-footnote">
            Skill Educator records are shown by centre, academic year and subject.
            {!canOpenEducatorDirectory
              ? " Linked skill educator profiles are restricted to Authorised head; summary details remain part of this centre record."
              : ""}
          </p>
        </section>

        <CentreGallerySection centre={centre} students={students} />
      </div>
    </>
  );
}
