"""
TwoGether — Cozy Watch-Party Server
Serves static web assets + live-transcoded HLS movie streams over HTTP and
real-time room sync, chat, reactions, and WebRTC signaling over WebSocket on one port.
"""

from __future__ import annotations

import asyncio
import io
import json
import mimetypes
import os
import secrets
import shutil
import signal
import subprocess
import tempfile
import time
import zipfile
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any
from urllib.parse import parse_qs, urlparse

from websockets.asyncio.server import Request, Response, ServerConnection, serve
from websockets.datastructures import Headers
from websockets.exceptions import ConnectionClosed

BASE_DIR = Path(__file__).resolve().parent
STATIC_DIR = BASE_DIR / "static"
BIN_DIR = BASE_DIR / "bin"
EXT_DIR = BASE_DIR / "extension"
STREAM_ROOT = Path(tempfile.gettempdir()) / "twogether_streams"
STREAM_ROOT.mkdir(parents=True, exist_ok=True)

ROOM_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
MAX_CHAT_HISTORY = 60


def find_binary(name: str) -> str | None:
    exe = f"{name}.exe" if os.name == "nt" else name
    local_candidate = BIN_DIR / exe
    if local_candidate.is_file():
        return str(local_candidate)
    return shutil.which(name)


FFMPEG_BIN = find_binary("ffmpeg")
FFPROBE_BIN = find_binary("ffprobe")


def detect_h264_encoder() -> list[str]:
    """Return the fastest working H.264 encoder args for ffmpeg."""
    if not FFMPEG_BIN:
        return []
    try:
        out = subprocess.check_output(
            [FFMPEG_BIN, "-hide_banner", "-encoders"],
            stderr=subprocess.STDOUT,
            text=True,
            timeout=5,
        )
        # Test hardware encoders quickly before picking libx264
        for enc, extra in (
            ("h264_nvenc", ["-preset", "p4", "-cq", "25"]),
            ("h264_qsv", ["-preset", "veryfast", "-global_quality", "25"]),
            ("h264_amf", ["-quality", "speed", "-rc", "cqp", "-qp_i", "24", "-qp_p", "24"]),
        ):
            if enc in out:
                probe = subprocess.run(
                    [
                        FFMPEG_BIN, "-hide_banner", "-loglevel", "error",
                        "-f", "lavfi", "-i", "color=c=black:s=64x64:d=0.1",
                        "-pix_fmt", "yuv420p", "-c:v", enc, "-f", "null", "-",
                    ],
                    stdout=subprocess.DEVNULL,
                    stderr=subprocess.DEVNULL,
                    timeout=5,
                )
                if probe.returncode == 0:
                    return ["-c:v", enc, *extra]
    except Exception:
        pass
    return ["-c:v", "libx264", "-preset", "veryfast", "-crf", "22"]


H264_ENCODER_ARGS = detect_h264_encoder()


def now_ms() -> int:
    return int(time.time() * 1000)


def generate_room_code(length: int = 6) -> str:
    return "".join(secrets.choice(ROOM_ALPHABET) for _ in range(length))


def normalize_room_code(code: str) -> str:
    cleaned = "".join(ch for ch in code.upper() if ch.isalnum())
    return cleaned[:16]


@dataclass
class Client:
    client_id: str
    name: str
    ws: ServerConnection
    joined_at: int = field(default_factory=now_ms)
    media_name: str | None = None
    media_duration: float | None = None
    media_size: int | None = None
    cam_on: bool = False
    mic_on: bool = False

    def to_public(self) -> dict[str, Any]:
        return {
            "id": self.client_id,
            "name": self.name,
            "joinedAt": self.joined_at,
            "mediaName": self.media_name,
            "mediaDuration": self.media_duration,
            "mediaSize": self.media_size,
            "camOn": self.cam_on,
            "micOn": self.mic_on,
        }


