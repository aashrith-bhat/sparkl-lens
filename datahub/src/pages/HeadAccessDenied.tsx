import { ROLE_MODEL } from "../data/students";
import { getRoleDefinition, useRoleSession } from "../lib/role";
import { navigate } from "../lib/router";
import type { RoleId } from "../types";
import { Icon } from "../components/Icon";
import { PageHeader } from "../components/ui";

type ProtectedSection = "educator-view" | "educators";

export function HeadAccessDeniedPage({
  role,
  attemptedPath,
  section = "educator-view",
}: {
  role: RoleId;
  attemptedPath: string;
  section?: ProtectedSection;
}) {
  const { signOut } = useRoleSession();
  const roleDef = getRoleDefinition(role);
  const roleLabel = roleDef.label;
  const copy = section === "educators" ? ROLE_MODEL.educatorsDeniedPage : ROLE_MODEL.deniedPage;
  const blockedLabel =
    section === "educators" ? "Educators directory: blocked" : "Educator view: blocked";

  const switchRole = () => {
    signOut();
    navigate(`/sign-in?next=${encodeURIComponent(attemptedPath)}`, { replace: true });
  };

  return (
    <>
      <PageHeader
        eyebrow={copy.eyebrow}
        title={copy.title}
        subline={
          <>
            {copy.lead} You are signed in as <strong>{roleLabel}</strong>.
          </>
        }
      />

      <section className="denied-panel" aria-labelledby="denied-title">
        <span className="denied-mark" aria-hidden="true">
          <Icon name="lock" size={24} />
        </span>
        <div>
          <h2 id="denied-title">Access denied to this route</h2>
          <p>{copy.why}</p>
          <div className="denied-role-box">
            <div>
              <div className="k">Current signed-in role</div>
              <div className="v">{roleLabel}</div>
              <div className="s">Signed in with the shared prototype password</div>
            </div>
            <span className="access-pill access-pill--deny">
              <Icon name="alert" size={11} /> {blockedLabel}
            </span>
          </div>
          <div className="denied-actions">
            <button type="button" className="btn btn-primary" onClick={switchRole}>
              <Icon name="settings" size={14} /> Switch to Authorised head
            </button>
            <a className="btn" href="#/students">
              Back to Students
            </a>
          </div>
        </div>
      </section>

      <div className="mon-footnote">
        <strong>{copy.caveat}</strong>{" "}
        {section === "educators" ? (
          <>
            The denied page appears for signed-in Educator (staff) on both{" "}
            <code>#/educators</code> and <code>#/educators/&lt;educatorId&gt;</code>. The Educators
            directory link is hidden from that role in the top navigation, but direct URLs are still
            checked here. Only the Authorised head role renders educator directory and profile
            records; no educator data was loaded for this route. See <a href="#/about">Data notes</a>{" "}
            for the role and security limitations.
          </>
        ) : (
          <>
            The denied page appears for signed-in Educator (staff) on both{" "}
            <code>#/educator-view</code> and <code>#/educator-view/&lt;educatorId&gt;</code>. The
            Educator view link is hidden from that role in the top navigation, but direct URLs are
            still checked here. Only the Authorised head role renders the Educator view; no
            monitoring data was loaded for this route. See <a href="#/about">Data notes</a> for the
            role and security limitations.
          </>
        )}
      </div>
    </>
  );
}
