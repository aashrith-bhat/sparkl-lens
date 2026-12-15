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

export function useHashRoute(): Route {
  const [route, setRoute] = useState<Route>(() => parseHash());
  useEffect(() => {
    const onChange = () => setRoute(parseHash());
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);
  return route;
}
