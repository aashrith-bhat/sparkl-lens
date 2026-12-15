import { useEffect, useRef } from "react";
import { useDB } from "../lib/store";
import { isSyncConfigured, syncAll } from "../lib/sync";

export function SyncManager() {
  const db = useDB();
  const dbRef = useRef(db);
  const running = useRef(false);
  const lastDirtyKey = useRef("");
  const lastConfigKey = useRef("");

  useEffect(() => {
    dbRef.current = db;
  });

  useEffect(() => {
    const dirty = [
      ...db.children.filter((item) => item.syncStatus !== "synced").map((item) => `c:${item.id}`),
      ...db.educators.filter((item) => item.syncStatus !== "synced").map((item) => `e:${item.id}`),
    ]
      .sort()
      .join("|");
    const configKey = `${db.settings.syncUrl}|${db.settings.syncKey}`;
    if (configKey !== lastConfigKey.current) {
      lastConfigKey.current = configKey;
      lastDirtyKey.current = "";
    }
    if (!isSyncConfigured(db.settings)) return undefined;

    let cancelled = false;
    const run = async (pullOnly = false) => {
      if (running.current || !navigator.onLine) return;
      running.current = true;
      try {
        await syncAll(dbRef.current.settings, { pullOnly });
      } finally {
        running.current = false;
      }
    };

    let timer: number | undefined;
    if (dirty && dirty !== lastDirtyKey.current) {
      lastDirtyKey.current = dirty;
      timer = window.setTimeout(() => {
        if (!cancelled) void run(false);
      }, 1400);
    }

    const onOnline = () => {
      lastDirtyKey.current = "";
      void run(false);
    };
    window.addEventListener("online", onOnline);
    const interval = window.setInterval(() => {
      if (navigator.onLine && !document.hidden) void run(false);
    }, 60_000);

    return () => {
      cancelled = true;
      if (timer) window.clearTimeout(timer);
      window.clearInterval(interval);
      window.removeEventListener("online", onOnline);
    };
  }, [db.settings, db.children, db.educators]);

  return null;
}
