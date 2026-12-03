(() => {
  const preferenceKey = 'liberty-battle-sound';
  const assetBase = new URL('battle-audio/', document.currentScript.src);
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  const samples = [
    'river-creak', 'book-open', 'paper-turn', 'metal-draw', 'wood-hit',
    'saddle-step', 'cloth', 'latch', 'coins', 'metal-block', 'card-set',
    'card-slide', 'card-fan',
  ];

  // Sample cues use [file, volume, rate, offset]. Tone and noise cues model the sound around the foley.
  const cues = {
    washington: {
      entry: ['river-creak', .16, .79, 0], hit: ['wood-hit', .15, .88, .20],
      sweep: [460, 1750, .60, .12, .04], notes: [[93, 46, .42, .23, .20]],
    },
    franklin: {
      hit: ['latch', .19, 1.28, .15], sweep: [670, 2950, .28, .23, .10],
      notes: [[154, 46, .38, .25, .17], [703, 290, .085, .11, .14]],
    },
    jefferson: {
      entry: ['paper-turn', .20, 1.06, .05], hit: ['card-set', .13, 1.13, .22],
      notes: [[262, 262, .20, .11, .18], [392, 392, .23, .09, .20], [523, 523, .25, .08, .25]],
    },
    hamilton: {
      entry: ['metal-draw', .22, 1.03, 0], hit: ['wood-hit', .24, 1.25, .26],
      sweep: [1520, 820, .19, .20, .24], notes: [[152, 56, .26, .24, .26]],
    },
    paine: {
      entry: ['book-open', .22, 1.12, .02], hit: ['paper-turn', .17, 1.18, .22],
      notes: [[232, 121, .19, .12, .22], [349, 349, .19, .075, .27]],
    },
    henry: {
      entry: ['cloth', .15, .85, .01], hit: ['wood-hit', .18, .76, .20],
      sweep: [325, 1650, .48, .19, .04], notes: [[135, 49, .37, .26, .20]],
    },
    revere: {
      entry: ['saddle-step', .23, .90, .01], hit: ['saddle-step', .21, 1.09, .21],
      notes: [[121, 53, .10, .16, .08], [136, 60, .11, .15, .14], [466, 440, .31, .09, .21]],
    },
    lafayette: {
      entry: ['cloth', .12, 1.03, .03], hit: ['card-fan', .21, 1.15, .21],
      sweep: [1110, 2100, .32, .10, .04], notes: [[196, 196, .31, .12, .16], [294, 294, .34, .10, .20], [370, 370, .28, .075, .24]],
    },
    george: {
      entry: ['metal-draw', .11, .76, .03], hit: ['latch', .28, .87, .19],
      notes: [[188, 88, .33, .21, .19], [131, 79, .33, .09, .26]],
    },
    arnold: {
      entry: ['card-slide', .23, 1.02, .04], hit: ['card-set', .15, .91, .19],
      sweep: [1790, 440, .30, .12, .08], notes: [[272, 102, .28, .11, .16]],
    },
    louis: {
      entry: ['latch', .13, .76, .01], hit: ['coins', .27, 1.01, .19],
      notes: [[220, 220, .32, .12, .15], [330, 330, .28, .09, .20], [440, 440, .24, .07, .24]],
    },
    'table-river': {entry: ['river-creak', .22, .91, 0], sweep: [680, 1290, .20, .065, 0]},
    'table-key': {entry: ['latch', .14, 1.38, 0], notes: [[920, 560, .08, .05, 0]]},
    'table-ink': {entry: ['paper-turn', .17, 1.13, 0]},
    'table-duel': {entry: ['card-set', .20, .90, 0]},
    'table-print': {entry: ['wood-hit', .10, .82, 0]},
    'table-oath': {entry: ['wood-hit', .13, .82, 0]},
    'table-hooves': {entry: ['saddle-step', .15, .94, 0], hit: ['saddle-step', .13, 1.1, .105]},
    'table-ribbon': {entry: ['cloth', .18, 1.08, 0]},
    'table-seal': {entry: ['wood-hit', .12, .86, 0], notes: [[96, 73, .095, .055, 0]]},
    'table-slide': {entry: ['card-slide', .18, 1.05, 0]},
    'table-sacrifice': {entry: ['metal-block', .23, .74, 0], notes: [[165, 74, .42, .16, 0]]},
    'table-paper': {entry: ['card-set', .10, 1.23, 0]},
    'table-block': {entry: ['wood-hit', .20, .94, 0], notes: [[139, 105, .09, .075, 0]]},
    hit: {entry: ['wood-hit', .16, 1.12, 0], notes: [[128, 48, .19, .25, 0]]},
    block: {entry: ['metal-block', .17, 1.17, 0], notes: [[554, 338, .16, .09, 0]]},
    heal: {notes: [[349, 349, .18, .12, 0], [466, 466, .20, .09, .045], [622, 622, .23, .07, .09]]},
    card: {entry: ['card-set', .12, 1.11, 0], sweep: [1900, 850, .10, .035, 0]},
    turn: {entry: ['card-slide', .11, 1.08, 0], notes: [[294, 294, .17, .065, .04], [392, 392, .17, .045, .09]]},
    victory: {entry: ['coins', .11, .90, .22], notes: [[262, 262, .30, .13, 0], [330, 330, .33, .12, .08], [392, 392, .40, .11, .18], [523, 523, .45, .09, .29]]},
    defeat: {notes: [[220, 207, .28, .14, 0], [175, 164, .36, .12, .11], [131, 123, .45, .14, .24]]},
    draw: {notes: [[247, 247, .30, .12, 0], [294, 294, .34, .10, .13]]},
  };

  const sampleBuffers = new Map();
  const playing = new Set();
  let context;
  let master;
  let noiseBuffer;
  let pendingResume;
  let enabled = true;
  let generation = 0;
  try { enabled = localStorage.getItem(preferenceKey) !== 'off'; } catch { /* Storage is optional. */ }

  function initialize() {
    context = new AudioContextClass();
    master = context.createGain();
    master.gain.value = .52;
    master.connect(context.destination);

    noiseBuffer = context.createBuffer(1, Math.ceil(context.sampleRate * .72), context.sampleRate);
    const noise = noiseBuffer.getChannelData(0);
    let seed = 3922605;
    for (let index = 0; index < noise.length; index++) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      noise[index] = seed / 2147483648 - 1;
    }

    // File URLs may disallow fetch. The synthesized cues are available there as well.
    if (assetBase.protocol === 'file:') return;
    for (const name of samples) {
      fetch(new URL(`${name}.ogg`, assetBase))
        .then(response => response.ok ? response.arrayBuffer() : null)
        .then(data => data ? context.decodeAudioData(data) : null)
        .then(buffer => { if (buffer) sampleBuffers.set(name, buffer); })
        .catch(() => {});
    }
  }

  function prepareAudio() {
    if (!enabled || !AudioContextClass) return;
    try {
      if (!context) initialize();
      if (context.state !== 'running' && !pendingResume) {
        pendingResume = context.resume().catch(() => {}).finally(() => { pendingResume = null; });
      }
    } catch { /* A browser without available audio can still play the game. */ }
  }

  function unlock(event) {
    if (event.isTrusted) prepareAudio();
  }

  function start(node, gain, at, duration, filter) {
    const nodes = filter ? [node, filter, gain] : [node, gain];
    for (let index = 0; index < nodes.length - 1; index++) nodes[index].connect(nodes[index + 1]);
    gain.connect(master);
    playing.add(node);
    node.onended = () => {
      for (const connected of nodes) connected.disconnect();
      playing.delete(node);
    };
    node.start(at);
    node.stop(at + duration);
  }

  function envelope(gain, at, duration, volume, attack = .012) {
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(volume, at + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + duration);
  }

  function playSample([name, volume, rate, offset], time) {
    const buffer = sampleBuffers.get(name);
    if (!buffer) return;
    const sample = context.createBufferSource();
    sample.buffer = buffer;
    sample.playbackRate.value = rate;
    const gain = context.createGain();
    gain.gain.value = volume;
    start(sample, gain, time + offset, buffer.duration / rate);
  }

  function playTone([fromHz, toHz, duration, volume, offset], time) {
    const at = time + offset;
    const tone = context.createOscillator();
    tone.type = fromHz < 210 ? 'triangle' : 'sine';
    tone.frequency.setValueAtTime(fromHz, at);
    tone.frequency.exponentialRampToValueAtTime(toHz, at + duration * .85);
    const gain = context.createGain();
    envelope(gain, at, duration, volume);
    start(tone, gain, at, duration);
  }

  function playSweep([fromHz, toHz, duration, volume, offset], time) {
    const at = time + offset;
    const source = context.createBufferSource();
    source.buffer = noiseBuffer;
    const filter = context.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = .72;
    filter.frequency.setValueAtTime(fromHz, at);
    filter.frequency.exponentialRampToValueAtTime(toHz, at + duration * .75);
    const gain = context.createGain();
    envelope(gain, at, duration, volume, Math.min(.09, duration * .40));
    start(source, gain, at, duration, filter);
  }

  function play(key, {impactDelay} = {}) {
    if (!enabled || !context || !Object.hasOwn(cues, key)) return;
    const cue = cues[key];
    const epoch = generation;
    const schedule = () => {
      if (context.state !== 'running' || epoch !== generation) return;
      const now = context.currentTime + .006;
      const shift = cue.hit && Number.isFinite(impactDelay)
        ? Math.max(0, Math.min(1.6, impactDelay / 1000)) - cue.hit[3] : 0;

      if (cue.entry) playSample(cue.entry, now);
      if (cue.hit) playSample(cue.hit, now + shift);
      if (cue.sweep) playSweep(cue.sweep, now);
      for (const tone of cue.notes || []) {
        const time = cue.hit && tone[4] >= cue.hit[3] ? Math.max(now - tone[4], now + shift) : now;
        playTone(tone, time);
      }
    };
    if (pendingResume) void pendingResume.then(schedule).catch(() => {});
    else schedule();
  }

  function stop() {
    generation++;
    for (const node of playing) node.stop();
  }

  window.BattleAudio = {
    play,
    stop,
    get enabled() { return enabled; },
    setEnabled(value) {
      enabled = Boolean(value);
      if (!enabled) stop();
      else if (navigator.userActivation?.isActive) prepareAudio();
      try { localStorage.setItem(preferenceKey, enabled ? 'on' : 'off'); } catch { /* Storage is optional. */ }
    },
  };
  window.addEventListener('pointerup', unlock, true);
  window.addEventListener('keydown', unlock, true);
  window.addEventListener('click', unlock, true);
})();
