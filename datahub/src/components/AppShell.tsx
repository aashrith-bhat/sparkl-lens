import { useEffect, useState, type ReactNode } from "react";
import { navigate, useHashRoute } from "../lib/router";
import { useRoleSession } from "../lib/role";
import { DONOR_PORTAL_PLACEHOLDER } from "../data/students";
import { Icon } from "./Icon";

type ShellSection =
  | "students"
  | "educators"
  | "centres"
  | "educator-view"
  | "donor-portal"
  | "about"
  | "sign-in"
  | null;

export function AppShell({ children }: { children: ReactNode }) {
  const route = useHashRoute();
  const root = route.segments[0];
  const roleSession = useRoleSession();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [route.hash]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  const section: ShellSection =
    root === "about"
      ? "about"
      : root === "educators"
        ? "educators"
        : root === "centres"
          ? "centres"
          : root === "educator-view"
            ? "educator-view"
            : root === "donor-portal"
              ? "donor-portal"
              : root === "sign-in"
                ? "sign-in"
                : root === "students" || !root
                  ? "students"
                  : null;

  const queryString = route.query.toString();
  const currentLocalPath = `${route.path}${queryString ? `?${queryString}` : ""}`;
  const sessionHref =
    section === "sign-in" ? "#/sign-in" : `#/sign-in?next=${encodeURIComponent(currentLocalPath)}`;
  const roleLabel = roleSession.roleDef.label;
  const canOpenEducatorDirectory = roleSession.roleDef.canOpenEducatorDirectory;
  const canOpenEducatorView = roleSession.roleDef.canOpenEducatorView;

  const handleSignOut = () => {
    setMobileOpen(false);
    roleSession.signOut();
    navigate("/sign-in", { replace: true });
  };

  const navItems: Array<{
    id: Exclude<ShellSection, "sign-in" | "donor-portal" | null>;
    label: string;
    href: string;
    tag?: ReactNode;
  }> = [
    { id: "students", label: "Students", href: "#/students" },
    // Staff educator records are limited to Authorised head. Educator (staff)
    // cannot browse the staff directory.
    ...(canOpenEducatorDirectory
      ? [{ id: "educators" as const, label: "Educators", href: "#/educators" }]
      : []),
    { id: "centres", label: "Centres", href: "#/centres" },
    // Menu visibility follows the signed-in staff role. The route-level guard
    // in App.tsx remains the access check for direct URLs and reloads.
    ...(canOpenEducatorView
      ? [
          {
            id: "educator-view" as const,
            label: "Educator view",
            href: "#/educator-view",
            tag: <span className="nav-tag">Head</span>,
          },
        ]
      : []),
    { id: "about", label: "Data notes", href: "#/about" },
  ];

  return (
    <div className="app-frame">
      <header className="site-header">
        <div className="site-header-inner">
          <a className="brand" href="#/students" aria-label="SparkL Lens home">
            <span className="brand-mark">
              <Icon name="spark" size={22} />
            </span>
            <span className="brand-copy">
              <span className="brand-name">SparkL Lens</span>
              <span className="brand-sub">Student, educator &amp; centre records</span>
            </span>
          </a>

          <nav className="site-nav" aria-label="Primary navigation">
            {navItems.map((item) => (
              <a
                key={item.id}
                href={item.href}
                className={section === item.id ? "is-active" : ""}
                aria-current={section === item.id ? "page" : undefined}
              >
                {item.label}
                {item.tag}
              </a>
            ))}
          </nav>

          <div className="site-badges">
            <a
              className="role-chip"
              href={sessionHref}
              title="Session and staff role — prototype login, not production security."
              aria-label={`Signed in as ${roleLabel}. Open session and staff role settings.`}
            >
              <Icon name="lock" size={11} />
              <span>
                <span className="role-chip-prefix">Signed in: </span>
                <span className="role-name">{roleLabel}</span>
              </span>
              <span className="role-switch">Session</span>
            </a>
            <button
              type="button"
              className="header-signout"
              onClick={handleSignOut}
              aria-label="Sign out of SparkL Lens"
            >
              <Icon name="logout" size={12} />
              <span>Sign out</span>
            </button>
            <span className="sim-badge" title="All records and sample media are simulated">
              Simulated
            </span>
            <a
              className={`donor-chip${section === "donor-portal" ? " is-active" : ""}`}
              href={DONOR_PORTAL_PLACEHOLDER.route}
              aria-current={section === "donor-portal" ? "page" : undefined}
              title="Donor portal placeholder — requirements not yet defined; no donor data, metrics or actions."
              aria-label={`${DONOR_PORTAL_PLACEHOLDER.navLabel} — ${DONOR_PORTAL_PLACEHOLDER.navBadge.toLowerCase()} only, not a working feature`}
            >
              <span>{DONOR_PORTAL_PLACEHOLDER.navLabel}</span>
              <span className="nav-tag nav-tag--placeholder">
                {DONOR_PORTAL_PLACEHOLDER.navBadge}
              </span>
            </a>
          </div>

          <button
            type="button"
            className={`mobile-menu-button${mobileOpen ? " is-open" : ""}`}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu-panel"
            onClick={() => setMobileOpen((current) => !current)}
          >
            <Icon name={mobileOpen ? "close" : "menu"} size={20} />
          </button>
        </div>

        {mobileOpen ? (
          <div id="mobile-menu-panel" className="mobile-menu-panel">
            <div className="mobile-menu-account">
              <a className="mobile-account-link" href={sessionHref} onClick={() => setMobileOpen(false)}>
                <Icon name="lock" size={14} />
                <span>
                  Signed in as <strong>{roleLabel}</strong>
                </span>
                <span className="mobile-account-session">Session</span>
              </a>
              <button
                type="button"
                className="btn btn-sm mobile-signout"
                onClick={handleSignOut}
              >
                <Icon name="logout" size={13} /> Sign out
              </button>
            </div>

            <nav className="mobile-nav" aria-label="Mobile navigation">
              {navItems.map((item) => (
                <a
                  key={item.id}
                  href={item.href}
                  className={section === item.id ? "is-active" : ""}
                  aria-current={section === item.id ? "page" : undefined}
                  onClick={() => setMobileOpen(false)}
                >
                  <span>{item.label}</span>
                  {item.tag}
                  <Icon name="chevron-right" size={15} />
                </a>
              ))}
            </nav>

            <a
              className={`donor-chip donor-chip--mobile${section === "donor-portal" ? " is-active" : ""}`}
              href={DONOR_PORTAL_PLACEHOLDER.route}
              onClick={() => setMobileOpen(false)}
            >
              <span>{DONOR_PORTAL_PLACEHOLDER.navLabel}</span>
              <span className="nav-tag nav-tag--placeholder">
                {DONOR_PORTAL_PLACEHOLDER.navBadge}
              </span>
            </a>
            <p className="mobile-menu-note">Simulated data · Prototype login only</p>
          </div>
        ) : null}
      </header>

      <main id="main-content" className="site-main">
        {children}
      </main>

      <footer className="site-footer">
        <div className="site-footer-inner">
          <span>
            Project SparkL · Student, educator &amp; centre records prototype
          </span>
          <span>
            All records are simulated · <a href="#/about">Data notes &amp; assumptions</a>
          </span>
        </div>
      </footer>
    </div>
  );
}
