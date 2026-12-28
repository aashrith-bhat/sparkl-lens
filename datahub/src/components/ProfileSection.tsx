import type { ReactNode } from "react";
import { Icon } from "./Icon";

/**
 * Collapsible profile section used on student and skill educator profiles.
 * Headers stay visible as a compact index; content mounts only when open so
 * long profiles do not read like one continuous document.
 */
export function ProfileSection({
  id,
  kicker,
  title,
  sub,
  pill,
  meta,
  open,
  onToggle,
  children,
  className = "",
}: {
  id: string;
  kicker: string;
  title: string;
  sub?: ReactNode;
  pill?: ReactNode;
  meta?: ReactNode;
  open: boolean;
  onToggle: () => void;
  children: ReactNode;
  className?: string;
}) {
  const titleId = `${id}-title`;
  const bodyId = `${id}-body`;
  return (
    <section
      id={id}
      className={`panel profile-panel collapsible-panel${open ? " is-open" : ""}${
        className ? ` ${className}` : ""
      }`}
      aria-labelledby={titleId}
    >
      <div className="collapsible-head">
        <div className="collapsible-copy">
          <p className="section-kicker">{kicker}</p>
          <div className="collapsible-title-line">
            <h2 id={titleId}>{title}</h2>
            {pill ? <span className="collapsible-pill">{pill}</span> : null}
          </div>
          {sub ? <p className="section-sub">{sub}</p> : null}
          {!open && meta ? <p className="collapsible-meta">{meta}</p> : null}
        </div>
        <button
          type="button"
          className="collapsible-toggle"
          onClick={onToggle}
          aria-expanded={open}
          aria-controls={bodyId}
        >
          <span>{open ? "Hide" : "Show"}</span>
          <Icon name={open ? "chevron-down" : "chevron-right"} size={15} />
        </button>
      </div>
      {open ? (
        <div id={bodyId} className="collapsible-body">
          {children}
        </div>
      ) : null}
    </section>
  );
}
