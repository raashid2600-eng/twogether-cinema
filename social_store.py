"""
TwoGether Social & Auth Store (SQLite)
Manages saved @username accounts (password scrypt + optional Google OAuth),
long-lived sessions, bidirectional friendships, and server-enforced room locks/members.
"""

from __future__ import annotations

import hashlib
import hmac
import os
import re
import secrets
import sqlite3
import threading
import time
from pathlib import Path
from typing import Any

USERNAME_RE = re.compile(r"^[a-zA-Z0-9._]{3,20}$")
ROOM_CODE_RE = re.compile(r"^[A-Z0-9]{2,16}$")
SESSION_TTL_MS = 90 * 24 * 60 * 60 * 1000
AVATAR_COLORS = ["#f43f5e", "#ec4899", "#fb923c", "#8b5cf6", "#06b6d4", "#10b981"]


def _now_ms() -> int:
    return int(time.time() * 1000)


def _default_db_path() -> Path:
    env_path = os.environ.get("TWOGETHER_DB_PATH")
    if env_path:
        p = Path(env_path)
        p.parent.mkdir(parents=True, exist_ok=True)
        return p
    if os.name == "nt":
        d = Path(os.environ.get("LOCALAPPDATA", str(Path.home()))) / "TwoGetherCinema"
        d.mkdir(parents=True, exist_ok=True)
        return d / "twogether.db"
    d = Path(__file__).resolve().parent / "data"
    try:
        d.mkdir(parents=True, exist_ok=True)
        return d / "twogether.db"
    except OSError:
        return Path("/tmp") / "twogether.db"


def normalize_username(raw: str) -> str:
    return raw.strip().lstrip("@").lower()


def validate_username(raw: str) -> str | None:
    u = normalize_username(raw)
    if not USERNAME_RE.match(u):
        return None
    return u


def _hash_password(password: str, salt: bytes | None = None) -> tuple[str, str]:
    s = salt or secrets.token_bytes(16)
    dk = hashlib.scrypt(password.encode("utf-8"), salt=s, n=16384, r=8, p=1, dklen=32)
    return s.hex(), dk.hex()


def _verify_password(password: str, salt_hex: str, hash_hex: str) -> bool:
    if not salt_hex or not hash_hex:
        return False
    try:
        _, dk_hex = _hash_password(password, bytes.fromhex(salt_hex))
        return hmac.compare_digest(dk_hex, hash_hex)
    except Exception:
        return False


