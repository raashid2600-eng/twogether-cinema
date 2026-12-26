"""
TwoGether Desktop App
Riot-Client-inspired frameless splash launcher + native Edge WebView2
TwoGether cinema window.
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
import urllib.parse
import urllib.request
from pathlib import Path

import webview

DEFAULT_ROOM = "MOON42"
CLOUD_BASE_URL = "https://twogether-cinema-9ak0.onrender.com"
FUNNEL_BASE_URL = "https://rxd.tailbd5c98.ts.net"

BUNDLE_DIR = Path(getattr(sys, "_MEIPASS", Path(__file__).resolve().parent))
ICON_PATH = BUNDLE_DIR / "static" / "twogether.ico"
STORAGE_DIR = Path(os.environ.get("LOCALAPPDATA", str(Path.home()))) / "TwoGetherCinema"
STORAGE_DIR.mkdir(parents=True, exist_ok=True)

SPLASH_HTML = r"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<style>
  * { box-sizing: border-box; user-select: none; -webkit-user-select: none; }
  html, body {
    margin: 0; padding: 0; width: 100%; height: 100%;
    overflow: hidden; background: #07060b; color: #f8fafc;
    font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
  }
  .card {
    position: relative; width: 100%; height: 100%;
    display: flex; flex-direction: column; justify-content: space-between;
    background: radial-gradient(circle at 50% 28%, #2a0d20 0%, #100a19 52%, #07060b 100%);
    border: 1px solid rgba(255, 255, 255, 0.1);
    overflow: hidden;
  }
  canvas#embers {
    position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 1;
  }
  .beam {
    position: absolute; left: 50%; top: 14%; width: 340px; height: 280px;
    transform: translateX(-50%);
    background: conic-gradient(from 180deg at 50% 0%, transparent 130deg, rgba(244,63,94,0.22) 172deg, rgba(251,146,60,0.18) 188deg, transparent 230deg);
    filter: blur(18px); pointer-events: none; z-index: 1;
    animation: beamPulse 3.6s ease-in-out infinite;
  }
  @keyframes beamPulse {
    0%, 100% { opacity: 0.72; transform: translateX(-50%) scale(1); }
    50% { opacity: 1; transform: translateX(-50%) scale(1.06); }
  }
  .topbar {
    position: relative; z-index: 5;
    display: flex; align-items: center; justify-content: space-between;
    padding: 14px 16px 8px;
  }
  .drag-area {
    flex: 1; display: flex; align-items: center; gap: 10px;
    -webkit-app-region: drag; cursor: move;
  }
  .brand-txt {
    display: flex; flex-direction: column; line-height: 1.05;
  }
  .brand-txt strong {
    font-size: 13.5px; font-weight: 800; letter-spacing: 0.08em;
    text-transform: uppercase;
  }
  .brand-txt span {
    font-size: 9.5px; font-weight: 700; letter-spacing: 0.18em; color: #fb923c; margin-top: 2px;
  }
  .win-ctrls {
    display: flex; align-items: center; gap: 4px;
  }
  .win-btn {
    width: 28px; height: 28px; border: none; border-radius: 7px;
    background: transparent; color: rgba(255,255,255,0.68);
    font-size: 14px; cursor: pointer; display: grid; place-items: center;
    transition: background 0.14s, color 0.14s;
  }
  .win-btn:hover { background: rgba(255,255,255,0.1); color: #fff; }
  .win-btn.close:hover { background: #e11d48; color: #fff; }

  .hero {
    position: relative; z-index: 4; flex: 1;
    display: flex; flex-direction: column; align-items: center; justify-content: center;
    padding: 0 28px; text-align: center;
  }
  .screen-art {
    width: 280px; height: 158px; border-radius: 16px;
    background: linear-gradient(145deg, rgba(244,63,94,0.22), rgba(236,72,153,0.14), rgba(15,10,24,0.92));
    border: 1px solid rgba(255,255,255,0.16);
    box-shadow: 0 22px 55px rgba(244,63,94,0.28), inset 0 1px 0 rgba(255,255,255,0.25);
    display: flex; flex-direction: column; align-items: center; justify-content: center;
    position: relative; overflow: hidden;
    animation: floatCard 3.2s ease-in-out infinite;
  }
  @keyframes floatCard {
    0%, 100% { transform: translateY(0px); }
    50% { transform: translateY(-5px); }
  }
  .screen-art::before {
    content: ""; position: absolute; inset: -40% -20%;
    background: linear-gradient(115deg, transparent 42%, rgba(255,255,255,0.14) 50%, transparent 58%);
    animation: sheen 3s ease-in-out infinite;
  }
  @keyframes sheen {
    0% { transform: translateX(-60%); }
    100% { transform: translateX(60%); }
  }
  .play-emblem {
    width: 62px; height: 62px; border-radius: 18px;
    background: linear-gradient(135deg, #f43f5e 0%, #ec4899 55%, #fb923c 100%);
    display: grid; place-items: center;
    box-shadow: 0 12px 30px rgba(244,63,94,0.5);
  }
  .hero-title {
    margin: 22px 0 6px; font-size: 22px; font-weight: 800; letter-spacing: -0.02em;
    background: linear-gradient(180deg, #ffffff 0%, #f3d6e4 100%);
    -webkit-background-clip: text; background-clip: text; color: transparent;
  }
  .hero-sub {
    margin: 0; font-size: 12px; color: rgba(255,255,255,0.58); letter-spacing: 0.02em;
  }

  .footer {
    position: relative; z-index: 5;
    padding: 18px 22px 0;
    background: linear-gradient(180deg, transparent 0%, rgba(7,6,11,0.95) 35%);
  }
  .status-row {
    display: flex; align-items: flex-end; justify-content: space-between;
    margin-bottom: 12px;
  }
  .status-left {
    display: flex; flex-direction: column; gap: 3px;
  }
  .status-kicker {
    font-size: 11px; font-weight: 800; letter-spacing: 0.12em; color: #f8fafc;
  }
  .status-detail {
    font-size: 11.5px; color: rgba(255,255,255,0.52); font-weight: 600;
  }
  .status-pct {
    font-size: 22px; font-weight: 800; letter-spacing: 0.04em;
    font-variant-numeric: tabular-nums; color: #f8fafc;
  }
  .progress-track {
    width: calc(100% + 44px); margin-left: -22px; height: 6px;
    background: rgba(255,255,255,0.09); overflow: hidden;
  }
  .progress-fill {
    height: 100%; width: 8%;
    background: linear-gradient(90deg, #e11d48 0%, #f43f5e 50%, #fb923c 100%);
    box-shadow: 0 0 14px rgba(244,63,94,0.7);
    transition: width 0.35s cubic-bezier(0.22, 1, 0.36, 1);
  }
</style>
</head>
<body>
  <div class="card">
    <canvas id="embers"></canvas>
    <div class="beam"></div>

    <div class="topbar">
      <div class="drag-area pywebview-drag-region">
        <svg viewBox="0 0 36 36" width="28" height="28" fill="none">
          <defs>
            <linearGradient id="g1" x1="0" y1="0" x2="36" y2="36" gradientUnits="userSpaceOnUse">
              <stop stop-color="#f43f5e"/><stop offset=".55" stop-color="#ec4899"/><stop offset="1" stop-color="#fb923c"/>
            </linearGradient>
          </defs>
          <rect width="36" height="36" rx="10" fill="url(#g1)"/>
          <path d="M18 27.2S9.5 21.8 9.5 15.6c0-3.4 2.6-5.8 5.6-5.8 1.8 0 3.1.9 3.9 2 .8-1.1 2.1-2 3.9-2 3 0 5.6 2.4 5.6 5.8 0 6.2-8.5 11.6-8.5 11.6Z" fill="#0d0914"/>
          <path d="M16.2 14.2v6l5-3-5-3Z" fill="#f9a8d4"/>
        </svg>
        <div class="brand-txt">
          <strong>TwoGether</strong>
          <span>PRIVATE CINEMA</span>
        </div>
      </div>
      <div class="win-ctrls">
        <button class="win-btn" title="Minimize" onclick="window.pywebview?.api?.minimize()">&#8211;</button>
        <button class="win-btn close" title="Close" onclick="window.pywebview?.api?.close()">&#10005;</button>
      </div>
    </div>

    <div class="hero">
      <div class="screen-art">
        <div class="play-emblem">
          <svg viewBox="0 0 36 36" width="34" height="34" fill="none">
            <path d="M18 28.5S8 22.2 8 15c0-3.9 3-6.6 6.5-6.6 2.1 0 3.6 1 4.5 2.3.9-1.3 2.4-2.3 4.5-2.3 3.5 0 6.5 2.7 6.5 6.6 0 7.2-10 13.5-10 13.5Z" fill="#0d0914"/>
            <path d="M15.8 13.5v7l6-3.5-6-3.5Z" fill="#fda4af"/>
          </svg>
        </div>
      </div>
      <h1 class="hero-title">Movie Night Awaits</h1>
      <p class="hero-sub">Synced theater · Voice &amp; cam · Room MOON42</p>
    </div>

    <div class="footer">
      <div class="status-row">
        <div class="status-left">
          <span id="statusKicker" class="status-kicker">STARTING ENGINE</span>
          <span id="statusDetail" class="status-detail">Preparing TwoGether Cinema…</span>
        </div>
        <span id="statusPct" class="status-pct">12%</span>
      </div>
      <div class="progress-track">
        <div id="progressFill" class="progress-fill"></div>
      </div>
    </div>
  </div>

<script>
  window.updateBoot = (kicker, detail, pct) => {
    document.getElementById('statusKicker').textContent = kicker;
    document.getElementById('statusDetail').textContent = detail;
    document.getElementById('statusPct').textContent = pct + '%';
    document.getElementById('progressFill').style.width = pct + '%';
  };
  const c = document.getElementById('embers');
  const ctx = c.getContext('2d');
  let pts = [];
  function resize() { c.width = innerWidth; c.height = innerHeight; }
  resize();
  for (let i = 0; i < 28; i++) {
    pts.push({
      x: Math.random() * 430, y: Math.random() * 540,
      r: 0.8 + Math.random() * 2, vx: (Math.random() - 0.5) * 0.35, vy: -0.25 - Math.random() * 0.55,
      a: 0.25 + Math.random() * 0.55
    });
  }
  function tick() {
    ctx.clearRect(0, 0, c.width, c.height);
    for (const p of pts) {
      p.x += p.vx; p.y += p.vy;
      if (p.y < -10) { p.y = c.height + 10; p.x = Math.random() * c.width; }
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(251, 113, 133, ${p.a})`;
      ctx.fill();
    }
    requestAnimationFrame(tick);
  }
  tick();
</script>
</body>
</html>
"""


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


