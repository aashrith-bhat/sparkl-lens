import { DONOR_PORTAL_PLACEHOLDER } from "../data/students";
import { Icon } from "../components/Icon";
import { PageHeader } from "../components/ui";

export function DonorPortalPage() {
  const copy = DONOR_PORTAL_PLACEHOLDER;

  return (
    <div className="donor-portal-page">
      <PageHeader
        eyebrow={copy.eyebrow}
        title={copy.title}
        subline={copy.lead}
        actions={
          <a className="btn" href="#/students">
            <Icon name="arrow-left" size={14} /> Back to Students
          </a>
        }
      />

      <div className="donor-notice" role="note">
        <span className="placeholder-pill">Placeholder only</span>
        <span>{copy.notice}</span>
      </div>

      <div className="donor-grid">
        <section className="panel donor-main" aria-labelledby="donor-undefined-title">
          <div className="section-head">
            <div>
              <p className="section-kicker">Undefined by design</p>
              <h2 id="donor-undefined-title">{copy.panelHeadline}</h2>
              <p className="section-sub">{copy.panelBody}</p>
            </div>
            <span className="placeholder-pill">Not yet defined</span>
          </div>

          <h3 className="notes-subtitle">What needs input from Project SparkL</h3>
          <ul className="donor-needs-list">
            {copy.needsInput.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>

          <p className="donor-closing">{copy.closingNote}</p>
        </section>

        <aside className="panel donor-side" aria-labelledby="donor-not-included-title">
          <div className="section-head">
            <div>
              <p className="section-kicker">Deliberately empty</p>
              <h2 id="donor-not-included-title">No donor content yet</h2>
              <p className="section-sub">
                Nothing is invented until donor requirements are defined.
              </p>
            </div>
          </div>

          <ul className="donor-not-list">
            {copy.notIncluded.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>

          <div className="donor-boundary">
            <strong>Separate from working records</strong>
            <p>{copy.boundaryNote}</p>
          </div>

          <div className="donor-links">
            <a className="btn" href="#/about">
              Read data notes <Icon name="arrow-right" size={14} />
            </a>
          </div>
        </aside>
      </div>
    </div>
  );
}
