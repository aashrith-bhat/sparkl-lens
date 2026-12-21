import type { ReactNode } from "react";
import { useHashRoute } from "../lib/router";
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
  const signInHref =
    section === "sign-in"
      ? "#/sign-in"
      : `#/sign-in?next=${encodeURIComponent(currentLocalPath)}`;
  const roleLabel = roleSession.roleDef.label;
  const canOpenEducatorDirectory = roleSession.roleDef.canOpenEducatorDirectory;
  const canOpenEducatorView = roleSession.roleDef.canOpenEducatorView;

  const navItems: Array<{
    id: Exclude<ShellSection, "sign-in" | "donor-portal" | null>;
    label: string;
    href: string;
    tag?: ReactNode;
  }> = [
    { id: "students", label: "Students", href: "#/students" },
    // Staff educator records are limited to Authorised head (Educator (staff)
    // cannot browse the staff directory; General viewer is also blocked).
    ...(canOpenEducatorDirectory
      ? [{ id: "educators" as const, label: "Educators", href: "#/educators" }]
      : []),
    { id: "centres", label: "Centres", href: "#/centres" },
    // Menu visibility follows the simulated role. The route-level guard in
    // App.tsx remains the access check for direct URLs and reloads.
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
              href={signInHref}
              title="Simulated role switch — not authentication. Not production security."
              aria-label={`Simulated role: ${roleLabel}${
                roleSession.storedRole ? "" : " (default)"
              }. Switch role — prototype only, not authentication.`}
            >
              <Icon name="lock" size={11} />
              <span>
                {roleSession.storedRole ? "Role:" : "Not signed in:"}{" "}
                <span className="role-name">{roleLabel}</span>
              </span>
              <span className="role-switch">Switch</span>
            </a>
            <span className="sim-badge">Simulated records</span>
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
        </div>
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