def resolve_launch_target(mode: str) -> tuple[str, str, bool, dict | None]:
    """Return (target_url, local_base, started_here, health) handling host vs partner PCs automatically."""
    if mode == "cloud":
        health = check_health(CLOUD_BASE_URL, timeout=2.5)
        return f"{CLOUD_BASE_URL}/?room={DEFAULT_ROOM}&desktop=1", CLOUD_BASE_URL, False, health

    if mode == "local":
        local_base, started_here = ensure_local_server()
        return f"{local_base}/?room={DEFAULT_ROOM}&desktop=1", local_base, started_here, check_health(local_base, timeout=1.5)

    remote_before = check_health(FUNNEL_BASE_URL, timeout=1.8)
    local_existing = check_health("http://127.0.0.1:8000", timeout=0.9)

    if remote_before:
        remote_id = remote_before.get("instanceId")
        if local_existing and remote_id and local_existing.get("instanceId") == remote_id:
            pub = urllib.parse.quote(FUNNEL_BASE_URL, safe="")
            return f"http://127.0.0.1:8000/?room={DEFAULT_ROOM}&publicBase={pub}&desktop=1", "http://127.0.0.1:8000", False, local_existing
        # Host Funnel is already live on another machine -> connect directly as partner
        return f"{FUNNEL_BASE_URL}/?room={DEFAULT_ROOM}&desktop=1", FUNNEL_BASE_URL, False, remote_before

    if local_existing:
        return f"http://127.0.0.1:8000/?room={DEFAULT_ROOM}&desktop=1", "http://127.0.0.1:8000", False, local_existing

    local_base, started_here = ensure_local_server()
    local_health = check_health(local_base, timeout=1.2)
    remote_after = check_health(FUNNEL_BASE_URL, timeout=1.8)
    if remote_after and local_health and remote_after.get("instanceId") and remote_after.get("instanceId") == local_health.get("instanceId"):
        pub = urllib.parse.quote(FUNNEL_BASE_URL, safe="")
        return f"{local_base}/?room={DEFAULT_ROOM}&publicBase={pub}&desktop=1", local_base, started_here, local_health

    cloud_health = check_health(CLOUD_BASE_URL, timeout=2.5)
    if cloud_health:
        return f"{CLOUD_BASE_URL}/?room={DEFAULT_ROOM}&desktop=1", CLOUD_BASE_URL, started_here, cloud_health

    return f"{local_base}/?room={DEFAULT_ROOM}&desktop=1", local_base, started_here, local_health


