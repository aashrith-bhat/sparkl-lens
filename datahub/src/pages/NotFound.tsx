import { Icon } from "../components/Icon";
import { PageHeader } from "../components/ui";

export function NotFoundPage() {
  return (
    <>
      <PageHeader
        title="Page not found"
        subline="This page is not part of the student and educator records prototype."
      />
      <div className="panel">
        <div className="empty-state">
          <span className="empty-mark">
            <Icon name="search" size={24} />
          </span>
          <h2>Nothing to show here</h2>
          <p>
            Use one of the links below to return to the simulated student or educator directory.
          </p>
          <div className="empty-actions">
            <a className="btn btn-primary" href="#/students">
              <Icon name="arrow-left" size={14} /> Back to student directory
            </a>
            <a className="btn" href="#/educators">
              <Icon name="educators" size={14} /> Educator directory
            </a>
            <a className="btn" href="#/centres">
              <Icon name="centres" size={14} /> Centre directory
            </a>
          </div>
        </div>
      </div>
    </>
  );
}
