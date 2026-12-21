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

  const navItems: Array<{
    id: Exclude<ShellSection, "sign-in" | null>;
    label: string;
    href: string;
    tag?: ReactNode;
  }> = [
    { id: "students", label: "Students", href: "#/students" },
    { id: "educators", label: "Educators", href: "#/educators" },
    { id: "centres", label: "Centres", href: "#/centres" },
    {
      id: "educator-view",
      label: "Educator view",
      href: "#/educator-view",
      tag: <span className="nav-tag">Head</span>,
    },
    {
      id: "donor-portal",
      label: DONOR_PORTAL_PLACEHOLDER.navLabel,
      href: DONOR_PORTAL_PLACEHOLDER.route,
      tag: <span className="nav-tag nav-tag--placeholder">{DONOR_PORTAL_PLACEHOLDER.navBadge}</span>,
    },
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
