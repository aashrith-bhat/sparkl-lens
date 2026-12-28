import { useMemo } from "react";
import { ROLE_MODEL } from "../data/students";
import type { RoleDefinition, RoleId } from "../types";
import { useStaffSession, type StaffSessionState } from "./auth";

export function isRoleId(value: unknown): value is RoleId {
  return value === "head" || value === "educator";
}

export function getRoleDefinition(role: RoleId): RoleDefinition {
  const found = ROLE_MODEL.roles.find((item) => item.id === role);
  if (found) return found;
  // Defensive non-head fallback: never grant head access by accident.
  return (
    ROLE_MODEL.roles.find((item) => item.id === "educator") ?? {
      id: "educator",
      label: "Skill Educator (staff)",
      summary: "Signed-in staff role.",
      canOpenEducatorDirectory: false,
      canOpenEducatorView: false,
      accessChip: "Student records access",
    }
  );
}

export interface RoleSession extends StaffSessionState {
  /** Effective signed-in role; pages using this hook only render behind the login gate. */
  role: RoleId;
  roleDef: RoleDefinition;
  isHead: boolean;
}

/**
 * Role helper around the shared staff session. There is no signed-out default
 * view: App.tsx renders only the login screen until a session exists.
 */
export function useRoleSession(): RoleSession {
  const auth = useStaffSession();
  const role: RoleId = auth.role ?? "educator";
  const roleDef = useMemo(() => getRoleDefinition(role), [role]);

  return {
    ...auth,
    role,
    roleDef,
    isHead: auth.roleDef ? auth.roleDef.canOpenEducatorView : false,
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

/** Whether a signed-in role may open a local path. */
export function roleCanAccessPath(role: RoleId, path: string): boolean {
  const pathname = path.split("?")[0].split("#")[0] || "/students";
  const roleDef = getRoleDefinition(role);
  if (pathname === "/educators" || pathname.startsWith("/educators/")) {
    return roleDef.canOpenEducatorDirectory;
  }
  if (pathname === "/educator-view" || pathname.startsWith("/educator-view/")) {
    return roleDef.canOpenEducatorView;
  }
  if (pathname === "/import") {
    return roleDef.canOpenEducatorDirectory;
  }
  return true;
}
