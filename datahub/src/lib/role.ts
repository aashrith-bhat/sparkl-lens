import { useCallback, useEffect, useMemo, useState } from "react";
import { ROLE_MODEL } from "../data/students";
import type { RoleDefinition, RoleId } from "../types";

/**
 * Simulated prototype role switch.
 *
 * This is deliberately NOT authentication: the chosen role lives in
 * sessionStorage for this browser tab only, anyone can switch it, and there are
 * no passwords, accounts or server-side checks. The route guard built on this
 * hook is a prototype access rule for demonstrating the head-only Educator
 * view — it must be replaced with real authentication and authorisation before
 * any real records are stored.
 */
export const ROLE_STORAGE_KEY = ROLE_MODEL.storageKey;
export const ROLE_CHANGE_EVENT = "sparkl-role-change";

export function isRoleId(value: unknown): value is RoleId {
  return value === "head" || value === "educator" || value === "viewer";
}

export function readStoredRole(): RoleId | null {
  try {
    const value = window.sessionStorage.getItem(ROLE_STORAGE_KEY);
    return isRoleId(value) ? value : null;
  } catch {
    return null;
  }
}

function emitRoleChange(): void {
  window.dispatchEvent(new Event(ROLE_CHANGE_EVENT));
}

export function storeRole(role: RoleId): void {
  try {
    window.sessionStorage.setItem(ROLE_STORAGE_KEY, role);
  } catch {
    // Storage unavailable (private mode / blocked): the role still falls back to
    // the default viewer on the next read. Nothing sensitive is stored here.
  }
  emitRoleChange();
}

export function clearStoredRole(): void {
  try {
    window.sessionStorage.removeItem(ROLE_STORAGE_KEY);
  } catch {
    // ignore
  }
  emitRoleChange();
}

export function getRoleDefinition(role: RoleId): RoleDefinition {
  const found = ROLE_MODEL.roles.find((item) => item.id === role);
  if (found) return found;
  const fallback = ROLE_MODEL.roles.find((item) => item.id === ROLE_MODEL.defaultRole);
  return (
    fallback ?? {
      id: "viewer",
      label: "General viewer",
      summary: "Shared student and centre records only.",
      canOpenEducatorDirectory: false,
      canOpenEducatorView: false,
      accessChip: "Staff records: blocked",
    }
  );
}

export interface RoleSession {
  /** Effective simulated role — defaults to General viewer when nobody is signed in. */
  role: RoleId;
  /** Stored simulated role, or null when nobody is signed in. */
  storedRole: RoleId | null;
  roleDef: RoleDefinition;
  isHead: boolean;
  setRole: (role: RoleId) => void;
  clearRole: () => void;
}

export function useRoleSession(): RoleSession {
  const [storedRole, setStoredRole] = useState<RoleId | null>(() => readStoredRole());

  useEffect(() => {
    const refresh = () => setStoredRole(readStoredRole());
    window.addEventListener(ROLE_CHANGE_EVENT, refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener(ROLE_CHANGE_EVENT, refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);

  const role: RoleId = storedRole ?? ROLE_MODEL.defaultRole;
  const roleDef = useMemo(() => getRoleDefinition(role), [role]);
  const setRole = useCallback((next: RoleId) => {
    storeRole(next);
    setStoredRole(next);
  }, []);
  const clearRole = useCallback(() => {
    clearStoredRole();
    setStoredRole(null);
  }, []);

  return {
    role,
    storedRole,
    roleDef,
    isHead: roleDef.canOpenEducatorView,
    setRole,
    clearRole,
  };
}

/** Accept only local in-app paths for the post-sign-in redirect. */
export function safeNextPath(raw: string | null): string | null {
  if (!raw) return null;
  const value = raw.trim();
  if (!value.startsWith("/") || value.startsWith("//")) return null;
  if (value.includes("\\") || value.includes("://")) return null;
  if (value.startsWith("/sign-in")) return null;
  return value;
}

/** Whether a simulated role may open a local path (used when switching roles). */
export function roleCanAccessPath(role: RoleId, path: string): boolean {
  const pathname = path.split("?")[0].split("#")[0] || "/students";
  const roleDef = getRoleDefinition(role);
  if (pathname === "/educators" || pathname.startsWith("/educators/")) {
    return roleDef.canOpenEducatorDirectory;
  }
  if (pathname === "/educator-view" || pathname.startsWith("/educator-view/")) {
    return roleDef.canOpenEducatorView;
  }
  return true;
}
