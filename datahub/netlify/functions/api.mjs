import crypto from "node:crypto";

/**
 * Public Netlify demo API.
 *
 * The real Shankara workbook data lives only in the local private Python/SQLite
 * backend. This serverless function lets the public site sign in and browse the
 * simulated demo records that are already part of the frontend bundle. It never
 * contains, receives or stores real child records.
 */
const PASSWORD = process.env.SPARKL_STAFF_PASSWORD || "sparkl";
const SESSION_SECRET =
  process.env.SPARKL_SESSION_SECRET || `sparkl-netlify-demo:${PASSWORD}`;
const SESSION_TTL_MS = 12 * 60 * 60 * 1000;
const VALID_ROLES = new Set(["head", "educator"]);

const DEMO_NOTE =
  "Public Netlify demo: showing simulated records only. Real workbook data stays on the private local backend.";

function json(status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

function sign(data) {
  return crypto.createHmac("sha256", SESSION_SECRET).update(data).digest("base64url");
}

function createToken(role) {
  const now = Date.now();
  const payload = { role, iat: now, exp: now + SESSION_TTL_MS };
  const data = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  return { token: `${data}.${sign(data)}`, now, expiresAt: payload.exp };
}

function verifyToken(token) {
  if (!token) return null;
  const [data, signature] = token.split(".");
  if (!data || !signature) return null;
  const expected = sign(data);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const payload = JSON.parse(Buffer.from(data, "base64url").toString("utf8"));
    if (!payload || typeof payload !== "object") return null;
    if (!VALID_ROLES.has(payload.role)) return null;
    if (typeof payload.exp !== "number" || payload.exp <= Date.now()) return null;
    if (typeof payload.iat !== "number") return null;
    return payload;
  } catch {
    return null;
  }
}

function passwordMatches(input) {
  const a = Buffer.from(String(input), "utf8");
  const b = Buffer.from(PASSWORD, "utf8");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function bearerToken(request) {
  const header = request.headers.get("authorization") || "";
  return header.toLowerCase().startsWith("bearer ") ? header.slice(7).trim() : "";
}

function authorized(request, requireHead = false) {
  const payload = verifyToken(bearerToken(request));
  if (!payload) return { error: json(401, { error: "Your staff session has expired or is not valid. Please sign in again." }) };
  if (requireHead && payload.role !== "head") {
    return { error: json(403, { error: "Only the Authorised head can import data." }) };
  }
  return { session: payload };
}

function routePath(request) {
  const url = new URL(request.url);
  let path = url.pathname;
  if (path.startsWith("/.netlify/functions/api")) {
    path = path.slice("/.netlify/functions/api".length);
  }
  if (!path.startsWith("/api")) {
    if (!path.startsWith("/")) path = `/${path}`;
    path = `/api${path === "/" ? "" : path}`;
  }
  return path;
}

function emptyDataset(role) {
  return {
    students: [],
    centres: [],
    educators: [],
    sections: [],
    reports: [],
    rubrics: [],
    meta: { demoMode: true, demoNote: DEMO_NOTE },
    updatedAt: new Date().toISOString(),
    importLog: [],
    role,
  };
}

function demoImportUnavailable(kind) {
  return {
    kind: kind || "unknown",
    ok: false,
    applied: false,
    errors: [
      "Workbook import is available only in the local private backend. This public Netlify demo does not accept or store real child workbook data.",
    ],
    warnings: [],
    changes: [],
    summary: {},
    assessment: {
      level: "error",
      summary: "Workbook import is disabled in the public demo.",
    },
  };
}

export default async function handler(request) {
  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204 });
  }
  const path = routePath(request);
  if (path === "/api/health") {
    return json(200, { ok: true, service: "sparkl-netlify-demo" });
  }

  if (path === "/api/auth/sign-in" && request.method === "POST") {
    let body;
    try {
      body = await request.json();
    } catch {
      return json(400, { error: "Request body is not valid JSON." });
    }
    const role = String(body?.role || "").trim().toLowerCase();
    const password = String(body?.password || "");
    if (!VALID_ROLES.has(role)) return json(400, { error: "Choose a valid staff role." });
    if (!password) return json(400, { error: "Enter the staff password to continue." });
    if (!passwordMatches(password)) {
      return json(401, { error: "That password is not correct. Check it and try again." });
    }
    const { token, now, expiresAt } = createToken(role);
    return json(200, {
      ok: true,
      token,
      role,
      signedInAt: now,
      lastSeenAt: now,
      expiresAt,
    });
  }

  if (path === "/api/auth/sign-out") {
    return json(200, { ok: true });
  }

  if (path === "/api/auth/session") {
    const auth = authorized(request);
    if (auth.error) return auth.error;
    return json(200, {
      ok: true,
      role: auth.session.role,
      signedInAt: auth.session.iat,
      lastSeenAt: Date.now(),
      expiresAt: auth.session.exp,
    });
  }

  if (path === "/api/dataset") {
    const auth = authorized(request);
    if (auth.error) return auth.error;
    return json(200, emptyDataset(auth.session.role));
  }

  if (
    path === "/api/import" ||
    path === "/api/import/preview" ||
    path === "/api/import/apply"
  ) {
    const auth = authorized(request, true);
    if (auth.error) return auth.error;
    let kind = "children-details";
    try {
      const body = await request.json();
      if (typeof body?.kind === "string") kind = body.kind;
    } catch {
      // Return the demo-import message even if the body cannot be read.
    }
    return json(200, demoImportUnavailable(kind));
  }

  return json(404, { error: "Not found" });
}
