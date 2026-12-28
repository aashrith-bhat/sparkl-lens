import { useEffect, useMemo, useState } from "react";
import { SUBJECT_IDS, getLadder } from "../data/students";
import { getSimulatedMedia } from "../data/simulatedMedia";
import type {
  CentreInfo,
  MediaItem,
  MediaKind,
  Student,
  SubjectId,
} from "../types";
import { formatAcademicYear, formatDate } from "../lib/format";
import { actualGradeOf } from "../lib/reports";
import { formatDuration, formatFileSize } from "../lib/mediaFormat";
import { getLocalMedia, useLocalMediaVersion } from "../lib/mediaStore";
import { withFrom } from "../lib/router";
import { Icon } from "./Icon";
import { Modal } from "./Modal";
import { ProfileSection } from "./ProfileSection";
import { SimulatedMediaArt } from "./SimulatedMediaArt";
import { SimulatedVideoPlayer } from "./StudentMediaSection";
import { Avatar } from "./ui";

type MediaFilter = "all" | MediaKind;
type SubjectFilter = "all" | SubjectId;
type ChildFilter = "all" | string;

interface CentreMediaEntry {
  item: MediaItem;
  student: Student;
}

const KIND_FILTERS: Array<{ id: MediaFilter; label: string }> = [
  { id: "all", label: "All" },
  { id: "photo", label: "Photos" },
  { id: "video", label: "Videos" },
];

function subjectLabel(subject: SubjectId): string {
  return getLadder(subject).label;
}

function sortItems(entries: CentreMediaEntry[]): CentreMediaEntry[] {
  return [...entries].sort((a, b) => {
    if (a.item.date !== b.item.date) return b.item.date.localeCompare(a.item.date);
    if (a.item.recordType !== b.item.recordType) {
      return a.item.recordType === "local-demo" ? -1 : 1;
    }
    return a.item.id.localeCompare(b.item.id);
  });
}

function MediaVisual({ item, className }: { item: MediaItem; className?: string }) {
  if (item.recordType === "simulated") {
    return <SimulatedMediaArt scene={item.scene} palette={item.palette} className={className} />;
  }
  if (item.kind === "photo") {
    return (
      <img
        className={className}
        src={item.objectUrl}
        alt={item.caption || item.fileName}
        loading="lazy"
      />
    );
  }
  return (
    <video
      className={className}
      src={item.objectUrl}
      muted
      playsInline
      preload="metadata"
      aria-hidden="true"
    />
  );
}

function CentreMediaCard({
  entry,
  onOpen,
}: {
  entry: CentreMediaEntry;
  onOpen: () => void;
}) {
  const { item, student } = entry;
  const kindLabel = item.kind === "photo" ? "Photo" : "Video";
  const subject = subjectLabel(item.subject);
  return (
    <article
      className={`media-card${item.recordType === "local-demo" ? " media-card--local" : ""}`}
    >
      <button
        type="button"
        className="media-card-button"
        onClick={onOpen}
        aria-label={`Open ${kindLabel.toLowerCase()}${
          item.kind === "video" ? " preview" : ""
        } for ${student.displayName}: ${item.caption}`}
      >
        <span className="media-thumb">
          <MediaVisual item={item} className="media-thumb-visual" />
          <span className={`media-kind-pill media-kind-pill--${item.kind} media-thumb-kind`}>
            <Icon name={item.kind === "photo" ? "image" : "video"} size={11} />
            {kindLabel}
          </span>
          <span className={`media-subject-pill media-subject-pill--${item.subject} media-thumb-subject`}>
            {subject}
          </span>
          {item.recordType === "local-demo" ? (
            <span className="media-thumb-demo">Demo upload</span>
          ) : null}
          {item.kind === "video" ? (
            <>
              <span className="media-thumb-play" aria-hidden="true">
                <Icon name="play" size={20} />
              </span>
              <span className="media-thumb-duration">
                <Icon name="play" size={9} /> {formatDuration(item.durationSeconds)}
              </span>
            </>
          ) : null}
        </span>
        <span className="media-card-copy">
          <span className="media-card-caption">{item.caption}</span>
          <span className="media-card-meta">
            <span>
              <Icon name="calendar" size={11} /> {formatDate(item.date)}
            </span>
            <span className="media-card-dot" aria-hidden="true">
              ·
            </span>
            <span>{subject}</span>
            <span className="media-card-dot" aria-hidden="true">
              ·
            </span>
            <span>{formatAcademicYear(item.academicYear)}</span>
          </span>
        </span>
      </button>
    </article>
  );
}