@dataclass
class PlaybackState:
    is_playing: bool = False
    position: float = 0.0
    playback_rate: float = 1.0
    updated_at: int = field(default_factory=now_ms)
    updated_by: str | None = None

    def current_position(self, at_ms: int | None = None) -> float:
        if not self.is_playing:
            return max(0.0, self.position)
        ts = at_ms if at_ms is not None else now_ms()
        elapsed = max(0.0, (ts - self.updated_at) / 1000.0)
        return max(0.0, self.position + elapsed * self.playback_rate)

    def to_dict(self) -> dict[str, Any]:
        return {
            "isPlaying": self.is_playing,
            "position": self.position,
            "playbackRate": self.playback_rate,
            "updatedAt": self.updated_at,
            "updatedBy": self.updated_by,
        }


@dataclass
class HostStream:
    stream_id: str
    name: str
    duration: float | None
    stream_dir: Path
    process: subprocess.Popen | None = None
    subtitle_url: str | None = None
    ready: bool = False

    def to_dict(self) -> dict[str, Any]:
        return {
            "id": self.stream_id,
            "name": self.name,
            "duration": self.duration,
            "url": f"/streams/{self.stream_id}/index.m3u8",
            "subtitleUrl": self.subtitle_url,
        }


@dataclass
class Room:
    code: str
    host_id: str | None = None
    clients: dict[str, Client] = field(default_factory=dict)
    playback: PlaybackState = field(default_factory=PlaybackState)
    chat_history: list[dict[str, Any]] = field(default_factory=list)
    host_stream: HostStream | None = None
    shared_url: dict[str, Any] | None = None
    picking_file: bool = False
    created_at: int = field(default_factory=now_ms)


rooms: dict[str, Room] = {}


def stop_host_stream(room: Room) -> None:
    hs = room.host_stream
    if hs is None:
        return
    room.host_stream = None
    if hs.process is not None and hs.process.poll() is None:
        try:
            hs.process.terminate()
            hs.process.wait(timeout=3)
        except Exception:
            try:
                hs.process.kill()
            except Exception:
                pass
    try:
        shutil.rmtree(hs.stream_dir, ignore_errors=True)
    except Exception:
        pass


def pick_file_dialog_sync() -> str | None:
    import tkinter as tk
    from tkinter import filedialog

    root = tk.Tk()
    root.withdraw()
    root.attributes("-topmost", True)
    root.lift()
    root.focus_force()
    try:
        path = filedialog.askopenfilename(
            parent=root,
            title="Select a movie to watch together",
            filetypes=[
                ("Video files", "*.mkv *.mp4 *.avi *.mov *.webm *.m4v *.ts *.wmv *.flv"),
                ("All files", "*.*"),
            ],
        )
        return path or None
    finally:
        try:
            root.destroy()
        except Exception:
            pass


def probe_media_sync(file_path: Path) -> dict[str, Any]:
    if not FFPROBE_BIN:
        return {}
    try:
        out = subprocess.check_output(
            [
                FFPROBE_BIN,
                "-v", "quiet",
                "-probesize", "5000000",
                "-analyzeduration", "5000000",
                "-print_format", "json",
                "-show_format",
                "-show_streams",
                str(file_path),
            ],
            text=True,
            timeout=15,
        )
        return json.loads(out)
    except Exception as exc:
        print(f"ffprobe error: {exc}", flush=True)
        return {}


async def extract_subtitles_bg(
    room: Room,
    hs: HostStream,
    file_path: Path,
    sub_stream_index: int,
) -> None:
    """Extract embedded text subtitles asynchronously without delaying video start."""
    if not FFMPEG_BIN:
        return
    sub_out = hs.stream_dir / "subtitles.vtt"
    try:
        res = await asyncio.to_thread(
            subprocess.run,
            [
                FFMPEG_BIN, "-y", "-hide_banner", "-loglevel", "error",
                "-i", str(file_path),
                "-map", f"0:{sub_stream_index}",
                "-f", "webvtt",
                str(sub_out),
            ],
            timeout=90,
        )
        if (
            res.returncode == 0
            and room.host_stream is hs
            and sub_out.is_file()
            and sub_out.stat().st_size > 10
        ):
            hs.subtitle_url = f"/streams/{hs.stream_id}/subtitles.vtt"
            await broadcast_room(
                room,
                {
                    "type": "host_subtitle",
                    "streamId": hs.stream_id,
                    "subtitleUrl": hs.subtitle_url,
                },
            )
    except Exception:
        pass


