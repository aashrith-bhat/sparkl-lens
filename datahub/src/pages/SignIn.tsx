import { ROLE_MODEL } from "../data/students";
import { getRoleDefinition, safeNextPath, useRoleSession } from "../lib/role";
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
    navigate(next ?? "/students");
  };

  return (
    <>
      <PageHeader
        eyebrow="Prototype role switch · Not real authentication"
        title="Sign in (simulated role switch)"
        subline="Choose a simulated role to check how the prototype handles access to the Educator view. No passwords, accounts or real staff identities are used."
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
            Choosing a role returns you to <code>#{next}</code>.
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
                The prototype checks the simulated role on the Educator view routes themselves (
                <code>#/educator-view</code> and <code>#/educator-view/&lt;educatorId&gt;</code>).
                If a non-head role opens one of those links directly, the page shows an
                access-denied message and no monitoring data is rendered. A hidden link is never
                used as the security check.
              </p>
            </div>
          </div>
          <div className="table-scroll">
            <table className="student-table role-rule-table">
              <thead>
                <tr>
                  <th scope="col">Simulated role</th>
                  <th scope="col">Shared student, educator &amp; centre records</th>
                  <th scope="col">Educator view &amp; monitoring profile</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <strong>Authorised head</strong>
                    <span className="cell-sub">Educator view allowed</span>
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
                    <span className="cell-sub">Shared records only</span>
                  </td>
                  <td>
                    <span className="access-pill access-pill--allow">
                      <Icon name="check" size={11} /> Allowed
                    </span>
                  </td>
                  <td>
                    <span className="access-pill access-pill--deny">
                      <Icon name="alert" size={11} /> Blocked — denied page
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
                      <Icon name="alert" size={11} /> Blocked — denied page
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
        authentication and authorisation are required before storing real records. This rule limits
        only the Educator view; shared student, educator and centre records and the separate donor
        portal placeholder remain open to every simulated role.
      </div>
    </>
  );
}
