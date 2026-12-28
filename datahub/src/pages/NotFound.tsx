import { Icon } from "../components/Icon";
import { PageHeader } from "../components/ui";
import { useRoleSession } from "../lib/role";

export function NotFoundPage() {
  const roleSession = useRoleSession();
  const canOpenEducatorDirectory = roleSession.roleDef.canOpenEducatorDirectory;

  return (
    <>
      <PageHeader
        title="Page not found"
        subline="This page is not part of the Project SparkL records workspace."
      />
      <div className="panel">
        <div className="empty-state">
          <span className="empty-mark">
            <Icon name="search" size={24} />
          </span>
          <h2>Nothing to show here</h2>
          <p>Use one of the links below to return to the student, skill educator or centre directory.</p>
          <div className="empty-actions">
            <a className="btn btn-primary" href="#/students">
              <Icon name="arrow-left" size={14} /> Back to student directory
            </a>
            {canOpenEducatorDirectory ? (
              <a className="btn" href="#/educators">
                <Icon name="educators" size={14} /> Skill Educator directory
              </a>
            ) : null}
            <a className="btn" href="#/centres">
              <Icon name="centres" size={14} /> Centre directory
            </a>
          </div>
        </div>
      </div>
    </>
  );
}