async def start_host_stream(room: Room, file_path: Path) -> HostStream:
    if not FFMPEG_BIN:
        raise RuntimeError("ffmpeg.exe not found in ./bin or PATH")
    if not file_path.is_file():
        raise FileNotFoundError(f"File not found: {file_path}")

    stop_host_stream(room)

    probe = await asyncio.to_thread(probe_media_sync, file_path)
    streams = probe.get("streams", [])
    fmt = probe.get("format", {})

    duration: float | None = None
    try:
        if fmt.get("duration"):
            duration = float(fmt["duration"])
    except (ValueError, TypeError):
        pass

    v_stream = next((s for s in streams if s.get("codec_type") == "video"), None)
    a_stream = next((s for s in streams if s.get("codec_type") == "audio"), None)
    s_stream = next(
        (
            s for s in streams
            if s.get("codec_type") == "subtitle"
            and s.get("codec_name") in ("subrip", "srt", "ass", "ssa", "webvtt", "mov_text")
        ),
        None,
    )

    stream_id = secrets.token_hex(6)
    stream_dir = STREAM_ROOT / stream_id
    stream_dir.mkdir(parents=True, exist_ok=True)

    can_copy_video = (
        v_stream is not None
        and v_stream.get("codec_name") == "h264"
        and v_stream.get("pix_fmt") in ("yuv420p", "yuvj420p")
    )

    video_args = (
        ["-c:v", "copy"]
        if can_copy_video
        else [
            "-vf", "format=yuv420p",
            *H264_ENCODER_ARGS,
            "-maxrate", "2400k",
            "-bufsize", "4800k",
            "-g", "48",
            "-keyint_min", "48",
        ]
    )

    audio_args = (
        ["-c:a", "aac", "-b:a", "128k", "-ac", "2"]
        if a_stream is not None
        else ["-an"]
    )

    m3u8_path = stream_dir / "index.m3u8"
    seg_pattern = str(stream_dir / "seg_%05d.ts")

    cmd = [
        FFMPEG_BIN,
        "-y",
        "-hide_banner",
        "-loglevel", "warning",
        "-probesize", "5000000",
        "-analyzeduration", "5000000",
        "-fflags", "+genpts",
        "-i", str(file_path),
        "-map", "0:v:0",
        *(["-map", "0:a:0"] if a_stream is not None else []),
        *video_args,
        *audio_args,
        "-f", "hls",
        "-hls_time", "2",
        "-hls_list_size", "0",
        "-hls_playlist_type", "event",
        "-hls_flags", "independent_segments+temp_file",
        "-hls_segment_filename", seg_pattern,
        str(m3u8_path),
    ]

    log_file = open(stream_dir / "ffmpeg.log", "wb")
    proc = subprocess.Popen(
        cmd,
        stdout=subprocess.DEVNULL,
        stderr=log_file,
        stdin=subprocess.DEVNULL,
    )
    log_file.close()

    hs = HostStream(
        stream_id=stream_id,
        name=file_path.name,
        duration=duration,
        stream_dir=stream_dir,
        process=proc,
        subtitle_url=None,
    )
    room.host_stream = hs

    # Wait until first 2-second segment + playlist are written
    first_seg = stream_dir / "seg_00000.ts"
    for _ in range(100):
        if m3u8_path.is_file() and first_seg.is_file() and first_seg.stat().st_size > 0:
            hs.ready = True
            break
        if proc.poll() is not None:
            err_log = (stream_dir / "ffmpeg.log").read_text(errors="replace")[-400:]
            stop_host_stream(room)
            raise RuntimeError(f"ffmpeg exited early: {err_log}")
        await asyncio.sleep(0.15)

    if not hs.ready:
        stop_host_stream(room)
        raise RuntimeError("Timed out preparing video stream")

    if s_stream is not None:
        asyncio.create_task(extract_subtitles_bg(room, hs, file_path, s_stream["index"]))

    return hs


async def safe_send(ws: ServerConnection, payload: dict[str, Any]) -> bool:
    try:
        await ws.send(json.dumps(payload))
        return True
    except ConnectionClosed:
        return False


