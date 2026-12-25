import { allCentreSnapshots } from "../lib/centres";
import { STUDENTS, totalSessionsForEducator } from "../data/students";
import { useAllEducators } from "../lib/educatorStore";
import type { CentreSnapshot } from "../lib/centres";
import { plural } from "../lib/format";
import { useRoleSession } from "../lib/role";
import { Icon } from "../components/Icon";
import { PageHeader, SimulatedBanner } from "../components/ui";

export function CentreDirectoryPage() {
  const roleSession = useRoleSession();
  const canOpenEducatorDirectory = roleSession.roleDef.canOpenEducatorDirectory;
  const educators = useAllEducators();
  const centres = allCentreSnapshots(educators);
  const totalSessions = educators.reduce(
    (total, educator) => total + totalSessionsForEducator(educator),
    0,
  );

  return (
    <>
      <PageHeader
        eyebrow="Authorised staff prototype"
        title="Centre directory"
        subline="The six Need Base India partner homes represented in the simulated SparkL Lens records. Open a centre to see its students, educators and sample session totals."
        actions={
          <>
            <a className="btn" href="#/students">
              <Icon name="children" size={14} /> Student directory
            </a>
            {canOpenEducatorDirectory ? (
              <a className="btn" href="#/educators">
                <Icon name="educators" size={14} /> Educator directory
              </a>
            ) : null}
            <a className="btn" href="#/about">
              <Icon name="book" size={14} /> Data notes
            </a>
          </>
        }
      />

      <SimulatedBanner>
        Simulated centre records — centre names and areas follow the earlier public Need Base
        India centre research; every linked student, educator, session count and centre profile is
        simulated. No real child, staff or centre contact details are stored.
      </SimulatedBanner>

      <section className="summary-grid" aria-label="Simulated centre dataset summary">
        <div className="summary-tile">
          <span className="summary-label">Centres represented</span>
          <span className="summary-value num">{centres.length}</span>
          <span className="summary-sub">Need Base India partner homes</span>
        </div>
        <div className="summary-tile">
          <span className="summary-label">Simulated students</span>
          <span className="summary-value num">{STUDENTS.length}</span>
          <span className="summary-sub">linked across the six centres</span>
        </div>
        <div className="summary-tile">
          <span className="summary-label">Educators</span>
          <span className="summary-value num">{educators.length}</span>
          <span className="summary-sub">simulated and locally added profiles</span>
        </div>
        <div className="summary-tile">
          <span className="summary-label">Sessions completed</span>
          <span className="summary-value num">{totalSessions}</span>
          <span className="summary-sub">sum of sample caseload counts</span>
        </div>
      </section>

      <div className="browse-head">
        <div>
          <p className="section-kicker">All centres</p>
          <h2>Browse the centre directory</h2>
          <p className="section-sub">
            Each card groups the simulated students, educators and sample session totals recorded
            at that centre. Open a centre for its full snapshot and linked profiles.
          </p>
        </div>
      </div>

      <div className="centre-grid">
        {centres.map((snapshot) => (
          <CentreCard key={snapshot.centre.id} snapshot={snapshot} />
        ))}
      </div>

      <p className="panel-footnote centre-directory-footnote">
        Centre names and areas come from the earlier public centre research; all counts, linked
        profiles and session totals are simulated. No centre phone numbers, addresses or real
        student and staff details are stored.
      </p>
    </>
  );
}

function CentreCard({ snapshot }: { snapshot: CentreSnapshot }) {
  const { centre, students, educators, totalSessions } = snapshot;
  const href = `#/centres/${encodeURIComponent(centre.id)}`;

  return (
    <a className="centre-card" href={href} aria-label={`Open centre profile for ${centre.name}`}>
      <div className="centre-card-head">
        <span className="centre-mark" aria-hidden="true">
          <Icon name="centres" size={20} />
        </span>
        <div className="centre-title">
          <h2>{centre.name}</h2>
          <p className="centre-area">
            <Icon name="pin" size={12} /> {centre.area}
          </p>
        </div>
        <span className="sim-chip">Simulated</span>
      </div>

      <dl className="centre-stats">
        <div>
          <dt>Students</dt>
          <dd>
            <strong>{students.length}</strong>
            <span>simulated</span>
          </dd>
        </div>
        <div>
          <dt>Educators</dt>
          <dd>
            <strong>{educators.length}</strong>
            <span>{plural(educators.length, "profile")}</span>
          </dd>
        </div>
        <div>
          <dt>Sessions completed</dt>
          <dd>
            <strong>{totalSessions}</strong>
            <span>sample total</span>
          </dd>
        </div>
      </dl>

      <div className="centre-people">
        <div>
          <span className="fact-label">Students at this centre</span>
          <p>
            {students.length
              ? students.map((student) => student.displayName).join(", ")
              : "No simulated students linked"}
          </p>
        </div>
        <div>
          <span className="fact-label">Educators at this centre</span>
          <p>
            {educators.length
              ? educators.map((educator) => educator.displayName).join(", ")
              : "No simulated educators linked"}
          </p>
        </div>
      </div>

      <span className="centre-card-foot">
        Open centre profile <Icon name="arrow-right" size={13} />
      </span>
    </a>
  );
}
