const serverInput = document.getElementById('serverInput');
const roomInput = document.getElementById('roomInput');
const nameInput = document.getElementById('nameInput');
const connectBtn = document.getElementById('connectBtn');
const disconnectBtn = document.getElementById('disconnectBtn');
const statusBox = document.getElementById('statusBox');

function applyStatus(res) {
  if (!res) return;
  statusBox.textContent = res.statusText || 'Not connected';
  if (res.connected) {
    disconnectBtn.classList.remove('hidden');
    connectBtn.textContent = 'Reconnect';
    statusBox.style.color = '#6ee7b7';
  } else {
    disconnectBtn.classList.add('hidden');
    connectBtn.textContent = 'Connect & Sync This Tab';
    statusBox.style.color = res.statusText?.includes('failed') || res.statusText?.includes('Invalid')
      ? '#fda4af'
      : '#a69bb8';
  }
}

async function init() {
  const saved = await chrome.storage.local.get(['serverUrl', 'roomCode', 'name']);
  if (saved.serverUrl) serverInput.value = saved.serverUrl;
  if (saved.roomCode) roomInput.value = saved.roomCode;
  if (saved.name) nameInput.value = saved.name;

  // Auto-detect open TwoGether tab if available
  const tabs = await chrome.tabs.query({});
  for (const tab of tabs) {
    if (!tab.url) continue;
    try {
      const u = new URL(tab.url);
      const room = u.searchParams.get('room');
      if (room && ((tab.title || '').includes('TwoGether') || u.hostname === 'localhost' || u.hostname === '127.0.0.1')) {
        serverInput.value = u.origin;
        roomInput.value = room.toUpperCase();
        break;
      }
    } catch (_) {}
  }

  chrome.runtime.sendMessage({ type: 'popup_state' }, applyStatus);
}

chrome.runtime.onMessage.addListener((msg) => {
  if (msg.type === 'popup_status_update') {
    applyStatus(msg);
  }
});

connectBtn.addEventListener('click', async () => {
  const serverUrl = serverInput.value.trim();
  const roomCode = roomInput.value.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  const name = nameInput.value.trim() || 'Guest';

  if (!serverUrl || !roomCode) {
    statusBox.textContent = 'Enter Server URL and Room Code first';
    statusBox.style.color = '#fda4af';
    return;
  }

  await chrome.storage.local.set({ serverUrl, roomCode, name });
  const [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!activeTab?.id) return;

  if (activeTab.url && (activeTab.url.startsWith('edge://') || activeTab.url.startsWith('chrome://'))) {
    statusBox.textContent = 'Open Netflix / Prime / YouTube tab first, then click Connect!';
    statusBox.style.color = '#fbbf24';
    return;
  }

  chrome.runtime.sendMessage(
    { type: 'popup_connect', tabId: activeTab.id, config: { serverUrl, roomCode, name } },
    () => {
      statusBox.textContent = `Connecting to ${roomCode}…`;
      statusBox.style.color = '#a69bb8';
    }
  );
});

disconnectBtn.addEventListener('click', () => {
  chrome.runtime.sendMessage({ type: 'popup_disconnect' }, () => {
    applyStatus({ connected: false, statusText: 'Disconnected' });
  });
});

init();
