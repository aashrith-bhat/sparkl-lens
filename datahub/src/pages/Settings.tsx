import { useEffect, useState } from "react";
import { CENTRE_FACTS_SOURCE } from "../data/centres";
import {
  exportCentresCsv,
  exportChildrenCsv,
  exportEducatorsCsv,
  exportJson,
} from "../lib/export";
import { relativeDate } from "../lib/format";
import { clearAll, resetDemo, updateSettings, useDB } from "../lib/store";
import { isSyncConfigured, syncAll, testConnection } from "../lib/sync";
import { useOnline } from "../lib/useOnline";
import { syncCounts } from "../lib/analytics";
import { Icon } from "../components/Icon";
import { InfoNote, Modal, PageHeader } from "../components/ui";
import { useToast } from "../components/Toast";

export function SettingsPage() {
  const db = useDB();
  const online = useOnline();
  const toast = useToast();
  const configured = isSyncConfigured(db.settings);
  const counts = syncCounts(db);
  const [url, setUrl] = useState(db.settings.syncUrl);
  const [key, setKey] = useState(db.settings.syncKey);
  const [saving, setSaving] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [message, setMessage] = useState("");
  const [messageTone, setMessageTone] = useState<"neutral" | "good" | "bad">("neutral");
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  useEffect(() => {
    setUrl(db.settings.syncUrl);
    setKey(db.settings.syncKey);
  }, [db.settings.syncUrl, db.settings.syncKey]);

  const dirty = url.trim() !== db.settings.syncUrl || key.trim() !== db.settings.syncKey;
  const canSync = configured && online && !syncing;

  const saveConnection = async () => {
    setSaving(true);
    setMessage("");
    const next = { syncUrl: url.trim(), syncKey: key.trim() };
    updateSettings(next);
    const result = await testConnection(next);
    setMessage(result.message);
    setMessageTone(result.ok ? "good" : "bad");
    setSaving(false);
    if (result.ok) toast("Database connection saved", "positive");
  };

  const syncNow = async () => {
    setSyncing(true);
    setMessage("");
    const result = await syncAll(db.settings);
    setMessage(result.message);
    setMessageTone(result.ok ? "good" : "bad");
    setSyncing(false);
    toast(result.ok ? "Sync complete" : "Sync needs attention", result.ok ? "positive" : "warning");
  };

  return (
    <>
      <PageHeader
        eyebrow="System"
        title="Sync & settings"
        subline="Connect the shared Supabase database, understand offline behaviour and export or reset local data."
      />

      <div className="grid-12 settings-grid">
        <div className="col-8 settings-main">
          <section className="panel settings-panel" aria-labelledby="sync-title">
            <div className="section-head">
              <div>
                <h2 id="sync-title">Shared online database</h2>
                <p className="section-sub">
                  Children and educator records sync through Supabase. Local changes upload first,
                  then updates from other devices are pulled in.
                </p>
              </div>
              <span className={`status-badge ${configured ? "is-ok" : "is-local"}`}>
                {configured ? "Configured" : "Local only"}
              </span>
            </div>

            <div className="form-grid settings-form-grid">
              <label className="field field--wide">
                <span>Supabase project URL</span>
                <input
                  className="input"
                  type="url"
                  value={url}
                  onChange={(event) => setUrl(event.target.value)}
                  placeholder="https://your-project.supabase.co"
                  autoComplete="off"
                />
              </label>
              <label className="field field--wide">
                <span>Anon public key</span>
                <input
                  className="input"
                  type="password"
                  value={key}
                  onChange={(event) => setKey(event.target.value)}
                  placeholder="eyJhbGciOi…"
                  autoComplete="off"
                />
              </label>
            </div>
            <div className="settings-sync-actions">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => void saveConnection()}
                disabled={saving || !url.trim() || !key.trim()}
              >
                {saving ? "Testing…" : "Save & test connection"}
              </button>
              {dirty ? <span className="unsaved-note">Unsaved connection changes</span> : null}
              <button
                type="button"
                className="btn"
                onClick={() => void syncNow()}
                disabled={!canSync}
              >
                <Icon name="sync" size={14} /> {syncing ? "Syncing…" : "Sync now"}
              </button>
            </div>
            {message ? <p className={`settings-message is-${messageTone}`}>{message}</p> : null}

            <dl className="sync-facts">
              <div>
                <dt>Connection</dt>
                <dd>{online ? "Online" : "Offline"}</dd>
              </div>
              <div>
                <dt>Last sync</dt>
                <dd>{db.sync.lastSyncedAt ? relativeDate(db.sync.lastSyncedAt) : "Not yet"}</dd>
              </div>
              <div>
                <dt>{configured ? "Waiting to upload" : "Stored locally"}</dt>
                <dd className="num">
                  {configured ? counts.total : db.children.length + db.educators.length}
                </dd>
              </div>
              <div>
                <dt>Failed records</dt>
                <dd className="num">{counts.errors}</dd>
              </div>
              <div>
                <dt>Device ID</dt>
                <dd className="mono small">{db.deviceId}</dd>
              </div>
            </dl>
            {db.sync.lastError ? (
              <InfoNote tone="warning">
                <strong>Last sync issue:</strong> {db.sync.lastError}
              </InfoNote>
            ) : null}

            <div className="setup-steps">
              <h3>First-time setup</h3>
              <ol>
                <li>Create a Supabase project and note the project URL and anon public key.</li>
                <li>
                  Run <code>datahub/sql/schema.sql</code> in the Supabase SQL editor.
                </li>
                <li>Paste the URL and key above, save and test.</li>
                <li>
                  The local demo data uploads on first sync. Other devices pull it on their next sync.
                </li>
              </ol>
              <p className="source-foot">
                The included Row Level Security policies are permissive for a college prototype. Add
                authentication and tighter policies before storing real child data.
              </p>
            </div>
          </section>

          <section className="panel settings-panel" aria-labelledby="offline-title">
            <div className="section-head">
              <div>
                <h2 id="offline-title">Offline behaviour</h2>
                <p className="section-sub">What works when the school has no internet.</p>
              </div>
            </div>
            <div className="offline-grid">
              <div className="offline-item">
                <span className="offline-icon">
                  <Icon name="offline" size={18} />
                </span>
                <strong>App shell cached</strong>
                <p>The production build is an installable PWA. Load it once online before a visit.</p>
              </div>
              <div className="offline-item">
                <span className="offline-icon">
                  <Icon name="edit" size={18} />
                </span>
                <strong>Edits saved locally</strong>
                <p>Add, edit and archive records without internet. Changes queue on this device.</p>
              </div>
              <div className="offline-item">
                <span className="offline-icon">
                  <Icon name="cloud" size={18} />
                </span>
                <strong>Auto-sync on reconnect</strong>
                <p>When internet returns, queued changes upload and the app pulls the latest records.</p>
              </div>
            </div>
          </section>
        </div>

        <aside className="col-4 settings-side">
          <section className="panel settings-panel" aria-labelledby="export-title">
            <div className="section-head">
              <div>
                <h2 id="export-title">Export &amp; backup</h2>
                <p className="section-sub">
                  {db.children.length} children · {db.educators.length} educators
                </p>
              </div>
            </div>
            <div className="export-list">
              <button type="button" className="export-row" onClick={() => exportChildrenCsv(db.children)}>
                <Icon name="download" size={14} />
                <span>Children CSV</span>
                <Icon name="chevron-right" size={13} />
              </button>
              <button type="button" className="export-row" onClick={() => exportEducatorsCsv(db.educators)}>
                <Icon name="download" size={14} />
                <span>Educators CSV</span>
                <Icon name="chevron-right" size={13} />
              </button>
              <button type="button" className="export-row" onClick={() => exportCentresCsv()}>
                <Icon name="download" size={14} />
                <span>Centres CSV</span>
                <Icon name="chevron-right" size={13} />
              </button>
              <button type="button" className="export-row" onClick={() => exportJson(db)}>
                <Icon name="download" size={14} />
                <span>Full JSON backup</span>
                <Icon name="chevron-right" size={13} />
              </button>
            </div>
            <p className="source-foot">
              Exports are plain files. Treat them as confidential child records and store them on a
              protected device.
            </p>
          </section>

          <section className="panel settings-panel" aria-labelledby="sources-title">
            <h2 id="sources-title" className="aside-title">
              Research &amp; sources
            </h2>
            <p className="side-copy">
              The six centre names, addresses, collaboration years and milestones in this app are based
              on Project SparkL's public website, accessed {CENTRE_FACTS_SOURCE.accessed}.
            </p>
            <div className="source-links">
              <a href={CENTRE_FACTS_SOURCE.url} target="_blank" rel="noreferrer">
                Where We Work — six centres <Icon name="arrow-right" size={12} />
              </a>
              <a
                href="https://www.projectsparkl.org/program/module"
                target="_blank"
                rel="noreferrer"
              >
                Program module — GLAD and educator training <Icon name="arrow-right" size={12} />
              </a>
              <a
                href="https://www.projectsparkl.org/about/approach"
                target="_blank"
                rel="noreferrer"
              >
                About — after-school FLN approach <Icon name="arrow-right" size={12} />
              </a>
            </div>
            <p className="source-foot">
              Child, guardian and educator records are generated demo data. Names, phone numbers and
              journeys are fictional. Replace them with consented NGO records before real use.
            </p>
          </section>

          <section className="panel settings-panel danger-panel" aria-labelledby="reset-title">
            <h2 id="reset-title" className="aside-title">
              Reset local data
            </h2>
            <div className="danger-actions">
              <button type="button" className="btn" onClick={() => setConfirmReset(true)}>
                Restore demo records
              </button>
              <button type="button" className="btn btn-danger" onClick={() => setConfirmClear(true)}>
                Clear all records
              </button>
            </div>
          </section>
        </aside>
      </div>

      <Modal
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        title="Restore demo records?"
        description="Replaces local children and educators with the simulated dataset. Sync connection settings are kept."
        footer={
          <>
            <button type="button" className="btn" onClick={() => setConfirmReset(false)}>
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                resetDemo();
                setConfirmReset(false);
                toast("Demo records restored", "positive");
              }}
            >
              Restore demo
            </button>
          </>
        }
      >
        <p className="small muted">Any records added on this device will be replaced.</p>
      </Modal>

      <Modal
        open={confirmClear}
        onClose={() => setConfirmClear(false)}
        title="Clear all local records?"
        description="Removes children and educators from this device. If sync is configured, the shared database is not deleted."
        footer={
          <>
            <button type="button" className="btn" onClick={() => setConfirmClear(false)}>
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-danger"
              onClick={() => {
                clearAll();
                setConfirmClear(false);
                toast("Local records cleared");
              }}
            >
              Clear records
            </button>
          </>
        }
      >
        <p className="small muted">Export a JSON backup first if you need a copy.</p>
      </Modal>
    </>
  );
}