class SocialStore:
    def __init__(self, db_path: Path | None = None) -> None:
        self.db_path = db_path or _default_db_path()
        self._lock = threading.RLock()
        self._conn = sqlite3.connect(str(self.db_path), check_same_thread=False)
        self._conn.row_factory = sqlite3.Row
        self._init_schema()

    def _init_schema(self) -> None:
        with self._lock:
            c = self._conn
            c.execute("PRAGMA journal_mode=WAL;")
            c.executescript(
                """
                CREATE TABLE IF NOT EXISTS users (
                    id TEXT PRIMARY KEY,
                    username TEXT UNIQUE COLLATE NOCASE NOT NULL,
                    display_name TEXT NOT NULL,
                    password_hash TEXT NOT NULL DEFAULT '',
                    password_salt TEXT NOT NULL DEFAULT '',
                    google_sub TEXT DEFAULT NULL,
                    avatar_color TEXT NOT NULL DEFAULT '#f43f5e',
                    created_at INTEGER NOT NULL,
                    last_seen INTEGER NOT NULL
                );
                CREATE TABLE IF NOT EXISTS sessions (
                    token TEXT PRIMARY KEY,
                    user_id TEXT NOT NULL,
                    created_at INTEGER NOT NULL,
                    expires_at INTEGER NOT NULL
                );
                CREATE TABLE IF NOT EXISTS friendships (
                    user_a TEXT NOT NULL,
                    user_b TEXT NOT NULL,
                    status TEXT NOT NULL,
                    requester_id TEXT NOT NULL,
                    created_at INTEGER NOT NULL,
                    PRIMARY KEY (user_a, user_b)
                );
                CREATE TABLE IF NOT EXISTS room_settings (
                    room_code TEXT PRIMARY KEY,
                    owner_id TEXT NOT NULL,
                    title TEXT NOT NULL DEFAULT '',
                    access_mode TEXT NOT NULL DEFAULT 'friends',
                    updated_at INTEGER NOT NULL
                );
                CREATE TABLE IF NOT EXISTS room_members (
                    room_code TEXT NOT NULL,
                    user_id TEXT NOT NULL,
                    added_by TEXT NOT NULL,
                    created_at INTEGER NOT NULL,
                    PRIMARY KEY (room_code, user_id)
                );
                CREATE TABLE IF NOT EXISTS saved_rooms (
                    user_id TEXT NOT NULL,
                    room_code TEXT NOT NULL,
                    last_joined_at INTEGER NOT NULL,
                    PRIMARY KEY (user_id, room_code)
                );
                """
            )
            c.commit()

    def _user_dict(self, row: sqlite3.Row | None) -> dict[str, Any] | None:
        if not row:
            return None
        return {
            "id": row["id"],
            "username": row["username"],
            "displayName": row["display_name"],
            "avatarColor": row["avatar_color"],
            "hasGoogle": bool(row["google_sub"]),
            "createdAt": row["created_at"],
        }

    def get_user_by_id(self, user_id: str) -> dict[str, Any] | None:
        with self._lock:
            row = self._conn.execute("SELECT * FROM users WHERE id = ?", (user_id,)).fetchone()
            return self._user_dict(row)

    def get_user_by_username(self, username: str) -> dict[str, Any] | None:
        u = normalize_username(username)
        with self._lock:
            row = self._conn.execute("SELECT * FROM users WHERE username = ?", (u,)).fetchone()
            return self._user_dict(row)

    def create_session(self, user_id: str) -> str:
        token = secrets.token_urlsafe(32)
        now = _now_ms()
        with self._lock:
            self._conn.execute(
                "INSERT INTO sessions (token, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)",
                (token, user_id, now, now + SESSION_TTL_MS),
            )
            self._conn.execute("UPDATE users SET last_seen = ? WHERE id = ?", (now, user_id))
            self._conn.commit()
        return token

    def verify_session(self, token: str) -> dict[str, Any] | None:
        if not token:
            return None
        now = _now_ms()
        with self._lock:
            row = self._conn.execute(
                """
                SELECT u.* FROM sessions s
                JOIN users u ON u.id = s.user_id
                WHERE s.token = ? AND s.expires_at > ?
                """,
                (token, now),
            ).fetchone()
            if not row:
                return None
            self._conn.execute("UPDATE users SET last_seen = ? WHERE id = ?", (now, row["id"]))
            self._conn.commit()
            return self._user_dict(row)

    def revoke_session(self, token: str) -> None:
        if not token:
            return
        with self._lock:
            self._conn.execute("DELETE FROM sessions WHERE token = ?", (token,))
            self._conn.commit()

    def register_user(self, raw_username: str, password: str, display_name: str = "") -> tuple[dict[str, Any] | None, str | None, str | None]:
        username = validate_username(raw_username)
        if not username:
            return None, None, "Username must be 3–20 characters (letters, numbers, . or _)."
        if len(password or "") < 4:
            return None, None, "Password must be at least 4 characters."
        dname = (display_name or "").strip()[:28] or username
        with self._lock:
            existing = self._conn.execute("SELECT id FROM users WHERE username = ?", (username,)).fetchone()
            if existing:
                return None, None, f"@{username} is already taken. Try signing in instead."
            uid = secrets.token_hex(8)
            salt_hex, hash_hex = _hash_password(password)
            now = _now_ms()
            color = AVATAR_COLORS[sum(ord(ch) for ch in username) % len(AVATAR_COLORS)]
            self._conn.execute(
                """
                INSERT INTO users (id, username, display_name, password_hash, password_salt, avatar_color, created_at, last_seen)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (uid, username, dname, hash_hex, salt_hex, color, now, now),
            )
            self._conn.commit()
            token = self.create_session(uid)
            return self.get_user_by_id(uid), token, None

    def login_user(self, raw_username: str, password: str) -> tuple[dict[str, Any] | None, str | None, str | None]:
        username = normalize_username(raw_username)
        if not username or not password:
            return None, None, "Enter both your username and password."
        with self._lock:
            row = self._conn.execute("SELECT * FROM users WHERE username = ?", (username,)).fetchone()
            if not row:
                return None, None, f"No account found for @{username}."
            if not row["password_hash"] and row["google_sub"]:
                return None, None, "This account uses Google Sign-In."
            if not _verify_password(password, row["password_salt"], row["password_hash"]):
                return None, None, "Incorrect password."
            token = self.create_session(row["id"])
            return self._user_dict(row), token, None

    def upsert_google_user(self, google_sub: str, raw_username: str, display_name: str = "") -> tuple[dict[str, Any] | None, str | None, str | None]:
        with self._lock:
            by_sub = self._conn.execute("SELECT * FROM users WHERE google_sub = ?", (google_sub,)).fetchone()
            if by_sub:
                token = self.create_session(by_sub["id"])
                return self._user_dict(by_sub), token, None
            username = validate_username(raw_username)
            if not username:
                return None, None, "Pick a valid username (3–20 chars: letters, numbers, . or _)."
            taken = self._conn.execute("SELECT id FROM users WHERE username = ?", (username,)).fetchone()
            if taken:
                return None, None, f"@{username} is already taken."
            uid = secrets.token_hex(8)
            dname = (display_name or "").strip()[:28] or username
            now = _now_ms()
            color = AVATAR_COLORS[sum(ord(ch) for ch in username) % len(AVATAR_COLORS)]
            self._conn.execute(
                """
                INSERT INTO users (id, username, display_name, google_sub, avatar_color, created_at, last_seen)
                VALUES (?, ?, ?, ?, ?, ?, ?)
                """,
                (uid, username, dname, google_sub, color, now, now),
            )
            self._conn.commit()
            token = self.create_session(uid)
            return self.get_user_by_id(uid), token, None

    def find_google_user_by_sub(self, google_sub: str) -> dict[str, Any] | None:
        with self._lock:
            row = self._conn.execute("SELECT * FROM users WHERE google_sub = ?", (google_sub,)).fetchone()
            return self._user_dict(row)

    def update_profile(self, user_id: str, display_name: str | None = None, new_password: str | None = None) -> tuple[dict[str, Any] | None, str | None]:
        with self._lock:
            row = self._conn.execute("SELECT * FROM users WHERE id = ?", (user_id,)).fetchone()
            if not row:
                return None, "Account not found."
            if display_name is not None:
                dname = display_name.strip()[:28]
                if not dname:
                    return None, "Display name cannot be empty."
                self._conn.execute("UPDATE users SET display_name = ? WHERE id = ?", (dname, user_id))
            if new_password:
                if len(new_password) < 4:
                    return None, "Password must be at least 4 characters."
                s_hex, h_hex = _hash_password(new_password)
                self._conn.execute(
                    "UPDATE users SET password_hash = ?, password_salt = ? WHERE id = ?",
                    (h_hex, s_hex, user_id),
                )
            self._conn.commit()
            return self.get_user_by_id(user_id), None

    # ---- Friendships ----
    @staticmethod
    def _pair(u1: str, u2: str) -> tuple[str, str]:
        return (u1, u2) if u1 < u2 else (u2, u1)

    def are_friends(self, u1: str, u2: str) -> bool:
        if not u1 or not u2 or u1 == u2:
            return False
        a, b = self._pair(u1, u2)
        with self._lock:
            row = self._conn.execute(
                "SELECT status FROM friendships WHERE user_a = ? AND user_b = ?", (a, b)
            ).fetchone()
            return bool(row and row["status"] == "accepted")

    def add_friend(self, from_user_id: str, target_username: str) -> tuple[str, dict[str, Any] | None, str | None]:
        u = normalize_username(target_username)
        if not u:
            return "error", None, "Enter your friend's @username."
        with self._lock:
            target = self._conn.execute("SELECT * FROM users WHERE username = ?", (u,)).fetchone()
            if not target:
                return "error", None, f"No user found with @{u}."
            tid = target["id"]
            if tid == from_user_id:
                return "error", None, "You can't add yourself as a friend."
            a, b = self._pair(from_user_id, tid)
            existing = self._conn.execute(
                "SELECT * FROM friendships WHERE user_a = ? AND user_b = ?", (a, b)
            ).fetchone()
            if existing:
                if existing["status"] == "accepted":
                    return "error", None, f"@{target['username']} is already your friend."
                if existing["requester_id"] == from_user_id:
                    return "error", None, f"Friend request already sent to @{target['username']}."
                # Mutual request -> auto accept!
                self._conn.execute(
                    "UPDATE friendships SET status = 'accepted' WHERE user_a = ? AND user_b = ?",
                    (a, b),
                )
                self._conn.commit()
                return "accepted", self._user_dict(target), None

            self._conn.execute(
                "INSERT INTO friendships (user_a, user_b, status, requester_id, created_at) VALUES (?, ?, 'pending', ?, ?)",
                (a, b, from_user_id, _now_ms()),
            )
            self._conn.commit()
            return "pending", self._user_dict(target), None

    def respond_friend(self, user_id: str, requester_id: str, accept: bool) -> tuple[bool, str | None]:
        a, b = self._pair(user_id, requester_id)
        with self._lock:
            row = self._conn.execute(
                "SELECT * FROM friendships WHERE user_a = ? AND user_b = ?", (a, b)
            ).fetchone()
            if not row or row["status"] != "pending":
                return False, "Friend request no longer pending."
            if row["requester_id"] == user_id:
                return False, "Only the recipient can accept this request."
            if accept:
                self._conn.execute(
                    "UPDATE friendships SET status = 'accepted' WHERE user_a = ? AND user_b = ?",
                    (a, b),
                )
            else:
                self._conn.execute(
                    "DELETE FROM friendships WHERE user_a = ? AND user_b = ?", (a, b)
                )
            self._conn.commit()
            return True, None

    def remove_friend(self, user_id: str, other_id: str) -> None:
        a, b = self._pair(user_id, other_id)
        with self._lock:
            self._conn.execute(
                "DELETE FROM friendships WHERE user_a = ? AND user_b = ?", (a, b)
            )
            self._conn.commit()

    def get_friends_and_requests(self, user_id: str) -> tuple[list[dict[str, Any]], list[dict[str, Any]], list[dict[str, Any]]]:
        with self._lock:
            rows = self._conn.execute(
                """
                SELECT f.status, f.requester_id, f.created_at,
                       u.id, u.username, u.display_name, u.avatar_color
                FROM friendships f
                JOIN users u ON u.id = CASE WHEN f.user_a = ? THEN f.user_b ELSE f.user_a END
                WHERE f.user_a = ? OR f.user_b = ?
                ORDER BY f.created_at DESC
                """,
                (user_id, user_id, user_id),
            ).fetchall()
        friends: list[dict[str, Any]] = []
        incoming: list[dict[str, Any]] = []
        outgoing: list[dict[str, Any]] = []
        for r in rows:
            item = {
                "id": r["id"],
                "username": r["username"],
                "displayName": r["display_name"],
                "avatarColor": r["avatar_color"],
                "createdAt": r["created_at"],
            }
            if r["status"] == "accepted":
                friends.append(item)
            elif r["requester_id"] == user_id:
                outgoing.append(item)
            else:
                incoming.append(item)
        return friends, incoming, outgoing

    # ---- Room Permissions & Members ----
    def get_room_settings(self, room_code: str) -> dict[str, Any] | None:
        with self._lock:
            row = self._conn.execute(
                """
                SELECT rs.*, u.username AS owner_username, u.display_name AS owner_display_name
                FROM room_settings rs
                JOIN users u ON u.id = rs.owner_id
                WHERE rs.room_code = ?
                """,
                (room_code,),
            ).fetchone()
            if not row:
                return None
            members = self._conn.execute(
                """
                SELECT u.id, u.username, u.display_name, u.avatar_color
                FROM room_members rm
                JOIN users u ON u.id = rm.user_id
                WHERE rm.room_code = ?
                ORDER BY u.username
                """,
                (room_code,),
            ).fetchall()
            raw_mode = row["access_mode"]
            access_mode = "locked" if raw_mode == "locked" else "friends"
            return {
                "roomCode": row["room_code"],
                "ownerId": row["owner_id"],
                "ownerUsername": row["owner_username"],
                "ownerDisplayName": row["owner_display_name"],
                "title": row["title"] or f"Room {row['room_code']}",
                "accessMode": access_mode,
                "updatedAt": row["updated_at"],
                "members": [
                    {
                        "id": m["id"],
                        "username": m["username"],
                        "displayName": m["display_name"],
                        "avatarColor": m["avatar_color"],
                    }
                    for m in members
                ],
            }

    def record_saved_room(self, user_id: str, room_code: str) -> None:
        if not user_id or not room_code:
            return
        with self._lock:
            self._conn.execute(
                """
                INSERT INTO saved_rooms (user_id, room_code, last_joined_at) VALUES (?, ?, ?)
                ON CONFLICT(user_id, room_code) DO UPDATE SET last_joined_at = excluded.last_joined_at
                """,
                (user_id, room_code, _now_ms()),
            )
            self._conn.commit()

    def delete_or_forget_room(self, user_id: str, room_code: str) -> tuple[bool, list[str]]:
        if not user_id or not room_code:
            return False, []
        with self._lock:
            settings = self.get_room_settings(room_code)
            if settings and settings["ownerId"] == user_id:
                rows = self._conn.execute(
                    "SELECT user_id FROM saved_rooms WHERE room_code = ? UNION SELECT user_id FROM room_members WHERE room_code = ?",
                    (room_code, room_code),
                ).fetchall()
                affected = list({r[0] for r in rows} | {user_id})
                self._conn.execute("DELETE FROM saved_rooms WHERE room_code = ?", (room_code,))
                self._conn.execute("DELETE FROM room_members WHERE room_code = ?", (room_code,))
                self._conn.execute("DELETE FROM room_settings WHERE room_code = ?", (room_code,))
                self._conn.commit()
                return True, affected
            self._conn.execute(
                "DELETE FROM saved_rooms WHERE user_id = ? AND room_code = ?",
                (user_id, room_code),
            )
            self._conn.execute(
                "DELETE FROM room_members WHERE user_id = ? AND room_code = ?",
                (user_id, room_code),
            )
            self._conn.commit()
            return False, [user_id]

    def ensure_or_claim_room(self, room_code: str, user_id: str, access_mode: str = "friends", title: str = "") -> dict[str, Any]:
        mode = "locked" if access_mode == "locked" else "friends"
        with self._lock:
            existing = self.get_room_settings(room_code)
            if existing:
                if existing["ownerId"] == user_id and (title or access_mode):
                    self._conn.execute(
                        "UPDATE room_settings SET title = COALESCE(NULLIF(?, ''), title), access_mode = ?, updated_at = ? WHERE room_code = ?",
                        (title.strip()[:40], mode, _now_ms(), room_code),
                    )
                    self._conn.commit()
                self.record_saved_room(user_id, room_code)
                return self.get_room_settings(room_code) or existing
            self._conn.execute(
                "INSERT INTO room_settings (room_code, owner_id, title, access_mode, updated_at) VALUES (?, ?, ?, ?, ?)",
                (room_code, user_id, title.strip()[:40], mode, _now_ms()),
            )
            self._conn.commit()
            self.record_saved_room(user_id, room_code)
            return self.get_room_settings(room_code)  # type: ignore[return-value]

    def set_room_access(self, room_code: str, actor_user_id: str, access_mode: str, title: str | None = None) -> tuple[dict[str, Any] | None, str | None]:
        if access_mode not in ("friends", "members", "locked"):
            return None, "Invalid access mode."
        mode = "locked" if access_mode == "locked" else "friends"
        with self._lock:
            existing = self.get_room_settings(room_code)
            if not existing:
                return self.ensure_or_claim_room(room_code, actor_user_id, mode, title or ""), None
            if existing["ownerId"] != actor_user_id:
                return None, "Only the room owner can lock or change room permissions."
            if title is not None:
                self._conn.execute(
                    "UPDATE room_settings SET access_mode = ?, title = ?, updated_at = ? WHERE room_code = ?",
                    (mode, title.strip()[:40], _now_ms(), room_code),
                )
            else:
                self._conn.execute(
                    "UPDATE room_settings SET access_mode = ?, updated_at = ? WHERE room_code = ?",
                    (mode, _now_ms(), room_code),
                )
            self._conn.commit()
            return self.get_room_settings(room_code), None

    def set_room_member(self, room_code: str, actor_user_id: str, target_username: str, add: bool) -> tuple[dict[str, Any] | None, str | None]:
        u = normalize_username(target_username)
        with self._lock:
            settings = self.ensure_or_claim_room(room_code, actor_user_id)
            if settings["ownerId"] != actor_user_id:
                return None, "Only the room owner can manage room members."
            target = self._conn.execute("SELECT * FROM users WHERE username = ?", (u,)).fetchone()
            if not target:
                return None, f"User @{u} does not exist."
            tid = target["id"]
            if tid == actor_user_id:
                return None, "You are already the room owner."
            if add:
                self._conn.execute(
                    "INSERT OR IGNORE INTO room_members (room_code, user_id, added_by, created_at) VALUES (?, ?, ?, ?)",
                    (room_code, tid, actor_user_id, _now_ms()),
                )
                self.record_saved_room(tid, room_code)
            else:
                self._conn.execute(
                    "DELETE FROM room_members WHERE room_code = ? AND user_id = ?",
                    (room_code, tid),
                )
            self._conn.commit()
            return self.get_room_settings(room_code), None

    def is_room_member(self, room_code: str, user_id: str) -> bool:
        with self._lock:
            row = self._conn.execute(
                "SELECT 1 FROM room_members WHERE room_code = ? AND user_id = ?",
                (room_code, user_id),
            ).fetchone()
            return row is not None

    def can_user_join_room(self, room_code: str, user_id: str | None) -> tuple[bool, str | None, dict[str, Any] | None]:
        if not user_id:
            return False, "Please sign in with your username first.", None
        if not room_code:
            return False, "Enter a valid room code.", None
        settings = self.get_room_settings(room_code)
        if not settings:
            return False, f"No room exists with code {room_code}. Use '+ Create New Room' to create one.", None
        owner_id = settings["ownerId"]
        if owner_id == user_id:
            return True, None, settings
        if settings["accessMode"] == "locked":
            return False, f"Room {room_code} is locked by @{settings['ownerUsername']}.", settings
        if self.are_friends(owner_id, user_id) or self.is_room_member(room_code, user_id):
            return True, None, settings
        return False, f"Add @{settings['ownerUsername']} as a friend to join {room_code}.", settings

    def list_user_rooms(self, user_id: str) -> list[dict[str, Any]]:
        with self._lock:
            rows = self._conn.execute(
                """
                SELECT sr.room_code, sr.last_joined_at
                FROM saved_rooms sr
                JOIN room_settings rs ON rs.room_code = sr.room_code
                WHERE sr.user_id = ?
                ORDER BY sr.last_joined_at DESC
                LIMIT 24
                """,
                (user_id,),
            ).fetchall()
        out = []
        for r in rows:
            s = self.get_room_settings(r["room_code"])
            if s:
                can_join, _, _ = self.can_user_join_room(s["roomCode"], user_id)
                s["canJoin"] = can_join
                out.append(s)
        return out
