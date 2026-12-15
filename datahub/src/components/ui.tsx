import { useEffect, useRef, type ReactNode } from "react";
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
        {eyebrow ? <p className="page-eyebrow">{eyebrow}</p> : null}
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

export function StatusPill({ status }: { status: string }) {
  const label =
    status === "follow-up"
      ? "Follow up"
      : status === "on-leave"
        ? "On leave"
        : status.charAt(0).toUpperCase() + status.slice(1);
  const tone =
    status === "active" ? "positive" : status === "archived" ? "neutral" : "warning";
  return <span className={`pill pill--${tone}`}>{label}</span>;
}

export function SyncPill({ status }: { status: string }) {
  const label = status === "synced" ? "Synced" : status === "error" ? "Failed" : "Local";
  const tone = status === "synced" ? "positive" : status === "error" ? "negative" : "neutral";
  return (
    <span className={`sync-mini sync-mini--${tone}`}>
      <span className={`sync-dot sync-dot--${tone}`} />
      {label}
    </span>
  );
}

export function CompletenessBar({
  percent,
  showLabel = true,
  compact = false,
}: {
  percent: number;
  showLabel?: boolean;
  compact?: boolean;
}) {
  const tone = percent >= 95 ? "good" : percent >= 80 ? "ok" : "low";
  return (
    <span className={`completeness ${compact ? "is-compact" : ""}`}>
      <span className="completeness-track" aria-hidden="true">
        <span className={`completeness-fill is-${tone}`} style={{ width: `${Math.max(4, percent)}%` }} />
      </span>
      {showLabel ? <span className="completeness-number">{percent}%</span> : null}
    </span>
  );
}

export function EmptyState({
  title,
  body,
  action,
  icon = "children",
}: {
  title: string;
  body: string;
  action?: ReactNode;
  icon?: "children" | "educators" | "centres" | "search" | "book";
}) {
  return (
    <div className="empty-state">
      <span className="empty-mark">
        <Icon name={icon} size={24} />
      </span>
      <h3>{title}</h3>
      <p>{body}</p>
      {action ? <div className="empty-action">{action}</div> : null}
    </div>
  );
}

export function Modal({
  open,
  title,
  description,
  children,
  footer,
  onClose,
  wide = false,
}: {
  open: boolean;
  title: string;
  description?: string;
  children?: ReactNode;
  footer?: ReactNode;
  onClose: () => void;
  wide?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className={`modal ${wide ? "modal--wide" : ""}`}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === ref.current) onClose();
      }}
    >
      <div className="modal-card">
        <div className="modal-head">
          <div>
            <h2>{title}</h2>
            {description ? <p>{description}</p> : null}
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close dialog">
            <Icon name="close" size={18} />
          </button>
        </div>
        <div className="modal-body">{children}</div>
        {footer ? <div className="modal-foot">{footer}</div> : null}
      </div>
    </dialog>
  );
}

export function InfoNote({
  tone = "neutral",
  children,
}: {
  tone?: "neutral" | "warning" | "positive";
  children: ReactNode;
}) {
  return (
    <div className={`info-note info-note--${tone}`}>
      <Icon name={tone === "positive" ? "check" : "alert"} size={15} />
      <div>{children}</div>
    </div>
  );
}
