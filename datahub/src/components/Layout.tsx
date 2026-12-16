import { useEffect, type ReactNode } from "react";
import { CENTRE_FACTS_SOURCE } from "../data/centres";
import { syncCounts } from "../lib/analytics";
import { relativeDate } from "../lib/format";
import { useDB } from "../lib/store";
import { useOnline } from "../lib/useOnline";
import { useHashRoute } from "../lib/router";
import { isSyncConfigured } from "../lib/sync";
import { Icon, type IconName } from "./Icon";
import { GlobalSearch } from "./GlobalSearch";
import { SyncManager } from "./SyncManager";

interface NavItem {
  label: string;
  href: string;
  icon: IconName;
  match: string;
  count?: number;
}

function titleFor(segments: string[]): { title: string; eyebrow: string } {
  const [root, second, third] = segments;
  if (root === "centres" && second) return { title: "Centre profile", eyebrow: "Centres" };
  if (root === "children" && second === "new") return { title: "Add a child", eyebrow: "Children" };
  if (root === "children" && second && third === "edit") return { title: "Edit child record", eyebrow: "Children" };
  if (root === "children" && second) return { title: "Child profile", eyebrow: "Children" };
  if (root === "educators" && second === "new") return { title: "Add an educator", eyebrow: "Educators" };
  if (root === "educators" && second && third === "edit") return { title: "Edit educator record", eyebrow: "Educators" };
  if (root === "educators" && second) return { title: "Educator profile", eyebrow: "Educators" };
  if (root === "settings") return { title: "Sync & settings", eyebrow: "System" };
  if (root === "search") return { title: "Search records", eyebrow: "Workspace" };
  if (root === "centres") return { title: "Centres", eyebrow: "Programme" };
  if (root === "children") return { title: "Children", eyebrow: "Database" };
  if (root === "educators") return { title: "Educators", eyebrow: "Database" };
  return { title: "Overview", eyebrow: "Workspace" };
}

export function Layout({ children }: { children: ReactNode }) {
  const db = useDB();
  const online = useOnline();
  const route = useHashRoute();
  const configured = isSyncConfigured(db.settings);
  const pending = syncCounts(db);
  const title = titleFor(route.segments);
  const activeChildren = db.children.filter((child) => child.status !== "archived").length;
  const activeEducators = db.educators.filter((educator) => educator.status !== "archived").length;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
    document.title = `${title.title} · SparkL Lens`;
  }, [route.path, title.title]);

  const navMain: NavItem[] = [
    { label: "Overview", href: "#/overview", icon: "overview", match: "overview" },
    { label: "Centres", href: "#/centres", icon: "centres", match: "centres", count: 6 },
    { label: "Children", href: "#/children", icon: "children", match: "children", count: activeChildren },
    { label: "Educators", href: "#/educators", icon: "educators", match: "educators", count: activeEducators },
  ];
  const navSystem: NavItem[] = [
    { label: "Sync & settings", href: "#/settings", icon: "settings", match: "settings" },
  ];

  const syncTone = !configured
    ? "local"
    : !online
      ? "offline"
      : db.sync.lastError
        ? "error"
        : pending.total > 0
          ? "pending"
          : "synced";

  const syncLabel = !configured
    ? "Local only"
    : !online
      ? "Offline"
      : db.sync.lastError
        ? "Sync issue"
        : pending.total > 0
          ? `${pending.total} to sync`
          : "Synced";

  const renderItem = (item: NavItem) => {
    const active = route.segments[0] === item.match;
    return (
      <a
        key={item.href}
        href={item.href}
        className={`nav-item ${active ? "is-active" : ""}`}
        aria-current={active ? "page" : undefined}
      >
        <Icon name={item.icon} size={17} />
        <span className="nav-label">{item.label}</span>
        {typeof item.count === "number" ? <span className="nav-count">{item.count}</span> : null}
      </a>
    );
  };

  return (
    <div className="app-shell">
      <SyncManager />
      <aside className="sidebar">
        <a className="brand" href="#/overview" aria-label="SparkL Lens overview">
          <span className="brand-mark">
            <Icon name="spark" size={24} />
          </span>
          <span className="brand-copy">
            <span className="brand-name">SparkL Lens</span>
            <span className="brand-sub">Project SparkL · Bengaluru</span>
          </span>
        </a>

        <div className="scope-card">
          <span className="scope-label">Need Base India</span>
          <span className="scope-value">6 partner homes</span>
          <span className="scope-note">Data manager · v2</span>
        </div>

        <nav className="sidebar-nav" aria-label="Workspace">
          <p className="nav-label-group">Workspace</p>
          {navMain.map(renderItem)}
          <p className="nav-label-group">System</p>
          {navSystem.map(renderItem)}
        </nav>

        <div className="sidebar-foot">
          <div className={`sync-card sync-card--${syncTone}`}>
            <span className="sync-card-top">
              <span className={`sync-dot sync-dot--${syncTone}`} />
              <span>{syncLabel}</span>
            </span>
            <span className="sync-card-note">
              {configured
                ? db.sync.lastSyncedAt
                  ? `Last sync ${relativeDate(db.sync.lastSyncedAt)}`
                  : "Waiting for first sync"
                : "Changes stay on this device"}
            </span>
            <a href="#/settings" className="sync-card-link">
              {configured ? "Sync details" : "Connect database"}
              <Icon name="arrow-right" size={12} />
            </a>
          </div>
          <p className="source-note">
            Centre facts from{" "}
            <a href={CENTRE_FACTS_SOURCE.url} target="_blank" rel="noreferrer">
              projectsparkl.org
            </a>
            , accessed {CENTRE_FACTS_SOURCE.accessed}. Demo records are fictional.
          </p>
        </div>
      </aside>

      <div className="frame">
        <header className="topbar">
          <div className="topbar-left">
            <span className="topbar-eyebrow">{title.eyebrow}</span>
            <span className="topbar-sep">/</span>
            <span className="topbar-title">{title.title}</span>
          </div>
          <GlobalSearch />
          <div className="topbar-right">
            <span className={`sync-pill sync-pill--${syncTone}`}>
              <span className={`sync-dot sync-dot--${syncTone}`} />
              {syncLabel}
            </span>
            <span className="demo-badge">Demo records</span>
            <a className="btn btn-primary btn-sm topbar-add" href="#/children/new">
              <Icon name="plus" size={14} /> Add child
            </a>
          </div>
        </header>

        {!online ? (
          <div className="offline-banner" role="status">
            <Icon name="offline" size={15} />
            <span>
              Offline mode — continue working. Changes are saved on this device and will sync when the
              connection returns.
            </span>
          </div>
        ) : null}

        <main className="main">
          <div className="page">{children}</div>
        </main>
      </div>
    </div>
  );
}
