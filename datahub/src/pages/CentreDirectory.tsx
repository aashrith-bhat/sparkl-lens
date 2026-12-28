import { useState } from "react";
import { allCentreSnapshots, centreYearSummary, latestYearForCentre } from "../lib/centres";
import { useAllEducators } from "../lib/educatorStore";
import {
  useAcademicYears,
  useAllCentres,
  useAllStudents,
  useDefaultAcademicYear,
} from "../lib/dataStore";
import type { CentreSnapshot } from "../lib/centres";
import type { Student } from "../types";
import { formatAcademicYear, plural } from "../lib/format";
import { useRoleSession } from "../lib/role";
import { Icon } from "../components/Icon";
import { PageHeader } from "../components/ui";

export function CentreDirectoryPage() {
  const roleSession = useRoleSession();
  const canOpenEducatorDirectory = roleSession.roleDef.canOpenEducatorDirectory;
  const educators = useAllEducators();
  const allStudents = useAllStudents();
  const centreList = useAllCentres();
  const academicYears = useAcademicYears();
  const defaultYear = useDefaultAcademicYear();
  const snapshots = allCentreSnapshots(educators, allStudents, centreList);

  return (
    <>
      <PageHeader
        eyebrow="Authorised staff workspace"
        title="Centre directory"
        subline={`${centreList.length} partner homes represented in the Project SparkL records. Open a centre to see its students, skill educators and year-wise overview.`}
        actions={
          <>
            <a className="btn" href="#/students">
              <Icon name="children" size={14} /> Student directory
            </a>
            {canOpenEducatorDirectory ? (
              <a className="btn" href="#/educators">
                <Icon name="educators" size={14} /> Skill Educator directory
              </a>
            ) : null}
          </>
        }
      />

      <section className="summary-grid" aria-label="Centre directory summary">
        <div className="summary-tile">
          <span className="summary-label">Centres represented</span>
          <span className="summary-value num">{centreList.length}</span>
          <span className="summary-sub">Partner homes</span>
        </div>
        <div className="summary-tile">
          <span className="summary-label">Students</span>
          <span className="summary-value num">{allStudents.length}</span>
          <span className="summary-sub">across all centres</span>
        </div>
        <div className="summary-tile">
          <span className="summary-label">Skill Educators</span>
          <span className="summary-value num">{educators.length}</span>
          <span className="summary-sub">at partner centres</span>
        </div>
        <div className="summary-tile">
          <span className="summary-label">Academic years</span>
          <span className="summary-value num">{academicYears.length}</span>
          <span className="summary-sub">
            {academicYears.map(formatAcademicYear).join(" · ")}
          </span>
        </div>
      </section>

      <div className="browse-head">
        <div>
          <p className="section-kicker">All centres</p>
          <h2>Browse the centre directory</h2>
          <p className="section-sub">
            Choose an academic year on each centre card to see how many students were there and
            which Actual Grades they were in. Open a centre for its sections and quarterly reports.
          </p>
        </div>
      </div>

      <div className="centre-grid">
        {snapshots.map((snapshot) => (
          <CentreCard
            key={snapshot.centre.id}
            snapshot={snapshot}
            academicYears={academicYears}
            defaultYear={defaultYear}
            allStudents={allStudents}
          />
        ))}
      </div>

      <p className="panel-footnote centre-directory-footnote">
        Simulated demo records remain for the other partner homes. Shankara and any imported centre
        are loaded from the private backend, replacing duplicate demo rows. Student counts by year
        use the stored academic record for each child.
      </p>
    </>
  );
}

function CentreCard({
  snapshot,
  academicYears,
  defaultYear,
  allStudents,
}: {
  snapshot: CentreSnapshot;
  academicYears: string[];
  defaultYear: string;
  allStudents: Student[];
}) {
  const { centre, educators } = snapshot;
  const href = `#/centres/${encodeURIComponent(centre.id)}`;
  const centreDefaultYear = latestYearForCentre(centre.id, allStudents, defaultYear);
  const [year, setYear] = useState(centreDefaultYear);
  const activeYear = academicYears.includes(year) ? year : centreDefaultYear;
  const summary = centreYearSummary(centre, activeYear, allStudents);

  return (
    <article className="centre-card">
      <div className="centre-card-head">
        <span className="centre-mark" aria-hidden="true">
          <Icon name="centres" size={20} />
        </span>
        <div className="centre-title">
          <h2>
            <a className="centre-title-link" href={href}>
              {centre.name}
            </a>
          </h2>
          <p className="centre-area">
            <Icon name="pin" size={12} /> {centre.area}
          </p>
        </div>
      </div>

      <label className="centre-year-field">
        <span className="field-label">Academic year</span>
        <select
          className="select"
          value={activeYear}
          onChange={(event) => setYear(event.target.value)}
          aria-label={`Academic year for ${centre.name}`}
        >
          {academicYears.map((item) => (
            <option key={item} value={item}>
              Academic year {formatAcademicYear(item)}
            </option>
          ))}
        </select>
      </label>

      <dl className="centre-stats">
        <div>
          <dt>Students</dt>
          <dd>
            <strong>{summary.count}</strong>
            <span>{formatAcademicYear(activeYear)}</span>
          </dd>
        </div>
        <div>
          <dt>Skill Educators</dt>
          <dd>
            <strong>{educators.length}</strong>
            <span>{plural(educators.length, "profile")}</span>
          </dd>
        </div>
        <div>
          <dt>Actual Grades</dt>
          <dd>
            <strong>{summary.standards.length}</strong>
            <span>{plural(summary.standards.length, "grade")} present</span>
          </dd>
        </div>
      </dl>

      <div className="centre-year-breakdown" aria-live="polite">
        <span className="fact-label">Students in {formatAcademicYear(activeYear)}</span>
        {summary.standards.length ? (
          <ul className="centre-standard-list">
            {summary.standards.map((item) => (
              <li key={item.standard}>
                <span>Grade {item.standard}</span>
                <strong>{plural(item.count, "student")}</strong>
              </li>
            ))}
          </ul>
        ) : (
          <p>No students recorded for this academic year.</p>
        )}
      </div>

      <a className="centre-card-foot" href={href}>
        Open centre profile <Icon name="arrow-right" size={13} />
      </a>
    </article>
  );
}
