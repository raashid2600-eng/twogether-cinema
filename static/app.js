(() => {
  'use strict';

  const CUTE_WORDS = ['MOON', 'STAR', 'COZY', 'VELVET', 'HEART', 'PLUM', 'HONEY', 'CLOUD'];
  const ICE_SERVERS = [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
  ];

  // DOM Elements
  const lobbyOverlay = document.getElementById('lobbyOverlay');
  const authTabLoginBtn = document.getElementById('authTabLoginBtn');
  const authTabRegisterBtn = document.getElementById('authTabRegisterBtn');
  const authForm = document.getElementById('authForm');
  const authUsernameInput = document.getElementById('authUsernameInput');
  const authDisplayField = document.getElementById('authDisplayField');
  const authDisplayInput = document.getElementById('authDisplayInput');
  const authPasswordInput = document.getElementById('authPasswordInput');
  const authErrorBox = document.getElementById('authErrorBox');
  const authSubmitLabel = document.getElementById('authSubmitLabel');
  const googleAuthBtn = document.getElementById('googleAuthBtn');
  const googleUsernameBox = document.getElementById('googleUsernameBox');
  const googleUsernameInput = document.getElementById('googleUsernameInput');
  const googleCompleteBtn = document.getElementById('googleCompleteBtn');

  const homeHub = document.getElementById('homeHub');
  const homeConnPill = document.getElementById('homeConnPill');
  const homeConnText = document.getElementById('homeConnText');
  const homeUserChip = document.getElementById('homeUserChip');
  const homeSignOutBtn = document.getElementById('homeSignOutBtn');
  const hubTabRoomsBtn = document.getElementById('hubTabRoomsBtn');
  const hubTabFriendsBtn = document.getElementById('hubTabFriendsBtn');
  const hubTabProfileBtn = document.getElementById('hubTabProfileBtn');
  const friendsReqBadge = document.getElementById('friendsReqBadge');
  const hubPaneRooms = document.getElementById('hubPaneRooms');
  const hubPaneFriends = document.getElementById('hubPaneFriends');
  const hubPaneProfile = document.getElementById('hubPaneProfile');

  const createRoomCard = document.getElementById('createRoomCard');
  const toggleCreateRoomBtn = document.getElementById('toggleCreateRoomBtn');
  const closeCreateRoomBtn = document.getElementById('closeCreateRoomBtn');
  const createRoomForm = document.getElementById('createRoomForm');
  const createRoomCodeInput = document.getElementById('createRoomCodeInput');
  const homeRandomCodeBtn = document.getElementById('homeRandomCodeBtn');
  const createRoomTitleInput = document.getElementById('createRoomTitleInput');
  const createRoomAccessSelect = document.getElementById('createRoomAccessSelect');
  const joinByCodeForm = document.getElementById('joinByCodeForm');
  const joinRoomCodeInput = document.getElementById('joinRoomCodeInput');
  const homeJoinError = document.getElementById('homeJoinError');
  const myRoomsList = document.getElementById('myRoomsList');

  const addFriendForm = document.getElementById('addFriendForm');
  const addFriendInput = document.getElementById('addFriendInput');
  const friendActionMsg = document.getElementById('friendActionMsg');
  const friendRequestsSection = document.getElementById('friendRequestsSection');
  const friendRequestsList = document.getElementById('friendRequestsList');
  const friendsList = document.getElementById('friendsList');

  const profileAvatarBadge = document.getElementById('profileAvatarBadge');
  const profileDisplayHeading = document.getElementById('profileDisplayHeading');
  const profileUsernameLabel = document.getElementById('profileUsernameLabel');
  const profileForm = document.getElementById('profileForm');
  const profileDisplayInput = document.getElementById('profileDisplayInput');
  const profilePasswordInput = document.getElementById('profilePasswordInput');
  const memberRoomSelect = document.getElementById('memberRoomSelect');
  const addMemberInput = document.getElementById('addMemberInput');
  const addMemberBtn = document.getElementById('addMemberBtn');
  const profileMembersList = document.getElementById('profileMembersList');

  const appShell = document.getElementById('appShell');
  const backHomeBtn = document.getElementById('backHomeBtn');
  const roomAccessBtn = document.getElementById('roomAccessBtn');
  const roomAccessLabel = document.getElementById('roomAccessLabel');
  const roomMembersModal = document.getElementById('roomMembersModal');
  const closeRoomMembersBtn = document.getElementById('closeRoomMembersBtn');
  const modalRoomCodeTitle = document.getElementById('modalRoomCodeTitle');
  const modalAccessSelect = document.getElementById('modalAccessSelect');
  const modalMemberControls = document.getElementById('modalMemberControls');
  const modalAddMemberInput = document.getElementById('modalAddMemberInput');
  const modalAddMemberBtn = document.getElementById('modalAddMemberBtn');
  const modalMembersList = document.getElementById('modalMembersList');

  const roomCodeDisplay = document.getElementById('roomCodeDisplay');
  const copyInviteBtn = document.getElementById('copyInviteBtn');
  const connectionPill = document.getElementById('connectionPill');
  const connectionText = document.getElementById('connectionText');
  const partnerNamesText = document.getElementById('partnerNamesText');
  const mediaMatchBadge = document.getElementById('mediaMatchBadge');

  const hostPickBtn = document.getElementById('hostPickBtn');
  const hostPickHeroBtn = document.getElementById('hostPickHeroBtn');
  const hostConvertBtn = document.getElementById('hostConvertBtn');
  const convertProgressBox = document.getElementById('convertProgressBox');
  const convertProgressLabel = document.getElementById('convertProgressLabel');
  const convertProgressPct = document.getElementById('convertProgressPct');
  const convertProgressFill = document.getElementById('convertProgressFill');
  const convertModal = document.getElementById('convertModal');
  const closeConvertModalBtn = document.getElementById('closeConvertModalBtn');
  const uploadConvertBtn = document.getElementById('uploadConvertBtn');
  const convertFileInput = document.getElementById('convertFileInput');
  const pickMovieHeroBtn = document.getElementById('pickMovieHeroBtn');
  const openOttModalInlineBtn = document.getElementById('openOttModalInlineBtn');
  const ottModal = document.getElementById('ottModal');
  const closeOttModalBtn = document.getElementById('closeOttModalBtn');
  const ottRoomCode = document.getElementById('ottRoomCode');
  const ytPlayerContainer = document.getElementById('ytPlayerContainer');
  const shareScreenLabel = document.getElementById('shareScreenLabel');
  const shareScreenHeroBtn = document.getElementById('shareScreenHeroBtn');
  const pickSubHeroBtn = document.getElementById('pickSubHeroBtn');
  const videoErrorBox = document.getElementById('videoErrorBox');
  const toggleCallBtn = document.getElementById('toggleCallBtn');
  const callBtnLabel = document.getElementById('callBtnLabel');
  const callChoiceModal = document.getElementById('callChoiceModal');
  const closeCallChoiceBtn = document.getElementById('closeCallChoiceBtn');
  const startVoiceCallBtn = document.getElementById('startVoiceCallBtn');
  const startVideoCallBtn = document.getElementById('startVideoCallBtn');
  const installAppBtn = document.getElementById('installAppBtn');
  const tabWatchHubBtn = document.getElementById('tabWatchHubBtn');
  const tabCinemaBtn = document.getElementById('tabCinemaBtn');
  const closeSourcesHubBtn = document.getElementById('closeSourcesHubBtn');
  const ottNetflixBtn = document.getElementById('ottNetflixBtn');
  const ottPrimeBtn = document.getElementById('ottPrimeBtn');
  const ottHotstarBtn = document.getElementById('ottHotstarBtn');
  const ottActiveBanner = document.getElementById('ottActiveBanner');
  const ottActiveTitle = document.getElementById('ottActiveTitle');
  const ottActiveDesc = document.getElementById('ottActiveDesc');
  const reopenOttWinBtn = document.getElementById('reopenOttWinBtn');
  const ottBackHubBtn = document.getElementById('ottBackHubBtn');
  const theaterBtn = document.getElementById('theaterBtn');
  const toggleChatBtn = document.getElementById('toggleChatBtn');
  const unreadBadge = document.getElementById('unreadBadge');

  const workspace = document.getElementById('workspace');
  const stageContainer = document.getElementById('stageContainer');
  const videoDropzone = document.getElementById('videoDropzone');
  const movieVideo = document.getElementById('movieVideo');
  const emptyStage = document.getElementById('emptyStage');
  const autoplayPrompt = document.getElementById('autoplayPrompt');
  const autoplayUnlockBtn = document.getElementById('autoplayUnlockBtn');
  const stageFullscreenBtn = document.getElementById('stageFullscreenBtn');
  const syncBadge = document.getElementById('syncBadge');
  const syncBadgeText = document.getElementById('syncBadgeText');
  const reactionsLayer = document.getElementById('reactionsLayer');

  const videoUrlInput = document.getElementById('videoUrlInput');
  const loadUrlBtn = document.getElementById('loadUrlBtn');
  const movieFileInput = document.getElementById('movieFileInput');
  const subFileInput = document.getElementById('subFileInput');
  const localFileLabel = document.getElementById('localFileLabel');
  const subFileLabel = document.getElementById('subFileLabel');
  const audioTrackSelect = document.getElementById('audioTrackSelect');
  const subTrackSelect = document.getElementById('subTrackSelect');
  const resumeMovieBtn = document.getElementById('resumeMovieBtn');

  const chatSidebar = document.getElementById('chatSidebar');
  const peerCountTag = document.getElementById('peerCountTag');
  const peersList = document.getElementById('peersList');
  const chatMessages = document.getElementById('chatMessages');
  const chatForm = document.getElementById('chatForm');
  const chatInput = document.getElementById('chatInput');
  const resyncBtn = document.getElementById('resyncBtn');

  const callDock = document.getElementById('callDock');
  const callDockHead = document.getElementById('callDockHead');
  const callStatusTitle = document.getElementById('callStatusTitle');
  const callCollapseBtn = document.getElementById('callCollapseBtn');
  const remoteCallAudio = document.getElementById('remoteCallAudio');
  const callAdjustPanel = document.getElementById('callAdjustPanel');
  const callAdjustBtn = document.getElementById('callAdjustBtn');
  const callVolumeSlider = document.getElementById('callVolumeSlider');
  const callVolumeVal = document.getElementById('callVolumeVal');
  const callResetPosBtn = document.getElementById('callResetPosBtn');
  const localCamVideo = document.getElementById('localCamVideo');
  const remoteCamVideo = document.getElementById('remoteCamVideo');
  const localCamPlaceholder = document.getElementById('localCamPlaceholder');
  const remoteCamPlaceholder = document.getElementById('remoteCamPlaceholder');
  const remoteCamName = document.getElementById('remoteCamName');
  const remoteTileName = document.getElementById('remoteTileName');
  const remoteMicIcon = document.getElementById('remoteMicIcon');
  const micToggleBtn = document.getElementById('micToggleBtn');
  const micBtnText = document.getElementById('micBtnText');
  const camToggleBtn = document.getElementById('camToggleBtn');
  const camBtnText = document.getElementById('camBtnText');
  const duckToggleBtn = document.getElementById('duckToggleBtn');
  const hangupBtn = document.getElementById('hangupBtn');

  const toastEl = document.getElementById('toast');

  // App State
  const state = {
    name: localStorage.getItem('twogether_name') || '',
    roomCode: '',
    youId: null,
    ws: null,
    reconnectTimer: null,
    pingTimer: null,
    driftTimer: null,
    bestRtt: Infinity,
    clockOffsetMs: 0, // serverTime - clientTime
    peers: [],
    playback: {
      isPlaying: false,
      position: 0,
      playbackRate: 1.0,
      updatedAt: Date.now(),
      updatedBy: null,
    },
    mediaLoaded: false,
    mediaName: null,
    mediaDuration: null,
    mediaSize: null,
    objectUrl: null,
    subUrl: null,
    suppressLocalUntil: 0,
    seekDebounce: null,
    chatCollapsed: false,
    unreadCount: 0,
    // WebRTC call state
    inCall: false,
    localStream: null,
    micOn: true,
    camOn: true,
    duckAudio: false,
    savedMovieVolume: 1.0,
    pc: null,
    remotePeerId: null,
    makingOffer: false,
    ignoreOffer: false,
    iceQueue: [],
    // WebRTC screen/player stream state
    sharingScreen: false,
    receivingScreen: false,
    screenStream: null,
    screenPc: null,
    screenPeerId: null,
    screenMakingOffer: false,
    screenIgnoreOffer: false,
    screenIceQueue: [],
    loadSeq: 0,
    hls: null,
    ffmpegAvailable: false,
    audioUnlocked: false,
    wakeLock: null,
    playerMode: 'video', // 'video' | 'youtube'
    ytPlayer: null,
    ytLastTime: 0,
    ytSeekPoll: null,
    ytApiPromise: null,
    cloudHosted: false,
    deferredInstallPrompt: null,
    pendingUploadFile: null,
    // Account, Friends, Home Hub & Room Permissions
    authMode: 'login',
    authToken: localStorage.getItem('twogether_token') || '',
    user: null,
    googleEnabled: false,
    googleTicket: '',
    friends: [],
    incomingRequests: [],
    outgoingRequests: [],
    myRooms: [],
    roomSettings: null,
    inRoom: false,
    pendingAction: null,
  };

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  }

  const isStandaloneApp =
    window.matchMedia?.('(display-mode: standalone)')?.matches ||
    window.navigator.standalone === true ||
    new URLSearchParams(location.search).get('desktop') === '1' ||
    Boolean(window.pywebview);
  window.addEventListener('pywebviewready', () => {
    installAppBtn?.classList.add('hidden');
  });
  const isIosDevice = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;

  if (!isStandaloneApp && isIosDevice) {
    installAppBtn.classList.remove('hidden');
  }

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    state.deferredInstallPrompt = e;
    if (!isStandaloneApp) {
      installAppBtn.classList.remove('hidden');
    }
  });

  window.addEventListener('appinstalled', () => {
    state.deferredInstallPrompt = null;
    installAppBtn.classList.add('hidden');
    showToast('TwoGether installed on your device ♥');
  });

  installAppBtn.addEventListener('click', async () => {
    if (state.deferredInstallPrompt) {
      state.deferredInstallPrompt.prompt();
      await state.deferredInstallPrompt.userChoice;
      state.deferredInstallPrompt = null;
      installAppBtn.classList.add('hidden');
    } else if (isIosDevice) {
      showToast('Tap Share (⎙) at bottom → "Add to Home Screen"');
    }
  });

  function setStageView(view) {
    const isHub = view === 'hub';
    emptyStage.classList.toggle('hidden', !isHub);
    tabWatchHubBtn?.classList.toggle('active', isHub);
    tabWatchHubBtn?.setAttribute('aria-selected', isHub ? 'true' : 'false');
    tabCinemaBtn?.classList.toggle('active', !isHub);
    tabCinemaBtn?.setAttribute('aria-selected', !isHub ? 'true' : 'false');
    closeSourcesHubBtn?.classList.toggle('hidden', !(isHub && state.mediaLoaded));
  }

  tabWatchHubBtn?.addEventListener('click', () => setStageView('hub'));
  tabCinemaBtn?.addEventListener('click', () => setStageView('cinema'));
  closeSourcesHubBtn?.addEventListener('click', () => setStageView('cinema'));
  ottBackHubBtn?.addEventListener('click', () => setStageView('hub'));

  const OTT_DEFAULTS = {
    netflix: { name: 'Netflix', url: 'https://www.netflix.com' },
    prime: { name: 'Prime Video', url: 'https://www.primevideo.com' },
    hotstar: { name: 'JioHotstar', url: 'https://www.hotstar.com' },
  };

  function openOttPlatform(platform, customUrl = null) {
    const info = OTT_DEFAULTS[platform] || OTT_DEFAULTS.netflix;
    const url = customUrl || info.url;
    if (window.pywebview?.api?.open_ott) {
      window.pywebview.api.open_ott(platform, url);
      sendWs({
        type: 'set_url_media',
        url,
        kind: 'ott',
        videoId: platform,
        title: `${info.name} Watch Party`,
      });
    } else {
      openOttModal();
      showToast(`Inbuilt ${info.name} sync works inside TwoGether.exe — or use Teleparty/Flickcall here`);
    }
  }

  ottNetflixBtn?.addEventListener('click', () => openOttPlatform('netflix'));
  ottPrimeBtn?.addEventListener('click', () => openOttPlatform('prime'));
  ottHotstarBtn?.addEventListener('click', () => openOttPlatform('hotstar'));

  reopenOttWinBtn?.addEventListener('click', () => {
    const platform = state.ottPlatform || 'netflix';
    const url = state.ottUrl || OTT_DEFAULTS[platform]?.url || 'https://www.netflix.com';
    if (window.pywebview?.api?.open_ott) {
      window.pywebview.api.open_ott(platform, url);
    } else {
      openOttModal();
    }
  });

  window.__tgHandleOttLocalEvent = (ev) => {
    if (!ev || state.playerMode !== 'ott') return;
    if (ev.url && ev.url !== state.ottUrl && /\/watch\/|\/detail\//i.test(ev.url)) {
      state.ottUrl = ev.url;
      sendWs({
        type: 'set_url_media',
        url: ev.url,
        kind: 'ott',
        videoId: state.ottPlatform || 'netflix',
        title: ev.title || `${OTT_DEFAULTS[state.ottPlatform]?.name || 'Streaming'} Watch Party`,
      });
      return;
    }
    if (ev.action) {
      const pos = Number.isFinite(ev.time) ? ev.time : 0;
      const isPlaying = !!ev.isPlaying;
      state.playback = {
        isPlaying,
        position: pos,
        playbackRate: 1,
        updatedAt: Date.now() + state.clockOffsetMs,
        updatedBy: state.youId,
      };
      sendWs({
        type: 'playback_update',
        action: ev.action,
        position: pos,
        playbackRate: 1,
        isPlaying,
      });
      setSyncBadge('synced', isPlaying ? 'OTT Synced' : 'OTT Paused');
    }
  };

  async function requestWakeLock() {
    if (!('wakeLock' in navigator) || state.wakeLock) return;
    try {
      state.wakeLock = await navigator.wakeLock.request('screen');
      state.wakeLock.addEventListener('release', () => {
        state.wakeLock = null;
      });
    } catch {
      // Ignore on unsupported devices
    }
  }

  function releaseWakeLock() {
    if (state.wakeLock) {
      state.wakeLock.release().catch(() => {});
      state.wakeLock = null;
    }
  }

  function updateMediaSession(title, playing) {
    if (!('mediaSession' in navigator)) return;
    try {
      navigator.mediaSession.metadata = new window.MediaMetadata({
        title: title || 'TwoGether Watch Party',
        artist: state.roomCode ? `Room ${state.roomCode}` : 'TwoGether Cinema',
        artwork: [
          { src: '/static/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/static/icon-512.png', sizes: '512x512', type: 'image/png' },
        ],
      });
      navigator.mediaSession.playbackState = playing ? 'playing' : 'paused';
      navigator.mediaSession.setActionHandler('play', () => playActivePlayer().catch(() => {}));
      navigator.mediaSession.setActionHandler('pause', () => pauseActivePlayer());
      navigator.mediaSession.setActionHandler('seekto', (details) => {
        if (Number.isFinite(details?.seekTime)) setPlayerTime(details.seekTime);
      });
    } catch {
      // Ignore MediaSession errors
    }
  }

  // Init defaults from URL
  function getRoomFromUrl() {
    const params = new URLSearchParams(window.location.search);
    const qRoom = params.get('room');
    if (qRoom) return qRoom.toUpperCase().replace(/[^A-Z0-9]/g, '');
    const match = window.location.pathname.match(/^\/room\/([A-Za-z0-9]+)/);
    return match ? match[1].toUpperCase() : '';
  }

  function randomRoomCode() {
    const word = CUTE_WORDS[Math.floor(Math.random() * CUTE_WORDS.length)];
    const num = Math.floor(10 + Math.random() * 89);
    return `${word}${num}`;
  }

  const initialParams = new URLSearchParams(window.location.search);
  const initialRoom = getRoomFromUrl();
  if (initialRoom && joinRoomCodeInput) {
    joinRoomCodeInput.value = initialRoom;
  }
  if (initialParams.get('authToken')) {
    state.authToken = initialParams.get('authToken');
    localStorage.setItem('twogether_token', state.authToken);
    initialParams.delete('authToken');
    const qs = initialParams.toString();
    window.history.replaceState(null, '', qs ? `${window.location.pathname}?${qs}` : window.location.pathname);
  }
  if (initialParams.get('googleTicket')) {
    state.googleTicket = initialParams.get('googleTicket');
    authForm?.classList.add('hidden');
    googleUsernameBox?.classList.remove('hidden');
    initialParams.delete('googleTicket');
    const qs = initialParams.toString();
    window.history.replaceState(null, '', qs ? `${window.location.pathname}?${qs}` : window.location.pathname);
  }
  if (initialParams.get('authError') && authErrorBox) {
    authErrorBox.textContent = initialParams.get('authError');
    authErrorBox.classList.remove('hidden');
  }

  homeRandomCodeBtn?.addEventListener('click', () => {
    if (createRoomCodeInput) createRoomCodeInput.value = randomRoomCode();
  });

  function setAuthMode(mode) {
    state.authMode = mode;
    const isReg = mode === 'register';
    authTabLoginBtn?.classList.toggle('active', !isReg);
    authTabRegisterBtn?.classList.toggle('active', isReg);
    authDisplayField?.classList.toggle('hidden', !isReg);
    if (authPasswordInput) authPasswordInput.autocomplete = isReg ? 'new-password' : 'current-password';
    if (authSubmitLabel) authSubmitLabel.textContent = isReg ? 'Create Account' : 'Sign In';
    authErrorBox?.classList.add('hidden');
  }

  authTabLoginBtn?.addEventListener('click', () => setAuthMode('login'));
  authTabRegisterBtn?.addEventListener('click', () => setAuthMode('register'));

  function setHomeTab(tab) {
    const map = {
      rooms: [hubTabRoomsBtn, hubPaneRooms],
      friends: [hubTabFriendsBtn, hubPaneFriends],
      profile: [hubTabProfileBtn, hubPaneProfile],
    };
    Object.entries(map).forEach(([key, [btn, pane]]) => {
      const active = key === tab;
      btn?.classList.toggle('active', active);
      pane?.classList.toggle('hidden', !active);
    });
  }

  hubTabRoomsBtn?.addEventListener('click', () => setHomeTab('rooms'));
  hubTabFriendsBtn?.addEventListener('click', () => setHomeTab('friends'));
  hubTabProfileBtn?.addEventListener('click', () => setHomeTab('profile'));

  function updateBrowserUrlWithRoom(code) {
    const params = new URLSearchParams(window.location.search);
    if (code) {
      params.set('room', code);
    } else {
      params.delete('room');
    }
    const qs = params.toString();
    window.history.replaceState(null, '', qs ? `${window.location.pathname}?${qs}` : window.location.pathname);
  }

  function enterRoom(code) {
    const clean = (code || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 16);
    if (!clean) return;
    homeJoinError?.classList.add('hidden');
    state.roomCode = clean;
    sendWs({ type: 'join', roomCode: clean, token: state.authToken });
  }

  function leaveCurrentRoomToHome() {
    if (state.inCall) stopCall(true);
    if (state.sharingScreen) stopScreenShare(true);
    destroyHls();
    destroyYouTube();
    state.inRoom = false;
    state.mediaLoaded = false;
    state.roomSettings = null;
    sendWs({ type: 'leave_room' });
    appShell.classList.add('hidden');
    homeHub?.classList.remove('hidden');
    lobbyOverlay.classList.add('hidden');
    sendWs({ type: 'social_refresh' });
  }

  backHomeBtn?.addEventListener('click', leaveCurrentRoomToHome);

  function sendOrQueueAuth(payload) {
    if (state.ws && state.ws.readyState === WebSocket.OPEN) {
      sendWs(payload);
    } else {
      state.pendingAction = payload;
      connectWebSocket();
    }
  }

  authForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    authErrorBox?.classList.add('hidden');
    const username = authUsernameInput.value.trim();
    const password = authPasswordInput.value;
    const displayName = authDisplayInput?.value.trim() || '';
    if (!username || !password) return;
    sendOrQueueAuth({
      type: state.authMode === 'register' ? 'auth_register' : 'auth_login',
      username,
      password,
      displayName,
    });
  });

  googleCompleteBtn?.addEventListener('click', () => {
    authErrorBox?.classList.add('hidden');
    const username = googleUsernameInput?.value.trim() || '';
    if (!username || !state.googleTicket) return;
    sendOrQueueAuth({
      type: 'auth_google_complete',
      ticket: state.googleTicket,
      username,
    });
  });

  googleAuthBtn?.addEventListener('click', () => {
    if (state.googleEnabled) {
      window.location.href = '/api/auth/google/start';
      return;
    }
    if (authErrorBox) {
      authErrorBox.textContent = 'Google Sign-In needs a Google Cloud OAuth Client ID on this server. Create a Username + Password above right now — your @username, friends & rooms save permanently!';
      authErrorBox.classList.remove('hidden');
    }
  });

  homeSignOutBtn?.addEventListener('click', () => {
    sendWs({ type: 'auth_logout', token: state.authToken });
    state.authToken = '';
    state.user = null;
    state.inRoom = false;
    localStorage.removeItem('twogether_token');
    homeHub?.classList.add('hidden');
    appShell.classList.add('hidden');
    lobbyOverlay.classList.remove('hidden');
  });

  createRoomForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    homeJoinError?.classList.add('hidden');
    createCardOpenedManually = false;
    const rawCode = (createRoomCodeInput?.value.trim() || randomRoomCode())
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '')
      .slice(0, 16);
    const title = createRoomTitleInput?.value.trim() || '';
    const accessMode = createRoomAccessSelect?.value || 'friends';
    sendWs({ type: 'room_create', roomCode: rawCode, title, accessMode });
  });

  joinByCodeForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    enterRoom(joinRoomCodeInput?.value || '');
  });

  addFriendForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const u = addFriendInput.value.trim();
    if (!u) return;
    if (friendActionMsg) friendActionMsg.textContent = '';
    sendWs({ type: 'friend_add', username: u });
    addFriendInput.value = '';
  });

  profileForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const displayName = profileDisplayInput?.value.trim() || '';
    const newPassword = profilePasswordInput?.value || '';
    if (!displayName) return;
    sendWs({ type: 'profile_update', displayName, newPassword: newPassword || undefined });
    if (profilePasswordInput) profilePasswordInput.value = '';
  });

  addMemberBtn?.addEventListener('click', () => {
    const code = memberRoomSelect?.value;
    const username = addMemberInput?.value.trim();
    if (!code || !username) return;
    sendWs({ type: 'room_member_set', roomCode: code, username, add: true });
    addMemberInput.value = '';
  });

  memberRoomSelect?.addEventListener('change', () => renderProfileMembers());

  roomAccessBtn?.addEventListener('click', () => {
    renderRoomMembersModal();
    roomMembersModal?.classList.remove('hidden');
  });
  closeRoomMembersBtn?.addEventListener('click', () => roomMembersModal?.classList.add('hidden'));
  roomMembersModal?.addEventListener('click', (e) => {
    if (e.target === roomMembersModal) roomMembersModal.classList.add('hidden');
  });
  modalAccessSelect?.addEventListener('change', () => {
    if (!state.roomCode) return;
    sendWs({ type: 'room_set_access', roomCode: state.roomCode, accessMode: modalAccessSelect.value });
  });
  modalAddMemberBtn?.addEventListener('click', () => {
    const username = modalAddMemberInput?.value.trim();
    if (!state.roomCode || !username) return;
    sendWs({ type: 'room_member_set', roomCode: state.roomCode, username, add: true });
    modalAddMemberInput.value = '';
  });

  let createCardOpenedManually = false;

  toggleCreateRoomBtn?.addEventListener('click', () => {
    createCardOpenedManually = !createCardOpenedManually;
    createRoomCard?.classList.toggle('hidden', !createCardOpenedManually);
    if (createCardOpenedManually) {
      createRoomCodeInput?.focus();
    }
  });

  closeCreateRoomBtn?.addEventListener('click', () => {
    createCardOpenedManually = false;
    createRoomCard?.classList.add('hidden');
  });

  function accessBadgeHtml(mode) {
    if (mode === 'locked') return '<span class="perm-badge locked">🔒 Locked</span>';
    return '<span class="perm-badge open">🔓 Friends Open</span>';
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = String(str ?? '');
    return div.innerHTML;
  }

  function renderHomeHub() {
    if (state.user) {
      const uname = state.user.username;
      const dname = state.user.displayName || uname;
      if (homeUserChip) homeUserChip.textContent = `@${uname}`;
      if (profileAvatarBadge) {
        profileAvatarBadge.textContent = dname.slice(0, 1).toUpperCase();
        profileAvatarBadge.style.background = state.user.avatarColor || '#f43f5e';
      }
      if (profileDisplayHeading) profileDisplayHeading.textContent = dname;
      if (profileUsernameLabel) profileUsernameLabel.textContent = `@${uname}`;
      if (profileDisplayInput && document.activeElement !== profileDisplayInput) {
        profileDisplayInput.value = dname;
      }
    }

    // Requests badge
    const reqCount = state.incomingRequests.length;
    if (friendsReqBadge) {
      friendsReqBadge.textContent = String(reqCount);
      friendsReqBadge.classList.toggle('hidden', reqCount === 0);
    }

    // Auto-show Create Room card only when user has 0 saved rooms or clicked + Create New Room
    if (createRoomCard) {
      const showCreate = state.myRooms.length === 0 || createCardOpenedManually;
      createRoomCard.classList.toggle('hidden', !showCreate);
    }

    // Saved Rooms Grid (clickable cards right at top)
    if (myRoomsList) {
      if (!state.myRooms.length) {
        myRoomsList.innerHTML = '<div class="home-empty-hint" style="grid-column:1/-1;">No saved rooms yet. Create one below — once created, it stays saved right here!</div>';
      } else {
        myRoomsList.innerHTML = '';
        state.myRooms.forEach((rm) => {
          const card = document.createElement('div');
          card.className = 'saved-room-card';
          const liveNote = rm.liveCount > 0
            ? `● ${rm.liveCount} watching${rm.activeMedia ? ` · ${rm.activeMedia}` : ''}`
            : `Owner @${rm.ownerUsername}`;
          const canEnter = rm.isOwner || rm.canJoin !== false;
          card.innerHTML = `
            <div>
              <div class="saved-room-top">
                <span class="saved-room-code">${escapeHtml(rm.roomCode)}</span>
                ${accessBadgeHtml(rm.accessMode)}
              </div>
              <h3 class="saved-room-title">${escapeHtml(rm.title)}</h3>
              <div class="saved-room-meta">${escapeHtml(liveNote)}</div>
            </div>
            <div class="saved-room-foot">
              <div style="display:flex;gap:6px;">
                ${rm.isOwner ? `<button type="button" class="btn btn-ghost btn-xs toggle-lock-btn">${rm.accessMode === 'locked' ? 'Unlock' : 'Lock'}</button>` : ''}
                <button type="button" class="btn btn-ghost btn-xs forget-room-btn" title="${rm.isOwner ? 'Delete room permanently' : 'Remove from saved list'}">${rm.isOwner ? 'Delete' : '✕'}</button>
              </div>
              ${canEnter
                ? `<button type="button" class="btn btn-primary btn-xs open-room-btn">Enter Room →</button>`
                : `<button type="button" class="btn btn-soft btn-xs" disabled>🔒 Locked</button>`}
            </div>
          `;
          card.addEventListener('click', (e) => {
            if (e.target.closest('button')) return;
            if (canEnter) enterRoom(rm.roomCode);
          });
          card.querySelector('.open-room-btn')?.addEventListener('click', () => enterRoom(rm.roomCode));
          card.querySelector('.toggle-lock-btn')?.addEventListener('click', () => {
            const next = rm.accessMode === 'locked' ? 'friends' : 'locked';
            sendWs({ type: 'room_set_access', roomCode: rm.roomCode, accessMode: next });
          });
          card.querySelector('.forget-room-btn')?.addEventListener('click', () => {
            sendWs({ type: 'room_forget', roomCode: rm.roomCode });
          });
          myRoomsList.appendChild(card);
        });
      }
    }

    // Friend Requests
    if (friendRequestsSection && friendRequestsList) {
      const hasAny = state.incomingRequests.length > 0 || state.outgoingRequests.length > 0;
      friendRequestsSection.classList.toggle('hidden', !hasAny);
      friendRequestsList.innerHTML = '';
      state.incomingRequests.forEach((req) => {
        const row = document.createElement('div');
        row.className = 'home-row';
        row.innerHTML = `
          <div class="home-row-left">
            <div class="home-row-meta">
              <strong>${escapeHtml(req.displayName)} (@${escapeHtml(req.username)})</strong>
              <span>Wants to be your friend</span>
            </div>
          </div>
          <div class="home-row-actions">
            <button type="button" class="btn btn-primary btn-xs accept-btn">Accept ✓</button>
            <button type="button" class="btn btn-ghost btn-xs decline-btn">Decline</button>
          </div>
        `;
        row.querySelector('.accept-btn').addEventListener('click', () => sendWs({ type: 'friend_respond', userId: req.id, accept: true }));
        row.querySelector('.decline-btn').addEventListener('click', () => sendWs({ type: 'friend_respond', userId: req.id, accept: false }));
        friendRequestsList.appendChild(row);
      });
      state.outgoingRequests.forEach((req) => {
        const row = document.createElement('div');
        row.className = 'home-row';
        row.innerHTML = `
          <div class="home-row-left">
            <div class="home-row-meta">
              <strong>${escapeHtml(req.displayName)} (@${escapeHtml(req.username)})</strong>
              <span>Request sent · waiting for approval</span>
            </div>
          </div>
          <div class="home-row-actions"><span class="perm-badge">Pending</span></div>
        `;
        friendRequestsList.appendChild(row);
      });
    }

    // Friends list
    if (friendsList) {
      if (!state.friends.length) {
        friendsList.innerHTML = '<div class="home-empty-hint">No friends added yet. Enter their @username above to send a friend request!</div>';
      } else {
        friendsList.innerHTML = '';
        state.friends.forEach((f) => {
          const row = document.createElement('div');
          row.className = 'home-row';
          let sub = f.online ? 'Online' : 'Offline';
          if (f.activeRoomCode) {
            sub = `In Room ${f.activeRoomCode}${f.activeRoomMedia ? ` · Watching ${f.activeRoomMedia}` : ''}`;
          }
          let actionHtml = '';
          if (f.activeRoomCode) {
            if (f.canJoin) {
              actionHtml = `${accessBadgeHtml(f.roomAccessMode)} <button type="button" class="btn btn-primary btn-xs join-friend-btn">Join Room →</button>`;
            } else {
              actionHtml = `<span class="perm-badge locked">🔒 Locked</span>`;
            }
          }
          row.innerHTML = `
            <div class="home-row-left">
              <span class="friend-dot ${f.online ? 'online' : ''}"></span>
              <div class="home-row-meta">
                <strong>${escapeHtml(f.displayName)} (@${escapeHtml(f.username)})</strong>
                <span>${escapeHtml(sub)}</span>
              </div>
            </div>
            <div class="home-row-actions">
              ${actionHtml}
              <button type="button" class="btn btn-ghost btn-xs remove-friend-btn" title="Remove friend">✕</button>
            </div>
          `;
          row.querySelector('.join-friend-btn')?.addEventListener('click', () => enterRoom(f.activeRoomCode));
          row.querySelector('.remove-friend-btn')?.addEventListener('click', () => sendWs({ type: 'friend_remove', userId: f.id }));
          friendsList.appendChild(row);
        });
      }
    }

    // Profile -> Room member select
    if (memberRoomSelect) {
      const owned = state.myRooms.filter((r) => r.isOwner);
      const prev = memberRoomSelect.value;
      memberRoomSelect.innerHTML = owned.length
        ? owned.map((r) => `<option value="${escapeHtml(r.roomCode)}">${escapeHtml(r.title)} (${escapeHtml(r.roomCode)})</option>`).join('')
        : '<option value="">Create a room first</option>';
      if (owned.some((r) => r.roomCode === prev)) {
        memberRoomSelect.value = prev;
      }
    }
    renderProfileMembers();
  }

  function renderProfileMembers() {
    if (!profileMembersList || !memberRoomSelect) return;
    const code = memberRoomSelect.value;
    const rm = state.myRooms.find((r) => r.roomCode === code);
    if (!rm || !rm.members?.length) {
      profileMembersList.innerHTML = '<div class="home-empty-hint">No extra room members added for this room yet.</div>';
      return;
    }
    profileMembersList.innerHTML = '';
    rm.members.forEach((m) => {
      const row = document.createElement('div');
      row.className = 'home-row';
      row.innerHTML = `
        <div class="home-row-left">
          <div class="home-row-meta">
            <strong>${escapeHtml(m.displayName)} (@${escapeHtml(m.username)})</strong>
            <span>Permanent member access</span>
          </div>
        </div>
        <div class="home-row-actions">
          <button type="button" class="btn btn-ghost btn-xs rm-mem-btn">Remove</button>
        </div>
      `;
      row.querySelector('.rm-mem-btn').addEventListener('click', () => {
        sendWs({ type: 'room_member_set', roomCode: code, username: m.username, add: false });
      });
      profileMembersList.appendChild(row);
    });
  }

  function renderRoomPermissions() {
    const rs = state.roomSettings;
    if (!roomAccessBtn || !roomAccessLabel) return;
    if (!rs) {
      roomAccessBtn.classList.add('hidden');
      return;
    }
    roomAccessBtn.classList.remove('hidden');
    const labels = {
      friends: '🔓 Friends Open',
      locked: '🔒 Room Locked',
    };
    roomAccessLabel.textContent = labels[rs.accessMode] || '🔓 Friends Open';
    const isOwner = state.user && rs.ownerId === state.user.id;
    roomAccessBtn.disabled = !isOwner;
    roomAccessBtn.title = isOwner ? 'Click to lock/unlock room or manage members' : `Owned by @${rs.ownerUsername}`;
    renderRoomMembersModal();
  }

  function renderRoomMembersModal() {
    const rs = state.roomSettings;
    if (!rs || !modalRoomCodeTitle || !modalAccessSelect || !modalMembersList) return;
    modalRoomCodeTitle.textContent = rs.roomCode;
    modalAccessSelect.value = rs.accessMode || 'friends';
    const isOwner = state.user && rs.ownerId === state.user.id;
    modalAccessSelect.disabled = !isOwner;
    modalMemberControls?.classList.toggle('hidden', !isOwner);
    modalMembersList.innerHTML = '';
    if (!rs.members?.length) {
      modalMembersList.innerHTML = '<div class="home-empty-hint">No members added yet. Add your friend @username above!</div>';
      return;
    }
    rs.members.forEach((m) => {
      const row = document.createElement('div');
      row.className = 'home-row';
      row.innerHTML = `
        <div class="home-row-left">
          <div class="home-row-meta">
            <strong>${escapeHtml(m.displayName)} (@${escapeHtml(m.username)})</strong>
          </div>
        </div>
        ${isOwner ? '<div class="home-row-actions"><button type="button" class="btn btn-ghost btn-xs rm-modal-mem">Remove</button></div>' : ''}
      `;
      row.querySelector('.rm-modal-mem')?.addEventListener('click', () => {
        sendWs({ type: 'room_member_set', roomCode: rs.roomCode, username: m.username, add: false });
      });
      modalMembersList.appendChild(row);
    });
  }

  // Toast helper
  let toastTimeout = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.remove('hidden');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => toastEl.classList.add('hidden'), 2600);
  }

  // Subtle Web Audio chime
  let audioCtx = null;
  function playChime() {
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === 'suspended') return;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(660, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, audioCtx.currentTime + 0.12);
      gain.gain.setValueAtTime(0.04, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.25);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.26);
    } catch (_) {}
  }

  function formatDuration(sec) {
    if (!Number.isFinite(sec) || sec <= 0) return '';
    const s = Math.floor(sec);
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const rem = s % 60;
    if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
    return `${m}:${String(rem).padStart(2, '0')}`;
  }

  function formatClock(ms) {
    const d = new Date(ms);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  // Invite copy
  copyInviteBtn.addEventListener('click', async () => {
    const publicBase = new URLSearchParams(window.location.search).get('publicBase');
    const origin = (publicBase && /^https?:\/\//i.test(publicBase)) ? publicBase.replace(/\/$/, '') : window.location.origin;
    const url = `${origin}/?room=${encodeURIComponent(state.roomCode)}`;
    try {
      await navigator.clipboard.writeText(url);
      showToast('Invite link copied — send it to your partner ♥');
    } catch {
      window.prompt('Copy this invite link:', url);
    }
  });

  // WebSocket + Clock Calibration
  function sendWs(payload) {
    if (state.ws && state.ws.readyState === WebSocket.OPEN) {
      state.ws.send(JSON.stringify(payload));
    }
  }

  function setConnStatus(status, label) {
    connectionPill.className = `status-pill ${status}`;
    connectionText.textContent = label;
    if (homeConnPill) homeConnPill.className = `status-pill ${status}`;
    if (homeConnText) homeConnText.textContent = label;
  }

  function connectWebSocket() {
    clearTimeout(state.reconnectTimer);
    clearInterval(state.pingTimer);

    const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${proto}//${window.location.host}/ws`;
    setConnStatus('connecting', 'Connecting…');

    const ws = new WebSocket(wsUrl);
    state.ws = ws;

    ws.addEventListener('open', () => {
      setConnStatus('connected', 'Live');
      state.bestRtt = Infinity;

      if (state.pendingAction) {
        sendWs(state.pendingAction);
        state.pendingAction = null;
      } else if (state.authToken) {
        sendWs({ type: 'auth_resume', token: state.authToken });
      } else {
        sendWs({ type: 'auth_resume', token: '' });
      }

      // Rapid initial clock sync pings
      for (let i = 0; i < 3; i++) {
        setTimeout(() => sendWs({ type: 'ping', t0: Date.now() }), i * 250);
      }
      state.pingTimer = setInterval(() => {
        sendWs({ type: 'ping', t0: Date.now() });
      }, 12000);

      if (state.inRoom && state.mediaLoaded) {
        sendMediaInfo();
      }
    });

    ws.addEventListener('message', (event) => {
      let msg;
      try {
        msg = JSON.parse(event.data);
      } catch {
        return;
      }
      handleServerMessage(msg);
    });

    ws.addEventListener('close', () => {
      setConnStatus('disconnected', 'Reconnecting…');
      clearInterval(state.pingTimer);
      state.reconnectTimer = setTimeout(connectWebSocket, 1800);
    });
  }

  connectWebSocket();

  function handleServerMessage(msg) {
    switch (msg.type) {
      case 'pong': {
        if (typeof msg.t0 === 'number' && typeof msg.serverTime === 'number') {
          const rtt = Date.now() - msg.t0;
          if (rtt <= state.bestRtt + 25) {
            state.bestRtt = Math.min(state.bestRtt, rtt);
            state.clockOffsetMs = msg.serverTime - (msg.t0 + rtt / 2);
          }
        }
        break;
      }

      case 'auth_required': {
        state.googleEnabled = Boolean(msg.googleEnabled);
        state.user = null;
        state.inRoom = false;
        homeHub?.classList.add('hidden');
        appShell.classList.add('hidden');
        lobbyOverlay.classList.remove('hidden');
        break;
      }

      case 'auth_error': {
        if (authErrorBox) {
          authErrorBox.textContent = msg.message || 'Authentication failed.';
          authErrorBox.classList.remove('hidden');
        }
        break;
      }

      case 'auth_ok': {
        state.authToken = msg.token;
        localStorage.setItem('twogether_token', msg.token);
        state.user = msg.user;
        state.name = msg.user?.displayName || msg.user?.username || 'User';
        localStorage.setItem('twogether_name', state.name);
        state.googleEnabled = Boolean(msg.googleEnabled);
        state.friends = msg.friends || [];
        state.incomingRequests = msg.incomingRequests || [];
        state.outgoingRequests = msg.outgoingRequests || [];
        state.myRooms = msg.rooms || [];
        authForm?.classList.remove('hidden');
        googleUsernameBox?.classList.add('hidden');
        authErrorBox?.classList.add('hidden');
        lobbyOverlay.classList.add('hidden');
        renderHomeHub();
        if (state.inRoom && state.roomCode) {
          sendWs({ type: 'join', roomCode: state.roomCode, token: state.authToken });
        } else {
          homeHub?.classList.remove('hidden');
          appShell.classList.add('hidden');
        }
        break;
      }

      case 'social_state': {
        if (msg.user) state.user = msg.user;
        state.friends = msg.friends || [];
        state.incomingRequests = msg.incomingRequests || [];
        state.outgoingRequests = msg.outgoingRequests || [];
        state.myRooms = msg.rooms || [];
        renderHomeHub();
        break;
      }

      case 'social_error': {
        if (friendActionMsg && !hubPaneFriends?.classList.contains('hidden')) {
          friendActionMsg.textContent = msg.message || 'Action failed.';
          friendActionMsg.style.color = '#fda4af';
        }
        showToast(msg.message || 'Could not complete action');
        break;
      }

      case 'social_toast': {
        if (friendActionMsg && !hubPaneFriends?.classList.contains('hidden')) {
          friendActionMsg.textContent = msg.message || '';
          friendActionMsg.style.color = '#6ee7b7';
        }
        showToast(msg.message || '');
        break;
      }

      case 'room_created': {
        if (msg.roomCode) {
          enterRoom(msg.roomCode);
        }
        break;
      }

      case 'room_permissions': {
        state.roomSettings = msg.roomSettings;
        renderRoomPermissions();
        break;
      }

      case 'room_deleted': {
        if (state.inRoom && state.roomCode === msg.roomCode) {
          leaveCurrentRoomToHome();
        }
        showToast(msg.message || 'Room deleted');
        break;
      }

      case 'join_error': {
        state.inRoom = false;
        appShell.classList.add('hidden');
        if (msg.code === 'auth_required') {
          lobbyOverlay.classList.remove('hidden');
          homeHub?.classList.add('hidden');
        } else {
          homeHub?.classList.remove('hidden');
          if (homeJoinError) {
            homeJoinError.textContent = msg.message || 'Cannot join room.';
            homeJoinError.classList.remove('hidden');
          }
          showToast(msg.message || 'Cannot join room');
        }
        break;
      }

      case 'room_state': {
        state.inRoom = true;
        state.youId = msg.youId;
        state.roomCode = msg.roomCode;
        state.roomSettings = msg.roomSettings || null;
        state.ffmpegAvailable = Boolean(msg.ffmpegAvailable);
        state.cloudHosted = Boolean(msg.cloudHosted);
        if (state.cloudHosted) {
          hostPickBtn.classList.add('hidden');
          hostPickHeroBtn.classList.add('hidden');
        }
        updateBrowserUrlWithRoom(msg.roomCode);
        roomCodeDisplay.textContent = msg.roomCode;
        renderRoomPermissions();
        lobbyOverlay.classList.add('hidden');
        homeHub?.classList.add('hidden');
        appShell.classList.remove('hidden');

        state.peers = msg.peers || [];
        renderPeers();

        chatMessages.innerHTML = '';
        addSystemMessage(`Joined room ${msg.roomCode}. Invite your partner with the link above ♥`);
        (msg.chatHistory || []).forEach((entry) => appendChatBubble(entry));

        if (msg.hostStream) {
          loadHostHlsStream(msg.hostStream, msg.playback);
        } else if (msg.sharedUrl) {
          loadSharedUrlMedia(msg.sharedUrl, msg.playback);
        } else if (msg.playback) {
          applyRemotePlayback(msg.playback, 'joined');
        }
        break;
      }

      case 'host_subtitle': {
        if (Array.isArray(msg.subtitleTracks)) {
          renderSubTracks(msg.subtitleTracks, msg.activeSub);
        }
        if (msg.subtitleUrl && state.playerMode === 'video') {
          attachRemoteSubtitles(msg.subtitleUrl, 'Embedded Subtitles');
          showToast('Subtitles updated');
        } else if (msg.subtitleUrl === null && state.playerMode === 'video') {
          movieVideo.querySelectorAll('track').forEach((t) => t.remove());
          subFileLabel.textContent = 'CC: Off';
          subFileLabel.classList.remove('hidden');
        }
        break;
      }

      case 'room_url_media': {
        if (msg.media) {
          addSystemMessage(`${msg.actorName || 'Someone'} loaded ${msg.media.title || 'a link'} ♥`);
          loadSharedUrlMedia(msg.media, msg.playback);
        }
        break;
      }

      case 'host_stream_status': {
        if (msg.status === 'picking') {
          setSyncBadge('adjusting', 'Select movie on Host PC…');
          showToast('File dialog opened on Host PC');
        } else if (msg.status === 'preparing') {
          emptyStage.classList.add('hidden');
          clearVideoError();
          localFileLabel.textContent = `🎞️ Preparing ${msg.fileName || 'movie'}…`;
          setSyncBadge('adjusting', 'Preparing MKV stream (few sec)…');
          showToast(`Preparing ${msg.fileName || 'movie'} for streaming…`);
        } else if (msg.status === 'cancelled') {
          setSyncBadge('', state.mediaLoaded ? 'Synced' : 'Waiting for video');
        }
        break;
      }

      case 'host_stream_error': {
        showVideoError(`<strong>Could not start host movie stream:</strong><br/>${msg.message || 'Unknown error'}`);
        setSyncBadge('adjusting', 'Stream error');
        showToast('Failed to prepare movie');
        break;
      }

      case 'host_stream': {
        if (msg.stream) {
          addSystemMessage(`${msg.actorName || 'Host'} loaded ${msg.stream.name} ♥`);
          loadHostHlsStream(msg.stream, msg.playback);
        }
        break;
      }

      case 'open_convert_modal': {
        convertModal.classList.remove('hidden');
        break;
      }

      case 'upload_ready': {
        if (state.pendingUploadFile) {
          const f = state.pendingUploadFile;
          state.pendingUploadFile = null;
          streamUploadForConversion(f);
        }
        break;
      }

      case 'convert_progress': {
        if (msg.status === 'picking') {
          showToast('Select the movie to convert on Host PC');
        } else if (msg.status === 'cancelled') {
          convertProgressBox.classList.add('hidden');
        } else if (msg.status === 'converting') {
          emptyStage.classList.remove('hidden');
          clearVideoError();
          convertProgressBox.classList.remove('hidden');
          const pct = Math.min(100, Math.max(0, msg.percent || 0));
          convertProgressLabel.textContent = `Converting ${msg.fileName} → ${msg.outputName}`;
          convertProgressPct.textContent = `${pct}%`;
          convertProgressFill.style.width = `${pct}%`;
          setSyncBadge('adjusting', `Converting ${pct}%…`);
        }
        break;
      }

      case 'convert_error': {
        state.pendingUploadFile = null;
        convertProgressBox.classList.add('hidden');
        showVideoError(`<strong>Conversion error:</strong><br/>${msg.message || 'Unknown error'}`);
        setSyncBadge('adjusting', 'Convert failed');
        break;
      }

      case 'convert_complete': {
        convertProgressBox.classList.add('hidden');
        const dlHtml = msg.downloadUrl
          ? ` — <a href="${msg.downloadUrl}" download style="color:#fda4af">Download MP4</a>`
          : '';
        addSystemMessage(
          `${msg.actorName || 'Host'} converted ${msg.fileName} to universal MP4 (${msg.outputName}) ✓`
        );
        showToast(`Converted to ${msg.outputName}! Playing now…`);
        if (msg.stream) {
          loadHostHlsStream(msg.stream, msg.playback);
        }
        if (dlHtml) {
          subFileLabel.innerHTML = `<a href="${msg.downloadUrl}" download style="color:#fda4af;text-decoration:none">⬇ Save MP4</a>`;
          subFileLabel.classList.remove('hidden');
        }
        break;
      }

      case 'peer_joined': {
        state.peers = msg.peers || [];
        renderPeers();
        if (msg.peer) {
          addSystemMessage(`${msg.peer.name} joined the watch party ♥`);
          playChime();
          if (state.inCall && state.localStream) {
            maybeStartWebRTCWith(msg.peer.id);
          }
          if (state.sharingScreen && state.screenStream) {
            maybeStartScreenWith(msg.peer.id);
          }
        }
        break;
      }

      case 'peer_left': {
        state.peers = msg.peers || [];
        renderPeers();
        if (msg.peerName) {
          addSystemMessage(`${msg.peerName} left the room`);
        }
        if (msg.peerId && state.remotePeerId === msg.peerId) {
          closePeerConnection();
        }
        if (msg.peerId && state.screenPeerId === msg.peerId) {
          closeScreenPeerConnection();
        }
        break;
      }

      case 'peers_updated': {
        state.peers = msg.peers || [];
        renderPeers();
        break;
      }

      case 'playback_sync': {
        if (msg.playback) {
          applyRemotePlayback(msg.playback, msg.action, msg.actorId, msg.actorName);
        }
        break;
      }

      case 'chat': {
        if (msg.message) {
          appendChatBubble(msg.message);
          if (msg.message.senderId !== state.youId && state.chatCollapsed) {
            state.unreadCount += 1;
            unreadBadge.textContent = String(state.unreadCount);
            unreadBadge.classList.remove('hidden');
            playChime();
          }
        }
        break;
      }

      case 'reaction': {
        spawnFloatingReaction(msg.emoji, msg.senderName || 'Someone');
        break;
      }

      case 'webrtc_offer':
      case 'webrtc_answer':
      case 'webrtc_ice':
      case 'webrtc_hangup': {
        handleWebRTCSignal(msg);
        break;
      }

      case 'screen_offer':
      case 'screen_answer':
      case 'screen_ice':
      case 'screen_stop': {
        handleScreenSignal(msg);
        break;
      }
    }
  }

  // Peers & File Match UI
  function renderPeers() {
    const others = state.peers.filter((p) => p.id !== state.youId);
    peerCountTag.textContent = `${state.peers.length} in room`;

    if (others.length === 0) {
      partnerNamesText.textContent = 'Waiting for your partner…';
      mediaMatchBadge.classList.add('hidden');
    } else {
      const names = others.map((p) => p.name).join(', ');
      partnerNamesText.textContent = `With ${names}`;

      const partner = others[0];
      remoteCamName.textContent = partner.name;
      remoteTileName.textContent = partner.name;
      remoteMicIcon.textContent = partner.micOn ? '🎙️' : '🔇';

      if (state.mediaLoaded && partner.mediaName) {
        const youDur = state.mediaDuration || 0;
        const theirDur = partner.mediaDuration || 0;
        const durClose = youDur > 0 && theirDur > 0 && Math.abs(youDur - theirDur) <= 3.5;
        if (durClose) {
          mediaMatchBadge.textContent = 'Movie Matched ✓';
          mediaMatchBadge.className = 'match-badge matched';
        } else {
          mediaMatchBadge.textContent = 'Different file length!';
          mediaMatchBadge.className = 'match-badge mismatch';
        }
      } else if (state.mediaLoaded && !partner.mediaName) {
        mediaMatchBadge.textContent = `${partner.name} hasn't picked a file yet`;
        mediaMatchBadge.className = 'match-badge mismatch';
      } else {
        mediaMatchBadge.classList.add('hidden');
      }
    }

    peersList.innerHTML = '';
    state.peers.forEach((peer) => {
      const row = document.createElement('div');
      row.className = 'peer-row';

      const nameEl = document.createElement('div');
      nameEl.className = 'peer-name';
      const avatar = document.createElement('span');
      avatar.className = `peer-avatar ${peer.id === state.youId ? 'self' : ''}`;
      avatar.textContent = (peer.name || 'G').trim().charAt(0).toUpperCase();
      const label = document.createElement('span');
      label.textContent = peer.id === state.youId ? `${peer.name} (You)` : peer.name;
      nameEl.append(avatar, label);

      const fileEl = document.createElement('div');
      fileEl.className = 'peer-file';
      if (peer.mediaName) {
        const d = peer.mediaDuration ? ` (${formatDuration(peer.mediaDuration)})` : '';
        fileEl.textContent = `${peer.mediaName}${d}`;
        fileEl.title = `${peer.mediaName}${d}`;
      } else {
        fileEl.textContent = 'No movie yet';
      }

      row.append(nameEl, fileEl);
      peersList.appendChild(row);
    });
  }

  // Sync Engine
  function computeTargetPosition(pb = state.playback) {
    if (!pb.isPlaying) return Math.max(0, pb.position || 0);
    const serverNow = Date.now() + state.clockOffsetMs;
    const elapsedSec = Math.max(0, (serverNow - pb.updatedAt) / 1000);
    return Math.max(0, pb.position + elapsedSec * (pb.playbackRate || 1));
  }

  function setSyncBadge(mode, text) {
    syncBadge.className = `sync-badge ${mode}`;
    syncBadgeText.textContent = text;
  }

  function suppressLocal(ms = 420) {
    state.suppressLocalUntil = performance.now() + ms;
  }

  function isSuppressed() {
    return performance.now() < state.suppressLocalUntil;
  }

  // Unified Player Helpers (HTML5 <video> + YouTube IFrame)
  function getPlayerTime() {
    if (state.playerMode === 'youtube' && state.ytPlayer?.getCurrentTime) {
      return state.ytPlayer.getCurrentTime() || 0;
    }
    return movieVideo.currentTime || 0;
  }

  function getPlayerDuration() {
    if (state.playerMode === 'youtube' && state.ytPlayer?.getDuration) {
      return state.ytPlayer.getDuration() || 0;
    }
    return movieVideo.duration || 0;
  }

  function getPlayerRate() {
    if (state.playerMode === 'youtube' && state.ytPlayer?.getPlaybackRate) {
      return state.ytPlayer.getPlaybackRate() || 1;
    }
    return movieVideo.playbackRate || 1;
  }

  function isPlayerPaused() {
    if (state.playerMode === 'youtube' && state.ytPlayer?.getPlayerState) {
      const s = state.ytPlayer.getPlayerState();
      return s !== 1 && s !== 3; // not playing or buffering
    }
    return movieVideo.paused;
  }

  function setPlayerTime(sec) {
    if (state.playerMode === 'youtube' && state.ytPlayer?.seekTo) {
      state.ytPlayer.seekTo(sec, true);
      state.ytLastTime = sec;
    } else {
      movieVideo.currentTime = sec;
    }
  }

  function setPlayerRate(rate) {
    if (state.playerMode === 'youtube' && state.ytPlayer?.setPlaybackRate) {
      state.ytPlayer.setPlaybackRate(rate);
    } else if (movieVideo.playbackRate !== rate) {
      movieVideo.playbackRate = rate;
    }
  }

  async function playActivePlayer() {
    if (state.playerMode === 'youtube' && state.ytPlayer?.playVideo) {
      state.ytPlayer.playVideo();
      return;
    }
    await movieVideo.play();
  }

  function pauseActivePlayer() {
    if (state.playerMode === 'youtube' && state.ytPlayer?.pauseVideo) {
      state.ytPlayer.pauseVideo();
      return;
    }
    movieVideo.pause();
  }

  async function applyRemotePlayback(pb, action, actorId = null, actorName = null) {
    state.playback = { ...pb };
    if (!state.mediaLoaded) {
      setSyncBadge('adjusting', pb.isPlaying ? 'Partner playing — load movie' : 'Ready — load movie');
      return;
    }

    const isSelf = actorId && actorId === state.youId;
    const target = computeTargetPosition(pb);

    if (isSelf) {
      setSyncBadge('synced', pb.isPlaying ? 'Synced' : 'Paused');
      return;
    }

    if (state.playerMode === 'ott') {
      if (pb.isPlaying) {
        setSyncBadge('synced', actorName ? `OTT Playing (${actorName})` : 'OTT Synced');
      } else {
        setSyncBadge('synced', actorName ? `OTT Paused by ${actorName}` : 'OTT Paused');
      }
      window.pywebview?.api?.ott_sync_remote?.(action || 'sync', target, !!pb.isPlaying, state.ottUrl || '');
      return;
    }

    suppressLocal(650);

    const dur = getPlayerDuration();
    const cur = getPlayerTime();
    if (Math.abs(cur - target) > 0.65 && Number.isFinite(target) && (!dur || target <= dur)) {
      if (state.playerMode === 'video' && movieVideo.readyState === 0) {
        movieVideo.addEventListener(
          'loadedmetadata',
          () => {
            const latestTarget = computeTargetPosition(state.playback);
            const d = getPlayerDuration();
            if (Math.abs(getPlayerTime() - latestTarget) > 0.65 && (!d || latestTarget <= d)) {
              suppressLocal(500);
              setPlayerTime(latestTarget);
            }
          },
          { once: true }
        );
      } else if (state.playerMode !== 'video' || movieVideo.buffered.length > 0 || target > 0.5) {
        setPlayerTime(target);
      }
    }

    setPlayerRate(pb.playbackRate || 1);

    if (pb.isPlaying) {
      updateMediaSession(state.mediaName, true);
      requestWakeLock();
      try {
        await playActivePlayer();
        autoplayPrompt.classList.add('hidden');
        setSyncBadge('synced', actorName ? `Playing (${actorName})` : 'Synced');
      } catch (err) {
        if (!state.audioUnlocked && err?.name === 'NotAllowedError') {
          autoplayPrompt.classList.remove('hidden');
          setSyncBadge('adjusting', 'Tap to start audio');
        } else {
          autoplayPrompt.classList.add('hidden');
          setSyncBadge('adjusting', 'Buffering…');
          if (state.playerMode === 'video') {
            movieVideo.addEventListener(
              'canplay',
              () => {
                if (state.playback.isPlaying && movieVideo.paused) {
                  suppressLocal(400);
                  movieVideo.play().catch((e2) => {
                    if (!state.audioUnlocked && e2?.name === 'NotAllowedError') {
                      autoplayPrompt.classList.remove('hidden');
                    }
                  });
                }
              },
              { once: true }
            );
          }
        }
      }
    } else {
      autoplayPrompt.classList.add('hidden');
      pauseActivePlayer();
      updateMediaSession(state.mediaName, false);
      releaseWakeLock();
      setSyncBadge('synced', actorName ? `Paused by ${actorName}` : 'Paused');
    }
  }

  // Gentle continuous drift correction (avoids seeking into unbuffered timestamps and causing buffering loops)
  let lastDriftSeekAt = 0;
  function isTimeBuffered(t) {
    if (state.playerMode !== 'video' || !movieVideo.buffered) return false;
    for (let i = 0; i < movieVideo.buffered.length; i++) {
      if (t >= movieVideo.buffered.start(i) && t <= movieVideo.buffered.end(i)) {
        return true;
      }
    }
    return false;
  }

  state.driftTimer = setInterval(() => {
    if (!state.mediaLoaded || !state.playback.isPlaying) return;
    if (isPlayerPaused()) return;
    if (state.playerMode === 'video' && (movieVideo.seeking || movieVideo.readyState < 3)) return;

    const target = computeTargetPosition(state.playback);
    const diff = target - getPlayerTime(); // + means we are behind
    const absDiff = Math.abs(diff);
    const dur = getPlayerDuration();

    if (state.playerMode === 'ott') {
      if (absDiff > 3.0) {
        window.pywebview?.api?.ott_sync_remote?.('sync', target, !!state.playback.isPlaying, state.ottUrl || '');
        setSyncBadge('adjusting', `OTT Resynced (${diff > 0 ? '+' : ''}${diff.toFixed(1)}s)`);
      } else {
        setSyncBadge('synced', 'OTT Synced');
      }
      return;
    }

    const canHardSeek = absDiff > 8.0 || (absDiff > 3.5 && isTimeBuffered(target));
    let bufferedAhead = 0;
    if (state.playerMode === 'video' && movieVideo.buffered) {
      const nowT = movieVideo.currentTime || 0;
      for (let i = 0; i < movieVideo.buffered.length; i++) {
        if (movieVideo.buffered.start(i) <= nowT + 0.25 && movieVideo.buffered.end(i) >= nowT) {
          bufferedAhead = Math.max(bufferedAhead, movieVideo.buffered.end(i) - nowT);
        }
      }
    }

    if (canHardSeek && (Date.now() - lastDriftSeekAt) > 10000) {
      lastDriftSeekAt = Date.now();
      suppressLocal(650);
      if (!dur || target <= dur) {
        setPlayerTime(target);
      }
      setPlayerRate(state.playback.playbackRate || 1);
      setSyncBadge('adjusting', `Resynced (${diff > 0 ? '+' : ''}${diff.toFixed(1)}s)`);
    } else if (absDiff > 0.35 && state.playerMode === 'video' && (diff < 0 || bufferedAhead >= 8.0)) {
      const baseRate = state.playback.playbackRate || 1;
      const delta = absDiff > 2.0 ? 0.10 : 0.05;
      movieVideo.playbackRate = diff > 0 ? Math.min(baseRate + delta, 1.15) : Math.max(baseRate - delta, 0.88);
      setSyncBadge('adjusting', 'Catching up…');
    } else {
      const baseRate = state.playback.playbackRate || 1;
      if (state.playerMode === 'video' && Math.abs(movieVideo.playbackRate - baseRate) > 0.001) {
        movieVideo.playbackRate = baseRate;
      }
      setSyncBadge('synced', 'Synced');
    }
  }, 1500);

  // Local player event emitters
  function emitPlayback(action) {
    const pos = getPlayerTime();
    const rate = getPlayerRate();
    const isPlaying = action === 'play' ? true : action === 'pause' ? false : !isPlayerPaused();

    state.playback = {
      isPlaying,
      position: pos,
      playbackRate: rate,
      updatedAt: Date.now() + state.clockOffsetMs,
      updatedBy: state.youId,
    };

    sendWs({
      type: 'playback_update',
      action,
      position: pos,
      playbackRate: rate,
      isPlaying,
    });
  }

  movieVideo.addEventListener('play', () => {
    requestWakeLock();
    if (state.mediaLoaded) updateMediaSession(state.mediaName, true);
    if (state.playerMode !== 'video' || isSuppressed() || !state.mediaLoaded) return;
    emitPlayback('play');
    setSyncBadge('synced', 'Synced');
  });

  movieVideo.addEventListener('pause', () => {
    releaseWakeLock();
    if (state.mediaLoaded) updateMediaSession(state.mediaName, false);
    if (state.playerMode !== 'video' || isSuppressed() || !state.mediaLoaded || movieVideo.seeking) return;
    emitPlayback('pause');
    setSyncBadge('synced', 'Paused');
  });

  movieVideo.addEventListener('seeked', () => {
    if (state.playerMode !== 'video' || isSuppressed() || !state.mediaLoaded) return;
    clearTimeout(state.seekDebounce);
    state.seekDebounce = setTimeout(() => {
      emitPlayback('seek');
    }, 120);
  });

  movieVideo.addEventListener('ratechange', () => {
    if (state.playerMode !== 'video' || isSuppressed() || !state.mediaLoaded) return;
    const base = state.playback.playbackRate || 1;
    if (Math.abs(movieVideo.playbackRate - base) <= 0.06 && state.playback.isPlaying) return;
    emitPlayback('rate');
  });

  autoplayUnlockBtn.addEventListener('click', () => {
    state.audioUnlocked = true;
    autoplayPrompt.classList.add('hidden');
    if (state.receivingScreen) {
      movieVideo.play().catch(() => {});
      return;
    }
    if (state.playerMode === 'ott') {
      if (pb.isPlaying) {
        setSyncBadge('synced', actorName ? `OTT Playing (${actorName})` : 'OTT Synced');
      } else {
        setSyncBadge('synced', actorName ? `OTT Paused by ${actorName}` : 'OTT Paused');
      }
      window.pywebview?.api?.ott_sync_remote?.(action || 'sync', target, !!pb.isPlaying, state.ottUrl || '');
      return;
    }

    suppressLocal(650);
    if (state.playerMode === 'video') {
      movieVideo.muted = false;
    }
    const target = computeTargetPosition(state.playback);
    const dur = getPlayerDuration();
    if (Math.abs(getPlayerTime() - target) > 1.5 && Number.isFinite(target) && (!dur || target <= dur)) {
      setPlayerTime(target);
    } else if (state.playerMode === 'video' && movieVideo.buffered.length > 0) {
      const bufStart = movieVideo.buffered.start(0);
      if (movieVideo.currentTime < bufStart) {
        movieVideo.currentTime = bufStart + 0.03;
      }
    }
    playActivePlayer().catch(() => {
      if (state.playerMode === 'video') {
        movieVideo.addEventListener(
          'canplay',
          () => {
            if (state.playback.isPlaying && movieVideo.paused) {
              suppressLocal(400);
              movieVideo.play().catch(() => {});
            }
          },
          { once: true }
        );
      }
    });
    setSyncBadge('synced', 'Synced');
  });

  resyncBtn.addEventListener('click', () => {
    if (!state.mediaLoaded) {
      showToast('Load a movie file first');
      return;
    }
    applyRemotePlayback(state.playback, 'seek');
    showToast('Snapped to room timestamp');
  });

  // Loading local movie & subtitles
  function sendMediaInfo() {
    sendWs({
      type: 'media_info',
      mediaName: state.mediaName,
      mediaDuration: state.mediaDuration,
      mediaSize: state.mediaSize,
    });
  }

  function clearVideoError() {
    videoErrorBox.textContent = '';
    videoErrorBox.classList.add('hidden');
  }

  function showVideoError(message) {
    videoErrorBox.innerHTML = message;
    videoErrorBox.classList.remove('hidden');
    emptyStage.classList.remove('hidden');
  }

  function destroyHls() {
    if (state.hls) {
      state.hls.destroy();
      state.hls = null;
    }
  }

  function destroyYouTube() {
    clearInterval(state.ytSeekPoll);
    state.ytSeekPoll = null;
    if (state.ytPlayer?.destroy) {
      try {
        state.ytPlayer.destroy();
      } catch (_) {}
      state.ytPlayer = null;
    }
    ytPlayerContainer.classList.add('hidden');
    movieVideo.classList.remove('hidden');
    state.playerMode = 'video';
  }

  function formatClock(sec) {
    const s = Math.max(0, Math.floor(sec || 0));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const r = s % 60;
    const pad = (n) => String(n).padStart(2, '0');
    return h > 0 ? `${h}:${pad(m)}:${pad(r)}` : `${m}:${pad(r)}`;
  }

  function resumeStorageKey(name) {
    return `tg_resume_${state.roomCode || 'ROOM'}_${name || ''}`;
  }

  function getLocalResume(name) {
    if (!name) return 0;
    try {
      const raw = localStorage.getItem(resumeStorageKey(name));
      if (!raw) return 0;
      const d = JSON.parse(raw);
      return Number.isFinite(d?.position) ? d.position : 0;
    } catch {
      return 0;
    }
  }

  let lastResumeSavedAt = 0;
  function saveLocalResume(name, pos, dur) {
    if (!name || !Number.isFinite(pos)) return;
    const now = Date.now();
    if (now - lastResumeSavedAt < 4500) return;
    lastResumeSavedAt = now;
    try {
      if (pos < 15 || (dur && dur > 60 && pos > dur - 25)) {
        localStorage.removeItem(resumeStorageKey(name));
      } else {
        localStorage.setItem(resumeStorageKey(name), JSON.stringify({ position: pos, updatedAt: now }));
      }
    } catch {
      // ignore storage quota
    }
  }

  let pendingResumeSec = 0;
  function offerResumePrompt(name, serverResumePos) {
    const localPos = getLocalResume(name);
    const best = Math.max(Number(serverResumePos) || 0, localPos || 0);
    if (best > 15 && (state.playback.position || 0) < 10) {
      pendingResumeSec = best;
      resumeMovieBtn.textContent = `⏯ Resume ${formatClock(best)}`;
      resumeMovieBtn.classList.remove('hidden');
    } else {
      pendingResumeSec = 0;
      resumeMovieBtn.classList.add('hidden');
    }
  }

  resumeMovieBtn.addEventListener('click', () => {
    if (!state.mediaLoaded || pendingResumeSec <= 0) return;
    const target = pendingResumeSec;
    pendingResumeSec = 0;
    resumeMovieBtn.classList.add('hidden');
    setPlayerTime(target);
    emitPlayback('seek');
    showToast(`Resumed at ${formatClock(target)}`);
  });

  movieVideo.addEventListener('timeupdate', () => {
    if (!state.mediaLoaded || !state.mediaName) return;
    const t = movieVideo.currentTime || 0;
    if (pendingResumeSec > 0 && t > 15) {
      pendingResumeSec = 0;
      resumeMovieBtn.classList.add('hidden');
    }
    saveLocalResume(state.mediaName, t, movieVideo.duration);
  });

  function renderAudioTracks(tracks, activeIdx = 0) {
    if (!Array.isArray(tracks) || tracks.length <= 1) {
      audioTrackSelect.innerHTML = '';
      audioTrackSelect.classList.add('hidden');
      return;
    }
    audioTrackSelect.innerHTML = '';
    tracks.forEach((tr) => {
      const opt = document.createElement('option');
      opt.value = String(tr.index);
      opt.textContent = `🎧 ${tr.label}`;
      if (Number(tr.index) === Number(activeIdx)) opt.selected = true;
      audioTrackSelect.appendChild(opt);
    });
    audioTrackSelect.classList.remove('hidden');
  }

  function renderSubTracks(tracks, activeIdx = 0) {
    if (!Array.isArray(tracks) || tracks.length === 0) {
      subTrackSelect.innerHTML = '';
      subTrackSelect.classList.add('hidden');
      return;
    }
    subTrackSelect.innerHTML = '';
    const offOpt = document.createElement('option');
    offOpt.value = '-1';
    offOpt.textContent = 'CC: Off';
    if (Number(activeIdx) < 0) offOpt.selected = true;
    subTrackSelect.appendChild(offOpt);
    tracks.forEach((tr) => {
      const opt = document.createElement('option');
      opt.value = String(tr.index);
      opt.textContent = `CC: ${tr.label}`;
      if (Number(tr.index) === Number(activeIdx)) opt.selected = true;
      subTrackSelect.appendChild(opt);
    });
    subTrackSelect.classList.remove('hidden');
  }

  audioTrackSelect.addEventListener('change', () => {
    const idx = Number(audioTrackSelect.value);
    if (!Number.isFinite(idx)) return;
    sendWs({ type: 'switch_audio_track', audioIndex: idx });
    showToast('Switching audio track…');
  });

  subTrackSelect.addEventListener('change', () => {
    const idx = Number(subTrackSelect.value);
    if (!Number.isFinite(idx)) return;
    sendWs({ type: 'switch_sub_track', subIndex: idx });
  });

  function attachRemoteSubtitles(url, label = 'Subtitles') {
    movieVideo.querySelectorAll('track').forEach((t) => t.remove());
    const track = document.createElement('track');
    track.kind = 'subtitles';
    track.label = label;
    track.srclang = 'en';
    track.src = url;
    track.default = true;
    movieVideo.appendChild(track);
    if (movieVideo.textTracks[0]) {
      movieVideo.textTracks[0].mode = 'showing';
    }
    subFileLabel.textContent = `CC: ${label}`;
    subFileLabel.classList.remove('hidden');
  }

  function parseYouTubeId(rawUrl) {
    try {
      const u = new URL(rawUrl);
      if (u.hostname.includes('youtu.be')) {
        return u.pathname.replace(/^\//, '').split('/')[0] || null;
      }
      if (u.hostname.includes('youtube.com')) {
        if (u.searchParams.get('v')) return u.searchParams.get('v');
        const m = u.pathname.match(/\/(shorts|embed|live)\/([^/?]+)/);
        if (m) return m[2];
      }
    } catch (_) {}
    return null;
  }

  function ensureYouTubeApi() {
    if (window.YT?.Player) return Promise.resolve();
    if (state.ytApiPromise) return state.ytApiPromise;
    state.ytApiPromise = new Promise((resolve) => {
      const prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        prev?.();
        resolve();
      };
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      document.head.appendChild(tag);
    });
    return state.ytApiPromise;
  }

  async function loadYouTubeVideo(videoId, title, initialPlayback = null) {
    if (state.sharingScreen) stopScreenShare(true);
    if (state.receivingScreen) closeScreenPeerConnection();
    destroyHls();
    destroyYouTube();

    clearVideoError();
    state.playerMode = 'youtube';
    state.mediaLoaded = false;
    state.mediaName = title || `YouTube (${videoId})`;
    state.mediaSize = null;
    state.mediaDuration = null;

    movieVideo.pause();
    movieVideo.removeAttribute('src');
    movieVideo.classList.add('hidden');
    ytPlayerContainer.classList.remove('hidden');
    emptyStage.classList.add('hidden');
    localFileLabel.textContent = `▶ ${state.mediaName}`;
    setSyncBadge('adjusting', 'Loading YouTube…');

    await ensureYouTubeApi();

    state.ytPlayer = new window.YT.Player('ytPlayerMount', {
      videoId,
      playerVars: {
        autoplay: 0,
        rel: 0,
        modestbranding: 1,
        playsinline: 1,
      },
      events: {
        onReady: () => {
          state.mediaLoaded = true;
          state.mediaDuration = state.ytPlayer.getDuration() || null;
          state.ytLastTime = 0;
          sendMediaInfo();
          applyRemotePlayback(initialPlayback || state.playback, 'joined');
          showToast('YouTube video ready');

          // Detect manual seeks on YouTube iframe
          state.ytSeekPoll = setInterval(() => {
            if (state.playerMode !== 'youtube' || !state.mediaLoaded || isSuppressed()) return;
            const cur = state.ytPlayer.getCurrentTime?.() || 0;
            if (Math.abs(cur - state.ytLastTime) > 1.8) {
              emitPlayback('seek');
            }
            state.ytLastTime = cur;
          }, 700);
        },
        onStateChange: (event) => {
          if (state.playerMode !== 'youtube' || isSuppressed() || !state.mediaLoaded) return;
          if (event.data === window.YT.PlayerState.PLAYING) {
            emitPlayback('play');
            setSyncBadge('synced', 'Synced');
          } else if (event.data === window.YT.PlayerState.PAUSED) {
            emitPlayback('pause');
            setSyncBadge('synced', 'Paused');
          }
        },
      },
    });
  }

  function loadSharedUrlMedia(media, initialPlayback = null) {
    if (!media?.url) return;
    if (media.kind === 'ott') {
      destroyHls();
      destroyYouTube();
      ottActiveBanner?.classList.add('hidden');
      state.playerMode = 'ott';
      state.mediaLoaded = true;
      state.ottPlatform = media.videoId || 'netflix';
      state.ottUrl = media.url;
      state.mediaName = media.title || 'Streaming Watch Party';
      state.mediaDuration = null;
      audioTrackSelect.classList.add('hidden');
      subTrackSelect.classList.add('hidden');
      resumeMovieBtn.classList.add('hidden');
      movieVideo.classList.add('hidden');
      ottActiveTitle.textContent = state.mediaName;
      ottActiveDesc.textContent = window.pywebview?.api?.open_ott
        ? 'Your built-in streaming window stays synced with the room.'
        : 'Open this link in TwoGether.exe (or use Teleparty/Flickcall) to sync playback.';
      ottActiveBanner?.classList.remove('hidden');
      localFileLabel.textContent = `📺 ${state.mediaName}`;
      setSyncBadge('synced', 'OTT Ready');
      setStageView('cinema');
      if (window.pywebview?.api?.open_ott && /\/watch\//i.test(media.url)) {
        window.pywebview.api.open_ott(state.ottPlatform, media.url);
      }
      return;
    }
    ottActiveBanner?.classList.add('hidden');
    if (media.kind === 'youtube' && media.videoId) {
      audioTrackSelect.classList.add('hidden');
      subTrackSelect.classList.add('hidden');
      loadYouTubeVideo(media.videoId, media.title, initialPlayback);
      offerResumePrompt(media.title, media.resumePosition);
      setStageView('cinema');
    } else {
      audioTrackSelect.classList.add('hidden');
      subTrackSelect.classList.add('hidden');
      loadMovieSource({
        src: media.url,
        displayName: media.title || 'Remote Video',
        size: null,
        isLocal: false,
        resumePosition: media.resumePosition,
      });
    }
  }

  function loadHostHlsStream(stream, initialPlayback = null) {
    if (!stream?.url) return;
    if (state.sharingScreen) stopScreenShare(true);
    if (state.receivingScreen) closeScreenPeerConnection();
    destroyHls();
    destroyYouTube();
    if (state.objectUrl) {
      URL.revokeObjectURL(state.objectUrl);
      state.objectUrl = null;
    }

    clearVideoError();
    state.loadSeq += 1;
    state.playerMode = 'video';
    state.mediaLoaded = false;
    state.mediaName = stream.name;
    state.mediaSize = null;
    state.mediaDuration = stream.duration || null;

    ytPlayerContainer.classList.add('hidden');
    ottActiveBanner?.classList.add('hidden');
    movieVideo.classList.remove('hidden');
    movieVideo.srcObject = null;
    movieVideo.muted = false;
    movieVideo.controls = true;
    setStageView('cinema');
    localFileLabel.textContent = `🎞️ ${stream.name}`;
    setSyncBadge('adjusting', 'Connecting stream…');

    renderAudioTracks(stream.audioTracks, stream.activeAudio);
    renderSubTracks(stream.subtitleTracks, stream.activeSub);

    const onReady = () => {
      state.mediaLoaded = true;
      if (!state.mediaDuration && Number.isFinite(movieVideo.duration)) {
        state.mediaDuration = movieVideo.duration;
      }
      if (stream.subtitleUrl) {
        attachRemoteSubtitles(stream.subtitleUrl, 'Embedded Subtitles');
      }
      offerResumePrompt(stream.name, stream.resumePosition);
      updateMediaSession(stream.name, !!(initialPlayback || state.playback)?.isPlaying);
      sendMediaInfo();
      applyRemotePlayback(initialPlayback || state.playback, 'joined');
      showToast(`Ready: ${stream.name}`);
    };

    if (window.Hls && window.Hls.isSupported()) {
      const initPos = initialPlayback ? computeTargetPosition(initialPlayback) : 0;
      const hls = new window.Hls({
        enableWorker: true,
        lowLatencyMode: false,
        startPosition: Number.isFinite(initPos) && initPos > 0.5 ? initPos : 0,
        maxBufferLength: 90,
        maxMaxBufferLength: 180,
        maxBufferHole: 0.6,
        fragLoadingMaxRetry: 8,
        manifestLoadingMaxRetry: 8,
        fragLoadingRetryDelay: 350,
        manifestLoadingRetryDelay: 350,
        startFragPrefetch: true,
      });
      state.hls = hls;
      let mediaRecoverCount = 0;
      let lastMediaRecoverAt = 0;
      hls.loadSource(stream.url);
      hls.attachMedia(movieVideo);
      hls.on(window.Hls.Events.MANIFEST_PARSED, () => {
        onReady();
      });
      hls.on(window.Hls.Events.FRAG_BUFFERED, () => {
        if (!state.mediaLoaded || movieVideo.seeking || movieVideo.buffered.length === 0) return;
        const bufStart = movieVideo.buffered.start(0);
        if (movieVideo.currentTime < 2.5 && bufStart < 2.5 && movieVideo.currentTime < bufStart - 0.15) {
          suppressLocal(450);
          movieVideo.currentTime = bufStart + 0.02;
        }
        if (state.audioUnlocked && state.playback.isPlaying && movieVideo.paused) {
          suppressLocal(400);
          movieVideo.play().catch(() => {});
        }
      });
      hls.on(window.Hls.Events.ERROR, (_evt, data) => {
        if (data?.fatal) {
          if (data.type === window.Hls.ErrorTypes.NETWORK_ERROR) {
            hls.startLoad();
          } else if (data.type === window.Hls.ErrorTypes.MEDIA_ERROR) {
            const now = Date.now();
            if (now - lastMediaRecoverAt > 10000) {
              mediaRecoverCount = 0;
            }
            mediaRecoverCount += 1;
            lastMediaRecoverAt = now;
            if (mediaRecoverCount === 1) {
              hls.recoverMediaError();
            } else if (mediaRecoverCount === 2) {
              hls.swapAudioCodec();
              hls.recoverMediaError();
            } else {
              hls.destroy();
              state.hls = null;
              showVideoError('Playback stream hit a media error. Click Open Movie to reload.');
            }
          } else {
            showVideoError('Stream interrupted. Try loading the movie again.');
          }
        }
      });
    } else if (movieVideo.canPlayType('application/vnd.apple.mpegurl')) {
      movieVideo.addEventListener('loadedmetadata', onReady, { once: true });
      movieVideo.src = stream.url;
      movieVideo.load();
    } else {
      showVideoError('Your browser does not support HLS playback.');
    }
  }

  function loadMovieSource({ src, displayName, size = null, isLocal = true, resumePosition = null }) {
    if (state.sharingScreen) stopScreenShare(true);
    if (state.receivingScreen) closeScreenPeerConnection();
    destroyHls();
    destroyYouTube();
    audioTrackSelect.classList.add('hidden');
    subTrackSelect.classList.add('hidden');

    clearVideoError();
    state.loadSeq += 1;
    const seq = state.loadSeq;

    state.mediaLoaded = false;
    state.mediaName = displayName;
    state.mediaSize = size;
    state.mediaDuration = null;

    ottActiveBanner?.classList.add('hidden');
    movieVideo.classList.remove('hidden');
    movieVideo.srcObject = null;
    movieVideo.muted = false;
    movieVideo.controls = true;
    setStageView('cinema');
    localFileLabel.textContent = `${isLocal ? '🎬' : '🔗'} ${displayName}`;
    setSyncBadge('adjusting', 'Loading video…');

    let settled = false;
    const cleanup = () => {
      movieVideo.removeEventListener('loadedmetadata', onMeta);
      movieVideo.removeEventListener('canplay', onCanPlay);
      movieVideo.removeEventListener('error', onError);
    };

    const failAudioOnly = () => {
      if (seq !== state.loadSeq || settled) return;
      settled = true;
      cleanup();
      movieVideo.pause();
      movieVideo.removeAttribute('src');
      movieVideo.load();
      setSyncBadge('adjusting', 'Video codec unsupported');
      localFileLabel.textContent = `⚠️ Audio-only: ${displayName}`;
      showVideoError(
        `<strong>"${displayName}" uses 10-bit HEVC (x265), which browsers cannot display directly via Local File.</strong>` +
        `<div class="error-actions">` +
        `<button type="button" class="btn btn-primary btn-xs" data-err-act="convert">⚡ Convert to Universal .MP4</button>` +
        (state.cloudHosted ? '' : `<button type="button" class="btn btn-soft btn-xs" data-err-act="stream">▶ Stream Live Now</button>`) +
        `</div>`
      );
      showToast('Incompatible codec — click Convert to MP4');
    };

    const onMeta = () => {
      if (seq !== state.loadSeq || settled) return;
      if (movieVideo.videoWidth === 0) return;
      settled = true;
      cleanup();
      state.mediaLoaded = true;
      state.mediaDuration = Number.isFinite(movieVideo.duration) ? movieVideo.duration : null;
      offerResumePrompt(displayName, resumePosition);
      sendMediaInfo();
      applyRemotePlayback(state.playback, 'joined');
      showToast(`Loaded ${displayName}`);
    };

    const onCanPlay = () => {
      if (seq !== state.loadSeq || settled) return;
      if (movieVideo.videoWidth === 0) {
        failAudioOnly();
        return;
      }
      onMeta();
    };

    const onError = () => {
      if (seq !== state.loadSeq || settled) return;
      settled = true;
      cleanup();
      const errCode = movieVideo.error?.code;
      const ext = displayName.split('.').pop()?.toLowerCase() || 'video';
      setSyncBadge('adjusting', 'Unsupported format');
      localFileLabel.textContent = `⚠️ Failed: ${displayName}`;

      if (errCode === 4 || ext === 'mkv' || ext === 'avi' || ext === 'wmv' || ext === 'flv') {
        showVideoError(
          `<strong>Couldn't decode "${displayName}" directly in the browser.</strong>` +
          `<div class="error-actions">` +
          `<button type="button" class="btn btn-primary btn-xs" data-err-act="convert">⚡ Convert to Universal .MP4</button>` +
          (state.cloudHosted ? '' : `<button type="button" class="btn btn-soft btn-xs" data-err-act="stream">▶ Stream Live Now</button>`) +
          `</div>`
        );
      } else {
        showVideoError(
          `<strong>Couldn't load "${displayName}" (error code ${errCode || 'unknown'}).</strong><br/>` +
          `Try converting it with <strong>Convert to MP4</strong> or play in VLC and click <strong>Stream Screen</strong>.`
        );
      }
      showToast('Browser could not decode that movie format');
    };

    movieVideo.addEventListener('loadedmetadata', onMeta);
    movieVideo.addEventListener('canplay', onCanPlay);
    movieVideo.addEventListener('error', onError);

    movieVideo.src = src;
    movieVideo.load();
  }

  function loadLocalVideoFile(file) {
    if (!file) return;
    if (state.objectUrl) URL.revokeObjectURL(state.objectUrl);
    const url = URL.createObjectURL(file);
    state.objectUrl = url;
    loadMovieSource({
      src: url,
      displayName: file.name,
      size: file.size,
      isLocal: true,
    });
  }

  loadUrlBtn.addEventListener('click', () => {
    const rawUrl = videoUrlInput.value.trim();
    if (!rawUrl) return;
    if (state.objectUrl) {
      URL.revokeObjectURL(state.objectUrl);
      state.objectUrl = null;
    }
    const ytId = parseYouTubeId(rawUrl);
    if (ytId) {
      sendWs({
        type: 'set_url_media',
        url: rawUrl,
        kind: 'youtube',
        videoId: ytId,
        title: `YouTube (${ytId})`,
      });
      return;
    }
    const needsProxy = /drive\.google\.com|dropbox\.com/i.test(rawUrl);
    const playUrl = needsProxy ? `/proxy?url=${encodeURIComponent(rawUrl)}` : rawUrl;
    const name = rawUrl.includes('drive.google.com')
      ? 'Google Drive Movie'
      : rawUrl.includes('dropbox.com')
        ? 'Dropbox Movie'
        : rawUrl.split('/').pop()?.split('?')[0] || 'Remote Video';
    sendWs({
      type: 'set_url_media',
      url: playUrl,
      kind: 'video',
      title: name,
    });
  });

  async function streamUploadForConversion(file) {
    if (!file || !state.ws || state.ws.readyState !== WebSocket.OPEN) return;
    convertModal.classList.add('hidden');
    emptyStage.classList.remove('hidden');
    clearVideoError();
    convertProgressBox.classList.remove('hidden');
    convertProgressLabel.textContent = `Uploading ${file.name}…`;
    convertProgressPct.textContent = '0%';
    convertProgressFill.style.width = '0%';
    setSyncBadge('adjusting', 'Uploading to converter…');

    const chunkSize = 256 * 1024;
    let offset = 0;
    while (offset < file.size) {
      if (!state.ws || state.ws.readyState !== WebSocket.OPEN) {
        showVideoError('Upload interrupted — connection lost.');
        convertProgressBox.classList.add('hidden');
        return;
      }
      while (state.ws.bufferedAmount > 2 * 1024 * 1024) {
        await new Promise((r) => setTimeout(r, 40));
      }
      const slice = file.slice(offset, Math.min(offset + chunkSize, file.size));
      const buf = await slice.arrayBuffer();
      state.ws.send(buf);
      offset += slice.size;
      const pct = Math.min(100, Math.round((offset / file.size) * 100));
      convertProgressPct.textContent = `${pct}%`;
      convertProgressFill.style.width = `${pct}%`;
    }

    convertProgressLabel.textContent = `Starting server conversion for ${file.name}…`;
    convertProgressPct.textContent = '0%';
    convertProgressFill.style.width = '0%';
    sendWs({ type: 'upload_convert_finish' });
  }

  function triggerConvertFlow() {
    if (state.cloudHosted) {
      convertModal.classList.remove('hidden');
    } else {
      sendWs({ type: 'host_convert' });
    }
  }

  videoErrorBox.addEventListener('click', (e) => {
    const act = e.target.closest('[data-err-act]')?.getAttribute('data-err-act');
    if (act === 'stream') sendWs({ type: 'host_pick' });
    if (act === 'convert') triggerConvertFlow();
  });

  hostConvertBtn.addEventListener('click', triggerConvertFlow);

  closeConvertModalBtn.addEventListener('click', () => convertModal.classList.add('hidden'));
  convertModal.addEventListener('click', (e) => {
    if (e.target === convertModal) convertModal.classList.add('hidden');
  });

  uploadConvertBtn.addEventListener('click', () => convertFileInput.click());
  convertFileInput.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    convertFileInput.value = '';
    if (!file) return;
    if (file.size > 450 * 1024 * 1024) {
      convertModal.classList.add('hidden');
      showVideoError(
        `<strong>"${file.name}" is ${(file.size / (1024 * 1024)).toFixed(0)} MB (over the 450 MB online upload limit).</strong><br/>` +
        `Click <strong>Download .ZIP ↓</strong> in <strong>Convert MP4</strong> to convert full 1–4 GB movies right on your PC in ~3 minutes!`
      );
      return;
    }
    state.pendingUploadFile = file;
    sendWs({
      type: 'upload_convert_start',
      fileName: file.name,
      fileSize: file.size,
    });
  });

  function openOttModal() {
    ottRoomCode.textContent = state.roomCode || '------';
    ottModal.classList.remove('hidden');
  }

  openOttModalInlineBtn.addEventListener('click', openOttModal);
  closeOttModalBtn.addEventListener('click', () => ottModal.classList.add('hidden'));
  ottModal.addEventListener('click', (e) => {
    if (e.target === ottModal) ottModal.classList.add('hidden');
  });

  function convertSrtToVtt(srtText) {
    const normalized = srtText.replace(/\r\n/g, '\n').replace(/\r/g, '\n').trim();
    const converted = normalized.replace(/(\d{2}:\d{2}:\d{2}),(\d{3})/g, '$1.$2');
    return `WEBVTT\n\n${converted}\n`;
  }

  async function loadSubtitleFile(file) {
    if (!file) return;
    const raw = await file.text();
    const vttText = file.name.toLowerCase().endsWith('.srt') ? convertSrtToVtt(raw) : raw;

    if (state.subUrl) URL.revokeObjectURL(state.subUrl);
    const blob = new Blob([vttText], { type: 'text/vtt' });
    state.subUrl = URL.createObjectURL(blob);

    movieVideo.querySelectorAll('track').forEach((t) => t.remove());
    const track = document.createElement('track');
    track.kind = 'subtitles';
    track.label = file.name;
    track.srclang = 'en';
    track.src = state.subUrl;
    track.default = true;
    movieVideo.appendChild(track);
    if (movieVideo.textTracks[0]) {
      movieVideo.textTracks[0].mode = 'showing';
    }

    subFileLabel.textContent = `CC: ${file.name}`;
    subFileLabel.classList.remove('hidden');
    showToast(`Subtitles loaded: ${file.name}`);
  }

  [hostPickBtn, hostPickHeroBtn].forEach((btn) =>
    btn.addEventListener('click', () => {
      sendWs({ type: 'host_pick' });
    })
  );

  pickMovieHeroBtn.addEventListener('click', () => movieFileInput.click());
  pickSubHeroBtn.addEventListener('click', () => subFileInput.click());

  movieFileInput.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (file) loadLocalVideoFile(file);
    movieFileInput.value = '';
  });

  subFileInput.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (file) loadSubtitleFile(file);
    subFileInput.value = '';
  });

  // Drag and drop on video wrapper
  ['dragenter', 'dragover'].forEach((evt) => {
    videoDropzone.addEventListener(evt, (e) => {
      e.preventDefault();
      videoDropzone.classList.add('drag-over');
    });
  });
  ['dragleave', 'drop'].forEach((evt) => {
    videoDropzone.addEventListener(evt, (e) => {
      e.preventDefault();
      videoDropzone.classList.remove('drag-over');
    });
  });
  videoDropzone.addEventListener('drop', (e) => {
    const files = Array.from(e.dataTransfer?.files || []);
    for (const file of files) {
      const lower = file.name.toLowerCase();
      if (lower.endsWith('.srt') || lower.endsWith('.vtt')) {
        loadSubtitleFile(file);
      } else {
        loadLocalVideoFile(file);
      }
    }
  });

  // Chat & Reactions
  function addSystemMessage(text) {
    const div = document.createElement('div');
    div.className = 'msg-system';
    div.textContent = text;
    chatMessages.appendChild(div);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }

  function appendChatBubble(entry) {
    const isMine = entry.senderId === state.youId;
    const bubble = document.createElement('div');
    bubble.className = `msg-bubble ${isMine ? 'mine' : ''}`;

    const meta = document.createElement('div');
    meta.className = 'msg-meta';
    const sender = document.createElement('strong');
    sender.textContent = isMine ? 'You' : entry.senderName;
    const time = document.createElement('span');
    time.textContent = formatClock(entry.timestamp || Date.now());
    meta.append(sender, time);

    const body = document.createElement('div');
    body.textContent = entry.text;

    bubble.append(meta, body);
    chatMessages.appendChild(bubble);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }

  chatForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = chatInput.value.trim();
    if (!text) return;
    sendWs({ type: 'chat', text });
    chatInput.value = '';
  });

  function spawnFloatingReaction(emoji, who) {
    const el = document.createElement('div');
    el.className = 'floating-reaction';
    el.style.left = `${12 + Math.random() * 74}%`;

    const emojiSpan = document.createElement('span');
    emojiSpan.className = 'emoji';
    emojiSpan.textContent = emoji;

    const whoSpan = document.createElement('span');
    whoSpan.className = 'who';
    whoSpan.textContent = who;

    el.append(emojiSpan, whoSpan);
    reactionsLayer.appendChild(el);
    setTimeout(() => el.remove(), 2700);
  }

  document.querySelectorAll('.react-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const emoji = btn.getAttribute('data-emoji');
      if (!emoji) return;
      sendWs({ type: 'reaction', emoji });
    });
  });

  // Layout controls
  toggleChatBtn.addEventListener('click', () => {
    state.chatCollapsed = !state.chatCollapsed;
    workspace.classList.toggle('chat-collapsed', state.chatCollapsed);
    if (!state.chatCollapsed) {
      state.unreadCount = 0;
      unreadBadge.classList.add('hidden');
    }
  });

  theaterBtn.addEventListener('click', () => {
    workspace.classList.toggle('theater-mode');
    theaterBtn.classList.toggle('active');
  });

  async function toggleAppFullscreen() {
    if (!document.fullscreenElement) {
      await stageContainer.requestFullscreen?.().catch(() => {});
      if (!document.fullscreenElement) {
        await window.pywebview?.api?.toggle_fullscreen?.();
      }
    } else {
      await document.exitFullscreen?.().catch(() => {});
    }
  }

  stageFullscreenBtn.addEventListener('click', toggleAppFullscreen);

  window.addEventListener('keydown', (e) => {
    if (e.key === 'F11') {
      e.preventDefault();
      if (window.pywebview?.api?.toggle_fullscreen) {
        window.pywebview.api.toggle_fullscreen();
      } else {
        toggleAppFullscreen();
      }
    } else if (e.key === 'Escape' && !document.fullscreenElement) {
      window.pywebview?.api?.exit_fullscreen?.();
    }
  }, true);

  // WebRTC Voice & Video Call (Polite Peer Pattern)
  function otherPeer() {
    return state.peers.find((p) => p.id !== state.youId) || null;
  }

  async function startCall({ withVideo = true } = {}) {
    if (!navigator.mediaDevices?.getUserMedia) {
      showToast('Voice/Cam requires HTTPS or localhost');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
        video: withVideo ? { width: { ideal: 480 }, height: { ideal: 360 }, frameRate: { ideal: 24 } } : false,
      });
      state.localStream = stream;
      state.micOn = true;
      state.camOn = withVideo && stream.getVideoTracks().length > 0;
      state.inCall = true;

      localCamVideo.srcObject = stream;
      localCamPlaceholder.classList.toggle('hidden', state.camOn);
      callDock.classList.remove('hidden');
      toggleCallBtn.classList.add('active');
      callBtnLabel.textContent = state.camOn ? 'In Call' : 'Voice On';
      updateCallButtons();

      sendWs({ type: 'call_state', camOn: state.camOn, micOn: state.micOn });

      const partner = otherPeer();
      if (partner) {
        maybeStartWebRTCWith(partner.id);
      }
      showToast(state.camOn ? 'Video call started — waiting for partner' : 'Voice call started (camera off)');
    } catch (err) {
      if (!withVideo) {
        showToast('Could not access microphone — check device permissions');
        console.error(err);
        return;
      }
      // Fallback to audio-only if no camera or camera denied
      try {
        const audioStream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
        state.localStream = audioStream;
        state.micOn = true;
        state.camOn = false;
        state.inCall = true;

        localCamPlaceholder.classList.remove('hidden');
        callDock.classList.remove('hidden');
        toggleCallBtn.classList.add('active');
        callBtnLabel.textContent = 'Voice On';
        updateCallButtons();
        sendWs({ type: 'call_state', camOn: false, micOn: true });

        const partner = otherPeer();
        if (partner) {
          maybeStartWebRTCWith(partner.id);
        }
        showToast('Joined voice-only call (no camera)');
      } catch (err2) {
        showToast('Could not access mic/camera — check browser permissions');
        console.error(err, err2);
      }
    }
  }

  let remoteAudioStream = null;
  let remoteVideoStream = null;

  function syncCallDockOpacity() {
    const moviePlayingNow =
      state.inCall &&
      state.mediaLoaded &&
      state.playback.isPlaying &&
      !isPlayerPaused();
    callDock.classList.toggle('movie-playing', moviePlayingNow);
  }

  setInterval(syncCallDockOpacity, 800);

  function stopCall(notifyPeer = true) {
    if (notifyPeer && state.remotePeerId) {
      sendWs({ type: 'webrtc_hangup', targetId: state.remotePeerId });
    }
    closePeerConnection();
    if (state.localStream) {
      state.localStream.getTracks().forEach((t) => t.stop());
      state.localStream = null;
    }
    localCamVideo.srcObject = null;
    state.inCall = false;
    state.micOn = false;
    state.camOn = false;
    callDock.classList.add('hidden');
    callDock.classList.remove('movie-playing', 'adjust-open');
    callAdjustPanel.classList.add('hidden');
    toggleCallBtn.classList.remove('active');
    callBtnLabel.textContent = 'Call';
    if (state.duckAudio) {
      state.duckAudio = false;
      movieVideo.volume = state.savedMovieVolume;
      duckToggleBtn.classList.remove('active');
    }
    updateCallButtons();
    sendWs({ type: 'call_state', camOn: false, micOn: false });
  }

  function closePeerConnection() {
    if (state.pc) {
      state.pc.close();
      state.pc = null;
    }
    state.remotePeerId = null;
    state.iceQueue = [];
    state.makingOffer = false;
    state.ignoreOffer = false;
    remoteAudioStream = null;
    remoteVideoStream = null;
    remoteCamVideo.srcObject = null;
    remoteCallAudio.srcObject = null;
    remoteCamPlaceholder.classList.remove('hidden');
  }

  async function triggerRenegotiation(pc, targetId) {
    if (!pc || pc.signalingState !== 'stable' || state.makingOffer) return;
    try {
      state.makingOffer = true;
      await pc.setLocalDescription();
      sendWs({ type: 'webrtc_offer', targetId, data: pc.localDescription });
    } catch (err) {
      console.error('Renegotiation error', err);
    } finally {
      state.makingOffer = false;
    }
  }

  async function syncLocalTracksToPc(pc, targetId) {
    if (!pc || !state.localStream) return;
    const transceivers = pc.getTransceivers ? pc.getTransceivers() : [];
    const audioTrack = state.localStream.getAudioTracks()[0] || null;
    const videoTrack = state.localStream.getVideoTracks()[0] || null;
    let changed = false;

    if (audioTrack) {
      const aTrans = transceivers.find(
        (t) => t.sender?.track?.kind === 'audio' || t.receiver?.track?.kind === 'audio'
      );
      if (aTrans) {
        if (aTrans.direction !== 'sendrecv') {
          aTrans.direction = 'sendrecv';
          changed = true;
        }
        if (aTrans.sender.track !== audioTrack) {
          await aTrans.sender.replaceTrack(audioTrack);
          changed = true;
        }
      } else {
        pc.addTrack(audioTrack, state.localStream);
        changed = true;
      }
    }

    if (videoTrack) {
      const vTrans = transceivers.find(
        (t) => t.sender?.track?.kind === 'video' || t.receiver?.track?.kind === 'video'
      );
      if (vTrans) {
        if (vTrans.direction !== 'sendrecv') {
          vTrans.direction = 'sendrecv';
          changed = true;
        }
        if (vTrans.sender.track !== videoTrack) {
          await vTrans.sender.replaceTrack(videoTrack);
          changed = true;
        }
      } else {
        pc.addTrack(videoTrack, state.localStream);
        changed = true;
      }
    }

    if (changed && targetId) {
      await triggerRenegotiation(pc, targetId);
    }
  }

  function ensurePeerConnection(targetId) {
    if (state.pc && state.remotePeerId === targetId) return state.pc;
    closePeerConnection();

    state.remotePeerId = targetId;
    const pc = new RTCPeerConnection({ iceServers: ICE_SERVERS });
    state.pc = pc;

    if (state.localStream) {
      state.localStream.getTracks().forEach((track) => pc.addTrack(track, state.localStream));
    }

    pc.onicecandidate = ({ candidate }) => {
      if (candidate) {
        sendWs({ type: 'webrtc_ice', targetId, data: candidate });
      }
    };

    pc.ontrack = (event) => {
      const track = event.track;
      if (track.kind === 'audio') {
        if (!remoteAudioStream) {
          remoteAudioStream = new MediaStream();
        }
        if (!remoteAudioStream.getAudioTracks().some((t) => t.id === track.id)) {
          remoteAudioStream.addTrack(track);
        }
        remoteCallAudio.srcObject = remoteAudioStream;
        remoteCallAudio.play().catch(() => {});
      } else if (track.kind === 'video') {
        if (!remoteVideoStream) {
          remoteVideoStream = new MediaStream();
        }
        if (!remoteVideoStream.getVideoTracks().some((t) => t.id === track.id)) {
          remoteVideoStream.addTrack(track);
        }
        remoteCamVideo.srcObject = remoteVideoStream;
        remoteCamVideo.play().catch(() => {});
        const syncRemotePlaceholder = () => {
          const hasLiveVideo = remoteVideoStream
            ? remoteVideoStream.getVideoTracks().some((t) => t.readyState === 'live' && !t.muted)
            : false;
          remoteCamPlaceholder.classList.toggle('hidden', hasLiveVideo);
        };
        syncRemotePlaceholder();
        track.addEventListener('unmute', syncRemotePlaceholder);
        track.addEventListener('mute', syncRemotePlaceholder);
        track.addEventListener('ended', syncRemotePlaceholder);
      }
    };

    pc.onnegotiationneeded = async () => {
      if (!state.inCall) return;
      await triggerRenegotiation(pc, targetId);
    };

    pc.onconnectionstatechange = () => {
      if (pc.connectionState === 'failed' || pc.connectionState === 'disconnected') {
        remoteCamPlaceholder.classList.remove('hidden');
      }
    };

    return pc;
  }

  function maybeStartWebRTCWith(targetId) {
    if (!state.inCall) return;
    const pc = ensurePeerConnection(targetId);
    syncLocalTracksToPc(pc, targetId);
  }

  async function handleWebRTCSignal(msg) {
    const fromId = msg.fromId;
    if (!fromId) return;

    if (msg.type === 'webrtc_hangup') {
      if (state.remotePeerId === fromId) {
        closePeerConnection();
        showToast(`${msg.fromName || 'Partner'} left the call`);
      }
      return;
    }

    if (msg.type === 'webrtc_offer' && !state.inCall) {
      callDock.classList.remove('hidden');
      updateCallButtons();
      showToast(`${msg.fromName || 'Partner'} is calling — click Join Mic in the call bar!`);
    }

    const pc = ensurePeerConnection(fromId);
    const polite = state.youId ? state.youId < fromId : true;

    try {
      if (msg.type === 'webrtc_offer') {
        const offerCollision = state.makingOffer || pc.signalingState !== 'stable';
        state.ignoreOffer = !polite && offerCollision;
        if (state.ignoreOffer) return;

        await pc.setRemoteDescription(new RTCSessionDescription(msg.data));
        while (state.iceQueue.length) {
          try { await pc.addIceCandidate(state.iceQueue.shift()); } catch {}
        }
        if (state.inCall && state.localStream) {
          await syncLocalTracksToPc(pc, null);
        }
        await pc.setLocalDescription();
        sendWs({ type: 'webrtc_answer', targetId: fromId, data: pc.localDescription });
      } else if (msg.type === 'webrtc_answer') {
        await pc.setRemoteDescription(new RTCSessionDescription(msg.data));
        while (state.iceQueue.length) {
          try { await pc.addIceCandidate(state.iceQueue.shift()); } catch {}
        }
      } else if (msg.type === 'webrtc_ice') {
        if (msg.data) {
          if (pc.remoteDescription) {
            try { await pc.addIceCandidate(new RTCIceCandidate(msg.data)); } catch {}
          } else {
            state.iceQueue.push(new RTCIceCandidate(msg.data));
          }
        }
      }
    } catch (err) {
      if (!state.ignoreOffer) console.error('WebRTC signal error:', err);
    }
  }

  function updateCallButtons() {
    if (!state.inCall) {
      callStatusTitle.textContent = 'Incoming Call — Click Mic to Speak';
      micToggleBtn.classList.remove('active');
      micToggleBtn.classList.add('muted');
      if (micBtnText) micBtnText.textContent = 'Join Mic';
      camToggleBtn.classList.remove('active');
      camToggleBtn.classList.add('muted');
      if (camBtnText) camBtnText.textContent = 'Join Cam';
      syncCallDockOpacity();
      return;
    }

    const partner = otherPeer();
    callStatusTitle.textContent = partner ? `In Call · ${partner.name}` : 'Voice Ready';

    micToggleBtn.classList.toggle('active', state.micOn);
    micToggleBtn.classList.toggle('muted', !state.micOn);
    micToggleBtn.querySelector('.ctrl-ic').textContent = state.micOn ? '🎙️' : '🔇';
    if (micBtnText) micBtnText.textContent = state.micOn ? 'Mic On' : 'Muted';

    camToggleBtn.classList.toggle('active', state.camOn);
    camToggleBtn.classList.toggle('muted', !state.camOn);
    camToggleBtn.querySelector('.ctrl-ic').textContent = state.camOn ? '📹' : '📷';
    if (camBtnText) camBtnText.textContent = state.camOn ? 'Cam On' : 'Cam Off';
    syncCallDockOpacity();
  }

  // Call Dock Dragging, Compact Bar & Adjust Panel
  callCollapseBtn.addEventListener('click', () => {
    const isCompact = callDock.classList.toggle('compact');
    callCollapseBtn.textContent = isCompact ? '+' : '−';
    callCollapseBtn.title = isCompact ? 'Expand video tiles' : 'Minimize to compact bar';
  });

  callAdjustBtn.addEventListener('click', () => {
    const willOpen = callAdjustPanel.classList.toggle('hidden') === false;
    callDock.classList.toggle('adjust-open', willOpen);
    callAdjustBtn.classList.toggle('active', willOpen);
  });

  callVolumeSlider.addEventListener('input', () => {
    const pct = Number(callVolumeSlider.value);
    remoteCallAudio.volume = Math.max(0, Math.min(1, pct / 100));
    callVolumeVal.textContent = `${pct}%`;
  });

  callResetPosBtn.addEventListener('click', () => {
    callDock.style.left = '';
    callDock.style.top = '';
    callDock.style.right = '';
    callDock.style.bottom = '';
  });

  (() => {
    let dragging = false;
    let startX = 0;
    let startY = 0;
    let origLeft = 0;
    let origTop = 0;

    callDockHead.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button')) return;
      dragging = true;
      callDock.classList.add('dragging');
      callDockHead.setPointerCapture?.(e.pointerId);
      const stageRect = stageContainer.getBoundingClientRect();
      const dockRect = callDock.getBoundingClientRect();
      origLeft = dockRect.left - stageRect.left;
      origTop = dockRect.top - stageRect.top;
      startX = e.clientX;
      startY = e.clientY;
    });

    window.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const stageRect = stageContainer.getBoundingClientRect();
      const dockRect = callDock.getBoundingClientRect();
      const maxL = Math.max(8, stageRect.width - dockRect.width - 8);
      const maxT = Math.max(8, stageRect.height - dockRect.height - 52);
      const nextL = Math.max(8, Math.min(maxL, origLeft + (e.clientX - startX)));
      const nextT = Math.max(8, Math.min(maxT, origTop + (e.clientY - startY)));
      callDock.style.left = `${nextL}px`;
      callDock.style.top = `${nextT}px`;
      callDock.style.right = 'auto';
      callDock.style.bottom = 'auto';
    });

    const endDrag = () => {
      if (!dragging) return;
      dragging = false;
      callDock.classList.remove('dragging');
    };
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);
  })();

  toggleCallBtn.addEventListener('click', () => {
    if (state.inCall) {
      stopCall(true);
    } else {
      callChoiceModal.classList.remove('hidden');
    }
  });

  closeCallChoiceBtn.addEventListener('click', () => callChoiceModal.classList.add('hidden'));
  callChoiceModal.addEventListener('click', (e) => {
    if (e.target === callChoiceModal) callChoiceModal.classList.add('hidden');
  });

  startVoiceCallBtn.addEventListener('click', () => {
    callChoiceModal.classList.add('hidden');
    startCall({ withVideo: false });
  });

  startVideoCallBtn.addEventListener('click', () => {
    callChoiceModal.classList.add('hidden');
    startCall({ withVideo: true });
  });

  hangupBtn.addEventListener('click', () => stopCall(true));

  micToggleBtn.addEventListener('click', async () => {
    if (!state.localStream || !state.inCall) {
      await startCall({ withVideo: false });
      return;
    }
    state.micOn = !state.micOn;
    state.localStream.getAudioTracks().forEach((t) => (t.enabled = state.micOn));
    remoteCallAudio.play().catch(() => {});
    updateCallButtons();
    sendWs({ type: 'call_state', camOn: state.camOn, micOn: state.micOn });
  });

  camToggleBtn.addEventListener('click', async () => {
    if (!state.localStream || !state.inCall) {
      await startCall({ withVideo: true });
      return;
    }
    const videoTracks = state.localStream.getVideoTracks();
    if (!videoTracks.length) {
      try {
        const camStream = await navigator.mediaDevices.getUserMedia({
          video: { width: { ideal: 480 }, height: { ideal: 360 }, frameRate: { ideal: 24 } },
        });
        const vTrack = camStream.getVideoTracks()[0];
        if (!vTrack) return;
        state.localStream.addTrack(vTrack);
        if (state.pc) {
          await syncLocalTracksToPc(state.pc, state.remotePeerId);
        }
        localCamVideo.srcObject = state.localStream;
        state.camOn = true;
        callBtnLabel.textContent = 'In Call';
        localCamPlaceholder.classList.add('hidden');
        updateCallButtons();
        sendWs({ type: 'call_state', camOn: true, micOn: state.micOn });
        showToast('Camera turned on');
      } catch {
        showToast('Could not access camera');
      }
      return;
    }
    state.camOn = !state.camOn;
    videoTracks.forEach((t) => (t.enabled = state.camOn));
    localCamPlaceholder.classList.toggle('hidden', state.camOn);
    updateCallButtons();
    sendWs({ type: 'call_state', camOn: state.camOn, micOn: state.micOn });
  });

  duckToggleBtn.addEventListener('click', () => {
    state.duckAudio = !state.duckAudio;
    if (state.duckAudio) {
      state.savedMovieVolume = movieVideo.volume;
      movieVideo.volume = Math.min(movieVideo.volume, 0.35);
    } else {
      movieVideo.volume = state.savedMovieVolume;
    }
    duckToggleBtn.classList.toggle('active', state.duckAudio);
    showToast(state.duckAudio ? 'Movie volume lowered for call' : 'Movie volume restored');
  });

  // WebRTC Screen / VLC Player Streaming Mode
  function closeScreenPeerConnection() {
    if (state.screenPc) {
      state.screenPc.close();
      state.screenPc = null;
    }
    state.screenPeerId = null;
    state.screenIceQueue = [];
    state.screenMakingOffer = false;
    state.screenIgnoreOffer = false;
    if (state.receivingScreen) {
      state.receivingScreen = false;
      movieVideo.srcObject = null;
      movieVideo.controls = true;
      if (!state.mediaLoaded) {
        emptyStage.classList.remove('hidden');
        setSyncBadge('', 'Waiting for video');
      }
    }
  }

  function ensureScreenPeerConnection(targetId) {
    if (state.screenPc && state.screenPeerId === targetId) return state.screenPc;
    closeScreenPeerConnection();

    state.screenPeerId = targetId;
    const pc = new RTCPeerConnection({ iceServers: ICE_SERVERS });
    state.screenPc = pc;

    if (state.screenStream) {
      state.screenStream.getTracks().forEach((track) => pc.addTrack(track, state.screenStream));
    }

    pc.onicecandidate = ({ candidate }) => {
      if (candidate) {
        sendWs({ type: 'screen_ice', targetId, data: candidate });
      }
    };

    pc.ontrack = (event) => {
      const stream = event.streams?.[0] || new MediaStream([event.track]);
      state.receivingScreen = true;
      state.mediaLoaded = false;
      clearVideoError();
      emptyStage.classList.add('hidden');
      movieVideo.removeAttribute('src');
      movieVideo.srcObject = stream;
      movieVideo.muted = false;
      movieVideo.controls = true;
      localFileLabel.textContent = '📺 Watching partner stream';
      setSyncBadge('synced', 'Live Stream');
      movieVideo.play().catch(() => {
        autoplayPrompt.classList.remove('hidden');
      });
    };

    pc.onnegotiationneeded = async () => {
      try {
        state.screenMakingOffer = true;
        await pc.setLocalDescription();
        sendWs({ type: 'screen_offer', targetId, data: pc.localDescription });
      } catch (err) {
        console.error('Screen negotiation error', err);
      } finally {
        state.screenMakingOffer = false;
      }
    };

    return pc;
  }

  function maybeStartScreenWith(targetId) {
    if (!state.sharingScreen || !state.screenStream) return;
    const pc = ensureScreenPeerConnection(targetId);
    const existingTrackIds = new Set(
      pc.getSenders().map((s) => s.track?.id).filter(Boolean)
    );
    state.screenStream.getTracks().forEach((track) => {
      if (!existingTrackIds.has(track.id)) {
        pc.addTrack(track, state.screenStream);
      }
    });
  }

  async function startScreenShare() {
    if (!navigator.mediaDevices?.getDisplayMedia) {
      showToast('Screen sharing requires HTTPS or localhost');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: { frameRate: { ideal: 30, max: 60 }, displaySurface: 'monitor' },
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
        systemAudio: 'include',
      });

      if (state.objectUrl) {
        URL.revokeObjectURL(state.objectUrl);
        state.objectUrl = null;
      }
      movieVideo.removeAttribute('src');
      state.mediaLoaded = false;
      state.sharingScreen = true;
      state.screenStream = stream;

      clearVideoError();
      emptyStage.classList.add('hidden');
      movieVideo.srcObject = stream;
      movieVideo.muted = true; // avoid local audio echo
      movieVideo.controls = false;
      movieVideo.play().catch(() => {});

      shareScreenHeroBtn.classList.add('active');
      shareScreenLabel.textContent = 'Stop Stream';
      localFileLabel.textContent = '📺 Streaming your player';
      setSyncBadge('synced', 'Streaming Live');

      stream.getVideoTracks().forEach((track) => {
        track.addEventListener('ended', () => stopScreenShare(true));
      });

      const partner = otherPeer();
      if (partner) {
        maybeStartScreenWith(partner.id);
      }
      showToast('Streaming live! Make sure "Share system audio" was turned on.');
    } catch (err) {
      if (err?.name !== 'AbortError' && err?.name !== 'NotAllowedError') {
        showToast('Could not start screen stream');
        console.error(err);
      }
    }
  }

  function stopScreenShare(notifyPeer = true) {
    if (notifyPeer && state.screenPeerId) {
      sendWs({ type: 'screen_stop', targetId: state.screenPeerId });
    }
    if (state.screenStream) {
      state.screenStream.getTracks().forEach((t) => t.stop());
      state.screenStream = null;
    }
    state.sharingScreen = false;
    closeScreenPeerConnection();
    movieVideo.srcObject = null;
    movieVideo.muted = false;
    movieVideo.controls = true;
    shareScreenHeroBtn.classList.remove('active');
    shareScreenLabel.textContent = 'Stream Screen';
    if (!state.mediaLoaded) {
      emptyStage.classList.remove('hidden');
      localFileLabel.textContent = 'No movie loaded';
      setSyncBadge('', 'Waiting for video');
    }
  }

  async function handleScreenSignal(msg) {
    const fromId = msg.fromId;
    if (!fromId) return;

    if (msg.type === 'screen_stop') {
      if (state.screenPeerId === fromId) {
        closeScreenPeerConnection();
        showToast(`${msg.fromName || 'Partner'} stopped streaming`);
      }
      return;
    }

    const pc = ensureScreenPeerConnection(fromId);
    const polite = state.youId ? state.youId < fromId : true;

    try {
      if (msg.type === 'screen_offer') {
        const collision = state.screenMakingOffer || pc.signalingState !== 'stable';
        state.screenIgnoreOffer = !polite && collision;
        if (state.screenIgnoreOffer) return;

        await pc.setRemoteDescription(new RTCSessionDescription(msg.data));
        while (state.screenIceQueue.length) {
          await pc.addIceCandidate(state.screenIceQueue.shift());
        }
        await pc.setLocalDescription();
        sendWs({ type: 'screen_answer', targetId: fromId, data: pc.localDescription });
      } else if (msg.type === 'screen_answer') {
        await pc.setRemoteDescription(new RTCSessionDescription(msg.data));
        while (state.screenIceQueue.length) {
          await pc.addIceCandidate(state.screenIceQueue.shift());
        }
      } else if (msg.type === 'screen_ice') {
        if (msg.data) {
          if (pc.remoteDescription) {
            await pc.addIceCandidate(new RTCIceCandidate(msg.data));
          } else {
            state.screenIceQueue.push(new RTCIceCandidate(msg.data));
          }
        }
      }
    } catch (err) {
      if (!state.screenIgnoreOffer) console.error('Screen signal error:', err);
    }
  }

  shareScreenHeroBtn.addEventListener('click', () => {
    if (state.sharingScreen) {
      stopScreenShare(true);
    } else {
      startScreenShare();
    }
  });
})();