_PERM_REFS: list = []
_ATTACHED_CORES: set[int] = set()


def attach_native_permissions(win: webview.Window) -> bool:
    """Grant camera/mic natively and sync HTML5 video fullscreen with the desktop window."""
    try:
        from Microsoft.Web.WebView2.Core import CoreWebView2PermissionState  # type: ignore
        from System import Action  # type: ignore

        attached = {"ok": False}

        def _on_perm(_sender, args) -> None:
            args.State = CoreWebView2PermissionState.Allow

        def _wire() -> None:
            wv = getattr(getattr(win, "native", None), "webview", None)
            core = getattr(wv, "CoreWebView2", None)
            if core is not None:
                cid = int(core.GetHashCode())
                if cid in _ATTACHED_CORES:
                    attached["ok"] = True
                    return
                _ATTACHED_CORES.add(cid)

                def _on_fs(_sender, _args) -> None:
                    try:
                        want = bool(core.ContainsFullScreenElement)
                        cur = bool(getattr(win.native, "is_fullscreen", False))
                        if want != cur:
                            win.toggle_fullscreen()
                    except Exception:
                        pass

                _PERM_REFS.append(_on_perm)
                _PERM_REFS.append(_on_fs)
                core.PermissionRequested += _on_perm
                core.ContainsFullScreenElementChanged += _on_fs
                attached["ok"] = True

        native = getattr(win, "native", None)
        if native is not None:
            native.Invoke(Action(_wire))
        return attached["ok"]
    except Exception:
        return False


