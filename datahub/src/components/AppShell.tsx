import type { ReactNode } from "react";
import { useHashRoute } from "../lib/router";
import { Icon } from "./Icon";

type ShellSection = "students" | "educators" | "centres" | "about";

export function AppShell({ children }: { children: ReactNode }) {
  const route = useHashRoute();
  const root = route.segments[0];
  const section: ShellSection =
    root === "about"
      ? "about"
      : root === "educators"
        ? "educators"
        : root === "centres"
          ? "centres"
          : "students";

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
            <a
              href="#/students"
              className={section === "students" ? "is-active" : ""}
              aria-current={section === "students" ? "page" : undefined}
            >
              Students
            </a>
            <a
              href="#/educators"
              className={section === "educators" ? "is-active" : ""}
              aria-current={section === "educators" ? "page" : undefined}
            >
              Educators
            </a>
            <a
              href="#/centres"
              className={section === "centres" ? "is-active" : ""}
              aria-current={section === "centres" ? "page" : undefined}
            >
              Centres
            </a>
            <a
              href="#/about"
              className={section === "about" ? "is-active" : ""}
              aria-current={section === "about" ? "page" : undefined}
            >
              Data notes
            </a>
          </nav>

          <div className="site-badges">
            <span className="staff-badge">
              <Icon name="check" size={12} />
              <span className="staff-long">Authorised staff view</span>
              <span className="staff-short">Staff view</span>
            </span>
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
