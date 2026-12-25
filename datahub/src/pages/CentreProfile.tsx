import {
  PROFILE_ASSUMPTIONS,
  getCentre,
  totalSessionsForEducator,
} from "../data/students";
import { centreSnapshot } from "../lib/centres";
import { useAllEducators } from "../lib/educatorStore";
import {
  formatAcademicYear,
  formatDate,
  plural,
} from "../lib/format";
import { safeFromPath, useHashRoute, withFrom } from "../lib/router";
import { useRoleSession } from "../lib/role";
import { Icon } from "../components/Icon";
import { Avatar, PageHeader, SimulatedBanner } from "../components/ui";

function scrollToSection(id: string): void {
  const target = document.getElementById(id);
  if (!target) return;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
}

const CENTRE_JUMPS: Array<{ id: string; label: string }> = [
  { id: "centre-overview", label: "Overview" },
  { id: "centre-students", label: "Students" },
  { id: "centre-educators", label: "Educators" },
];

export function CentreProfilePage({ centreId }: { centreId: string }) {
  const route = useHashRoute();
  const roleSession = useRoleSession();
  const allEducators = useAllEducators();
  const canOpenEducatorDirectory = roleSession.roleDef.canOpenEducatorDirectory;
  const centre = getCentre(centreId);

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
          subline={`No simulated centre record matches “${centreId}”.`}
        />
        <div className="panel">
          <div className="empty-state">
            <span className="empty-mark">
              <Icon name="centres" size={24} />
            </span>
            <h2>Centre not in the simulated directory</h2>
            <p>
              Check the centre link or return to the centre directory to choose one of the six
              Need Base India partner homes represented in this prototype.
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

  const snapshot = centreSnapshot(centre, allEducators);
  const { students, educators, totalSessions } = snapshot;
  const from = safeFromPath(route.query.get("from"));
  const backHref = from ? `#${from}` : "#/centres";
  const backLabel = from?.startsWith("/students/")
    ? "Back to student profile"
    : from?.startsWith("/educators/")
      ? "Back to educator profile"
      : "Back to centre directory";
  const centrePath = `/centres/${centre.id}`;

  return (
    <>
      <div className="crumb">
        <a href="#/centres">Centre directory</a>
        <span aria-hidden="true">/</span>
        <span>{centre.name}</span>
      </div>

      <PageHeader
        eyebrow={`Centre profile · Simulated record · ${centre.area}`}
        title={centre.name}
        subline={
          <>
            {centre.shortName} · {centre.area} · {plural(students.length, "simulated student")} ·{" "}
            {plural(educators.length, "educator")} · {totalSessions} sample sessions completed
          </>
        }
        actions={
          <a className="btn" href={backHref}>
            <Icon name="arrow-left" size={14} /> {backLabel}
          </a>
        }
      />

      <SimulatedBanner>
        Simulated centre record — {centre.name} is one of the six Need Base India partner homes
        represented in SparkL Lens. Centre names and areas follow earlier public research; linked
        students, educators, session totals and all counts are simulated. No real child, staff or
        centre contact information is stored.
      </SimulatedBanner>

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
                A quick summary of this centre’s area, simulated students, educators and sample
                session total.
              </p>
            </div>
            <span className="sample-pill">Simulated centre</span>
          </div>

          <div className="snapshot-grid" aria-label="Centre snapshot">
            <article className="snapshot-tile">
              <span className="snapshot-label">Area</span>
              <strong className="snapshot-value snapshot-value--text">{centre.area}</strong>
              <span className="snapshot-sub">
                Bengaluru · from earlier public centre research
              </span>
            </article>
            <article className="snapshot-tile snapshot-tile--stage">
              <span className="snapshot-label">Simulated students</span>
              <strong className="snapshot-value">{students.length}</strong>
              <span className="snapshot-sub">Linked student profiles at this centre</span>
            </article>
            <article className="snapshot-tile">
              <span className="snapshot-label">Educators</span>
              <strong className="snapshot-value">{educators.length}</strong>
              <span className="snapshot-sub">
                {educators.length === 1
                  ? "One simulated educator profile"
                  : "Simulated educator profiles, including newly joined staff"}
              </span>
            </article>
            <article className="snapshot-tile snapshot-tile--joined">
              <span className="snapshot-label">Sessions completed</span>
              <strong className="snapshot-value">{totalSessions}</strong>
              <span className="snapshot-sub">Sum of sample educator caseload counts</span>
            </article>
          </div>

          <div className="now-callout" role="note">
            <span className="now-callout-label">About this centre</span>
            <p>
              {centre.name} ({centre.shortName}) is one of the six Need Base India homes in the
              simulated SparkL Lens directory, located in {centre.area}. This centre profile groups
              its {plural(students.length, "student")} and {plural(educators.length, "educator")}.{" "}
              {canOpenEducatorDirectory
                ? "Staff can move between the centre, student and educator records."
                : "You can move between the centre and student records; full staff educator profiles are limited to the Authorised head role."}
            </p>
          </div>

          <p className="panel-footnote">{PROFILE_ASSUMPTIONS.centres}</p>
        </section>

        <section
          id="centre-students"
          className="panel profile-panel"
          aria-labelledby="centre-students-title"
        >
          <div className="section-head">
            <div>
              <p className="section-kicker">Students at this centre</p>
              <h2 id="centre-students-title">Simulated students</h2>
              <p className="section-sub">
                Student records whose centre is {centre.name}. Open a student to see their full
                profile and return here afterwards.
              </p>
            </div>
            <span className="year-count">{plural(students.length, "student")}</span>
          </div>

          {students.length === 0 ? (
            <div className="task3-empty">
              <span className="empty-mark">
                <Icon name="children" size={20} />
              </span>
              <div>
                <h3>No simulated students linked to this centre</h3>
                <p>
                  No student records currently list this centre. Nothing has been inferred from
                  other centres.
                </p>
              </div>
            </div>
          ) : (
            <div className="caseload-grid">
              {students.map((student) => {
                const studentHref = withFrom(
                  `#/students/${encodeURIComponent(student.uid)}`,
                  centrePath,
                );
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
                          {centre.name} · Std {student.currentStandard}
                        </span>
                      </div>
                    </div>

                    <dl className="caseload-stats">
                      <div>
                        <dt>Current stage</dt>
                        <dd>{student.currentStage.label}</dd>
                      </div>
                      <div>
                        <dt>Joined SparkL</dt>
                        <dd>{formatAcademicYear(student.joinedAcademicYear)}</dd>
                      </div>
                    </dl>

                    <p className="caseload-focus">
                      <span>Home language:</span> {student.homeLanguage ?? "Not recorded"} ·{" "}
                      <span>Current academic year:</span> {formatAcademicYear(student.currentMarks.academicYear)}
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
            Student links point to simulated profiles. UID remains the primary lookup key in the
            student directory.
          </p>
        </section>

        <section
          id="centre-educators"
          className="panel profile-panel"
          aria-labelledby="centre-educators-title"
        >
          <div className="section-head">
            <div>
              <p className="section-kicker">Educators at this centre</p>
              <h2 id="centre-educators-title">Simulated educators</h2>
              <p className="section-sub">
                Educator records based at {centre.name}, with sample sessions completed and
                current teaching focus.
                {!canOpenEducatorDirectory
                  ? " Full staff educator profiles are limited to the Authorised head role."
                  : ""}
              </p>
            </div>
            <span className="year-count">{plural(educators.length, "educator")}</span>
          </div>

          {educators.length === 0 ? (
            <div className="task3-empty">
              <span className="empty-mark">
                <Icon name="educators" size={20} />
              </span>
              <div>
                <h3>No simulated educators linked to this centre</h3>
                <p>
                  No educator records currently list this centre. Nothing has been inferred from
                  other centres.
                </p>
              </div>
            </div>
          ) : (
            <div className="caseload-grid">
              {educators.map((educator) => {
                const totalSessionsForThisEducator = totalSessionsForEducator(educator);
                const educatorHref = withFrom(
                  `#/educators/${encodeURIComponent(educator.educatorId)}`,
                  centrePath,
                );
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
                          {educator.role} · Joined {formatDate(educator.joinedOn)}
                          {educator.recordType === "local-demo" ? " · Added locally" : ""}
                        </span>
                      </div>
                    </div>

                    <dl className="caseload-stats">
                      <div>
                        <dt>Sessions completed</dt>
                        <dd>{totalSessionsForThisEducator}</dd>
                      </div>
                      <div>
                        <dt>Students taught</dt>
                        <dd>{educator.caseload.length}</dd>
                      </div>
                    </dl>

                    <p className="caseload-focus">
                      <span>Current focus:</span> {educator.currentFocus}
                    </p>

                    {canOpenEducatorDirectory ? (
                      <a className="caseload-open" href={educatorHref}>
                        Open educator profile <Icon name="arrow-right" size={13} />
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
            Session totals are sample educator caseload counts. A newly joined educator can be
            linked to a centre with zero sessions; nothing is estimated.
            {!canOpenEducatorDirectory
              ? " Linked educator profiles are restricted to Authorised head; summary details remain part of this centre record."
              : ""}
          </p>
        </section>
      </div>
    </>
  );
}
