(() => {
  'use strict';

  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  const directory = new URL('../assets/table-sound/', document.currentScript.src);
  const soundKey = 'liberty-battle-sound';
  const voiceKey = 'liberty-battle-voice';
  const useBuffers = directory.protocol !== 'file:' && AudioContextClass;
  const effects = new Set();
  const buffers = new Map();
  let context;
  let output;
  let voice;
  let effectsReady = Promise.resolve();
  let lastEffectStart = -1;
  let enabled = readPreference(soundKey);
  let voiceEnabled = readPreference(voiceKey);

  function readPreference(key) {
    try { return localStorage.getItem(key) !== 'off'; }
    catch { return true; }
  }

  function savePreference(key, value) {
    try { localStorage.setItem(key, value ? 'on' : 'off'); }
    catch { /* Storage is optional. */ }
  }

  function unlock() {
    if (!enabled || !useBuffers) return;
    try {
      if (!context) {
        context = new AudioContextClass();
        output = context.createDynamicsCompressor();
        output.threshold.value = -9;
        output.knee.value = 9;
        output.ratio.value = 4;
        output.connect(context.destination);
      }
      if (context.state !== 'running') void context.resume().catch(() => {});
    } catch { /* The game can continue without Web Audio. */ }
  }

  function bufferFor(url) {
    if (!buffers.has(url)) {
      const buffer = fetch(url).then(response => {
        if (!response.ok) throw new Error('Sound unavailable');
        return response.arrayBuffer();
      }).then(data => context.decodeAudioData(data)).catch(error => {
        buffers.delete(url);
        throw error;
      });
      buffers.set(url, buffer);
    }
    return buffers.get(url);
  }

  function stopVoice() {
    voice?.stop();
  }

  function stop() {
    stopVoice();
    for (const clip of effects) clip.stop();
    effectsReady = Promise.resolve();
    lastEffectStart = -1;
  }

  function playClip(key, {isVoice = false, delay = 0, fallback} = {}) {
    if (!enabled || document.hidden) return;
    if (navigator.userActivation?.isActive) unlock();
    const gain = isVoice ? .76 : .64;
    const extension = key.endsWith('-selection') ? 'mp3' : 'ogg';
    const url = new URL(`${key}.${extension}`, directory).href;
    let cancelled = false;
    let halt;
    const clip = {stop() {
      cancelled = true;
      halt?.();
      finish();
    }};
    function finish() {
      effects.delete(clip);
      if (voice === clip) voice = null;
    }
    function failed() {
      if (cancelled) return;
      finish();
      if (fallback) playClip(fallback);
    }

    if (isVoice) {
      stopVoice();
      voice = clip;
    } else {
      effects.add(clip);
    }

    if (context) {
      const startsAt = context.currentTime + delay;
      // Decode clips concurrently, but keep fast actions in their game-event order.
      const loaded = bufferFor(url).catch(() => null);
      const ready = isVoice ? loaded : Promise.all([effectsReady, loaded]).then(([, buffer]) => buffer);
      const scheduled = ready.then(buffer => {
        if (cancelled) return;
        if (!buffer) { failed(); return; }
        const source = context.createBufferSource();
        const level = context.createGain();
        source.buffer = buffer;
        level.gain.value = gain;
        source.connect(level).connect(output);
        source.onended = () => {
          source.disconnect();
          level.disconnect();
          finish();
        };
        halt = () => source.stop();
        let time = Math.max(startsAt, context.currentTime);
        if (!isVoice) {
          time = Math.max(time, lastEffectStart + .018);
          lastEffectStart = time;
        }
        source.start(time);
      }).catch(failed);
      if (!isVoice) effectsReady = scheduled;
      return;
    }

    // Local file pages can play media directly even when the browser blocks file fetches.
    const audio = new Audio(url);
    audio.volume = gain;
    audio.onended = finish;
    const start = () => { void audio.play().catch(failed); };
    const timer = delay ? window.setTimeout(start, delay * 1000) : 0;
    halt = () => { window.clearTimeout(timer); audio.pause(); };
    if (!timer) start();
  }

  window.BattleAudio = {
    play: playClip,
    playVoice(key) { if (voiceEnabled) playClip(key, {isVoice: true}); },
    playSkill(id) {
      if (voiceEnabled) playClip(`${id}-mix`, {isVoice: true, fallback: id});
      else playClip(id);
    },
    stop,
    stopVoice,
    get enabled() { return enabled; },
    get voiceEnabled() { return voiceEnabled; },
    setEnabled(value) {
      enabled = Boolean(value);
      if (enabled) unlock();
      else stop();
      savePreference(soundKey, enabled);
    },
    setVoiceEnabled(value) {
      voiceEnabled = Boolean(value);
      if (!voiceEnabled) stopVoice();
      savePreference(voiceKey, voiceEnabled);
    },
  };
  for (const event of ['pointerup', 'keydown', 'click']) {
    document.addEventListener(event, input => { if (input.isTrusted) unlock(); }, true);
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
})();
