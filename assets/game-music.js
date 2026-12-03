(function () {
  'use strict';

  const preferenceKey = 'liberty-loyalties-music';
  const tracks = {
    menu: {file: 'bach-cello-prelude.ogg', volume: .18},
    battle: {file: 'courtroom.ogg', volume: .12},
    result: null
  };
  const musicDirectory = new URL('music/', document.currentScript.src);
  const player = document.createElement('audio');
  player.preload = 'none';
  player.loop = true;
  player.hidden = true;
  document.body.append(player);

  let enabled = true;
  let unlocked = false;
  let scene = 'menu';
  let fadeFrame = 0;

  try { enabled = localStorage.getItem(preferenceKey) !== 'off'; } catch { /* Storage is optional. */ }

  function pause() {
    cancelAnimationFrame(fadeFrame);
    player.pause();
    player.volume = 0;
  }

  function canPlay() {
    return tracks[scene] && enabled && unlocked && !document.hidden && document.hasFocus();
  }

  function syncPlayback() {
    if (!canPlay()) return pause();
    const url = new URL(tracks[scene].file, musicDirectory).href;
    if (player.src !== url) player.src = url;
    if (player.paused) {
      player.volume = 0;
      void player.play().catch(() => {});
    }
  }

  player.addEventListener('playing', () => {
    if (!canPlay()) return pause();
    cancelAnimationFrame(fadeFrame);
    const start = performance.now();
    const level = tracks[scene].volume;
    function fade(now) {
      const progress = Math.min(1, Math.max(0, (now - start) / 280));
      player.volume = level * progress;
      if (progress < 1) fadeFrame = requestAnimationFrame(fade);
    }
    fadeFrame = requestAnimationFrame(fade);
  });

  function unlock(event) {
    if (unlocked || !event.isTrusted || !enabled) return;
    unlocked = true;
    syncPlayback();
  }

  window.GameMusic = {
    get enabled() { return enabled; },
    setEnabled(value) {
      enabled = Boolean(value);
      if (enabled && navigator.userActivation?.isActive) unlocked = true;
      try { localStorage.setItem(preferenceKey, enabled ? 'on' : 'off'); } catch { /* Storage is optional. */ }
      syncPlayback();
    },
    setScene(value) {
      if (!Object.hasOwn(tracks, value) || scene === value) return;
      pause();
      if (player.hasAttribute('src')) {
        player.removeAttribute('src');
        player.load();
      }
      scene = value;
      syncPlayback();
    }
  };

  window.addEventListener('click', unlock);
  window.addEventListener('blur', pause);
  window.addEventListener('focus', syncPlayback);
  window.addEventListener('pagehide', pause);
  window.addEventListener('pageshow', syncPlayback);
  document.addEventListener('visibilitychange', syncPlayback);
  window.addEventListener('storage', event => {
    if (event.key !== preferenceKey && event.key !== null) return;
    enabled = localStorage.getItem(preferenceKey) !== 'off';
    syncPlayback();
    window.dispatchEvent(new Event('gamemusicchange'));
  });
})();
