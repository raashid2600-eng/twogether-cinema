(() => {
  'use strict';

  if (window.__twogetherContentInjected) {
    return;
  }
  window.__twogetherContentInjected = true;

  // Do not inject overlay onto the TwoGether website itself
  if (document.getElementById('lobbyOverlay') || document.getElementById('appShell')) {
    return;
  }

  const isNetflix = location.hostname.includes('netflix.com');
  let connected = false;
  let youId = null;
  let clockOffsetMs = 0;
  let currentVideo = null;
  let suppressUntil = 0;
  let lastPlayback = null;
  let seekTimer = null;
  let hudEl = null;

  function suppress(ms = 650) {
    suppressUntil = performance.now() + ms;
  }

  function isSuppressed() {
    return performance.now() < suppressUntil;
  }

  function findMainVideo() {
    const videos = Array.from(document.querySelectorAll('video'));
    if (!videos.length) return null;
    videos.sort((a, b) => (b.clientWidth * b.clientHeight) - (a.clientWidth * a.clientHeight));
    return videos[0];
  }

  function ensureHud() {
    if (hudEl || !connected) return;
    hudEl = document.createElement('div');
    hudEl.id = 'twogether-ott-hud';
    Object.assign(hudEl.style, {
      position: 'fixed',
      top: '14px',
      right: '14px',
      zIndex: '2147483647',
      background: 'rgba(15, 11, 22, 0.86)',
      color: '#f8f5fc',
      border: '1px solid rgba(244, 114, 182, 0.45)',
      borderRadius: '999px',
      padding: '6px 12px',
      fontFamily: 'system-ui, -apple-system, sans-serif',
      fontSize: '12px',
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      backdropFilter: 'blur(8px)',
      boxShadow: '0 8px 24px rgba(0,0,0,0.45)',
    });

    const label = document.createElement('span');
    label.id = 'twogether-hud-label';
    label.textContent = '♥ TwoGether Synced';

    const emojis = ['❤️', '😂', '🍿'];
    hudEl.appendChild(label);

    emojis.forEach((em) => {
      const b = document.createElement('button');
      b.textContent = em;
      Object.assign(b.style, {
        background: 'rgba(255,255,255,0.08)',
        border: 'none',
        borderRadius: '999px',
        cursor: 'pointer',
        padding: '2px 6px',
        fontSize: '13px',
      });
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        chrome.runtime.sendMessage({
          type: 'content_ws_send',
          payload: { type: 'reaction', emoji: em },
        });
      });
      hudEl.appendChild(b);
    });

    document.documentElement.appendChild(hudEl);
  }

  function removeHud() {
    if (hudEl) {
      hudEl.remove();
      hudEl = null;
    }
  }

  function setHudLabel(text) {
    const el = document.getElementById('twogether-hud-label');
    if (el) el.textContent = text;
  }

  function spawnReaction(emoji, who) {
    const wrap = document.createElement('div');
    Object.assign(wrap.style, {
      position: 'fixed',
      bottom: '70px',
      left: `${18 + Math.random() * 64}%`,
      zIndex: '2147483647',
      pointerEvents: 'none',
      textAlign: 'center',
      transition: 'transform 2.2s ease-out, opacity 2.2s ease-out',
      opacity: '1',
      transform: 'translateY(0)',
    });
    wrap.innerHTML = `<div style="font-size:34px">${emoji}</div><div style="font-size:11px;font-weight:600;color:#fbcfe8;background:rgba(0,0,0,0.65);padding:1px 6px;border-radius:999px">${who}</div>`;
    document.documentElement.appendChild(wrap);
    requestAnimationFrame(() => {
      wrap.style.transform = 'translateY(-190px)';
      wrap.style.opacity = '0';
    });
    setTimeout(() => wrap.remove(), 2300);
  }

  function computeTarget(pb) {
    if (!pb.isPlaying) return Math.max(0, pb.position || 0);
    const serverNow = Date.now() + clockOffsetMs;
    const elapsed = Math.max(0, (serverNow - pb.updatedAt) / 1000);
    return Math.max(0, pb.position + elapsed * (pb.playbackRate || 1));
  }

  function applyPlaybackToDom(video, targetSec, isPlaying, action) {
    if (!video) return;
    if (Math.abs(video.currentTime - targetSec) > 0.5 || action === 'seek' || action === 'joined') {
      if (Number.isFinite(targetSec)) video.currentTime = targetSec;
    }
    if (isPlaying && video.paused) {
      video.play().catch(() => {});
    } else if (!isPlaying && !video.paused) {
      video.pause();
    }
  }

  window.addEventListener('message', (event) => {
    if (event.source === window && event.data?.source === 'twogether-netflix' && event.data.type === 'fallback') {
      const p = event.data.payload;
      applyPlaybackToDom(findMainVideo(), p.targetSec, p.isPlaying, p.action);
    }
  });

  function applyRemote(pb, action, actorId, actorName) {
    lastPlayback = pb;
    if (!connected) return;
    if (actorId && actorId === youId) {
      setHudLabel(`♥ ${pb.isPlaying ? 'Synced' : 'Paused'}`);
      return;
    }

    const video = findMainVideo();
    if (!video) return;

    const targetSec = computeTarget(pb);
    suppress(750);

    if (isNetflix) {
      window.postMessage(
        { source: 'twogether-content', action, targetSec, isPlaying: pb.isPlaying },
        '*'
      );
    } else {
      applyPlaybackToDom(video, targetSec, pb.isPlaying, action);
    }
    setHudLabel(`♥ ${pb.isPlaying ? (actorName ? `Playing (${actorName})` : 'Synced') : `Paused (${actorName || 'Partner'})`}`);
  }

  function emitLocal(action) {
    if (!connected || isSuppressed()) return;
    const video = findMainVideo();
    if (!video) return;
    chrome.runtime.sendMessage({
      type: 'content_ws_send',
      payload: {
        type: 'playback_update',
        action,
        position: video.currentTime || 0,
        playbackRate: video.playbackRate || 1,
        isPlaying: action === 'play' ? true : action === 'pause' ? false : !video.paused,
      },
    });
  }

  function attachVideo(video) {
    if (!video || video === currentVideo) return;
    currentVideo = video;
    video.addEventListener('play', () => emitLocal('play'));
    video.addEventListener('pause', () => {
      if (!video.seeking) emitLocal('pause');
    });
    video.addEventListener('seeked', () => {
      clearTimeout(seekTimer);
      seekTimer = setTimeout(() => emitLocal('seek'), 150);
    });
  }

  setInterval(() => {
    const v = findMainVideo();
    if (v) attachVideo(v);
    if (connected && lastPlayback && lastPlayback.isPlaying && v && !v.paused && !v.seeking && !isSuppressed()) {
      const target = computeTarget(lastPlayback);
      if (Math.abs(target - v.currentTime) > 1.3) {
        suppress(700);
        if (isNetflix) {
          window.postMessage({ source: 'twogether-content', action: 'seek', targetSec: target, isPlaying: true }, '*');
        } else {
          v.currentTime = target;
        }
      }
    }
  }, 1500);

  chrome.runtime.onMessage.addListener((req, _sender, sendResponse) => {
    if (req.type === 'tg_ping_content') {
      sendResponse({ ok: true });
      return true;
    }
    if (req.type === 'tg_status') {
      connected = Boolean(req.connected);
      if (!connected) removeHud();
    } else if (req.type === 'tg_clock') {
      clockOffsetMs = req.clockOffsetMs || 0;
    } else if (req.type === 'tg_room_state') {
      connected = true;
      youId = req.youId;
      clockOffsetMs = req.clockOffsetMs || 0;
      ensureHud();
      if (req.playback) applyRemote(req.playback, 'joined');
    } else if (req.type === 'tg_event') {
      clockOffsetMs = req.clockOffsetMs || clockOffsetMs;
      youId = req.youId || youId;
      const m = req.msg;
      if (m.type === 'playback_sync' && m.playback) {
        applyRemote(m.playback, m.action, m.actorId, m.actorName);
      } else if (m.type === 'reaction') {
        spawnReaction(m.emoji, m.senderName || 'Partner');
      }
    }
  });
})();