OTT_SYNC_JS = r"""
(() => {
  if (window.__tgOttHooked) return;
  window.__tgOttHooked = true;

  let suppressUntil = 0;
  let lastUrl = location.href;
  let hookedVideo = null;

  function suppress(ms = 1200) {
    suppressUntil = Date.now() + ms;
  }

  function sendEvent(action, video) {
    try {
      window.pywebview?.api?.ott_event(
        action,
        video ? (video.currentTime || 0) : 0,
        video ? !video.paused : false,
        location.href,
        document.title || ''
      );
    } catch {}
  }

  function seekVideo(v, sec) {
    if (!v || !Number.isFinite(sec)) return;
    try {
      if (location.hostname.includes('netflix.com') && window.netflix?.appContext?.state?.playerApp?.getAPI) {
        const api = window.netflix.appContext.state.playerApp.getAPI().videoPlayer;
        const ids = api.getAllPlayerSessionIds();
        if (ids && ids.length) {
          const player = api.getVideoPlayerBySessionId(ids[0]);
          if (player && player.seek) {
            player.seek(Math.round(sec * 1000));
            return;
          }
        }
      }
    } catch {}
    v.currentTime = sec;
  }

  window.__tgOttSyncRemote = (action, pos, isPlaying, targetUrl) => {
    suppress(1300);
    if (targetUrl && /\/watch\//i.test(targetUrl) && location.href.split('?')[0] !== targetUrl.split('?')[0]) {
      location.href = targetUrl;
      return;
    }
    const v = document.querySelector('video');
    if (!v) return;
    if (Number.isFinite(pos) && Math.abs((v.currentTime || 0) - pos) > 1.2) {
      seekVideo(v, pos);
    }
    if (isPlaying && v.paused) {
      v.play().catch(() => {});
    } else if (!isPlaying && !v.paused) {
      v.pause();
    }
  };

  function bindVideo(v) {
    if (!v || v.__tgBound) return;
    v.__tgBound = true;
    hookedVideo = v;
    v.addEventListener('play', () => {
      if (Date.now() < suppressUntil) return;
      sendEvent('play', v);
    });
    v.addEventListener('pause', () => {
      if (Date.now() < suppressUntil || v.seeking) return;
      sendEvent('pause', v);
    });
    v.addEventListener('seeked', () => {
      if (Date.now() < suppressUntil) return;
      sendEvent('seek', v);
    });
  }

  window.addEventListener('keydown', (e) => {
    if (e.key === 'F11') {
      e.preventDefault();
      window.pywebview?.api?.toggle_fullscreen?.();
    } else if (e.key === 'Escape' && !document.fullscreenElement) {
      window.pywebview?.api?.exit_fullscreen?.();
    }
  }, true);

  setInterval(() => {
    if (location.href !== lastUrl) {
      lastUrl = location.href;
      if (/\/watch\/|\/detail\//i.test(lastUrl)) {
        sendEvent('', document.querySelector('video'));
      }
    }
    const v = document.querySelector('video');
    if (v && v !== hookedVideo) {
      bindVideo(v);
    }
  }, 700);
})();
"""


