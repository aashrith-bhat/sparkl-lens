import { ROLE_MODEL } from "../data/students";
import { getRoleDefinition, roleCanAccessPath, safeNextPath, useRoleSession } from "../lib/role";
import { navigate, useHashRoute } from "../lib/router";
import type { RoleId } from "../types";
import { Icon } from "../components/Icon";
import { PageHeader } from "../components/ui";

export function SignInPage() {
  const route = useHashRoute();
  const { storedRole, role, setRole, clearRole } = useRoleSession();
  const next = safeNextPath(route.query.get("next"));
  const currentRoleDef = getRoleDefinition(role);

  const chooseRole = (roleId: RoleId) => {
    setRole(roleId);
    // If the chosen role cannot open the page it came from (for example the
    // Educator view), return to Students instead of landing on the denied page.
    const destination = next && roleCanAccessPath(roleId, next) ? next : "/students";
    navigate(destination);
  };

  return (
    <>
      <PageHeader
        eyebrow="Prototype role switch · Not real authentication"
        title="Sign in (simulated role switch)"
        subline="Choose a simulated role to see the sections available to it. Only the chosen role's accessible sections appear in the top navigation; the Educators directory and Educator view also stay blocked at route level for non-head roles. No passwords, accounts or real staff identities are used."
        actions={
          <a className="btn" href="#/students">
            <Icon name="arrow-left" size={14} /> Back to Students
          </a>
        }
      />

      <div className="role-callout" role="note">
        <span className="badge">Not production security</span>
        This is a prototype role switch only. Anyone can change roles here, and the choice is
        stored in this browser tab (<code>sessionStorage</code>). It is not authentication and must
        not be treated as production security.
      </div>

      <div className="current-role-line">
        <Icon name="lock" size={13} />
        <span>
          Current state:{" "}
          <strong>
            {storedRole
              ? `Signed in (simulated) as ${currentRoleDef.label}`
              : "Not signed in · viewing as General viewer (default)"}
          </strong>
        </span>
        {storedRole ? (
          <button type="button" className="btn btn-ghost btn-sm" onClick={clearRole}>
            Sign out (simulated)
          </button>
        ) : null}
        {next ? (
          <span className="role-next-note">
            Choosing a role returns you to <code>#{next}</code> when that role can open it;
            otherwise it opens <code>#/students</code>.
          </span>
        ) : null}
      </div>

      <div className="role-grid">
        {ROLE_MODEL.roles.map((roleDef) => {
          const isCurrent = storedRole === roleDef.id;
          return (
            <article
              className={`role-card${isCurrent ? " role-card--current" : ""}`}
              key={roleDef.id}
              aria-labelledby={`role-${roleDef.id}-title`}
            >
              <div className="role-card-top">
                <h2 id={`role-${roleDef.id}-title`}>{roleDef.label}</h2>
                <span
                  className={`access-pill ${
                    roleDef.canOpenEducatorView ? "access-pill--allow" : "access-pill--deny"
                  }`}
                >
                  {roleDef.accessChip}
                </span>
              </div>
              <p>{roleDef.summary}</p>
              <div className="role-card-foot">
                {isCurrent ? <span className="current-tag">Current role</span> : null}
                <button
                  type="button"
                  className={`btn${roleDef.id === "head" ? " btn-primary" : ""}`}
                  onClick={() => chooseRole(roleDef.id)}
                >
                  Continue as {roleDef.label} <Icon name="arrow-right" size={14} />
                </button>
              </div>
            </article>
          );
        })}
      </div>

      <div className="role-table-wrap">
        <section className="panel" aria-labelledby="role-route-rule-title">
          <div className="section-head">
            <div>
              <p className="section-kicker">Where the role is checked</p>
              <h2 id="role-route-rule-title">Access rule by route</h2>
              <p className="section-sub">
                Every role can open <strong>Students</strong>, <strong>Centres</strong> and{" "}
                <strong>Data notes</strong>. The <strong>Educators</strong> directory and profiles
                and the <strong>Educator view</strong> are shown only to the Authorised head in the
                top navigation; Educator (staff) and General viewer see neither link. The routes
                themselves still check the simulated role (<code>#/educators</code>,{" "}
                <code>#/educators/&lt;educatorId&gt;</code>, <code>#/educator-view</code> and{" "}
                <code>#/educator-view/&lt;educatorId&gt;</code>): opening one directly as a
                non-head role shows an access-denied message and no protected records are rendered.
                Hiding menu links is never used as the security check.
              </p>
            </div>
          </div>
          <div className="table-scroll">
            <table className="student-table role-rule-table">
              <thead>
                <tr>
                  <th scope="col">Simulated role</th>
                  <th scope="col">Students · Centres · Data notes</th>
                  <th scope="col">Educators directory &amp; Educator view — menu link + route</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <strong>Authorised head</strong>
                    <span className="cell-sub">Staff records allowed</span>
                  </td>
                  <td>
                    <span className="access-pill access-pill--allow">
                      <Icon name="check" size={11} /> Allowed
                    </span>
                  </td>
                  <td>
                    <span className="access-pill access-pill--allow">
                      <Icon name="check" size={11} /> Allowed
                    </span>
                  </td>
                </tr>
                <tr>
                  <td>
                    <strong>Educator (staff)</strong>
                    <span className="cell-sub">Students, centres &amp; notes only</span>
                  </td>
                  <td>
                    <span className="access-pill access-pill--allow">
                      <Icon name="check" size={11} /> Allowed
                    </span>
                  </td>
                  <td>
                    <span className="access-pill access-pill--deny">
                      <Icon name="alert" size={11} /> Hidden from menu · denied page
                    </span>
                  </td>
                </tr>
                <tr>
                  <td>
                    <strong>General viewer</strong>
                    <span className="cell-sub">Also the default when not signed in</span>
                  </td>
                  <td>
                    <span className="access-pill access-pill--allow">
                      <Icon name="check" size={11} /> Allowed
                    </span>
                  </td>
                  <td>
                    <span className="access-pill access-pill--deny">
                      <Icon name="alert" size={11} /> Hidden from menu · denied page
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <div className="mon-footnote">
        <strong>Prototype role switch only — not production security.</strong> The role is stored in
        this browser tab only (<code>{ROLE_MODEL.storageKey}</code>); there are no passwords,
        accounts, server-side checks or audit logs, and anyone can switch roles. Real
        authentication and authorisation are required before storing real records. Only staff
        educator records (the Educators directory/profiles and Educator view) are restricted: the
        student directory, centre records and Data notes stay visible to every role, and the Donor
        portal placeholder sits at the top right of the header for every role.
      </div>
    </>
  );
}
