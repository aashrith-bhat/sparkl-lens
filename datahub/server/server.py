"""Local private backend for Project SparkL Lens.

Stores imported NGO workbook data in a server-side SQLite database
(server/data/sparkl.sqlite) and serves it to the frontend over /api. Real child
records never go into the frontend bundle or browser storage.

Authentication is a local prototype: one shared staff password configured with
SPARKL_STAFF_PASSWORD (default "sparkl"), exchanged for an opaque server-side
session token with a role. Import endpoints are restricted to the "head" role.
This is not production Google Workspace authentication.
"""

from __future__ import annotations

import base64
import hashlib
import hmac
import json
import os
import secrets
import sqlite3
import time
import traceback
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse

from importer import (
    DB_PATH,
    apply_import,
    ensure_db,
    preview_import,
    read_dataset,
)

HOST = os.environ.get("SPARKL_API_HOST", "127.0.0.1")
PORT = int(os.environ.get("SPARKL_API_PORT", "8787"))
STAFF_PASSWORD = os.environ.get("SPARKL_STAFF_PASSWORD", "sparkl")
SESSION_TTL_SECONDS = int(os.environ.get("SPARKL_SESSION_HOURS", "12")) * 3600
MAX_BODY_BYTES = 40 * 1024 * 1024
VALID_ROLES = ("head", "educator")


def now_ms() -> int:
    return int(time.time() * 1000)


def token_hash(token: str) -> str:
    return hashlib.sha256(token.encode("utf-8")).hexdigest()