async def broadcast_room(
    room: Room,
    payload: dict[str, Any],
    exclude_id: str | None = None,
) -> None:
    targets = [
        client.ws
        for cid, client in list(room.clients.items())
        if cid != exclude_id
    ]
    if not targets:
        return
    message = json.dumps(payload)
    await asyncio.gather(
        *(ws.send(message) for ws in targets),
        return_exceptions=True,
    )


def is_cloud_hosted() -> bool:
    if any(os.environ.get(v) for v in ("RENDER", "RAILWAY_ENVIRONMENT", "FLY_APP_NAME", "DYNO")):
        return True
    return os.name != "nt" and not os.environ.get("DISPLAY")


def room_snapshot(room: Room, you: Client) -> dict[str, Any]:
    return {
        "type": "room_state",
        "roomCode": room.code,
        "youId": you.client_id,
        "hostId": room.host_id,
        "ffmpegAvailable": bool(FFMPEG_BIN),
        "cloudHosted": is_cloud_hosted(),
        "serverTime": now_ms(),
        "playback": room.playback.to_dict(),
        "peers": [c.to_public() for c in room.clients.values()],
        "chatHistory": room.chat_history,
        "hostStream": room.host_stream.to_dict() if room.host_stream else None,
        "sharedUrl": room.shared_url,
    }


