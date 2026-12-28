import { ROLE_MODEL } from "../data/students";
import { getRoleDefinition, useRoleSession } from "../lib/role";
import { navigate } from "../lib/router";
import type { RoleId } from "../types";
import { Icon } from "../components/Icon";
import { PageHeader } from "../components/ui";

type ProtectedSection = "educator-view" | "educators" | "import";

const IMPORT_DENIED_COPY = {
  eyebrow: "AUTHORISED HEAD ONLY · IMPORT DATA",
  title: "Import data needs an authorised head",
  lead: "Importing student, Skill Educator and centre records is limited to the Authorised head role in this prototype.",
  why: "The top navigation shows Import data only to the Authorised head. This route checks the signed-in staff role itself, so opening the link directly or signing in as a Skill Educator does not bypass the check.",
  actions: [],
  caveat: "Prototype role rule only — the shared-password login is not production security.",
};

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
  const copy =
    section === "educators"
      ? ROLE_MODEL.educatorsDeniedPage
      : section === "import"
        ? IMPORT_DENIED_COPY
        : ROLE_MODEL.deniedPage;
  const blockedLabel =
    section === "educators"
      ? "Skill Educators directory: blocked"
      : section === "import"
        ? "Import data: blocked"
        : "Skill Educator view: blocked";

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
        {section === "import" ? (
          <>
            The denied page appears for signed-in Skill Educator (staff) when opening Import data
            directly. Only the Authorised head role can import records; no import tools were loaded
            for this route. See <a href="#/about">Data notes</a> for the role and security
            limitations.
          </>
        ) : section === "educators" ? (
          <>
            The denied page appears for signed-in Skill Educator (staff) when opening the Skill
            Educators directory or a Skill Educator profile directly. The directory link is hidden
            from that role in the top navigation, but direct URLs are still checked here. Only the
            Authorised head role renders Skill Educator directory and profile records; no skill
            educator data was loaded for this route. See <a href="#/about">Data notes</a> for the
            role and security limitations.
          </>
        ) : (
          <>
            The denied page appears for signed-in Skill Educator (staff) when opening the Skill
            Educator view or a monitoring profile directly. The Skill Educator view link is hidden
            from that role in the top navigation, but direct URLs are still checked here. Only the
            Authorised head role renders the Skill Educator view; no monitoring data was loaded for
            this route. See <a href="#/about">Data notes</a> for the role and security limitations.
          </>
        )}
      </div>
    </>
  );
}
