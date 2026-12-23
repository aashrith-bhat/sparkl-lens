import { useCallback, useEffect, useState } from "react";
import { ROLE_MODEL } from "../data/students";
import type { RoleDefinition, RoleId } from "../types";

/**
 * Prototype password gate and staff session.
 *
 * This is deliberately NOT production authentication: the shared password and
 * the session are checked in the browser, anyone who knows the password can
 * choose either staff role, and the password is present in the client bundle.
 * It is only suitable for this simulated-data prototype. Real Workspace
 * sign-in and server-side authorisation are required before storing real
 * records or child media.
 */
const PROTOTYPE_PASSWORD = "sparkl";
const RENEW_AFTER_MS = 30_000;
const CHECK_INTERVAL_MS = 15_000;

export const SESSION_STORAGE_KEY = ROLE_MODEL.storageKey;
export const SESSION_CHANGE_EVENT = "sparkl-session-change";
export const SESSION_TTL_MS = ROLE_MODEL.sessionTtlMinutes * 60 * 1000;
export const SESSION_TTL_MINUTES = ROLE_MODEL.sessionTtlMinutes;

export interface StaffSession {
  role: RoleId;
  signedInAt: number;
  expiresAt: number;
  lastActivityAt: number;
}

let memoryRaw: string | null = null;

function isRoleId(value: unknown): value is RoleId {
  return value === "head" || value === "educator";
}

function readRaw(): string | null {
  try {
    return window.localStorage.getItem(SESSION_STORAGE_KEY);
  } catch {
    return memoryRaw;
  }
}

function writeRaw(value: string | null): void {
  memoryRaw = value;
  try {
    if (value === null) {
      window.localStorage.removeItem(SESSION_STORAGE_KEY);
    } else {
      window.localStorage.setItem(SESSION_STORAGE_KEY, value);
    }
  } catch {
    // Storage unavailable (private mode / blocked): fall back to this tab's
    // in-memory session. Nothing sensitive is stored here.
  }
}

function parseSession(raw: string | null, now = Date.now()): StaffSession | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<StaffSession> | null;
    if (!parsed || typeof parsed !== "object") return null;
    if (!isRoleId(parsed.role)) return null;
    if (typeof parsed.signedInAt !== "number" || !Number.isFinite(parsed.signedInAt)) return null;
    if (typeof parsed.expiresAt !== "number" || !Number.isFinite(parsed.expiresAt)) return null;
    if (parsed.expiresAt <= now) return null;
    return {
      role: parsed.role,
      signedInAt: parsed.signedInAt,
      expiresAt: parsed.expiresAt,
      lastActivityAt:
        typeof parsed.lastActivityAt === "number" && Number.isFinite(parsed.lastActivityAt)
          ? parsed.lastActivityAt
          : parsed.signedInAt,
    };
  } catch {
    return null;
  }
}

function emitSessionChange(): void {
  window.dispatchEvent(new Event(SESSION_CHANGE_EVENT));
}

/** Read the current unexpired session. Expired or malformed sessions are removed. */
export function getStaffSession(): StaffSession | null {
  const raw = readRaw();
  const session = parseSession(raw);
  if (raw !== null && !session) writeRaw(null);
  return session;
}

export function verifyStaffPassword(input: string): boolean {
  return input === PROTOTYPE_PASSWORD;
}

export function signInStaff(role: RoleId): StaffSession {
  const now = Date.now();
  const session: StaffSession = {
    role,
    signedInAt: now,
    lastActivityAt: now,
    expiresAt: now + SESSION_TTL_MS,
  };
  writeRaw(JSON.stringify(session));
  emitSessionChange();
  return session;
}

export function signOutStaff(): void {
  writeRaw(null);
  emitSessionChange();
}

/**
 * Sliding renewal: activity pushes the 60-minute expiry forward. Writes are
 * throttled to at most once every 30 seconds so typing/clicking stays cheap.
 */
export function touchStaffSession(options: { force?: boolean } = {}): StaffSession | null {
  const session = getStaffSession();
  if (!session) return null;
  const now = Date.now();
  const remaining = session.expiresAt - now;
  if (!options.force && remaining > SESSION_TTL_MS - RENEW_AFTER_MS) {
    return session;
  }
  const renewed: StaffSession = {
    ...session,
    lastActivityAt: now,
    expiresAt: now + SESSION_TTL_MS,
  };
  writeRaw(JSON.stringify(renewed));
  emitSessionChange();
  return renewed;
}

export interface StaffSessionState {
  session: StaffSession | null;
  isAuthenticated: boolean;
  role: RoleId | null;
  roleDef: RoleDefinition | null;
  isHead: boolean;
  remainingMs: number;
  signIn: (role: RoleId) => StaffSession;
  signOut: () => void;
}

function getRoleDefinitionOrNull(role: RoleId | null): RoleDefinition | null {
  if (!role) return null;
  return ROLE_MODEL.roles.find((item) => item.id === role) ?? null;
}

export function useStaffSession(): StaffSessionState {
  const [session, setSession] = useState<StaffSession | null>(() => getStaffSession());

  useEffect(() => {
    const refresh = () => setSession(getStaffSession());
    window.addEventListener(SESSION_CHANGE_EVENT, refresh);
    window.addEventListener("storage", refresh);
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    const timer = window.setInterval(refresh, CHECK_INTERVAL_MS);
    return () => {
      window.removeEventListener(SESSION_CHANGE_EVENT, refresh);
      window.removeEventListener("storage", refresh);
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
      window.clearInterval(timer);
    };
  }, []);

  const signIn = useCallback((role: RoleId) => {
    const next = signInStaff(role);
    setSession(next);
    return next;
  }, []);

  const signOut = useCallback(() => {
    signOutStaff();
    setSession(null);
  }, []);

  const role = session?.role ?? null;
  const roleDef = getRoleDefinitionOrNull(role);
  const remainingMs = session ? Math.max(0, session.expiresAt - Date.now()) : 0;

  return {
    session,
    isAuthenticated: Boolean(session && roleDef),
    role,
    roleDef,
    isHead: roleDef?.canOpenEducatorView ?? false,
    remainingMs,
    signIn,
    signOut,
  };
}
