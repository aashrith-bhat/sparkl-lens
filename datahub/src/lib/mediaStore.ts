import { useSyncExternalStore } from "react";
import type { LocalDemoMediaItem } from "../types";

/**
 * In-memory demo media store.
 *
 * Uploaded files and their object URLs live only for the current browser tab's
 * JavaScript session: they are never uploaded, never written to localStorage
 * and disappear on reload. This is intentional for the placeholder build.
 */
const EMPTY: LocalDemoMediaItem[] = [];
const localByUid: Record<string, LocalDemoMediaItem[]> = {};
const listeners = new Set<() => void>();
let version = 0;

function emit(): void {
  version += 1;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function keyFor(uid: string): string {
  return uid.trim().toUpperCase();
}

export function getLocalMedia(uid: string): LocalDemoMediaItem[] {
  return localByUid[keyFor(uid)] ?? EMPTY;
}

export function addLocalMedia(uid: string, item: LocalDemoMediaItem): void {
  const key = keyFor(uid);
  localByUid[key] = [item, ...(localByUid[key] ?? [])];
  emit();
}

export function useLocalMedia(uid: string): LocalDemoMediaItem[] {
  return useSyncExternalStore(
    subscribe,
    () => getLocalMedia(uid),
    () => EMPTY,
  );
}

export function getLocalMediaVersion(): number {
  return version;
}

/** Re-renders when any child receives a browser-local upload. */
export function useLocalMediaVersion(): number {
  return useSyncExternalStore(subscribe, getLocalMediaVersion, () => 0);
}

export function createLocalMediaId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `demo-${crypto.randomUUID()}`;
  }
  return `demo-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}