class OttApi:
    def __init__(self, main_win: webview.Window) -> None:
        self._main_win = main_win
        self._ott_win: webview.Window | None = None

    def ott_event(self, action: str, pos: float, is_playing: bool, url: str, title: str) -> None:
        payload = json.dumps({
            "action": action,
            "time": pos,
            "isPlaying": bool(is_playing),
            "url": url,
            "title": title,
        })
        try:
            self._main_win.evaluate_js(
                f"window.__tgHandleOttLocalEvent && window.__tgHandleOttLocalEvent({payload});"
            )
        except Exception:
            pass

    def toggle_fullscreen(self) -> bool:
        if not self._ott_win:
            return False
        self._ott_win.toggle_fullscreen()
        return bool(getattr(self._ott_win.native, "is_fullscreen", False))

    def exit_fullscreen(self) -> bool:
        if self._ott_win and getattr(self._ott_win.native, "is_fullscreen", False):
            self._ott_win.toggle_fullscreen()
        return False


class MainApi:
    def __init__(self) -> None:
        self._main_win: webview.Window | None = None
        self._ott_win: webview.Window | None = None

    def is_desktop(self) -> bool:
        return True

    def toggle_fullscreen(self) -> bool:
        if not self._main_win:
            return False
        self._main_win.toggle_fullscreen()
        return bool(getattr(self._main_win.native, "is_fullscreen", False))

    def exit_fullscreen(self) -> bool:
        if self._main_win and getattr(self._main_win.native, "is_fullscreen", False):
            self._main_win.toggle_fullscreen()
        return False

    def open_ott(self, platform: str, url: str) -> bool:
        if not self._main_win:
            return False
        titles = {
            "netflix": "TwoGether — Netflix",
            "prime": "TwoGether — Prime Video",
            "hotstar": "TwoGether — JioHotstar",
        }
        win_title = titles.get(platform, "TwoGether — Streaming")

        def _inject() -> None:
            if self._ott_win:
                attach_native_permissions(self._ott_win)
                try:
                    self._ott_win.evaluate_js(OTT_SYNC_JS)
                except Exception:
                    pass

        if self._ott_win is not None:
            try:
                self._ott_win.set_title(win_title)
                self._ott_win.load_url(url)
                self._ott_win.show()
                _inject()
                return True
            except Exception:
                self._ott_win = None

        ow, oh, ox, oy = get_centered_rect(1260, 780)
        ott_api = OttApi(self._main_win)
        ott_win = webview.create_window(
            win_title,
            url=url,
            js_api=ott_api,
            width=ow,
            height=oh,
            x=ox,
            y=oy,
            min_size=(800, 540),
            background_color="#07060b",
            text_select=True,
        )
        ott_api._ott_win = ott_win
        self._ott_win = ott_win

        def _on_ott_loaded() -> None:
            _inject()

        def _on_ott_closed() -> None:
            self._ott_win = None

        ott_win.events.loaded += _on_ott_loaded
        ott_win.events.closed += _on_ott_closed
        _inject()
        return True

    def ott_sync_remote(self, action: str, pos: float, is_playing: bool, url: str) -> None:
        if not self._ott_win:
            return
        try:
            js_call = (
                "window.__tgOttSyncRemote && window.__tgOttSyncRemote("
                f"{json.dumps(action)}, {float(pos)}, {json.dumps(bool(is_playing))}, {json.dumps(url)});"
            )
            self._ott_win.evaluate_js(js_call)
        except Exception:
            pass

    def close_ott(self) -> None:
        if self._ott_win:
            try:
                self._ott_win.destroy()
            except Exception:
                pass
            self._ott_win = None


class SplashApi:
    def __init__(self, initial_mode: str) -> None:
        self._mode = initial_mode
        self._cancelled = False
        self._splash_win: webview.Window | None = None

    def minimize(self) -> None:
        if self._splash_win:
            self._splash_win.minimize()

    def close(self) -> None:
        self._cancelled = True
        if self._splash_win:
            self._splash_win.destroy()