def auth_db() -> sqlite3.Connection:
    conn = ensure_db()
    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS staff_sessions (
            token_hash TEXT PRIMARY KEY,
            role TEXT NOT NULL CHECK (role IN ('head', 'educator')),
            signed_in_at INTEGER NOT NULL,
            last_seen_at INTEGER NOT NULL,
            expires_at INTEGER NOT NULL
        )
        """
    )
    conn.commit()
    return conn


def create_session(role: str) -> dict:
    token = secrets.token_urlsafe(32)
    now = now_ms()
    expires_at = now + SESSION_TTL_SECONDS * 1000
    conn = auth_db()
    try:
        conn.execute("DELETE FROM staff_sessions WHERE expires_at <= ?", (now,))
        conn.execute(
            "INSERT INTO staff_sessions (token_hash, role, signed_in_at, last_seen_at, expires_at) VALUES (?,?,?,?,?)",
            (token_hash(token), role, now, now, expires_at),
        )
        conn.commit()
    finally:
        conn.close()
    return {
        "token": token,
        "role": role,
        "signedInAt": now,
        "lastSeenAt": now,
        "expiresAt": expires_at,
    }


def lookup_session(token: str) -> dict | None:
    if not token:
        return None
    now = now_ms()
    conn = auth_db()
    try:
        row = conn.execute(
            "SELECT role, signed_in_at, last_seen_at, expires_at FROM staff_sessions WHERE token_hash = ?",
            (token_hash(token),),
        ).fetchone()
        if not row:
            return None
        if int(row["expires_at"]) <= now:
            conn.execute("DELETE FROM staff_sessions WHERE token_hash = ?", (token_hash(token),))
            conn.commit()
            return None
        expires_at = now + SESSION_TTL_SECONDS * 1000
        conn.execute(
            "UPDATE staff_sessions SET last_seen_at = ?, expires_at = ? WHERE token_hash = ?",
            (now, expires_at, token_hash(token)),
        )
        conn.commit()
        return {
            "token": token,
            "role": row["role"],
            "signedInAt": int(row["signed_in_at"]),
            "lastSeenAt": now,
            "expiresAt": expires_at,
        }
    finally:
        conn.close()


def delete_session(token: str) -> None:
    if not token:
        return
    conn = auth_db()
    try:
        conn.execute("DELETE FROM staff_sessions WHERE token_hash = ?", (token_hash(token),))
        conn.commit()
    finally:
        conn.close()


class ApiHandler(BaseHTTPRequestHandler):
    server_version = "SparklLocalBackend/2.0"

    def log_message(self, format: str, *args) -> None:  # noqa: A002
        print(f"[api] {self.address_string()} - {format % args}")

    def _cors(self) -> None:
        origin = self.headers.get("Origin", "")
        if (
            origin.startswith("http://localhost:")
            or origin.startswith("http://127.0.0.1:")
            or origin in ("http://localhost", "http://127.0.0.1")
        ):
            self.send_header("Access-Control-Allow-Origin", origin)
            self.send_header("Vary", "Origin")
        self.send_header(
            "Access-Control-Allow-Headers",
            "Content-Type, Authorization",
        )
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")

    def send_json(self, status: int, payload: object) -> None:
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self._cors()
        self.end_headers()
        self.wfile.write(body)

    def _bearer_token(self) -> str:
        header = self.headers.get("Authorization", "")
        if header.lower().startswith("bearer "):
            return header[7:].strip()
        return ""

    def _require_auth(self, require_head: bool = False) -> dict | None:
        session = lookup_session(self._bearer_token())
        if not session:
            self.send_json(401, {"error": "Your staff session has expired or is not valid. Please sign in again."})
            return None
        if require_head and session["role"] != "head":
            self.send_json(403, {"error": "Only the Authorised head can import data."})
            return None
        return session

    def _read_json(self) -> dict:
        try:
            length = int(self.headers.get("Content-Length", "0"))
        except ValueError as exc:
            raise ValueError("Invalid Content-Length.") from exc
        if length < 0 or length > MAX_BODY_BYTES:
            raise ValueError("Request body is too large.")
        raw = self.rfile.read(length) if length else b"{}"
        try:
            data = json.loads(raw.decode("utf-8"))
        except (UnicodeDecodeError, json.JSONDecodeError) as exc:
            raise ValueError("Request body is not valid JSON.") from exc
        if not isinstance(data, dict):
            raise ValueError("Request body must be a JSON object.")
        return data

    def do_OPTIONS(self) -> None:  # noqa: N802
        self.send_response(204)
        self._cors()
        self.end_headers()

    def do_GET(self) -> None:  # noqa: N802
        path = urlparse(self.path).path
        if path == "/api/health":
            self.send_json(200, {"ok": True, "service": "sparkl-local-backend"})
            return
        if path == "/api/auth/session":
            session = self._require_auth()
            if session:
                self.send_json(200, {"ok": True, **session})
            return
        if path == "/api/dataset":
            session = self._require_auth()
            if not session:
                return
            conn = ensure_db()
            try:
                data = read_dataset(conn)
                logs = [
                    dict(row)
                    for row in conn.execute(
                        "SELECT id, imported_at, kind, filename, academic_year, quarter, centre_id, summary "
                        "FROM import_log ORDER BY id DESC LIMIT 25"
                    ).fetchall()
                ]
            finally:
                conn.close()
            for entry in logs:
                try:
                    entry["summary"] = json.loads(entry["summary"]) if entry.get("summary") else {}
                except json.JSONDecodeError:
                    entry["summary"] = {}
            self.send_json(200, {**data, "importLog": logs, "role": session["role"]})
            return
        self.send_json(404, {"error": "Not found"})

    def do_POST(self) -> None:  # noqa: N802
        path = urlparse(self.path).path
        if path == "/api/auth/sign-in":
            self._handle_sign_in()
            return
        if path == "/api/auth/sign-out":
            delete_session(self._bearer_token())
            self.send_json(200, {"ok": True})
            return
        if path in ("/api/import/preview", "/api/import/apply", "/api/import"):
            session = self._require_auth(require_head=True)
            if not session:
                return
            self._handle_import(path)
            return
        self.send_json(404, {"error": "Not found"})

    def _handle_sign_in(self) -> None:
        try:
            body = self._read_json()
        except ValueError as exc:
            self.send_json(400, {"error": str(exc)})
            return
        password = str(body.get("password", ""))
        role = str(body.get("role", "")).strip().lower()
        if role not in VALID_ROLES:
            self.send_json(400, {"error": "Choose a valid staff role."})
            return
        if not password:
            self.send_json(400, {"error": "Enter the staff password to continue."})
            return
        if not hmac.compare_digest(password.encode("utf-8"), STAFF_PASSWORD.encode("utf-8")):
            self.send_json(401, {"error": "That password is not correct. Check it and try again."})
            return
        session = create_session(role)
        self.send_json(200, {"ok": True, **session})

    def _handle_import(self, path: str) -> None:
        try:
            body = self._read_json()
            kind = str(body.get("kind", ""))
            if kind not in ("children-details", "quarter-report"):
                raise ValueError("Unknown workbook import kind.")
            filename = str(body.get("filename", "")).strip() or "upload.xlsx"
            academic_year = str(body.get("academicYear", "")).strip()
            quarter_raw = body.get("quarter")
            quarter = None if quarter_raw in (None, "", "auto") else int(quarter_raw)
            centre_raw = body.get("centreId")
            if centre_raw is None:
                centre_id = None
            else:
                centre_text = str(centre_raw).strip()
                centre_id = None if centre_text.lower() in ("", "auto", "none") else centre_text
            file_b64 = body.get("fileBase64")
            if not isinstance(file_b64, str) or not file_b64:
                raise ValueError("fileBase64 is required.")
            if file_b64.startswith("data:") and "," in file_b64[:120]:
                file_b64 = file_b64.split(",", 1)[1]
            try:
                file_bytes = base64.b64decode(file_b64, validate=True)
            except Exception as exc:  # noqa: BLE001
                raise ValueError("The uploaded file could not be decoded.") from exc
            if not file_bytes:
                raise ValueError("The uploaded file is empty.")
            if len(file_bytes) > 20 * 1024 * 1024:
                raise ValueError("The workbook is larger than 20 MB.")
            apply = path == "/api/import/apply" or bool(body.get("apply", False))
            if apply:
                result = apply_import(kind, file_bytes, filename, academic_year, quarter, centre_id)
            else:
                result = preview_import(kind, file_bytes, filename, academic_year, quarter, centre_id)
                result = {k: v for k, v in result.items() if not k.startswith("_")}
                result.pop("records", None)
            self.send_json(200, result)
        except Exception as exc:  # noqa: BLE001
            traceback.print_exc()
            self.send_json(400, {"error": str(exc)})


def main() -> None:
    ensure_db()
    auth_db().close()
    print(f"Project SparkL private data backend on http://{HOST}:{PORT}")
    print(f"Database: {DB_PATH}")
    print("Staff password: from SPARKL_STAFF_PASSWORD (default: sparkl)")
    server = ThreadingHTTPServer((HOST, PORT), ApiHandler)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nStopping backend.")
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
