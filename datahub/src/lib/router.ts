import { useEffect, useState } from "react";

export interface Route {
  hash: string;
  path: string;
  segments: string[];
  query: URLSearchParams;
}

function parseHash(): Route {
  if (typeof window === "undefined") {
    return { hash: "", path: "/overview", segments: ["overview"], query: new URLSearchParams() };
  }
  const raw = window.location.hash.replace(/^#/, "") || "/overview";
  const [pathPart, queryPart = ""] = raw.split("?");
  const path = pathPart.startsWith("/") ? pathPart : `/${pathPart}`;
  return {
    hash: raw,
    path,
    segments: path.split("/").filter(Boolean),
    query: new URLSearchParams(queryPart),
  };
}

export function navigate(path: string, options: { replace?: boolean } = {}): void {
  const next = path.startsWith("#") ? path : `#${path}`;
  if (options.replace) {
    window.history.replaceState(null, "", next);
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  } else {
    window.location.hash = next;
  }
}

/** Append a safe in-app return path to a link. */
export function withFrom(href: string, fromPath: string): string {
  if (!fromPath) return href;
  const separator = href.includes("?") ? "&" : "?";
  return `${href}${separator}from=${encodeURIComponent(fromPath)}`;
}

export function safeFromPath(raw: string | null): string | null {
  if (!raw) return null;
  if (!raw.startsWith("/") || raw.startsWith("//")) return null;
  return raw;
}

export function returnLink(
  route: Route,
  fallback: string,
  fallbackLabel: string,
): { href: string; label: string; from: string | null } {
  const from = safeFromPath(route.query.get("from"));
  if (!from) return { href: `#${fallback}`, label: fallbackLabel, from: null };
  const pathOnly = from.split("?")[0];
  let label = fallbackLabel;
  if (pathOnly === "/search") label = "Back to search";
  else if (pathOnly === "/centres") label = "Back to centres";
  else if (pathOnly.startsWith("/centres/")) label = "Back to centre";
  else if (pathOnly === "/children") label = "Back to children";
  else if (pathOnly.startsWith("/children/")) label = "Back to child";
  else if (pathOnly === "/educators") label = "Back to educators";
  else if (pathOnly.startsWith("/educators/")) label = "Back to educator";
  return { href: `#${from}`, label, from };
}

export function useHashRoute(): Route {
  const [route, setRoute] = useState<Route>(() => parseHash());
  useEffect(() => {
    const onChange = () => setRoute(parseHash());
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);
  return route;
}
