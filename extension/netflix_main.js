(() => {
  'use strict';

  function getNetflixPlayer() {
    try {
      const vp = window.netflix?.appContext?.state?.playerApp?.getAPI?.()?.videoPlayer;
      if (!vp) return null;
      const ids = vp.getAllPlayerSessionIds?.() || [];
      const watchId = ids.find((id) => id.startsWith('watch-')) || ids[0];
      return watchId ? vp.getVideoPlayerBySessionId(watchId) : null;
    } catch {
      return null;
    }
  }

  window.addEventListener('message', (event) => {
    if (event.source !== window || event.data?.source !== 'twogether-content') return;
    const player = getNetflixPlayer();
    if (!player) {
      window.postMessage({ source: 'twogether-netflix', type: 'fallback', payload: event.data }, '*');
      return;
    }

    const { action, targetSec, isPlaying } = event.data;
    try {
      if (typeof targetSec === 'number' && Number.isFinite(targetSec)) {
        const curSec = (player.getCurrentTime?.() || 0) / 1000;
        if (Math.abs(curSec - targetSec) > 0.5 || action === 'seek' || action === 'joined') {
          player.seek(Math.max(0, Math.round(targetSec * 1000)));
        }
      }
      if (isPlaying === true && player.isPaused?.()) {
        player.play();
      } else if (isPlaying === false && !player.isPaused?.()) {
        player.pause();
      }
    } catch (_) {}
  });
})();