async def handle_ws(ws: ServerConnection) -> None:
    current_room: Room | None = None
    current_client: Client | None = None

    try:
        async for raw in ws:
            try:
                data = json.loads(raw)
            except json.JSONDecodeError:
                continue

            if not isinstance(data, dict):
                continue

            msg_type = data.get("type")

            if msg_type == "ping":
                await safe_send(
                    ws,
                    {
                        "type": "pong",
                        "t0": data.get("t0"),
                        "serverTime": now_ms(),
                    },
                )
                continue

            if msg_type == "join":
                if current_room and current_client:
                    await remove_client(current_room, current_client)

                raw_code = str(data.get("roomCode") or "").strip()
                code = normalize_room_code(raw_code) or generate_room_code()
                name = str(data.get("name") or "Guest").strip()[:24] or "Guest"

                room = rooms.get(code)
                if room is None:
                    room = Room(code=code)
                    rooms[code] = room

                client_id = secrets.token_hex(6)
                client = Client(client_id=client_id, name=name, ws=ws)
                room.clients[client_id] = client
                if room.host_id is None:
                    room.host_id = client_id

                current_room = room
                current_client = client

                await safe_send(ws, room_snapshot(room, client))
                await broadcast_room(
                    room,
                    {
                        "type": "peer_joined",
                        "peer": client.to_public(),
                        "peers": [c.to_public() for c in room.clients.values()],
                        "hostId": room.host_id,
                        "serverTime": now_ms(),
                    },
                    exclude_id=client_id,
                )
                continue

            if current_room is None or current_client is None:
                continue

            if msg_type == "host_pick":
                if is_cloud_hosted():
                    await safe_send(
                        ws,
                        {
                            "type": "host_stream_error",
                            "message": "Host PC file picker is only available when running the server locally. Use Local File Sync, Stream Screen, or a YouTube link on cloud servers.",
                        },
                    )
                    continue
                if not FFMPEG_BIN:
                    await safe_send(
                        ws,
                        {
                            "type": "host_stream_error",
                            "message": "ffmpeg is not installed on the server.",
                        },
                    )
                    continue
                if current_room.picking_file:
                    continue

                current_room.picking_file = True
                await safe_send(ws, {"type": "host_stream_status", "status": "picking"})
                try:
                    selected = await asyncio.to_thread(pick_file_dialog_sync)
                finally:
                    current_room.picking_file = False
                if not selected:
                    await safe_send(ws, {"type": "host_stream_status", "status": "cancelled"})
                    continue

                await broadcast_room(
                    current_room,
                    {
                        "type": "host_stream_status",
                        "status": "preparing",
                        "fileName": Path(selected).name,
                    },
                )
                try:
                    hs = await start_host_stream(current_room, Path(selected))
                    current_room.shared_url = None
                    ts = now_ms()
                    current_room.playback = PlaybackState(
                        is_playing=False,
                        position=0.0,
                        playback_rate=1.0,
                        updated_at=ts,
                        updated_by=current_client.client_id,
                    )
                    await broadcast_room(
                        current_room,
                        {
                            "type": "host_stream",
                            "stream": hs.to_dict(),
                            "playback": current_room.playback.to_dict(),
                            "actorName": current_client.name,
                        },
                    )
                except Exception as exc:
                    await safe_send(
                        ws,
                        {
                            "type": "host_stream_error",
                            "message": str(exc),
                        },
                    )

            elif msg_type == "set_url_media":
                raw_url = str(data.get("url") or "").strip()[:1000]
                if not raw_url:
                    continue
                stop_host_stream(current_room)
                kind = str(data.get("kind") or "video")[:24]
                video_id = str(data.get("videoId") or "")[:32] or None
                title = str(data.get("title") or raw_url)[:160]
                current_room.shared_url = {
                    "url": raw_url,
                    "kind": kind,
                    "videoId": video_id,
                    "title": title,
                }
                ts = now_ms()
                current_room.playback = PlaybackState(
                    is_playing=False,
                    position=0.0,
                    playback_rate=1.0,
                    updated_at=ts,
                    updated_by=current_client.client_id,
                )
                await broadcast_room(
                    current_room,
                    {
                        "type": "room_url_media",
                        "media": current_room.shared_url,
                        "playback": current_room.playback.to_dict(),
                        "actorName": current_client.name,
                    },
                )

            elif msg_type == "playback_update":
                action = str(data.get("action") or "")
                ts = now_ms()
                pb = current_room.playback

                if "position" in data and isinstance(data["position"], (int, float)):
                    pb.position = max(0.0, float(data["position"]))
                else:
                    pb.position = pb.current_position(ts)

                if "playbackRate" in data and isinstance(data["playbackRate"], (int, float)):
                    rate = float(data["playbackRate"])
                    pb.playback_rate = min(max(rate, 0.25), 4.0)

                if action == "play":
                    pb.is_playing = True
                elif action == "pause":
                    pb.is_playing = False
                elif action == "seek":
                    if isinstance(data.get("isPlaying"), bool):
                        pb.is_playing = data["isPlaying"]
                elif action == "rate":
                    if isinstance(data.get("isPlaying"), bool):
                        pb.is_playing = data["isPlaying"]

                pb.updated_at = ts
                pb.updated_by = current_client.client_id

                await broadcast_room(
                    current_room,
                    {
                        "type": "playback_sync",
                        "action": action,
                        "actorId": current_client.client_id,
                        "actorName": current_client.name,
                        "serverTime": ts,
                        "playback": pb.to_dict(),
                    },
                )

            elif msg_type == "media_info":
                raw_name = data.get("mediaName")
                current_client.media_name = str(raw_name)[:140] if raw_name else None
                dur = data.get("mediaDuration")
                current_client.media_duration = (
                    float(dur) if isinstance(dur, (int, float)) and dur >= 0 else None
                )
                size = data.get("mediaSize")
                current_client.media_size = (
                    int(size) if isinstance(size, int) and size >= 0 else None
                )

                await broadcast_room(
                    current_room,
                    {
                        "type": "peers_updated",
                        "peers": [c.to_public() for c in current_room.clients.values()],
                    },
                )

            elif msg_type == "chat":
                text = str(data.get("text") or "").strip()
                if not text:
                    continue
                entry = {
                    "id": secrets.token_hex(6),
                    "senderId": current_client.client_id,
                    "senderName": current_client.name,
                    "text": text[:800],
                    "timestamp": now_ms(),
                }
                current_room.chat_history.append(entry)
                if len(current_room.chat_history) > MAX_CHAT_HISTORY:
                    current_room.chat_history = current_room.chat_history[-MAX_CHAT_HISTORY:]

                await broadcast_room(
                    current_room,
                    {"type": "chat", "message": entry},
                )

            elif msg_type == "reaction":
                emoji = str(data.get("emoji") or "").strip()[:12]
                if not emoji:
                    continue
                await broadcast_room(
                    current_room,
                    {
                        "type": "reaction",
                        "senderId": current_client.client_id,
                        "senderName": current_client.name,
                        "emoji": emoji,
                        "timestamp": now_ms(),
                    },
                )

            elif msg_type == "call_state":
                current_client.cam_on = bool(data.get("camOn"))
                current_client.mic_on = bool(data.get("micOn"))
                await broadcast_room(
                    current_room,
                    {
                        "type": "peers_updated",
                        "peers": [c.to_public() for c in current_room.clients.values()],
                    },
                )

            elif msg_type in (
                "webrtc_offer",
                "webrtc_answer",
                "webrtc_ice",
                "webrtc_hangup",
                "screen_offer",
                "screen_answer",
                "screen_ice",
                "screen_stop",
            ):
                target_id = data.get("targetId")
                payload = {
                    "type": msg_type,
                    "fromId": current_client.client_id,
                    "fromName": current_client.name,
                    "data": data.get("data"),
                }
                if isinstance(target_id, str) and target_id in current_room.clients:
                    await safe_send(current_room.clients[target_id].ws, payload)
                else:
                    await broadcast_room(
                        current_room, payload, exclude_id=current_client.client_id
                    )

    except ConnectionClosed:
        pass
    finally:
        if current_room and current_client:
            await remove_client(current_room, current_client)


