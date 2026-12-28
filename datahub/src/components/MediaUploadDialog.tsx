import {
  useEffect,
  useRef,
  useState,
  type DragEvent,
  type FormEvent,
} from "react";
import {
  CURRENT_ACADEMIC_YEAR,
  SUBJECT_IDS,
  getLadder,
} from "../data/students";
import type { LocalDemoMediaItem, MediaKind, Student, SubjectId } from "../types";
import { formatAcademicYear, todayInput } from "../lib/format";
import { useAcademicYears, useAllCentres, useAllStudents } from "../lib/dataStore";
import { formatDuration, formatFileSize } from "../lib/mediaFormat";
import { addLocalMedia, createLocalMediaId } from "../lib/mediaStore";
import { Icon } from "./Icon";
import { Modal } from "./Modal";
import { Avatar } from "./ui";

const MAX_DEMO_FILE_MB = 250;
const MAX_DEMO_FILE_BYTES = MAX_DEMO_FILE_MB * 1024 * 1024;

interface PreviewFile {
  file: File;
  kind: MediaKind;
  objectUrl: string;
  durationSeconds?: number;
}

function detectKind(file: File): MediaKind | null {
  if (file.type.startsWith("image/")) return "photo";
  if (file.type.startsWith("video/")) return "video";
  const name = file.name.toLowerCase();
  if (/\.(jpe?g|png|webp|gif|heic|heif|avif)$/.test(name)) return "photo";
  if (/\.(mp4|mov|m4v|webm|ogv|ogg|avi|mkv)$/.test(name)) return "video";
  return null;
}

function eligibleStudents(
  students: Student[],
  centreId: string,
  academicYear: string,
): Student[] {
  return students
    .filter(
      (student) =>
        student.centreId === centreId &&
        student.academicRecords.some((record) => record.academicYear === academicYear),
    )
    .sort((a, b) => a.uid.localeCompare(b.uid));
}