function CentreMediaViewer({
  entries,
  entry,
  onNavigate,
  onClose,
}: {
  entries: CentreMediaEntry[];
  entry: CentreMediaEntry;
  onNavigate: (id: string) => void;
  onClose: () => void;
}) {
  const { item, student } = entry;
  const index = Math.max(
    0,
    entries.findIndex((candidate) => candidate.item.id === item.id),
  );
  const hasMultiple = entries.length > 1;
  const previous = hasMultiple ? entries[(index - 1 + entries.length) % entries.length] : null;
  const next = hasMultiple ? entries[(index + 1) % entries.length] : null;

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!hasMultiple) return;
      if (event.key === "ArrowLeft" && previous) onNavigate(previous.item.id);
      if (event.key === "ArrowRight" && next) onNavigate(next.item.id);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [hasMultiple, previous, next, onNavigate]);

  const kindLabel = item.kind === "photo" ? "Photo" : "Video";
  const subject = subjectLabel(item.subject);
  const sourceLabel =
    item.recordType === "simulated"
      ? "Illustrated gallery sample"
      : `Device preview · ${item.fileName} (${formatFileSize(item.fileSize)})`;

  return (
    <Modal
      labelledBy="centre-media-viewer-title"
      onClose={onClose}
      size="xl"
      className="media-viewer-modal"
    >
      <div className="media-viewer">
        <div className="media-viewer-stage">
          {item.kind === "photo" ? (
            item.recordType === "simulated" ? (
              <SimulatedMediaArt
                scene={item.scene}
                palette={item.palette}
                className="media-viewer-art"
              />
            ) : (
              <img
                className="media-viewer-img"
                src={item.objectUrl}
                alt={item.caption || item.fileName}
              />
            )
          ) : item.recordType === "simulated" ? (
            <SimulatedVideoPlayer key={item.id} item={item} />
          ) : (
            <video
              key={item.id}
              className="media-viewer-video"
              src={item.objectUrl}
              controls
              playsInline
              preload="metadata"
              aria-label={`Video: ${item.caption || item.fileName}`}
            />
          )}
          {hasMultiple ? (
            <>
              <button
                type="button"
                className="media-viewer-nav media-viewer-nav--prev"
                onClick={() => previous && onNavigate(previous.item.id)}
                aria-label="Previous item"
              >
                <Icon name="arrow-left" size={18} />
              </button>
              <button
                type="button"
                className="media-viewer-nav media-viewer-nav--next"
                onClick={() => next && onNavigate(next.item.id)}
                aria-label="Next item"
              >
                <Icon name="arrow-right" size={18} />
              </button>
            </>
          ) : null}
        </div>

        <aside className="media-viewer-info">
          <div className="media-viewer-pills">
            <span className={`media-kind-pill media-kind-pill--${item.kind}`}>
              <Icon name={item.kind === "photo" ? "image" : "video"} size={12} />
              {kindLabel}
            </span>
            <span className={`media-subject-pill media-subject-pill--${item.subject}`}>
              {subject}
            </span>
            {item.recordType === "local-demo" ? (
              <span className="local-pill">Demo upload</span>
            ) : null}
          </div>
          <h2 id="centre-media-viewer-title">{item.caption}</h2>

          <dl className="media-viewer-facts">
            <div>
              <dt>Date</dt>
              <dd>{formatDate(item.date)}</dd>
            </div>
            <div>
              <dt>Child</dt>
              <dd>
                {student.displayName} <span className="mono">· {student.uid}</span>
              </dd>
            </div>
            <div>
              <dt>Academic year</dt>
              <dd>{formatAcademicYear(item.academicYear)}</dd>
            </div>
            <div>
              <dt>Centre</dt>
              <dd>{item.centreName}</dd>
            </div>
            <div>
              <dt>Subject</dt>
              <dd>{subject}</dd>
            </div>
            <div>
              <dt>Added by</dt>
              <dd>
                {item.uploadedBy}
                {item.recordType === "local-demo" ? " · demo upload" : ""}
              </dd>
            </div>
            {item.kind === "video" ? (
              <div>
                <dt>Length</dt>
                <dd>{formatDuration(item.durationSeconds)}</dd>
              </div>
            ) : null}
            <div>
              <dt>Source</dt>
              <dd>{sourceLabel}</dd>
            </div>
          </dl>

          {item.recordType === "simulated" ? (
            <p className="media-viewer-note">
              This is an illustrated gallery placeholder. No real child photo or video is shown,
              and no media file is stored in this workspace.
            </p>
          ) : (
            <p className="media-viewer-note media-viewer-note--local">
              <Icon name="alert" size={13} /> Demo upload — this file stays in this browser tab
              only, is not uploaded to any server, and disappears on reload.
            </p>
          )}

          <div className="media-viewer-foot">
            <span>
              {index + 1} of {entries.length} in this view
            </span>
            {hasMultiple ? (
              <span className="media-viewer-hint">Use ← → to browse</span>
            ) : null}
          </div>
        </aside>
      </div>
    </Modal>
  );
}