async def remove_client(room: Room, client: Client) -> None:
    if client.client_id not in room.clients:
        return
    del room.clients[client.client_id]
    if not room.clients:
        stop_host_stream(room)
        rooms.pop(room.code, None)
        return
    if room.host_id == client.client_id:
        room.host_id = next(iter(room.clients.keys()), None)
    await broadcast_room(
        room,
        {
            "type": "peer_left",
            "peerId": client.client_id,
            "peerName": client.name,
            "peers": [c.to_public() for c in room.clients.values()],
            "hostId": room.host_id,
            "serverTime": now_ms(),
        },
    )


def build_http_response(
    status: int,
    reason: str,
    body: bytes,
    content_type: str,
    cache_control: str = "no-cache",
) -> Response:
    headers = Headers(
        [
            ("Content-Type", content_type),
            ("Content-Length", str(len(body))),
            ("Cache-Control", cache_control),
            ("X-Content-Type-Options", "nosniff"),
            ("Access-Control-Allow-Origin", "*"),
        ]
    )
    return Response(status, reason, headers, body)


def serve_static_file(file_path: Path, cache_control: str = "no-cache") -> Response:
    if not file_path.is_file():
        return build_http_response(404, "Not Found", b"Not Found", "text/plain; charset=utf-8")
    mime, _ = mimetypes.guess_type(str(file_path))
    if file_path.suffix == ".js":
        mime = "application/javascript; charset=utf-8"
    elif file_path.suffix == ".css":
        mime = "text/css; charset=utf-8"
    elif file_path.suffix == ".html":
        mime = "text/html; charset=utf-8"
    elif file_path.suffix == ".m3u8":
        mime = "application/vnd.apple.mpegurl; charset=utf-8"
    elif file_path.suffix == ".ts":
        mime = "video/mp2t"
    elif file_path.suffix == ".vtt":
        mime = "text/vtt; charset=utf-8"
    elif file_path.suffix == ".webmanifest":
        mime = "application/manifest+json; charset=utf-8"
    elif not mime:
        mime = "application/octet-stream"
    elif mime.startswith("text/"):
        mime = f"{mime}; charset=utf-8"

    data = file_path.read_bytes()
    return build_http_response(200, "OK", data, mime, cache_control=cache_control)


