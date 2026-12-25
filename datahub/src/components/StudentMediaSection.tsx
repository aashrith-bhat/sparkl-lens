import { useEffect, useMemo, useState } from "react";
import { STUDENTS } from "../data/students";
import { getSimulatedMedia } from "../data/simulatedMedia";
import type {
  LocalDemoMediaItem,
  MediaItem,
  MediaKind,
  SimulatedMediaItem,
  Student,
} from "../types";
import { formatDate } from "../lib/format";
import { formatDuration, formatFileSize } from "../lib/mediaFormat";
import { useLocalMedia } from "../lib/mediaStore";
import { useRoleSession } from "../lib/role";
import { navigate, useHashRoute } from "../lib/router";
import { Icon } from "./Icon";
import { MediaUploadDialog } from "./MediaUploadDialog";
import { Modal } from "./Modal";
import { ProfileSection } from "./ProfileSection";
import { SimulatedMediaArt } from "./SimulatedMediaArt";

type MediaFilter = "all" | MediaKind;

const FILTERS: Array<{ id: MediaFilter; label: string }> = [
  { id: "all", label: "All" },
  { id: "photo", label: "Photos" },
  { id: "video", label: "Videos" },
];

function sortMedia(items: MediaItem[]): MediaItem[] {
  return [...items].sort((a, b) => {
    if (a.date !== b.date) return b.date.localeCompare(a.date);
    if (a.recordType !== b.recordType) return a.recordType === "local-demo" ? -1 : 1;
    return a.id.localeCompare(b.id);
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

function MediaCard({ item, onOpen }: { item: MediaItem; onOpen: () => void }) {
  const kindLabel = item.kind === "photo" ? "Photo" : "Video";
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
        }: ${item.caption}`}
      >
        <span className="media-thumb">
          <MediaVisual item={item} className="media-thumb-visual" />
          <span className={`media-kind-pill media-kind-pill--${item.kind} media-thumb-kind`}>
            <Icon name={item.kind === "photo" ? "image" : "video"} size={11} />
            {kindLabel}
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
            <span>
              {item.recordType === "simulated" ? "Simulated sample" : "This session only"}
            </span>
          </span>
        </span>
      </button>
    </article>
  );
}

function SimulatedVideoPlayer({ item }: { item: SimulatedMediaItem }) {
  const total = item.durationSeconds && item.durationSeconds > 0 ? item.durationSeconds : 60;
  const [playing, setPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setElapsed((previous) => Math.min(total, previous + 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [playing, total]);

  useEffect(() => {
    if (playing && elapsed >= total) setPlaying(false);
  }, [playing, elapsed, total]);

  const toggle = () => {
    if (!playing && elapsed >= total) setElapsed(0);
    setPlaying((current) => !current);
  };
  const progress = total > 0 ? Math.min(100, (elapsed / total) * 100) : 0;

  return (
    <div className="sim-player">
      <div className="sim-player-art">
        <SimulatedMediaArt scene={item.scene} palette={item.palette} className="sim-player-svg" />
        <div className="sim-player-shade" aria-hidden="true" />
        {!playing ? (
          <button
            type="button"
            className="sim-player-center"
            onClick={toggle}
            aria-label={
              elapsed >= total ? "Replay simulated video preview" : "Play simulated video preview"
            }
          >
            <span>
              <Icon name="play" size={26} />
            </span>
            <small>{elapsed >= total ? "Replay simulated clip" : "Play simulated clip"}</small>
          </button>
        ) : null}
        <span className="sim-player-watermark">Simulated video · no video file</span>
      </div>
      <div className="sim-player-controls">
        <button
          type="button"
          className="sim-player-toggle"
          onClick={toggle}
          aria-label={playing ? "Pause simulated video preview" : "Play simulated video preview"}
        >
          <Icon name={playing ? "pause" : "play"} size={16} />
        </button>
        <span className="sim-player-time">
          {formatDuration(elapsed)} / {formatDuration(total)}
        </span>
        <div
          className="sim-player-track"
          role="progressbar"
          aria-label="Simulated playback progress"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={Math.round(elapsed)}
        >
          <span style={{ width: `${progress}%` }} />
        </div>
      </div>
    </div>
  );
}

function MediaViewer({
  items,
  item,
  student,
  onNavigate,
  onClose,
}: {
  items: MediaItem[];
  item: MediaItem;
  student: Student;
  onNavigate: (id: string) => void;
  onClose: () => void;
}) {
  const index = Math.max(
    0,
    items.findIndex((entry) => entry.id === item.id),
  );
  const hasMultiple = items.length > 1;
  const previous = hasMultiple ? items[(index - 1 + items.length) % items.length] : null;
  const next = hasMultiple ? items[(index + 1) % items.length] : null;

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!hasMultiple) return;
      if (event.key === "ArrowLeft" && previous) onNavigate(previous.id);
      if (event.key === "ArrowRight" && next) onNavigate(next.id);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [hasMultiple, previous, next, onNavigate]);

  const kindLabel = item.kind === "photo" ? "Photo" : "Video";
  const sourceLabel =
    item.recordType === "simulated"
      ? "Simulated sample placeholder"
      : `Device preview · ${item.fileName} (${formatFileSize(item.fileSize)})`;

  return (
    <Modal
      labelledBy="media-viewer-title"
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
                onClick={() => previous && onNavigate(previous.id)}
                aria-label="Previous item"
              >
                <Icon name="arrow-left" size={18} />
              </button>
              <button
                type="button"
                className="media-viewer-nav media-viewer-nav--next"
                onClick={() => next && onNavigate(next.id)}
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
            {item.recordType === "simulated" ? (
              <span className="sample-pill">Simulated media</span>
            ) : (
              <span className="local-pill">Demo upload</span>
            )}
          </div>
          <h2 id="media-viewer-title">{item.caption}</h2>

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
              This is an illustrated placeholder for the gallery layout. No real child photo or
              video is shown, and no media file is stored in this prototype.
            </p>
          ) : (
            <p className="media-viewer-note media-viewer-note--local">
              <Icon name="alert" size={13} /> Demo upload — this file stays in this browser session
              only, is not uploaded to any server, and disappears on reload.
            </p>
          )}

          <div className="media-viewer-foot">
            <span>
              {index + 1} of {items.length} in this view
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

export function StudentMediaSection({
  student,
  open,
  onToggle,
}: {
  student: Student;
  open: boolean;
  onToggle: () => void;
}) {
  const route = useHashRoute();
  const roleSession = useRoleSession();
  const localItems = useLocalMedia(student.uid);
  const simulatedItems = useMemo(() => getSimulatedMedia(student.uid), [student.uid]);
  const [filter, setFilter] = useState<MediaFilter>("all");
  const [activeId, setActiveId] = useState<string | null>(null);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState(() =>
    route.query.get("section") === "photos-videos" && route.query.get("added") === "1"
      ? `Demo upload added to ${student.displayName}’s gallery for this browser session. Nothing was uploaded.`
      : "",
  );

  const allItems = useMemo(
    () => sortMedia([...localItems, ...simulatedItems]),
    [localItems, simulatedItems],
  );
  const photoCount = allItems.filter((item) => item.kind === "photo").length;
  const videoCount = allItems.filter((item) => item.kind === "video").length;
  const filtered = allItems.filter((item) => filter === "all" || item.kind === filter);
  const activeItem = activeId ? allItems.find((item) => item.id === activeId) ?? null : null;
  const viewerItems = filtered.length ? filtered : allItems;

  const routeUid =
    route.segments[0] === "students" && route.segments[1]
      ? decodeURIComponent(route.segments[1])
      : "";
  const routeMatchesStudent = routeUid.toUpperCase() === student.uid.toUpperCase();

  useEffect(() => {
    if (!routeMatchesStudent) return;
    if (route.query.get("section") === "photos-videos" && route.query.get("added") === "1") {
      navigate(`/students/${encodeURIComponent(student.uid)}?section=photos-videos`, {
        replace: true,
      });
    }
  }, [routeMatchesStudent, route.query, student.uid]);

  const counts: Record<MediaFilter, number> = {
    all: allItems.length,
    photo: photoCount,
    video: videoCount,
  };

  const filterLabel = filter === "photo" ? "photos" : "videos";

  const handleAdded = (targetUid: string, item: LocalDemoMediaItem) => {
    setUploadOpen(false);
    setFilter("all");
    const target = STUDENTS.find((entry) => entry.uid === targetUid);
    if (targetUid !== student.uid) {
      navigate(
        `/students/${encodeURIComponent(targetUid)}?section=photos-videos&added=1`,
        { replace: false },
      );
      return;
    }
    setSuccessMessage(
      `${item.kind === "photo" ? "Photo" : "Video"} added to ${target?.displayName ?? student.displayName}’s gallery for this browser session. Nothing was uploaded.`,
    );
  };

  const uploadedBy = roleSession.roleDef.label;

  const mediaMeta = allItems.length
    ? `${allItems.length} ${allItems.length === 1 ? "item" : "items"} · ${photoCount} ${
        photoCount === 1 ? "photo" : "photos"
      } · ${videoCount} ${videoCount === 1 ? "video" : "videos"} · demo upload available`
    : "No media yet · add a first demo photo or video";

  return (
    <ProfileSection
      id="photos-videos"
      kicker="Photos & videos"
      title="Gallery placeholder"
      sub="How each child’s photos and videos will look. Every signed-in staff member can open any child’s gallery and try the demo upload."
      pill={<span className="sample-pill">Simulated media</span>}
      meta={mediaMeta}
      open={open}
      onToggle={onToggle}
      className="media-panel"
    >
      <div className="media-actions-row">
        <div className="media-notice" role="note">
          <span className="media-notice-icon" aria-hidden="true">
            <Icon name="cloud" size={16} />
          </span>
          <span>
            <strong>Placeholder build.</strong> Sample photos and videos are illustrated
            placeholders, not real children. Demo uploads stay on this device for this browser
            session only and are not uploaded to any server.
          </span>
        </div>
        <button
          type="button"
          className="btn btn-primary media-add-btn"
          onClick={() => setUploadOpen(true)}
        >
          <Icon name="plus" size={14} /> Add photo/video
        </button>
      </div>

      {successMessage ? (
        <p className="media-success" role="status">
          <span>
            <Icon name="check" size={14} /> {successMessage}
          </span>
          <button
            type="button"
            className="media-success-dismiss"
            onClick={() => setSuccessMessage("")}
            aria-label="Dismiss upload message"
          >
            <Icon name="close" size={13} />
          </button>
        </p>
      ) : null}

      <div className="media-toolbar">
        <div className="media-filter-tabs" role="group" aria-label="Filter photos and videos">
          {FILTERS.map((entry) => (
            <button
              key={entry.id}
              type="button"
              className={`media-filter-tab${filter === entry.id ? " is-active" : ""}`}
              aria-pressed={filter === entry.id}
              onClick={() => setFilter(entry.id)}
            >
              {entry.label}
              <span>{counts[entry.id]}</span>
            </button>
          ))}
        </div>
        <p className="media-toolbar-summary">
          {allItems.length
            ? `${allItems.length} ${allItems.length === 1 ? "item" : "items"} · ${photoCount} ${
                photoCount === 1 ? "photo" : "photos"
              } · ${videoCount} ${videoCount === 1 ? "video" : "videos"}`
            : "No media yet"}
        </p>
      </div>

      {allItems.length === 0 ? (
        <div className="media-empty">
          <span className="media-empty-icon" aria-hidden="true">
            <Icon name="image" size={26} />
          </span>
          <h3>No photos or videos for {student.displayName} yet</h3>
          <p>
            This child’s gallery is empty in the placeholder. Use <strong>Add photo/video</strong>{" "}
            to try a demo upload. When real media storage is connected later, uploads from the NGO
            office or an educator’s phone will appear here with their date, uploader and caption.
          </p>
          <button type="button" className="btn btn-primary" onClick={() => setUploadOpen(true)}>
            <Icon name="plus" size={14} /> Add first demo photo/video
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="media-empty media-empty--filter">
          <span className="media-empty-icon" aria-hidden="true">
            <Icon name={filter === "photo" ? "image" : "video"} size={24} />
          </span>
          <h3>
            No {filterLabel} for {student.displayName} yet
          </h3>
          <p>
            {filter === "video"
              ? "This gallery currently has photos only. Add a demo video or switch back to all media."
              : "This gallery currently has videos only. Add a demo photo or switch back to all media."}
          </p>
          <div className="media-empty-actions">
            <button type="button" className="btn" onClick={() => setFilter("all")}>
              Show all media
            </button>
            <button type="button" className="btn btn-primary" onClick={() => setUploadOpen(true)}>
              <Icon name="plus" size={14} /> Add photo/video
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="media-grid">
            {filtered.map((item) => (
              <MediaCard key={item.id} item={item} onOpen={() => setActiveId(item.id)} />
            ))}
          </div>
          {filtered.length > 1 ? (
            <p className="media-swipe-hint" aria-hidden="true">
              Swipe to browse more <Icon name="arrow-right" size={13} />
            </p>
          ) : null}
        </>
      )}

      {activeItem ? (
        <MediaViewer
          items={viewerItems}
          item={activeItem}
          student={student}
          onNavigate={setActiveId}
          onClose={() => setActiveId(null)}
        />
      ) : null}

      {uploadOpen ? (
        <MediaUploadDialog
          currentStudentUid={student.uid}
          uploadedBy={uploadedBy}
          onClose={() => setUploadOpen(false)}
          onAdded={handleAdded}
        />
      ) : null}
    </ProfileSection>
  );
}
