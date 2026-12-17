import type { ReactNode } from "react";
import { initials } from "../lib/format";
import { Icon } from "./Icon";

export function PageHeader({
  eyebrow,
  title,
  subline,
  actions,
}: {
  eyebrow?: string;
  title: string;
  subline?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <header className="page-head">
      <div className="page-head-copy">
        {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
        <h1>{title}</h1>
        {subline ? <p className="page-sub">{subline}</p> : null}
      </div>
      {actions ? <div className="page-actions">{actions}</div> : null}
    </header>
  );
}

const AVATAR_TONES = ["amber", "forest", "blue", "rose", "teal", "plum"];

export function Avatar({ name, size = 34 }: { name: string; size?: number }) {
  let hash = 0;
  for (let index = 0; index < name.length; index += 1) {
    hash = (hash * 31 + name.charCodeAt(index)) >>> 0;
  }
  const tone = AVATAR_TONES[hash % AVATAR_TONES.length];
  return (
    <span
      className={`avatar avatar--${tone}`}
      style={{ width: size, height: size, fontSize: Math.max(10, Math.round(size * 0.36)) }}
      aria-hidden="true"
    >
      {initials(name) || "?"}
    </span>
  );
}

export function SimulatedBanner({ children }: { children?: ReactNode }) {
  return (
    <div className="sim-banner" role="note">
      <span className="sim-banner-badge">Simulated data</span>
      <span>
        {children ?? (
          <>
            All student and educator records, marks, exams, tracker remarks and media placeholders
            in this prototype are fictional and clearly labelled as simulated. No real child or
            staff names, photographs, videos, phone numbers, contact details or identifying
            information are used.
          </>
        )}
      </span>
    </div>
  );
}

export function MissingValue({ children = "Not recorded" }: { children?: ReactNode }) {
  return (
    <span className="missing-value">
      <Icon name="alert" size={11} /> {children}
    </span>
  );
}