async def process_request(connection: ServerConnection, request: Request) -> Response | None:
    parsed = urlparse(request.path)
    path = parsed.path

    if path == "/ws":
        return None

    if path == "/health":
        payload = json.dumps(
            {
                "status": "ok",
                "rooms": len(rooms),
                "ffmpeg": bool(FFMPEG_BIN),
                "encoder": H264_ENCODER_ARGS[1] if len(H264_ENCODER_ARGS) > 1 else None,
                "serverTime": now_ms(),
            }
        ).encode("utf-8")
        return build_http_response(200, "OK", payload, "application/json; charset=utf-8")

    if path == "/" or path.startswith("/room/"):
        return serve_static_file(STATIC_DIR / "index.html")

    if path == "/manifest.webmanifest":
        return serve_static_file(STATIC_DIR / "manifest.webmanifest")

    if path == "/sw.js":
        return serve_static_file(STATIC_DIR / "sw.js", cache_control="no-cache")

    if path == "/robots.txt":
        host_hdr = request.headers.get("Host", "localhost:8000")
        proto = request.headers.get("X-Forwarded-Proto", "https" if "." in host_hdr else "http")
        robots = f"User-agent: *\nAllow: /\nSitemap: {proto}://{host_hdr}/sitemap.xml\n".encode("utf-8")
        return build_http_response(200, "OK", robots, "text/plain; charset=utf-8")

    if path == "/sitemap.xml":
        host_hdr = request.headers.get("Host", "localhost:8000")
        proto = request.headers.get("X-Forwarded-Proto", "https" if "." in host_hdr else "http")
        xml = (
            '<?xml version="1.0" encoding="UTF-8"?>\n'
            '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
            f'  <url><loc>{proto}://{host_hdr}/</loc><changefreq>weekly</changefreq><priority>1.0</priority></url>\n'
            '</urlset>\n'
        ).encode("utf-8")
        return build_http_response(200, "OK", xml, "application/xml; charset=utf-8")

    if path.startswith("/static/"):
        rel = path[len("/static/"):]
        candidate = (STATIC_DIR / rel).resolve()
        static_root = STATIC_DIR.resolve()
        if static_root not in candidate.parents and candidate != static_root:
            return build_http_response(403, "Forbidden", b"Forbidden", "text/plain; charset=utf-8")
        return serve_static_file(candidate)

    if path == "/extension.zip":
        if not EXT_DIR.is_dir():
            return build_http_response(404, "Not Found", b"Extension not found", "text/plain; charset=utf-8")
        buf = io.BytesIO()
        with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED) as zf:
            for item in sorted(EXT_DIR.rglob("*")):
                if item.is_file():
                    zf.write(item, item.relative_to(EXT_DIR))
        zip_bytes = buf.getvalue()
        headers = Headers(
            [
                ("Content-Type", "application/zip"),
                ("Content-Length", str(len(zip_bytes))),
                ("Content-Disposition", 'attachment; filename="twogether-sync-extension.zip"'),
                ("Cache-Control", "no-cache"),
            ]
        )
        return Response(200, "OK", headers, zip_bytes)

    if path.startswith("/streams/"):
        rel = path[len("/streams/"):]
        candidate = (STREAM_ROOT / rel).resolve()
        stream_root = STREAM_ROOT.resolve()
        if stream_root not in candidate.parents and candidate != stream_root:
            return build_http_response(403, "Forbidden", b"Forbidden", "text/plain; charset=utf-8")
        cache = "no-store" if candidate.suffix == ".m3u8" else "public, max-age=3600"
        return serve_static_file(candidate, cache_control=cache)

    query = parse_qs(parsed.query)
    if "room" in query:
        return serve_static_file(STATIC_DIR / "index.html")

    return build_http_response(404, "Not Found", b"Not Found", "text/plain; charset=utf-8")


async def main() -> None:
    host = os.environ.get("HOST", "0.0.0.0")
    port = int(os.environ.get("PORT", "8000"))

    stop_event = asyncio.Event()
    loop = asyncio.get_running_loop()

    for sig in (signal.SIGINT, signal.SIGTERM):
        try:
            loop.add_signal_handler(sig, stop_event.set)
        except NotImplementedError:
            pass

    async with serve(
        handle_ws,
        host,
        port,
        process_request=process_request,
        ping_interval=20,
        ping_timeout=20,
        max_size=2 * 1024 * 1024,
    ):
        print(
            f"TwoGether listening on http://localhost:{port} "
            f"(ffmpeg={'yes' if FFMPEG_BIN else 'no'}, encoder={H264_ENCODER_ARGS})",
            flush=True,
        )
        try:
            await stop_event.wait()
        except asyncio.CancelledError:
            pass


if __name__ == "__main__":
    try:
        asyncio.run(main())
    except KeyboardInterrupt:
        pass