export function CentreGallerySection({
  centre,
  students,
}: {
  centre: CentreInfo;
  students: Student[];
}) {
  const mediaVersion = useLocalMediaVersion();
  const [open, setOpen] = useState(true);
  const [childFilter, setChildFilter] = useState<ChildFilter>("all");
  const [kindFilter, setKindFilter] = useState<MediaFilter>("all");
  const [subjectFilter, setSubjectFilter] = useState<SubjectFilter>("all");
  const [activeId, setActiveId] = useState<string | null>(null);

  const allEntries = useMemo<CentreMediaEntry[]>(() => {
    // mediaVersion is read so browser-local uploads refresh this centre gallery.
    void mediaVersion;
    const entries: CentreMediaEntry[] = [];
    for (const student of students) {
      const local = getLocalMedia(student.uid);
      const simulated = getSimulatedMedia(student.uid);
      for (const item of [...local, ...simulated]) {
        entries.push({ item, student });
      }
    }
    return sortItems(entries);
  }, [students, mediaVersion]);

  const childCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const entry of allEntries) {
      counts.set(entry.student.uid, (counts.get(entry.student.uid) ?? 0) + 1);
    }
    return counts;
  }, [allEntries]);

  const childScoped = allEntries.filter(
    (entry) => childFilter === "all" || entry.student.uid === childFilter,
  );
  const subjectScoped = childScoped.filter(
    (entry) => subjectFilter === "all" || entry.item.subject === subjectFilter,
  );
  const counts: Record<MediaFilter, number> = {
    all: subjectScoped.length,
    photo: subjectScoped.filter((entry) => entry.item.kind === "photo").length,
    video: subjectScoped.filter((entry) => entry.item.kind === "video").length,
  };
  const subjectCounts: Record<SubjectFilter, number> = {
    all: childScoped.length,
    kannada: childScoped.filter((entry) => entry.item.subject === "kannada").length,
    maths: childScoped.filter((entry) => entry.item.subject === "maths").length,
    english: childScoped.filter((entry) => entry.item.subject === "english").length,
  };
  const filtered = allEntries.filter(
    (entry) =>
      (childFilter === "all" || entry.student.uid === childFilter) &&
      (kindFilter === "all" || entry.item.kind === kindFilter) &&
      (subjectFilter === "all" || entry.item.subject === subjectFilter),
  );
  const activeEntry = activeId
    ? allEntries.find((entry) => entry.item.id === activeId) ?? null
    : null;

  const visibleChildren = students.filter((student) => {
    if (childFilter !== "all" && student.uid !== childFilter) return false;
    return filtered.some((entry) => entry.student.uid === student.uid);
  });

  const resetFilters = () => {
    setChildFilter("all");
    setKindFilter("all");
    setSubjectFilter("all");
  };

  const subjectLabelText =
    subjectFilter === "all" ? "" : subjectLabel(subjectFilter);
  const kindLabel = kindFilter === "all" ? "media" : kindFilter === "photo" ? "photos" : "videos";
  const meta = allEntries.length
    ? `${allEntries.length} ${allEntries.length === 1 ? "item" : "items"} · ${visibleChildren.length} ${visibleChildren.length === 1 ? "child" : "children"} · filter by child, media type and subject`
    : "No photos or videos for this centre yet";

  return (
    <>
      <ProfileSection
        id="centre-gallery"
        kicker="Photos & videos"
        title="Gallery"
        sub={`Photos and videos for children who belong to ${centre.name}, categorised by child.`}
        meta={meta}
        open={open}
        onToggle={() => setOpen((current) => !current)}
        className="centre-gallery-panel"
      >
        <div className="centre-gallery-intro" role="note">
          <span className="media-notice-icon" aria-hidden="true">
            <Icon name="cloud" size={16} />
          </span>
          <span>
            Browse gallery items by child, media type and subject. Demo uploads stay on this device
            for this browser tab only and are not uploaded to any server.
          </span>
        </div>

        {allEntries.length === 0 ? (
          <div className="task3-empty">
            <span className="empty-mark">
              <Icon name="image" size={20} />
            </span>
            <div>
              <h3>No photos or videos for children at {centre.name} yet</h3>
              <p>
                Gallery items added to children who belong to this centre will appear here.
              </p>
            </div>
          </div>
        ) : (
          <>
            <div className="centre-gallery-controls">
              <label className="centre-gallery-child-filter">
                <span className="field-label">Child</span>
                <select
                  className="select"
                  value={childFilter}
                  onChange={(event) => setChildFilter(event.target.value)}
                  aria-label={`Filter ${centre.name} gallery by child`}
                >
                  <option value="all">All children ({allEntries.length})</option>
                  {students.map((student) => (
                    <option key={student.uid} value={student.uid}>
                      {student.displayName} ({childCounts.get(student.uid) ?? 0})
                    </option>
                  ))}
                </select>
              </label>

              <div className="media-toolbar centre-gallery-toolbar">
                <div className="media-filter-tabs" role="group" aria-label="Filter centre gallery by media type">
                  {KIND_FILTERS.map((entry) => (
                    <button
                      key={entry.id}
                      type="button"
                      className={`media-filter-tab${kindFilter === entry.id ? " is-active" : ""}`}
                      aria-pressed={kindFilter === entry.id}
                      onClick={() => setKindFilter(entry.id)}
                    >
                      {entry.label}
                      <span>{counts[entry.id]}</span>
                    </button>
                  ))}
                </div>
                <label className="media-subject-filter">
                  <span className="field-label">Subject</span>
                  <select
                    className="select"
                    value={subjectFilter}
                    onChange={(event) => setSubjectFilter(event.target.value as SubjectFilter)}
                    aria-label="Filter centre gallery by subject"
                  >
                    <option value="all">All subjects ({subjectCounts.all})</option>
                    {SUBJECT_IDS.map((subject) => (
                      <option key={subject} value={subject}>
                        {subjectLabel(subject)} ({subjectCounts[subject]})
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </div>

            {visibleChildren.length === 0 ? (
              <div className="media-empty media-empty--filter">
                <span className="media-empty-icon" aria-hidden="true">
                  <Icon name="search" size={24} />
                </span>
                <h3>
                  No {subjectLabelText ? `${subjectLabelText} ` : ""}
                  {kindLabel} match these filters at {centre.name}
                </h3>
                <p>Choose another child, media type or subject to see gallery items.</p>
                <div className="media-empty-actions">
                  <button type="button" className="btn" onClick={resetFilters}>
                    Show all centre media
                  </button>
                </div>
              </div>
            ) : (
              <div className="centre-gallery-groups">
                {visibleChildren.map((student) => {
                  const entries = filtered.filter((entry) => entry.student.uid === student.uid);
                  const studentHref = withFrom(
                    `#/students/${encodeURIComponent(student.uid)}`,
                    `/centres/${centre.id}`,
                  );
                  return (
                    <section
                      className="centre-gallery-group"
                      key={student.uid}
                      aria-labelledby={`centre-gallery-${student.uid}`}
                    >
                      <div className="centre-gallery-group-head">
                        <div className="centre-gallery-child">
                          <Avatar name={student.displayName} size={34} />
                          <div>
                            <h3 id={`centre-gallery-${student.uid}`}>{student.displayName}</h3>
                            <span className="mono">
                              {student.uid} | Grade {actualGradeOf(student)}
                            </span>
                          </div>
                        </div>
                        <span className="year-count">
                          {entries.length} {entries.length === 1 ? "item" : "items"}
                        </span>
                        <a className="centre-gallery-child-link" href={studentHref}>
                          Open child profile <Icon name="arrow-right" size={12} />
                        </a>
                      </div>
                      <div className="media-grid centre-gallery-grid">
                        {entries.map((entry) => (
                          <CentreMediaCard
                            key={entry.item.id}
                            entry={entry}
                            onOpen={() => setActiveId(entry.item.id)}
                          />
                        ))}
                      </div>
                    </section>
                  );
                })}
              </div>
            )}
          </>
        )}
      </ProfileSection>

      {activeEntry ? (
        <CentreMediaViewer
          entries={filtered.length ? filtered : allEntries}
          entry={activeEntry}
          onNavigate={setActiveId}
          onClose={() => setActiveId(null)}
        />
      ) : null}
    </>
  );
}
