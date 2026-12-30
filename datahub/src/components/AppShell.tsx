import { useEffect, useState, type ReactNode } from "react";
import { navigate, useHashRoute } from "../lib/router";
import { useRoleSession } from "../lib/role";
import { useBackendState } from "../lib/backendStore";
import { Icon } from "./Icon";

type ShellSection =
  | "students"
  | "educators"
  | "import"
  | "centres"
  | "about"
  | "sign-in"
  | null;

export function AppShell({ children }: { children: ReactNode }) {
  const route = useHashRoute();
  const root = route.segments[0];
  const roleSession = useRoleSession();
  const backend = useBackendState();
  const demoMode = Boolean(backend.dataset.meta?.demoMode);
  const demoNote =
    typeof backend.dataset.meta?.demoNote === "string"
      ? backend.dataset.meta.demoNote
      : "Public demo: showing simulated records only. Real child workbook data stays on the private local backend.";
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
        : root === "import"
          ? "import"
          : root === "centres"
            ? "centres"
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

  const handleSignOut = () => {
    setMobileOpen(false);
    roleSession.signOut();
    navigate("/sign-in", { replace: true });
  };

  const navItems: Array<{
    id: Exclude<ShellSection, "sign-in" | null>;
    label: string;
    href: string;
    tag?: ReactNode;
  }> = [
    { id: "students", label: "Students", href: "#/students" },
    // Skill Educator records are limited to Authorised head. Skill Educator
    // (staff) cannot browse the staff directory.
    ...(canOpenEducatorDirectory
      ? [
          { id: "educators" as const, label: "Skill Educators", href: "#/educators" },
          { id: "import" as const, label: "Import data", href: "#/import" },
        ]
      : []),
    { id: "centres", label: "Centres", href: "#/centres" },
  ];

  return (
    <div className="app-frame">
      <header className="site-header">
        <div className="site-header-inner">
          <a className="brand" href="#/students" aria-label="Project SparkL home">
            <span className="brand-mark">
              <Icon name="spark" size={22} />
            </span>
            <span className="brand-copy">
              <span className="brand-name">Project SparkL</span>
              <span className="brand-sub">Student, skill educator &amp; centre records</span>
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
              title="Staff access and role — prototype login, not production security."
              aria-label={`Signed in as ${roleLabel}. Open staff access and role settings.`}
            >
              <Icon name="lock" size={11} />
              <span>
                <span className="role-chip-prefix">Signed in: </span>
                <span className="role-name">{roleLabel}</span>
              </span>
              <span className="role-switch">Access</span>
            </a>
            <button
              type="button"
              className="header-signout"
              onClick={handleSignOut}
              aria-label="Sign out of Project SparkL"
            >
              <Icon name="logout" size={12} />
              <span>Sign out</span>
            </button>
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
                <span className="mobile-account-session">Access</span>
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

            <p className="mobile-menu-note">Prototype login only</p>
          </div>
        ) : null}
      </header>

      {demoMode ? (
        <div className="demo-mode-banner" role="note">
          <div className="demo-mode-banner-inner">
            <strong>Public demo</strong>
            <span>{demoNote}</span>
          </div>
        </div>
      ) : null}

      <main id="main-content" className="site-main">
        {children}
      </main>

      <footer className="site-footer">
        <div className="site-footer-inner">
          <span>
            Project SparkL · Student, skill educator &amp; centre records
          </span>
          <span>
            <a href="#/about">Data notes &amp; assumptions</a>
          </span>
        </div>
      </footer>
    </div>
  );
}
