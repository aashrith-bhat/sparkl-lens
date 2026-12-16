import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import { createPortal } from "react-dom";
import { CENTRE_BY_ID, CENTRES } from "../data/centres";
import { navigate, useHashRoute, withFrom } from "../lib/router";
import { searchAll, SECTION_RESULTS } from "../lib/search";
import { useDB } from "../lib/store";
import { Icon, type IconName } from "./Icon";
import { Avatar } from "./ui";

interface PaletteItem {
  key: string;
  href: string;
  title: string;
  sub: string;
  kind: "centre" | "child" | "educator" | "section";
  icon?: IconName;
  code?: string;
  accent?: string;
}

interface PaletteGroup {
  key: string;
  label: string;
  count: number;
  total: number;
  start: number;
  items: PaletteItem[];
}

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target.isContentEditable;
}

function ResultIcon({ item }: { item: PaletteItem }) {
  if (item.kind === "child" || item.kind === "educator") {
    return <Avatar name={item.title} size={30} />;
  }
  if (item.kind === "centre") {
    return (
      <span className="search-result-monogram" style={{ background: item.accent }} aria-hidden="true">
        {item.code}
      </span>
    );
  }
  return (
    <span className="search-result-icon" aria-hidden="true">
      <Icon name={item.icon ?? "overview"} size={16} />
    </span>
  );
}

