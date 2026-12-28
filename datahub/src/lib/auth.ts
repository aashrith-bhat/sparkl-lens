import { useCallback, useEffect, useState } from "react";
import { ROLE_MODEL } from "../data/students";
import type { RoleDefinition, RoleId } from "../types";
import { apiRequest } from "./api";

/**
 * Prototype staff session.
 *
 * The shared password is verified by the local Python backend, which returns
 * an opaque, expiring session token. The token (not the password and not any
 * child data) is kept in this browser so reloads and new tabs keep working.
 * Production staff sign-in should use individual Google Workspace accounts.
 */
interface SignInResponse {
  token: string;
  role: RoleId;
  signedInAt: number;
  expiresAt: number;
}

const RENEW_AFTER_MS = 30_000;
const CHECK_INTERVAL_MS = 15_000;

export const SESSION_STORAGE_KEY = ROLE_MODEL.storageKey;
export const SESSION_CHANGE_EVENT = "sparkl-session-change";
export const SESSION_TTL_MS = ROLE_MODEL.sessionTtlMinutes * 60 * 1000;
export const SESSION_TTL_MINUTES = ROLE_MODEL.sessionTtlMinutes;

export interface StaffSession {
  role: RoleId;
  token: string;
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
    // in-memory session.
  }
}

function parseSession(raw: string | null, now = Date.now()): StaffSession | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<StaffSession> | null;
    if (!parsed || typeof parsed !== "object") return null;
    if (!isRoleId(parsed.role)) return null;
    if (typeof parsed.token !== "string" || !parsed.token) return null;
    if (typeof parsed.signedInAt !== "number" || !Number.isFinite(parsed.signedInAt)) return null;
    if (typeof parsed.expiresAt !== "number" || !Number.isFinite(parsed.expiresAt)) return null;
    if (parsed.expiresAt <= now) return null;
    return {
      role: parsed.role,
      token: parsed.token,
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

export async function signInStaff(role: RoleId, password: string): Promise<StaffSession> {
  const response = await apiRequest<SignInResponse>("/auth/sign-in", {
    method: "POST",
    body: { password, role },
  });
  const now = Date.now();
  const session: StaffSession = {
    role,
    token: response.token,
    signedInAt: now,
    lastActivityAt: now,
    expiresAt: now + SESSION_TTL_MS,
  };
  writeRaw(JSON.stringify(session));
  emitSessionChange();
  return session;
}

export function signOutStaff(): void {
  const current = getStaffSession();
  writeRaw(null);
  emitSessionChange();
  if (current?.token) {
    void apiRequest("/auth/sign-out", {
      method: "POST",
      token: current.token,
      body: {},
    }).catch(() => {
      // Signing out locally still succeeds if the backend is unavailable.
    });
  }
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
  signIn: (role: RoleId, password: string) => Promise<StaffSession>;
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

  const signIn = useCallback(async (role: RoleId, password: string) => {
    const next = await signInStaff(role, password);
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
