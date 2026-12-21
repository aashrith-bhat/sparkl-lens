import { ROLE_MODEL } from "../data/students";
import { getRoleDefinition } from "../lib/role";
import type { RoleId } from "../types";
import { Icon } from "../components/Icon";
import { PageHeader } from "../components/ui";

type ProtectedSection = "educator-view" | "educators";

export function HeadAccessDeniedPage({
  role,
  storedRole,
  attemptedPath,
  section = "educator-view",
}: {
  role: RoleId;
  storedRole: RoleId | null;
  attemptedPath: string;
  section?: ProtectedSection;
}) {
  const roleDef = getRoleDefinition(role);
  const roleLabel = storedRole ? roleDef.label : `${roleDef.label} (default)`;
  const roleDetail = storedRole
    ? `Signed in (simulated) as ${roleDef.label}`
    : "Not signed in — visits use the default General viewer role";
  const signInHref = `#/sign-in?next=${encodeURIComponent(attemptedPath)}`;
  const copy = section === "educators" ? ROLE_MODEL.educatorsDeniedPage : ROLE_MODEL.deniedPage;
  const blockedLabel =
    section === "educators" ? "Educators directory: blocked" : "Educator view: blocked";

  return (
    <>
      <PageHeader
        eyebrow={copy.eyebrow}
        title={copy.title}
        subline={
          <>
            {copy.lead} Your current simulated role is <strong>{roleLabel}</strong>.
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
              <div className="k">Current simulated role</div>
              <div className="v">{roleLabel}</div>
              <div className="s">{roleDetail}</div>
            </div>
            <span className="access-pill access-pill--deny">
              <Icon name="alert" size={11} /> {blockedLabel}
            </span>
          </div>
          <div className="denied-actions">
            <a className="btn btn-primary" href={signInHref}>
              <Icon name="settings" size={14} /> Switch role (simulated)
            </a>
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
            The denied page appears for the default visitor, General viewer and Educator (staff)
            on both <code>#/educators</code> and <code>#/educators/&lt;educatorId&gt;</code>. The
            Educators directory link is hidden from those roles in the top navigation, but direct
            URLs are still checked here. Only the Authorised head role renders educator directory
            and profile records; no educator data was loaded for this route. See{" "}
            <a href="#/about">Data notes</a> for the role and security limitations.
          </>
        ) : (
          <>
            The denied page appears for the default visitor, General viewer and Educator (staff)
            on both <code>#/educator-view</code> and{" "}
            <code>#/educator-view/&lt;educatorId&gt;</code>. The Educator view link is hidden from
            those roles in the top navigation, but direct URLs are still checked here. Only the
            Authorised head role renders the Educator view; no monitoring data was loaded for this
            route. See <a href="#/about">Data notes</a> for the role and security limitations.
          </>
        )}
      </div>
    </>
  );
}