def _safe_boot_ui(splash: webview.Window, kicker: str, detail: str, pct: int) -> None:
    try:
        splash.evaluate_js(
            f"window.updateBoot && window.updateBoot({json.dumps(kicker)}, {json.dumps(detail)}, {pct});"
        )
    except Exception:
        pass


def boot_sequence(splash: webview.Window, main_win: webview.Window, api: SplashApi) -> None:
    time.sleep(0.35)
    if api._cancelled:
        return
    _safe_boot_ui(splash, "CONNECTING", "Finding live TwoGether theater…", 38)

    target_url, _, _, _ = resolve_launch_target(api._mode)
    if api._cancelled:
        return
    _safe_boot_ui(splash, "SYNCING", "Connecting to Room MOON42…", 72)
    time.sleep(0.35)
    if api._cancelled:
        return

    route_label = (
        "Public Funnel ready" if ("publicBase" in target_url or FUNNEL_BASE_URL in target_url)
        else ("Cloud Theater ready" if "onrender" in target_url else "Local Host ready")
    )
    _safe_boot_ui(splash, "OPENING THEATER", f"{route_label} — Room {DEFAULT_ROOM}", 92)
    for _ in range(15):
        if attach_native_permissions(main_win):
            break
        time.sleep(0.1)
    main_win.load_url(target_url)
    time.sleep(0.65)
    if api._cancelled:
        return

    _safe_boot_ui(splash, "READY", "Welcome to TwoGether ♥", 100)
    time.sleep(0.25)
    if api._cancelled:
        return

    main_win.show()
    time.sleep(0.15)
    try:
        splash.destroy()
    except Exception:
        pass


def get_centered_rect(w: int, h: int) -> tuple[int, int, int, int]:
    try:
        s = webview.screens[0]
        sw, sh = int(s.width), int(s.height)
    except Exception:
        sw, sh = 1536, 864
    ww = min(w, max(400, sw - 40))
    wh = min(h, max(400, sh - 48))
    x = max(0, (sw - ww) // 2)
    y = max(0, (sh - wh) // 2 - 12)
    return ww, wh, x, y


def main() -> None:
    parser = argparse.ArgumentParser(description="TwoGether — Private Cinema Desktop App")
    parser.add_argument("--cloud", action="store_true", help="Open Cloud Theater on Render")
    parser.add_argument("--local", action="store_true", help="Open local host server")
    parser.add_argument("--smoke-test", action="store_true", help="Run startup health check and exit")
    args = parser.parse_args()

    mode = "cloud" if args.cloud else ("local" if args.local else "auto")

    if args.smoke_test:
        target_url, local_base, started_here, health = resolve_launch_target(mode)
        print(json.dumps({
            "ok": bool(health),
            "targetUrl": target_url,
            "localBase": local_base,
            "startedHere": started_here,
            "health": health,
        }))
        sys.exit(0 if health else 1)

    sp_w, sp_h, sp_x, sp_y = get_centered_rect(430, 520)
    mw_w, mw_h, mw_x, mw_y = get_centered_rect(1340, 820)

    api = SplashApi(mode)
    splash = webview.create_window(
        "TwoGether",
        html=SPLASH_HTML,
        js_api=api,
        width=sp_w,
        height=sp_h,
        x=sp_x + 7,
        y=sp_y + 12,
        resizable=False,
        frameless=True,
        easy_drag=False,
        background_color="#07060b",
    )
    api._splash_win = splash

    main_api = MainApi()
    main_win = webview.create_window(
        "TwoGether — Private Cinema",
        html="<html><body style='margin:0;background:#07060b;'></body></html>",
        js_api=main_api,
        width=mw_w,
        height=mw_h,
        x=mw_x,
        y=mw_y,
        min_size=(940, 620),
        hidden=True,
        background_color="#07060b",
        text_select=True,
    )
    main_api._main_win = main_win

    def on_main_closed() -> None:
        api._cancelled = True
        main_api.close_ott()

    main_win.events.closed += on_main_closed

    webview.start(
        boot_sequence,
        args=(splash, main_win, api),
        gui="edgechromium",
        private_mode=False,
        storage_path=str(STORAGE_DIR),
        icon=str(ICON_PATH) if ICON_PATH.is_file() else None,
    )


if __name__ == "__main__":
    main()