export function GlobalSearch() {
  const db = useDB();
  const route = useHashRoute();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const results = useMemo(() => searchAll(query, db), [query, db]);
  const trimmed = query.trim();
  const hasQuery = trimmed.length > 0;
  const fromPath = hasQuery ? `/search?q=${encodeURIComponent(trimmed)}` : "";

  const groups = useMemo<PaletteGroup[]>(() => {
    if (!hasQuery) {
      const items: PaletteItem[] = SECTION_RESULTS.map((section) => ({
        key: `section-${section.href}`,
        href: section.href,
        title: section.label,
        sub: section.description,
        kind: "section",
        icon: section.icon,
      }));
      return [
        {
          key: "sections",
          label: "Jump to a section",
          count: items.length,
          total: items.length,
          start: 0,
          items,
        },
      ];
    }

    const centreItems: PaletteItem[] = results.centres.slice(0, 4).map((centre) => ({
      key: `centre-${centre.id}`,
      href: withFrom(`#/centres/${centre.id}`, fromPath),
      title: centre.name,
      sub: `${centre.area} · Since ${centre.collaborationSince}`,
      kind: "centre",
      code: centre.code,
      accent: centre.accent,
    }));

    const childItems: PaletteItem[] = results.children.slice(0, 6).map((child) => ({
      key: `child-${child.id}`,
      href: withFrom(`#/children/${child.id}`, fromPath),
      title: child.name,
      sub: [
        child.code,
        `Std ${child.standard}`,
        CENTRE_BY_ID[child.centreId]?.shortName,
        child.guardianName,
      ]
        .filter(Boolean)
        .join(" · "),
      kind: "child",
    }));

    const educatorItems: PaletteItem[] = results.educators.slice(0, 5).map((educator) => ({
      key: `educator-${educator.id}`,
      href: withFrom(`#/educators/${educator.id}`, fromPath),
      title: educator.name,
      sub: [
        educator.role,
        educator.centreIds.length > 1
          ? "All six centres"
          : CENTRE_BY_ID[educator.centreIds[0]]?.shortName,
      ]
        .filter(Boolean)
        .join(" · "),
      kind: "educator",
    }));

    const sectionItems: PaletteItem[] = results.sections.slice(0, 3).map((section) => ({
      key: `section-${section.href}`,
      href: section.href,
      title: section.label,
      sub: section.description,
      kind: "section",
      icon: section.icon,
    }));

    const rawGroups: Array<{
      key: string;
      label: string;
      total: number;
      items: PaletteItem[];
    }> = [
      { key: "centres", label: "Centres", total: results.centres.length, items: centreItems },
      { key: "children", label: "Children", total: results.children.length, items: childItems },
      { key: "educators", label: "Educators", total: results.educators.length, items: educatorItems },
      { key: "sections", label: "Sections", total: results.sections.length, items: sectionItems },
    ];

    const built: PaletteGroup[] = [];
    let start = 0;
    for (const group of rawGroups) {
      if (!group.items.length) continue;
      built.push({ ...group, count: group.items.length, start });
      start += group.items.length;
    }
    return built;
  }, [hasQuery, results, fromPath]);

  const flat = useMemo(() => groups.flatMap((group) => group.items), [groups]);
  const safeIndex = flat.length ? Math.min(activeIndex, flat.length - 1) : -1;

  const close = () => {
    setOpen(false);
    setQuery("");
    setActiveIndex(0);
  };

  const openSearch = () => {
    setQuery("");
    setActiveIndex(0);
    setOpen(true);
  };

  useEffect(() => {
    setOpen(false);
    setQuery("");
  }, [route.hash]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const timer = window.setTimeout(() => inputRef.current?.focus(), 20);
    return () => {
      document.body.style.overflow = previous;
      window.clearTimeout(timer);
    };
  }, [open]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && open) {
        event.preventDefault();
        close();
        return;
      }
      if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        if (!open) {
          setQuery("");
          setActiveIndex(0);
          setOpen(true);
        } else {
          inputRef.current?.focus();
        }
        return;
      }
      if (event.key === "/" && !open && !isTypingTarget(event.target)) {
        event.preventDefault();
        setQuery("");
        setActiveIndex(0);
        setOpen(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const handleInputKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      if (!flat.length) return;
      event.preventDefault();
      setActiveIndex((index) => (Math.min(index, flat.length - 1) + 1) % flat.length);
      return;
    }
    if (event.key === "ArrowUp") {
      if (!flat.length) return;
      event.preventDefault();
      setActiveIndex((index) => (Math.max(index, 0) - 1 + flat.length) % flat.length);
      return;
    }
    if (event.key === "Enter") {
      event.preventDefault();
      const item = flat[safeIndex];
      if (item) {
        close();
        navigate(item.href.replace(/^#/, ""));
      } else if (hasQuery) {
        close();
        navigate(`/search?q=${encodeURIComponent(trimmed)}`);
      }
      return;
    }
    if (event.key === "Escape") {
      event.preventDefault();
      close();
    }
  };

  return (
    <>
      <div className="topbar-search">
        <button
          type="button"
          className="search-trigger"
          onClick={openSearch}
          aria-label="Search all records"
          aria-haspopup="dialog"
          aria-keyshortcuts="/"
          title="Search all records (press /)"
        >
          <Icon name="search" size={15} />
          <span className="search-trigger-label">Search children, educators, centres…</span>
          <kbd className="search-kbd">/</kbd>
        </button>
      </div>

      {open
        ? createPortal(
            <div
              className="search-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) close();
          }}
        >
          <div
            className="search-dialog"
            role="dialog"
            aria-modal="true"
            aria-label="Search all records"
          >
            <div className="search-input-row">
              <Icon name="search" size={17} />
              <input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={handleInputKeyDown}
                placeholder="Search children, educators, centres…"
                aria-label="Search all records"
                autoComplete="off"
                spellCheck={false}
              />
              <button type="button" className="search-esc" onClick={close} aria-label="Close search">
                Close
              </button>
            </div>

            <div className="search-body">
              {groups.length ? (
                groups.map((group) => (
                  <section className="search-group" key={group.key} aria-label={group.label}>
                    <div className="search-group-head">
                      <span>{group.label}</span>
                      <span className="search-group-count">
                        {group.total > group.count
                          ? `${group.count} of ${group.total}`
                          : group.count}
                      </span>
                    </div>
                    {group.items.map((item, offset) => {
                      const index = group.start + offset;
                      const active = index === safeIndex;
                      return (
                        <a
                          key={item.key}
                          href={item.href}
                          className={`search-result ${active ? "is-active" : ""}`}
                          onMouseEnter={() => setActiveIndex(index)}
                          onClick={close}
                        >
                          <ResultIcon item={item} />
                          <span className="search-result-copy">
                            <span className="search-result-title">{item.title}</span>
                            <span className="search-result-sub">{item.sub}</span>
                          </span>
                          {active ? (
                            <span className="search-result-enter">
                              Open <Icon name="arrow-right" size={12} />
                            </span>
                          ) : (
                            <Icon name="chevron-right" size={13} className="search-result-chevron" />
                          )}
                        </a>
                      );
                    })}
                  </section>
                ))
              ) : (
                <div className="search-empty">
                  <span className="empty-mark">
                    <Icon name="search" size={22} />
                  </span>
                  <strong>No matches for “{trimmed}”</strong>
                  <p>Try a name, record code, centre, area, school, guardian or subject.</p>
                </div>
              )}
            </div>

            <div className="search-footer">
              {hasQuery ? (
                <span>
                  <strong>{results.total}</strong> result{results.total === 1 ? "" : "s"} across all records
                </span>
              ) : (
                <span>
                  {db.children.length} children · {db.educators.length} educators · {CENTRES.length}{" "}
                  centres
                </span>
              )}
              {hasQuery ? (
                <a
                  className="search-view-all"
                  href={`#/search?q=${encodeURIComponent(trimmed)}`}
                  onClick={close}
                >
                  Search all results <Icon name="arrow-right" size={12} />
                </a>
              ) : (
                <span className="search-hints">
                  <kbd>↑</kbd>
                  <kbd>↓</kbd> move <kbd>Enter</kbd> open
                </span>
              )}
            </div>
          </div>
        </div>,
            document.body,
          )
        : null}
    </>
  );
}