export function MediaUploadDialog({
  currentStudent,
  uploadedBy,
  onClose,
  onAdded,
}: {
  currentStudent: Student;
  uploadedBy: string;
  onClose: () => void;
  onAdded: (uid: string, item: LocalDemoMediaItem) => void;
}) {
  const allCentres = useAllCentres();
  const allStudents = useAllStudents();
  const academicYears = useAcademicYears();
  const defaultYear = academicYears.includes(CURRENT_ACADEMIC_YEAR)
    ? CURRENT_ACADEMIC_YEAR
    : (academicYears[0] ?? CURRENT_ACADEMIC_YEAR);
  const [academicYear, setAcademicYear] = useState(defaultYear);
  const [centreId, setCentreId] = useState(currentStudent.centreId);
  const [selectedUid, setSelectedUid] = useState(currentStudent.uid);
  const [subject, setSubject] = useState<SubjectId | "">("");
  const [query, setQuery] = useState("");
  const [preview, setPreview] = useState<PreviewFile | null>(null);
  const [caption, setCaption] = useState("");
  const [fileError, setFileError] = useState("");
  const [formError, setFormError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const previewRef = useRef<PreviewFile | null>(null);
  const committedRef = useRef(false);

  useEffect(() => {
    previewRef.current = preview;
  }, [preview]);

  useEffect(() => {
    return () => {
      if (previewRef.current && !committedRef.current) {
        URL.revokeObjectURL(previewRef.current.objectUrl);
      }
    };
  }, []);

  const centre = allCentres.find((item) => item.id === centreId);
  const eligible = eligibleStudents(allStudents, centreId, academicYear);
  const selectedStudent = eligible.find((student) => student.uid === selectedUid);
  const trimmedQuery = query.trim().toLowerCase();
  const filteredStudents = eligible.filter((student) => {
    if (!trimmedQuery) return true;
    return (
      student.displayName.toLowerCase().includes(trimmedQuery) ||
      student.uid.toLowerCase().includes(trimmedQuery)
    );
  });

  const resetChildFor = (nextCentreId: string, nextYear: string) => {
    const nextEligible = eligibleStudents(allStudents, nextCentreId, nextYear);
    if (!nextEligible.some((student) => student.uid === selectedUid)) {
      setSelectedUid(nextEligible[0]?.uid ?? "");
    }
  };

  const changeYear = (nextYear: string) => {
    setAcademicYear(nextYear);
    setQuery("");
    setFormError("");
    resetChildFor(centreId, nextYear);
  };

  const changeCentre = (nextCentreId: string) => {
    setCentreId(nextCentreId);
    setQuery("");
    setFormError("");
    resetChildFor(nextCentreId, academicYear);
  };

  const handleFile = (file: File | undefined) => {
    setFormError("");
    setFileError("");
    if (!file) return;
    const kind = detectKind(file);
    if (!kind) {
      setFileError("Choose a photo or video file (for example JPG, PNG, MP4 or MOV).");
      return;
    }
    if (file.size <= 0) {
      setFileError("That file is empty. Choose another photo or video.");
      return;
    }
    if (file.size > MAX_DEMO_FILE_BYTES) {
      setFileError(
        `This demo keeps the file in browser memory, so choose one under ${MAX_DEMO_FILE_MB} MB. Real uploads will use resumable transfer.`,
      );
      return;
    }
    if (preview) URL.revokeObjectURL(preview.objectUrl);
    const objectUrl = URL.createObjectURL(file);
    const next: PreviewFile = { file, kind, objectUrl };
    setPreview(next);

    if (kind === "video") {
      // Read the duration for the card/player badge; not all phone codecs can
      // be decoded in every browser, so failure simply leaves the badge as "Video".
      const probe = document.createElement("video");
      probe.preload = "metadata";
      probe.onloadedmetadata = () => {
        const raw = probe.duration;
        const durationSeconds =
          Number.isFinite(raw) && raw > 0 ? Math.max(1, Math.round(raw)) : undefined;
        setPreview((current) =>
          current && current.objectUrl === objectUrl
            ? { ...current, durationSeconds }
            : current,
        );
      };
      probe.src = objectUrl;
    }
  };

  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    handleFile(event.dataTransfer.files?.[0]);
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError("");
    if (!centre) {
      setFormError("Choose a centre.");
      return;
    }
    if (!selectedStudent) {
      setFormError("Choose the child this photo or video belongs to.");
      return;
    }
    if (!subject) {
      setFormError("Choose the subject for this photo or video.");
      return;
    }
    if (!preview) {
      setFormError("Choose a photo or video first.");
      fileInputRef.current?.focus();
      return;
    }
    const item: LocalDemoMediaItem = {
      id: createLocalMediaId(),
      kind: preview.kind,
      caption:
        caption.trim() || (preview.kind === "photo" ? "Untitled photo" : "Untitled video"),
      date: todayInput(),
      uploadedBy,
      recordType: "local-demo",
      subject,
      academicYear,
      centreId: centre.id,
      centreName: centre.name,
      objectUrl: preview.objectUrl,
      fileName: preview.file.name,
      fileSize: preview.file.size,
      durationSeconds: preview.kind === "video" ? preview.durationSeconds : undefined,
    };
    committedRef.current = true;
    addLocalMedia(selectedStudent.uid, item);
    onAdded(selectedStudent.uid, item);
  };

  const closeDialog = () => {
    if (previewRef.current && !committedRef.current) {
      URL.revokeObjectURL(previewRef.current.objectUrl);
      previewRef.current = null;
    }
    onClose();
  };

  return (
    <Modal labelledBy="upload-dialog-title" onClose={closeDialog} size="lg" className="upload-modal">
      <div className="upload-head">
        <div>
          <p className="section-kicker">Photos &amp; videos · Upload</p>
          <h2 id="upload-dialog-title">Add a photo or video</h2>
          <p className="section-sub">
            Select the academic year, centre, child and subject, then choose a file from this device
            and add an optional caption.
          </p>
        </div>
      </div>

      <form className="upload-form" onSubmit={submit} noValidate>
        <div className="upload-grid">
          <section className="upload-col" aria-labelledby="upload-child-title">
            <h3 id="upload-child-title">
              <span className="upload-step">1</span> Choose academic year, centre and child
            </h3>
            <p className="upload-help">
              Only the Authorised head can add to any child. Choose the year and centre first, then
              select the child.
            </p>

            <div className="upload-context-grid">
              <label className="field">
                <span>Academic year</span>
                <select
                  className="select"
                  value={academicYear}
                  onChange={(event) => changeYear(event.target.value)}
                  aria-label="Upload academic year"
                >
                  {academicYears.map((item) => (
                    <option key={item} value={item}>
                      Academic year {formatAcademicYear(item)}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span>Centre</span>
                <select
                  className="select"
                  value={centreId}
                  onChange={(event) => changeCentre(event.target.value)}
                  aria-label="Upload centre"
                >
                  {allCentres.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {selectedStudent ? (
              <div className="upload-selected-child" aria-live="polite">
                <Avatar name={selectedStudent.displayName} size={34} />
                <div>
                  <span className="upload-selected-label">Adding to</span>
                  <strong>{selectedStudent.displayName}</strong>
                  <span className="mono">
                    {selectedStudent.uid} · {centre?.name ?? selectedStudent.centreName} ·{" "}
                    {formatAcademicYear(academicYear)}
                  </span>
                </div>
              </div>
            ) : null}

            <div className="upload-child-search">
              <Icon name="search" size={15} />
              <input
                type="search"
                className="input"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search by UID or name"
                aria-label="Search children by UID or name"
              />
            </div>

            <div className="upload-child-list" role="radiogroup" aria-label="Choose a child">
              {filteredStudents.length ? (
                filteredStudents.map((student) => {
                  const checked = student.uid === selectedUid;
                  return (
                    <label
                      key={student.uid}
                      className={`upload-child-option${checked ? " is-selected" : ""}`}
                    >
                      <input
                        type="radio"
                        name="upload-child"
                        value={student.uid}
                        checked={checked}
                        onChange={() => {
                          setSelectedUid(student.uid);
                          setFormError("");
                        }}
                        className="upload-child-radio"
                      />
                      <Avatar name={student.displayName} size={28} />
                      <span className="upload-child-copy">
                        <strong>{student.displayName}</strong>
                        <span className="mono">{student.uid}</span>
                      </span>
                      <span className="upload-child-centre">Std {student.currentStandard}</span>
                    </label>
                  );
                })
              ) : (
                <p className="upload-child-empty">
                  {eligible.length === 0
                    ? `No students are recorded at ${centre?.name ?? "this centre"} in Academic year ${formatAcademicYear(academicYear)}.`
                    : `No student matches “${query.trim()}”. Try a UID like SPK-RB-001 or a name.`}
                </p>
              )}
            </div>
          </section>

          <section className="upload-col" aria-labelledby="upload-file-title">
            <h3 id="upload-file-title">
              <span className="upload-step">2</span> Subject, photo or video
            </h3>
            <p className="upload-help">
              Choose the subject, then use a phone camera, photo library or this computer. You can
              also drop a file here.
            </p>

            <label className="field upload-subject-field">
              <span>Subject</span>
              <select
                className="select"
                value={subject}
                onChange={(event) => {
                  setSubject(event.target.value as SubjectId | "");
                  if (formError) setFormError("");
                }}
                aria-label="Upload subject"
              >
                <option value="">Select subject</option>
                {SUBJECT_IDS.map((item) => (
                  <option key={item} value={item}>
                    {getLadder(item).label}
                  </option>
                ))}
              </select>
            </label>

            <div
              className={`upload-dropzone${preview ? " has-preview" : ""}`}
              onDragOver={(event) => event.preventDefault()}
              onDrop={onDrop}
            >
              {preview ? (
                <div className="upload-preview">
                  <div className="upload-preview-stage">
                    {preview.kind === "photo" ? (
                      <img src={preview.objectUrl} alt={`Selected preview: ${preview.file.name}`} />
                    ) : (
                      <video
                        src={preview.objectUrl}
                        controls
                        playsInline
                        preload="metadata"
                        aria-label={`Selected video preview: ${preview.file.name}`}
                      />
                    )}
                  </div>
                  <div className="upload-preview-meta">
                    <span className={`media-kind-pill media-kind-pill--${preview.kind}`}>
                      <Icon name={preview.kind === "photo" ? "image" : "video"} size={12} />
                      {preview.kind === "photo" ? "Photo" : "Video"}
                    </span>
                    <strong title={preview.file.name}>{preview.file.name}</strong>
                    <span>
                      {formatFileSize(preview.file.size)}
                      {preview.kind === "video" && preview.durationSeconds
                        ? ` · ${formatDuration(preview.durationSeconds)}`
                        : ""}
                    </span>
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <Icon name="refresh" size={13} /> Choose another
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  className="upload-dropzone-btn"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <span className="upload-dropzone-icon" aria-hidden="true">
                    <Icon name="upload" size={22} />
                  </span>
                  <strong>Choose a photo or video</strong>
                  <span>
                    Tap to use this phone’s camera or library, or browse this computer
                  </span>
                  <span className="upload-dropzone-limit">
                    Images &amp; videos · demo limit {MAX_DEMO_FILE_MB} MB
                  </span>
                </button>
              )}
              <input
                ref={fileInputRef}
                id="upload-file-input"
                className="sr-only"
                type="file"
                accept="image/*,video/*"
                onChange={(event) => {
                  handleFile(event.target.files?.[0]);
                  event.target.value = "";
                }}
                aria-label="Choose a photo or video file"
              />
            </div>
            {fileError ? (
              <p className="form-error" role="alert">
                {fileError}
              </p>
            ) : null}

            <label className="field upload-caption-field">
              <span>Caption (optional)</span>
              <textarea
                className="textarea"
                rows={2}
                maxLength={160}
                value={caption}
                onChange={(event) => {
                  setCaption(event.target.value);
                  if (formError) setFormError("");
                }}
                placeholder="For example: Reading practice — picture cards"
              />
            </label>

            <div className="upload-demo-notice" role="note">
              <span className="placeholder-pill">Demo only</span>
              <span>
                The file stays on this device for this browser tab and is{" "}
                <strong>not uploaded</strong>. It disappears on reload. Please do not upload real
                child photos or videos yet.
              </span>
            </div>
          </section>
        </div>

        {formError ? (
          <p className="form-error upload-form-error" role="alert">
            {formError}
          </p>
        ) : null}

        <div className="upload-actions">
          <span className="upload-credit">
            Will be recorded as <strong>{uploadedBy}</strong> · demo upload
          </span>
          <div className="upload-action-buttons">
            <button type="button" className="btn" onClick={closeDialog}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              <Icon name="upload" size={14} /> Add to gallery
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
