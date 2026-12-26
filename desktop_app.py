"""
TwoGether Desktop App
Native Windows desktop shell (Edge WebView2) that embeds or connects to the
TwoGether server and supports seamless switching between Local Host (Funnel/MKV)
and Cloud Theater (Render).
"""

from __future__ import annotations

import argparse
import asyncio
import json
import os
import socket
import sys
import threading
import time
import urllib.request
from pathlib import Path

import webview
import webview.menu as wm

DEFAULT_ROOM = "MOON42"
CLOUD_BASE_URL = "https://twogether-cinema-9ak0.onrender.com"
FUNNEL_BASE_URL = "https://rxd.tailbd5c98.ts.net"

BUNDLE_DIR = Path(getattr(sys, "_MEIPASS", Path(__file__).resolve().parent))
ICON_PATH = BUNDLE_DIR / "static" / "twogether.ico"
STORAGE_DIR = Path(os.environ.get("LOCALAPPDATA", str(Path.home()))) / "TwoGetherCinema"
STORAGE_DIR.mkdir(parents=True, exist_ok=True)


def check_health(base_url: str, timeout: float = 1.6) -> dict | None:
    try:
        req = urllib.request.urlopen(f"{base_url}/health", timeout=timeout)
        data = json.loads(req.read().decode("utf-8", errors="replace"))
        if isinstance(data, dict) and data.get("status") == "ok":
            return data
    except Exception:
        return None
    return None


def find_free_port(preferred: int = 8000) -> int:
    for port in (preferred, 8010, 8020, 8080, 8888):
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
            try:
                s.bind(("127.0.0.1", port))
                return port
            except OSError:
                continue
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.bind(("127.0.0.1", 0))
        return int(s.getsockname()[1])


def ensure_local_server() -> tuple[str, bool]:
    """Return (local_base_url, started_here)."""
    existing = check_health("http://127.0.0.1:8000", timeout=1.0)
    if existing:
        return "http://127.0.0.1:8000", False

    port = find_free_port(8000)
    os.environ["HOST"] = "127.0.0.1"
    os.environ["PORT"] = str(port)

    import server as tg_server  # noqa: PLC0415

    t = threading.Thread(target=lambda: asyncio.run(tg_server.main()), daemon=True)
    t.start()

    base = f"http://127.0.0.1:{port}"
    for _ in range(30):
        if check_health(base, timeout=0.6):
            break
        time.sleep(0.15)
    return base, True


def pick_initial_url(mode: str, local_base: str) -> str:
    if mode == "cloud":
        return f"{CLOUD_BASE_URL}/?room={DEFAULT_ROOM}"
    if mode == "local":
        return f"{local_base}/?room={DEFAULT_ROOM}"
    if check_health(FUNNEL_BASE_URL, timeout=1.8):
        return f"{FUNNEL_BASE_URL}/?room={DEFAULT_ROOM}"
    return f"{local_base}/?room={DEFAULT_ROOM}"


def main() -> None:
    parser = argparse.ArgumentParser(description="TwoGether — Private Cinema Desktop App")
    parser.add_argument("--cloud", action="store_true", help="Open Cloud Theater on Render")
    parser.add_argument("--local", action="store_true", help="Open local host server")
    parser.add_argument("--smoke-test", action="store_true", help="Run startup health check and exit")
    args = parser.parse_args()

    mode = "cloud" if args.cloud else ("local" if args.local else "auto")
    local_base, started_here = ensure_local_server()
    target_url = pick_initial_url(mode, local_base)

    if args.smoke_test:
        health = check_health(local_base, timeout=2.0)
        print(json.dumps({
            "ok": bool(health),
            "targetUrl": target_url,
            "localBase": local_base,
            "startedHere": started_here,
            "health": health,
        }))
        sys.exit(0 if health else 1)

    window_holder: dict[str, webview.Window] = {}

    def navigate(url: str) -> None:
        win = window_holder.get("win")
        if win:
            win.load_url(url)

    def reload_current() -> None:
        win = window_holder.get("win")
        if win:
            win.evaluate_js("window.location.reload()")

    def quit_app() -> None:
        win = window_holder.get("win")
        if win:
            win.destroy()

    menu_items = [
        wm.Menu(
            "Cinema",
            [
                wm.MenuAction(
                    "Open Public Funnel Room (MOON42)",
                    lambda: navigate(f"{FUNNEL_BASE_URL}/?room={DEFAULT_ROOM}"),
                ),
                wm.MenuAction(
                    "Open Local Host Room (MOON42)",
                    lambda: navigate(f"{local_base}/?room={DEFAULT_ROOM}"),
                ),
                wm.MenuAction(
                    "Open Cloud Theater (Online Render)",
                    lambda: navigate(f"{CLOUD_BASE_URL}/?room={DEFAULT_ROOM}"),
                ),
                wm.MenuSeparator(),
                wm.MenuAction("Reload Window", reload_current),
                wm.MenuAction("Quit TwoGether", quit_app),
            ],
        )
    ]

    win = webview.create_window(
        "TwoGether — Private Cinema",
        url=target_url,
        width=1360,
        height=840,
        min_size=(940, 620),
        background_color="#07060b",
        text_select=True,
        menu=menu_items,
    )
    window_holder["win"] = win

    webview.start(
        gui="edgechromium",
        private_mode=False,
        storage_path=str(STORAGE_DIR),
        user_agent="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Edge/131.0 TwoGetherDesktop/1.0",
        icon=str(ICON_PATH) if ICON_PATH.is_file() else None,
    )


if __name__ == "__main__":
    main()
