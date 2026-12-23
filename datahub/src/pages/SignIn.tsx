import { ROLE_MODEL } from "../data/students";
import { SESSION_TTL_MINUTES } from "../lib/auth";
import { roleCanAccessPath, safeNextPath, useRoleSession } from "../lib/role";
import { navigate, useHashRoute } from "../lib/router";
import { Icon } from "../components/Icon";
import { PageHeader } from "../components/ui";

function formatClock(timestamp: number): string {
  return new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(timestamp));
}

export function SignInPage() {
  const route = useHashRoute();
  const roleSession = useRoleSession();
  const { role, roleDef, session, signOut } = roleSession;
  const next = safeNextPath(route.query.get("next"));

  const endSession = (keepNext: boolean) => {
    signOut();
    const search = keepNext && next ? `?next=${encodeURIComponent(next)}` : "";
    navigate(`/sign-in${search}`, { replace: true });
  };

  const roleLabel = roleDef.label;
  const roleDetail =
    role === "head" ? "NGO head / admin · full staff access" : "Educator (staff) · student records access";

  return (
    <>
      <PageHeader
        eyebrow="Staff session · Prototype login"
        title="Session & staff role"
        subline={`You are signed in as ${roleLabel}. Sessions stay active for ${SESSION_TTL_MINUTES} minutes after your last action, survive reloads and new tabs, and renew while you keep using the app.`}
        actions={
          <a className="btn" href="#/students">
            <Icon name="arrow-left" size={14} /> Back to Students
          </a>
        }
      />

      <div className="role-callout" role="note">
        <span className="badge">Prototype login</span>
        This is a shared-password gate for demonstrating the app with simulated records. It is not
        production authentication, and real staff access will use individual Google Workspace
        accounts before any real child media is stored.
      </div>

      <div className="session-grid">
        <section className="panel session-card" aria-labelledby="session-current-title">
          <div className="section-head">
            <div>
              <p className="section-kicker">Current session</p>
              <h2 id="session-current-title">{roleLabel}</h2>
              <p className="section-sub">{roleDetail}</p>
            </div>
            <span className="access-pill access-pill--allow">
              <Icon name="check" size={11} /> Signed in
            </span>
          </div>
          <dl className="session-facts">
            <div>
              <dt>Signed in at</dt>
              <dd>{session ? formatClock(session.signedInAt) : "—"}</dd>
            </div>
            <div>
              <dt>Locks after</dt>
              <dd>{session ? formatClock(session.expiresAt) : "—"}</dd>
            </div>
            <div>
              <dt>Inactivity limit</dt>
              <dd>{SESSION_TTL_MINUTES} minutes</dd>
            </div>
          </dl>
          <div className="session-actions">
            <button type="button" className="btn btn-primary" onClick={() => endSession(true)}>
              <Icon name="settings" size={14} /> Switch staff role
            </button>
            <button type="button" className="btn" onClick={() => endSession(false)}>
              <Icon name="logout" size={14} /> Sign out
            </button>
          </div>
          <p className="panel-footnote">
            Switching role signs you out first, so the shared password is required again.{" "}
            {next ? (
              <>
                If the next role can open <code>#{next}</code>, you will return there after signing
                in.
              </>
            ) : (
              "After signing in again, the app opens on Students."
            )}
          </p>
        </section>

        <section className="panel session-card" aria-labelledby="session-rules-title">
          <div className="section-head">
            <div>
              <p className="section-kicker">What each role can open</p>
              <h2 id="session-rules-title">Two staff roles, no public view</h2>
              <p className="section-sub">
                Every page requires sign-in. Educator view and the Educators directory stay limited
                to the Authorised head.
              </p>
            </div>
          </div>
          <div className="table-scroll">
            <table className="student-table role-rule-table session-rule-table">
              <thead>
                <tr>
                  <th scope="col">Signed-in role</th>
                  <th scope="col">Students · Centres · Data notes · Photos &amp; videos</th>
                  <th scope="col">Educators directory &amp; Educator view</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <strong>Authorised head</strong>
                    <span className="cell-sub">NGO head / admin</span>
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
                    <span className="cell-sub">Frontline staff</span>
                  </td>
                  <td>
                    <span className="access-pill access-pill--allow">
                      <Icon name="check" size={11} /> Allowed
                    </span>
                  </td>
                  <td>
                    <span className="access-pill access-pill--deny">
                      <Icon name="alert" size={11} /> Hidden · denied page
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="panel-footnote">
            Hiding menu links is not the security check: direct URLs to{" "}
            <code>#/educators</code> or <code>#/educator-view</code> are still route-guarded, and
            switching role re-checks whether the page can be opened. Photos &amp; videos on every
            student profile are placeholder views with browser-only demo uploads.
          </p>
        </section>
      </div>

      <div className="mon-footnote">
        <strong>Prototype login only — not production security.</strong> The session role and
        expiry are stored in this browser (<code>{ROLE_MODEL.storageKey}</code>) until Sign out or{" "}
        {SESSION_TTL_MINUTES} minutes of inactivity; anyone who knows the shared password can sign
        in and choose either role. Donor portal remains a labelled placeholder at the top right
        inside the app, with no donor data, metrics or actions.
      </div>
    </>
  );
}
