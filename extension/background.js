let ws = null;
let pingTimer = null;
let activeTabId = null;
let youId = null;
let bestRtt = Infinity;
let clockOffsetMs = 0;
let connConfig = null; // { serverUrl, roomCode, name }
let statusText = 'Disconnected';
let peers = [];
let latestRoomState = null;

function toWsUrl(serverUrl) {
  let raw = (serverUrl || '').trim();
  if (!raw) throw new Error('Missing Server URL');
  if (!/^[a-zA-Z]+:\/\//.test(raw)) {
    raw = 'https://' + raw;
  }
  const u = new URL(raw);
  const wsProto = u.protocol === 'http:' || u.protocol === 'ws:' ? 'ws:' : 'wss:';
  return `${wsProto}//${u.host}/ws`;
}

async function ensureInjected(tabId) {
  if (tabId == null) return;
  try {
    const tab = await chrome.tabs.get(tabId);
    if (!tab?.url || tab.url.startsWith('chrome://') || tab.url.startsWith('edge://')) {
      return;
    }
    // Ping content script first; inject if not present (e.g., tab was open before extension loaded)
    try {
      await chrome.tabs.sendMessage(tabId, { type: 'tg_ping_content' });
    } catch {
      if (tab.url.includes('netflix.com')) {
        await chrome.scripting.executeScript({
          target: { tabId },
          files: ['netflix_main.js'],
          world: 'MAIN',
        }).catch(() => {});
      }
      await chrome.scripting.executeScript({
        target: { tabId },
        files: ['content.js'],
      }).catch(() => {});
    }
  } catch (_) {}
}

function sendToTab(msg) {
  if (activeTabId == null) return;
  chrome.tabs.sendMessage(activeTabId, msg).catch(() => {});
}

function sendWs(payload) {
  if (ws && ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(payload));
  }
}

function broadcastPopupState() {
  chrome.runtime.sendMessage({
    type: 'popup_status_update',
    connected: Boolean(ws && ws.readyState === WebSocket.OPEN),
    statusText,
    peersCount: peers.length,
  }).catch(() => {});
}

function disconnectWs() {
  clearInterval(pingTimer);
  pingTimer = null;
  if (ws) {
    try { ws.close(); } catch (_) {}
    ws = null;
  }
  statusText = 'Disconnected';
  youId = null;
  peers = [];
  latestRoomState = null;
  sendToTab({ type: 'tg_status', connected: false, statusText });
  broadcastPopupState();
}

async function connectWs(config, tabId) {
  disconnectWs();
  connConfig = config;
  activeTabId = tabId;
  statusText = 'Connecting…';
  broadcastPopupState();

  await ensureInjected(tabId);

  let url;
  try {
    url = toWsUrl(config.serverUrl);
  } catch (err) {
    statusText = `Invalid URL: ${err.message}`;
    broadcastPopupState();
    return;
  }

  try {
    ws = new WebSocket(url);
  } catch (err) {
    statusText = `WebSocket error: ${err.message}`;
    broadcastPopupState();
    return;
  }

  ws.addEventListener('open', () => {
    bestRtt = Infinity;
    statusText = `Joining ${config.roomCode}…`;
    broadcastPopupState();
    sendWs({
      type: 'join',
      roomCode: config.roomCode,
      name: `${config.name} (OTT)`,
    });
    for (let i = 0; i < 3; i++) {
      setTimeout(() => sendWs({ type: 'ping', t0: Date.now() }), i * 250);
    }
    pingTimer = setInterval(() => {
      sendWs({ type: 'ping', t0: Date.now() });
    }, 12000);
  });

  ws.addEventListener('message', (event) => {
    let msg;
    try { msg = JSON.parse(event.data); } catch { return; }

    if (msg.type === 'pong' && typeof msg.t0 === 'number') {
      const rtt = Date.now() - msg.t0;
      if (rtt <= bestRtt + 25) {
        bestRtt = Math.min(bestRtt, rtt);
        clockOffsetMs = msg.serverTime - (msg.t0 + rtt / 2);
        sendToTab({ type: 'tg_clock', clockOffsetMs });
      }
      return;
    }

    if (msg.type === 'room_state') {
      youId = msg.youId;
      peers = msg.peers || [];
      statusText = `Synced in ${msg.roomCode} (${peers.length} in room)`;
      latestRoomState = {
        type: 'tg_room_state',
        youId,
        roomCode: msg.roomCode,
        clockOffsetMs,
        playback: msg.playback,
        peers,
      };
      sendToTab(latestRoomState);
      broadcastPopupState();
      return;
    }

    if (msg.type === 'peer_joined' || msg.type === 'peer_left' || msg.type === 'peers_updated') {
      peers = msg.peers || [];
      if (connConfig?.roomCode) {
        statusText = `Synced in ${connConfig.roomCode} (${peers.length} in room)`;
      }
      sendToTab({ type: 'tg_peers', peers, msg });
      broadcastPopupState();
      return;
    }

    if (msg.type === 'playback_sync' || msg.type === 'chat' || msg.type === 'reaction') {
      sendToTab({ type: 'tg_event', msg, clockOffsetMs, youId });
    }
  });

  ws.addEventListener('close', () => {
    clearInterval(pingTimer);
    pingTimer = null;
    ws = null;
    statusText = 'Disconnected';
    sendToTab({ type: 'tg_status', connected: false, statusText });
    broadcastPopupState();
  });

  ws.addEventListener('error', () => {
    statusText = 'Connection failed — check Server URL';
    sendToTab({ type: 'tg_status', connected: false, statusText });
    broadcastPopupState();
  });
}

chrome.tabs.onUpdated.addListener((tabId, info) => {
  if (tabId === activeTabId && info.status === 'complete' && latestRoomState && ws?.readyState === WebSocket.OPEN) {
    ensureInjected(tabId).then(() => {
      sendToTab(latestRoomState);
    });
  }
});

chrome.runtime.onMessage.addListener((req, sender, sendResponse) => {
  if (req.type === 'popup_connect') {
    connectWs(req.config, req.tabId);
    sendResponse({ ok: true });
    return true;
  }
  if (req.type === 'popup_disconnect') {
    disconnectWs();
    sendResponse({ ok: true });
    return true;
  }
  if (req.type === 'popup_state') {
    sendResponse({
      connected: Boolean(ws && ws.readyState === WebSocket.OPEN),
      statusText,
      config: connConfig,
      activeTabId,
      peersCount: peers.length,
    });
    return true;
  }
  if (req.type === 'content_ws_send') {
    sendWs(req.payload);
    sendResponse({ ok: true });
    return true;
  }
  if (req.type === 'content_get_state') {
    sendResponse({
      connected: Boolean(ws && ws.readyState === WebSocket.OPEN && sender.tab?.id === activeTabId),
      youId,
      clockOffsetMs,
      roomCode: connConfig?.roomCode || '',
    });
    return true;
  }
});
