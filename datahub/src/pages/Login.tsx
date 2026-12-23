import { useRef, useState, type FormEvent } from "react";
import type { RoleId } from "../types";
import {
  SESSION_TTL_MINUTES,
  useStaffSession,
  verifyStaffPassword,
} from "../lib/auth";
import { getRoleDefinition, roleCanAccessPath, safeNextPath } from "../lib/role";
import { navigate } from "../lib/router";
import { Icon } from "../components/Icon";

const LOGIN_ROLE_ORDER: RoleId[] = ["educator", "head"];

const LOGIN_ROLE_COPY: Record<RoleId, { tag: string; detail: string }> = {
  educator: {
    tag: "Frontline staff",
    detail: "Students, centres, data notes and photos & videos for every child.",
  },
  head: {
    tag: "NGO head / admin",
    detail: "Everything Educator staff can open, plus Educators directory and Educator view.",
  },
};

export function LoginPage({ nextPath }: { nextPath: string | null }) {
  const { signIn } = useStaffSession();
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState<RoleId>("educator");
  const [error, setError] = useState("");
  const passwordRef = useRef<HTMLInputElement>(null);
  const target = safeNextPath(nextPath);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!verifyStaffPassword(password)) {
      setError(
        password
          ? "That password is not correct. Check it and try again."
          : "Enter the staff password to continue.",
      );
      passwordRef.current?.focus();
      return;
    }
    setError("");
    signIn(role);
    const destination = target && roleCanAccessPath(role, target) ? target : "/students";
    navigate(destination, { replace: true });
  };

  return (
    <div className="login-screen">
      <div className="login-orb login-orb--one" aria-hidden="true" />
      <div className="login-orb login-orb--two" aria-hidden="true" />

      <header className="login-top">
        <div className="brand">
          <span className="brand-mark">
            <Icon name="spark" size={22} />
          </span>
          <span className="brand-copy">
            <span className="brand-name">SparkL Lens</span>
            <span className="brand-sub">Student, educator &amp; centre records</span>
          </span>
        </div>
        <span className="login-top-pill">
          <Icon name="lock" size={12} /> Staff-only prototype
        </span>
      </header>

      <main className="login-main">
        <section className="login-intro" aria-labelledby="login-intro-title">
          <p className="eyebrow">Project SparkL · Staff workspace</p>
          <h1 id="login-intro-title">
            Every child’s story,
            <br />
            in one trusted place.
          </h1>
          <p className="login-intro-lead">
            Sign in to open student, educator and centre records — and the new Photos &amp; videos
            placeholder on every child’s profile.
          </p>

          <div className="login-feature-grid" aria-label="What is in this prototype">
            <article className="login-feature">
              <span className="login-feature-icon login-feature-icon--rose">
                <Icon name="image" size={18} />
              </span>
              <div>
                <strong>Photos &amp; videos</strong>
                <span>Simulated gallery on every student profile, with a local demo upload.</span>
              </div>
            </article>
            <article className="login-feature">
              <span className="login-feature-icon login-feature-icon--gold">
                <Icon name="lock" size={18} />
              </span>
              <div>
                <strong>Private by default</strong>
                <span>No public viewer. Every page is locked until a staff member signs in.</span>
              </div>
            </article>
            <article className="login-feature">
              <span className="login-feature-icon login-feature-icon--sage">
                <Icon name="clock" size={18} />
              </span>
              <div>
                <strong>{SESSION_TTL_MINUTES}-minute session</strong>
                <span>Stays signed in across reloads and renews while staff keep working.</span>
              </div>
            </article>
          </div>
        </section>

        <section className="login-card" aria-labelledby="login-title">
          <div className="login-card-head">
            <span className="login-lock" aria-hidden="true">
              <Icon name="lock" size={19} />
            </span>
            <div>
              <p className="eyebrow">Staff sign in</p>
              <h2 id="login-title">Welcome back</h2>
            </div>
          </div>
          <p className="login-lead">
            This workspace is for Project SparkL educators and NGO heads. Enter the shared
            prototype password to continue.
          </p>

          {target && target !== "/students" ? (
            <p className="login-next-note">
              After signing in, you’ll continue to <code>#{target}</code> if your role can open it.
            </p>
          ) : null}

          <form className="login-form" onSubmit={submit} noValidate>
            <div className="field login-password-field">
              <label htmlFor="staff-password">Staff password</label>
              <div className="password-wrap">
                <input
                  ref={passwordRef}
                  id="staff-password"
                  className="input"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    if (error) setError("");
                  }}
                  placeholder="Enter the staff password"
                  autoComplete="current-password"
                  autoFocus
                  aria-invalid={error ? true : undefined}
                  aria-describedby={error ? "login-error" : undefined}
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword((current) => !current)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                >
                  <Icon name={showPassword ? "eye-off" : "eye"} size={15} />
                  <span>{showPassword ? "Hide" : "Show"}</span>
                </button>
              </div>
            </div>

            {error ? (
              <p id="login-error" className="login-error" role="alert">
                <Icon name="alert" size={14} /> {error}
              </p>
            ) : null}

            <fieldset className="login-role-fieldset">
              <legend>Continue as</legend>
              <div className="login-role-list">
                {LOGIN_ROLE_ORDER.map((roleId) => {
                  const roleDef = getRoleDefinition(roleId);
                  const copy = LOGIN_ROLE_COPY[roleId];
                  const checked = role === roleId;
                  return (
                    <label
                      key={roleId}
                      className={`login-role-option${checked ? " is-selected" : ""}`}
                    >
                      <input
                        className="sr-only"
                        type="radio"
                        name="staff-role"
                        value={roleId}
                        checked={checked}
                        onChange={() => {
                          setRole(roleId);
                          if (error) setError("");
                        }}
                      />
                      <span className="login-role-radio" aria-hidden="true" />
                      <span className="login-role-copy">
                        <span className="login-role-title">
                          {roleDef.label}
                          <span className="login-role-tag">{copy.tag}</span>
                        </span>
                        <span className="login-role-desc">{copy.detail}</span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <button type="submit" className="btn btn-primary login-submit">
              Sign in to SparkL Lens <Icon name="arrow-right" size={15} />
            </button>
          </form>

          <div className="login-caveat" role="note">
            <Icon name="alert" size={14} />
            <span>
              <strong>Prototype login only — not production security.</strong> The shared password
              is checked in this browser, not on a server. Sessions last {SESSION_TTL_MINUTES}{" "}
              minutes after your last action. Real staff sign-in will use Google Workspace.
            </span>
          </div>
        </section>
      </main>

      <footer className="login-foot">
        <span>
          All student, educator, centre and gallery records in this prototype are simulated.
        </span>
        <span>No real child photos or videos are stored here.</span>
      </footer>
    </div>
  );
}
