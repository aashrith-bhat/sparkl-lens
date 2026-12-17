import { PROFILE_ASSUMPTIONS } from "../data/students";
import type { MediaItem, Student } from "../types";
import { formatDate, plural } from "../lib/format";
import { Icon } from "./Icon";

function formatDuration(seconds: number | undefined): string {
  if (!seconds || seconds <= 0) return "0:00";
  const minutes = Math.floor(seconds / 60);
  const remainder = seconds % 60;
  return `${minutes}:${String(remainder).padStart(2, "0")}`;
}

export function MediaSection({ student }: { student: Student }) {
  const items = [...student.mediaItems].sort((a, b) => {
    if (a.capturedOn !== b.capturedOn) return b.capturedOn.localeCompare(a.capturedOn);
    return a.id.localeCompare(b.id);
  });
  const photos = items.filter((item) => item.type === "photo").length;
  const videos = items.filter((item) => item.type === "video").length;

  return (
    <section
      id="photos-videos"
      className="panel profile-panel media-section"
      aria-labelledby="media-title"
    >
      <div className="section-head">
        <div>
          <p className="section-kicker">Photos &amp; videos</p>
          <h2 id="media-title">Photos and videos</h2>
          <p className="section-sub">
            A bottom gallery for this student or child’s programme moments. Every tile in this
            prototype is a clearly labelled placeholder.
          </p>
        </div>
        <span className="sample-pill">Placeholders only</span>
      </div>

      <div className="media-notice" role="note">
        <Icon name="camera" size={17} />
        <p>
          <strong>No real child photos or videos are used.</strong> These slots contain no image
          or video files. A real upload feature would need guardian consent, staff moderation,
          secure storage and access controls before any child media is added.
        </p>
      </div>

      {items.length === 0 ? (
        <div className="task3-empty">
          <span className="empty-mark">
            <Icon name="camera" size={20} />
          </span>
          <div>
            <h3>No photos or videos added yet</h3>
            <p>
              No simulated media placeholders are stored for {student.displayName}. The gallery is
              ready for future approved media, but no file has been added or invented.
            </p>
          </div>
        </div>
      ) : (
        <>
          <p className="media-counts" role="status">
            Showing <strong>{plural(items.length, "placeholder slot")}</strong> · {photos}{" "}
            {photos === 1 ? "photo" : "photos"} · {videos} {videos === 1 ? "video" : "videos"} · no
            real media files
          </p>

          <div className="media-grid">
            {items.map((item) => (
              <MediaCard key={item.id} item={item} />
            ))}
          </div>
        </>
      )}

      <p className="panel-footnote">{PROFILE_ASSUMPTIONS.media}</p>
    </section>
  );
}

function MediaCard({ item }: { item: MediaItem }) {
  const isVideo = item.type === "video";
  const typeLabel = isVideo ? "Video placeholder" : "Photo placeholder";

  return (
    <article className={`media-card media-card--${item.type}`}>
      <div
        className={`media-visual media-visual--${item.tone}`}
        role="img"
        aria-label={`Simulated ${item.type} placeholder: ${item.title}. No real media file is stored.`}
      >
        <span className="media-type-badge">
          <Icon name={isVideo ? "video" : "camera"} size={13} />
          {typeLabel}
        </span>
        <span className="media-art" aria-hidden="true">
          <span className="media-art-icon">
            <Icon name={isVideo ? "video" : "camera"} size={30} />
          </span>
          {isVideo ? (
            <span className="media-play-mark">
              <Icon name="play" size={18} />
            </span>
          ) : null}
        </span>
        <span className="media-placeholder-label">Simulated placeholder · no file</span>
        {isVideo ? (
          <span className="media-duration">
            <Icon name="play" size={10} /> {formatDuration(item.durationSeconds)}
          </span>
        ) : null}
      </div>

      <div className="media-body">
        <div className="media-title-row">
          <h3>{item.title}</h3>
          <span className="sim-chip">Simulated</span>
        </div>
        <p className="media-caption">{item.caption}</p>
        <p className="media-meta">
          <Icon name="calendar" size={12} />
          {isVideo
            ? `Video slot · ${formatDuration(item.durationSeconds)} · Captured ${formatDate(item.capturedOn)}`
            : `Photo slot · Captured ${formatDate(item.capturedOn)}`}
        </p>
        <span className="media-file-note">
          <Icon name="alert" size={11} /> No image or video file is stored for this slot.
        </span>
      </div>
    </article>
  );
}
