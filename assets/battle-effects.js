(function () {
  'use strict';

  const TAU = Math.PI * 2;
  const clamp = value => Math.min(1, Math.max(0, value));
  const step = (time, start, end) => clamp((time - start) / (end - start));
  const ease = value => 1 - (1 - value) ** 3;
  const fade = (time, start, end) => Math.sin(Math.PI * step(time, start, end));
  const lerp = (first, last, amount) => first + (last - first) * amount;
  const between = (first, last, amount) => ({
    x: lerp(first.x, last.x, amount),
    y: lerp(first.y, last.y, amount)
  });
  const noise = index => {
    const value = Math.sin(index * 63.575 + 5.51) * 3749.551;
    return value - Math.floor(value);
  };
  const colors = (accent, core) => ({accent, core});
  const spriteRoot = new URL('battle-particles/', document.currentScript?.src || document.baseURI);
  const spriteImages = Object.fromEntries(['smoke', 'flame'].map(name => {
    const image = new Image();
    image.src = new URL(name + '.png', spriteRoot).href;
    return [name, image];
  }));
  const tintedSprites = new Map();

  function drawSprite(ctx, name, point, size, color, opacity, angle = 0) {
    const original = spriteImages[name];
    if (opacity <= 0 || !original.naturalWidth) return;
    const key = name + color;
    if (!tintedSprites.has(key)) {
      const tint = document.createElement('canvas');
      tint.width = original.naturalWidth;
      tint.height = original.naturalHeight;
      const tintContext = tint.getContext('2d');
      tintContext.drawImage(original, 0, 0);
      tintContext.globalCompositeOperation = 'source-in';
      tintContext.fillStyle = color;
      tintContext.fillRect(0, 0, tint.width, tint.height);
      tintedSprites.set(key, tint);
    }
    const texture = tintedSprites.get(key);
    const width = size * texture.width / texture.height;
    ctx.save();
    ctx.translate(point.x, point.y);
    ctx.rotate(angle);
    ctx.globalAlpha = clamp(opacity);
    ctx.drawImage(texture, -width / 2, -size / 2, width, size);
    ctx.restore();
  }

  function halo(ctx, point, radius, color, opacity) {
    if (opacity <= 0 || radius <= 0) return;
    ctx.globalAlpha = clamp(opacity);
    const gradient = ctx.createRadialGradient(point.x, point.y, 0, point.x, point.y, radius);
    gradient.addColorStop(0, color);
    gradient.addColorStop(1, 'transparent');
    ctx.fillStyle = gradient;
    ctx.fillRect(point.x - radius, point.y - radius, radius * 2, radius * 2);
  }

  function mote(ctx, x, y, radius, color) {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, TAU);
    ctx.fillStyle = color;
    ctx.fill();
  }

  function flight(from, to, progress, bend) {
    return {
      x: lerp(from.x, to.x, progress) + .25 * bend * Math.sin(Math.PI * progress),
      y: lerp(from.y, to.y, progress) - bend * Math.sin(Math.PI * progress)
    };
  }

  function sparks(ctx, origin, progress, color, core, unit, options = {}) {
    if (progress <= 0 || progress >= 1) return;
    const {count = 28, distance = 92, heading = 0, spread = TAU, gravity = 18} = options;
    const outward = ease(progress);
    for (let index = 0; index < count; index++) {
      const radius = (distance * (.35 + noise(index + 4) * .65)) * unit * outward;
      const angle = heading + (noise(index + 60) - .5) * spread;
      const x = origin.x + Math.cos(angle) * radius;
      const y = origin.y + Math.sin(angle) * radius + gravity * progress ** 2 * unit;
      const size = (.8 + noise(index + 132) * 2.4) * unit;
      ctx.globalAlpha = (1 - progress) ** 1.65 * (.55 + noise(index + 104) * .45);
      mote(ctx, x, y, size, index % 4 === 0 ? core : color);
    }
  }

  function paper(ctx, point, scale, angle, color, width = 28, height = 39) {
    ctx.save();
    ctx.translate(point.x, point.y);
    ctx.rotate(angle);
    ctx.scale(scale, scale);
    ctx.fillStyle = '#917455';
    ctx.beginPath();
    ctx.roundRect(-width / 2, -height / 2, width, height, 2.5);
    ctx.fill();
    mote(ctx, 0, 2, width * .20, color);
    ctx.restore();
  }

  function river(ctx, {to, unit, time, accent, core}) {
    const impact = step(time, .65, 1);
    drawSprite(ctx, 'smoke', {x: to.x + 11 * unit, y:to.y + 16 * unit}, (68 + 119 * impact) * unit, accent, fade(time, .57, .99) * .4, impact * 1.3);
    sparks(ctx, to, impact, accent, core, unit, {distance: 104});
  }

  function discharge(ctx, {from, to, unit, time, accent, core}) {
    const glow = fade(time, .47, .84);
    halo(ctx, from, 64 * unit, accent, .5 * fade(time, .11, .58));
    const impact = step(time, .56, .97);
    halo(ctx, to, 93 * unit, accent, .7 * glow);
    sparks(ctx, to, impact, accent, core, unit, {distance: 110});
  }

  function quill(ctx, {to, unit, time, accent, core}) {
    const page = ease(step(time, .51, .84));
    ctx.globalAlpha = fade(time, .49, 1);
    paper(ctx, {x: to.x - 11 * unit, y: to.y + 19 * (1 - page) * unit}, (1 + .5 * page) * unit, -.17, accent);
    paper(ctx, {x: to.x + 13 * unit, y: to.y - 15 * page * unit}, (1 + .55 * page) * unit, .14, core);
    sparks(ctx, to, step(time, .68, 1), accent, core, unit, {count: 20, gravity: -45});
  }

  function duel(ctx, {from, to, unit, time, accent, core}) {
    const meet = between(from, to, .72);
    const impact = step(time, .59, .95);
    halo(ctx, meet, 85 * unit, core, fade(time, .57, .76) * .72);
    sparks(ctx, meet, impact, accent, core, unit, {count: 46, distance: 149, gravity: 82});
  }

  function pamphlet(ctx, {to, unit, time, accent, core}) {
    for (let index = 0; index < 7; index++) {
      const progress = ease(step(time, .21 + index * .035, .78));
      const opacity = fade(time, .19 + index * .035, 1);
      const angle = (index - 3) * .42;
      const point = {x: to.x + Math.sin(angle) * 115 * progress * unit, y: to.y - Math.cos(angle) * 89 * progress * unit};
      ctx.globalAlpha = opacity;
      paper(ctx, point, (.55 + .62 * progress) * unit, angle + (1 - progress) * 1.2, index % 2 ? core : accent, 33, 45);
    }
    halo(ctx, to, 72 * unit, core, fade(time, .21, .88) * .63);
    sparks(ctx, to, step(time, .50, 1), accent, core, unit, {count: 30, distance: 103, heading: -Math.PI / 2, spread: 2.8, gravity: -32});
  }

  function fire(ctx, {from, to, unit, time, accent, core}) {
    const windup = fade(time, .12, .53);
    halo(ctx, from, 95 * unit, accent, windup * .82);
    sparks(ctx, from, step(time, .14, .67), accent, core, unit, {heading: -Math.PI / 2, spread: 1.9, distance: 114, gravity: -40});
    const impact = step(time, .66, 1);
    drawSprite(ctx, 'flame', to, (57 + 64 * impact) * unit, accent, fade(time, .56, .94) * .76, impact * .38);
    drawSprite(ctx, 'smoke', to, (74 + 100 * impact) * unit, '#9e7568', fade(time, .52, .99) * .45, -impact);
    halo(ctx, to, (38 + 61 * impact) * unit, accent, .8 * fade(time, .61, .91));
    sparks(ctx, to, impact, accent, core, unit, {heading: -Math.PI / 2, spread: 3.8, count: 52, distance: 137, gravity: -50});
  }

  function lantern(ctx, {from, to, unit, time, accent, core}) {
    const shine = fade(time, .20, .89);
    halo(ctx, from, 62 * unit, core, shine * .7);
    halo(ctx, to, 68 * unit, accent, fade(time, .50, .95) * .68);
    sparks(ctx, to, step(time, .55, 1), accent, core, unit, {count: 31, gravity: -25});
  }

  function fleet(ctx, {from, to, unit, time, accent, core}) {
    const advance = ease(step(time, .25, .76));
    for (let index = 0; index < 4; index++) {
      const bend = (index - 1.5) * 35 * unit;
      const opacity = fade(time, .19 + index * .035, .94);
      const accentColor = index % 2 ? accent : '#8cbef4';
      const boat = flight(from, to, advance, bend);
      ctx.globalAlpha = opacity;
      paper(ctx, boat, (.5 + index * .05) * unit, (index - 1.5) * .24, accentColor, 27, 35);
    }
    const sealTime = step(time, .62, 1);
    sparks(ctx, to, sealTime, accent, core, unit, {count: 24, distance: 98});
  }

  function rejection(ctx, {to, unit, time, accent, core}) {
    const settle = step(time, .54, 1);
    const opacity = fade(time, .20, .97);
    halo(ctx, to, 77 * unit, accent, opacity * .57);
    ctx.globalAlpha = opacity * .80;
    mote(ctx, to.x, to.y, (12 + 4 * ease(settle)) * unit, '#903f52');
    sparks(ctx, to, settle, accent, core, unit, {count: 35, distance: 113, gravity: 50});
  }

  function turncoat(ctx, {from, to, unit, time, accent, core}) {
    const retreat = step(time, .34, .77);
    const progress = retreat ** 1.55;
    const opacity = fade(time, .25, .91);
    const stolen = flight(to, from, progress, 72 * unit);
    drawSprite(ctx, 'smoke', stolen, (82 + 25 * progress) * unit, accent, opacity * .38, progress);
    ctx.globalAlpha = opacity;
    paper(ctx, stolen, (1.10 - .28 * progress) * unit, -progress * 1.2, core, 27, 37);
    halo(ctx, to, 56 * unit, accent, fade(time, .13, .51) * .7);
    sparks(ctx, from, step(time, .68, 1), accent, core, unit, {count: 28, distance: 97, gravity: -42});
  }

  function treasury(ctx, {from, to, unit, time, accent, core}) {
    halo(ctx, from, 65 * unit, accent, fade(time, .15, .58) * .57);
    for (let index = 0; index < 20; index++) {
      const launch = .24 + noise(index + 3) * .23;
      const transfer = step(time, launch, launch + .32);
      const point = flight(from, to, transfer, (26 + noise(index + 29) * 84) * unit);
      point.x += (noise(index + 78) - .5) * 37 * unit;
      const radius = (3 + noise(index + 23) * 3) * unit;
      ctx.globalAlpha = fade(time, launch, launch + .37);
      mote(ctx, point.x, point.y, radius, accent);
      mote(ctx, point.x - radius * .14, point.y - radius * .14, radius * .58, core);
    }
    const gleam = fade(time, .56, 1);
    halo(ctx, to, 81 * unit, core, gleam * .63);
    sparks(ctx, to, step(time, .64, 1), accent, core, unit, {heading: -Math.PI / 2, spread: 2.7, distance: 111, gravity: -48});
  }

  const themes = {
    washington: {...colors('#87dafa', '#dbf7ff'), draw:river, impact:.67},
    franklin: {...colors('#9d9bff', '#efeaff'), draw:discharge, impact:.57},
    jefferson: {...colors('#e5b879', '#fff0bd'), draw:quill, impact:.68},
    hamilton: {...colors('#f0808f', '#fff4e7'), draw:duel, impact:.60},
    paine: {...colors('#eeb966', '#ffebad'), draw:pamphlet, impact:.51},
    henry: {...colors('#ff754c', '#fff2a9'), draw:fire, impact:.67},
    revere: {...colors('#ffbd62', '#fff4bc'), draw:lantern, impact:.56},
    lafayette: {...colors('#8de9ce', '#ecfff9'), draw:fleet, impact:.64},
    george: {...colors('#ed819b', '#fff0e9'), draw:rejection, impact:.59},
    arnold: {...colors('#c096ff', '#f4dafd'), draw:turncoat, impact:.70},
    louis: {...colors('#ffc467', '#fff6ca'), draw:treasury, impact:.64}
  };

  function makeElement(className, parent, tag = 'div') {
    const element = document.createElement(tag);
    element.className = className;
    parent.append(element);
    return element;
  }

  function makeCard({character, characterName, title, subtitle, portraitUrl, motif}, parent) {
    const card = makeElement('battle-effect-card', parent);
    const ornament = makeElement('battle-effect-sign', card);
    ornament.innerHTML = motif || '';

    const portrait = makeElement('battle-effect-portrait', card);
    const fallback = makeElement('battle-effect-sign', portrait);
    fallback.innerHTML = motif || '';

    if (portraitUrl) {
      const image = makeElement('', portrait, 'img');
      image.alt = '';
      image.draggable = false;
      image.addEventListener('error', () => { image.hidden = true; }, {once:true});
      image.src = portraitUrl;
    }

    const copy = makeElement('battle-effect-copy', card);
    makeElement('battle-effect-name', copy, 'span').textContent = characterName || character.name;
    makeElement('battle-effect-title', copy, 'strong').textContent = title;
    if (subtitle) makeElement('battle-effect-subtitle', copy, 'span').textContent = subtitle;
    return {card, portrait, copy};
  }

  function drawFrame(ctx, palette, layout, time) {
    const {width, height, scale, from, to, unit} = layout;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.globalCompositeOperation = 'screen';
    const ambience = fade(time, 0, .97);
    const middle = {x: width / 2, y: height / 2};
    halo(ctx, middle, Math.min(width * .53, 420), palette.accent, ambience * .17);
    const stageSmoke = {x: from.x * .61 + middle.x * .39, y: middle.y + 49 * unit};
    drawSprite(ctx, 'smoke', stageSmoke, Math.min(width, height) * (.62 + .55 * time), palette.accent, ambience * .18, time * .56);

    for (let index = 0; index < 32; index++) {
      const at = {
        x: width * noise(index + 11) + time * (13 + noise(index + 88) * 22),
        y: height * noise(index + 70) - time * noise(index + 126) * 33
      };
      ctx.globalAlpha = ambience * noise(index + 39) * .55;
      ctx.fillStyle = index % 5 ? palette.accent : palette.core;
      ctx.fillRect(at.x, at.y, 1.1 + noise(index + 4) * 1.6, 1.1 + noise(index + 4) * 1.6);
    }

    palette.draw(ctx, {from, to, unit, time, accent:palette.accent, core:palette.core});
    const origin = palette.draw === turncoat ? from : to;
    const flaring = step(time, palette.impact - .025, palette.impact + .16);
    halo(ctx, origin, (22 + 42 * flaring) * unit, palette.accent, fade(time, palette.impact - .025, palette.impact + .16) * .55);
  }

  function positionMark(mark, seat, tableRect) {
    const area = seat.getBoundingClientRect();
    mark.style.setProperty('--effect-x', area.left - tableRect.left + 'px');
    mark.style.setProperty('--effect-y', area.top - tableRect.top + 'px');
    mark.style.setProperty('--effect-w', area.width + 'px');
    mark.style.setProperty('--effect-h', area.height + 'px');
    return {
      x: area.left - tableRect.left + Math.min(area.width * .23, 62),
      y: area.top - tableRect.top + area.height * .5
    };
  }

  function animateCard({card, portrait, copy}, ms) {
    const eased = 'cubic-bezier(.2,.78,.20,1)';
    const motion = {duration: ms, fill:'both'};
    return [
      card.animate([
        {offset:0, opacity:0, transform:'translateX(-54px) scaleX(.94)', easing:eased},
        {offset:.19, opacity:1, transform:'translateX(0) scaleX(1)'},
        {offset:.71, opacity:1, transform:'translateX(0) scaleX(1)', easing:'ease-in'},
        {offset:.90, opacity:0, transform:'translateX(17px) scaleX(1.015)'},
        {offset:1, opacity:0, transform:'translateX(17px) scaleX(1.015)'}
      ], motion),
      portrait.animate([
        {offset:0, transform:'translateX(-13px) scale(1.21)', easing:eased},
        {offset:.34, transform:'translateX(0) scale(1)'},
        {offset:1, transform:'translateX(1px) scale(1.035)'}
      ], motion),
      copy.animate([
        {offset:0, opacity:0, transform:'translateX(14px)', easing:eased},
        {offset:.25, opacity:1, transform:'translateX(0)'},
        {offset:1, opacity:1, transform:'translateX(0)'}
      ], motion)
    ];
  }

  const active = new WeakMap();
  const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)');
  const durationFor = speed => Math.round(1050 + Math.min(1300, Math.max(80, Number(speed) || 650)) * .39);

  function impactDelay(characterId, speed) {
    const palette = themes[characterId] || themes.paine;
    return reducedMotion().matches ? 98 : Math.round(palette.impact * durationFor(speed));
  }

  function feedback(seat, {type, text, duration = 860}) {
    if (!seat?.isConnected || !text) return;
    seat.querySelector('.battle-feedback')?.remove();
    const indicator = makeElement('battle-feedback', seat, 'span');
    indicator.dataset.type = type;
    indicator.textContent = text;
    indicator.setAttribute('aria-hidden', 'true');
    indicator.style.animationDelay = `${duration - 860}ms`;
    setTimeout(() => indicator.remove(), duration);
  }

  function play(options) {
    const {table, character, source, target = source, speed} = options;
    if (!table?.isConnected || !source?.isConnected || !target?.isConnected) return Promise.resolve();
    active.get(table)?.();

    const palette = themes[character.id] || themes.paine;
    const duration = durationFor(speed);
    const still = reducedMotion();
    const layer = makeElement('battle-effect', table);
    layer.style.setProperty('--effect-accent', palette.accent);
    layer.dataset.character = character.id;
    layer.setAttribute('aria-hidden', 'true');

    const canvas = makeElement('battle-effect-canvas', layer, 'canvas');
    const ctx = canvas.getContext('2d');
    const sourceMark = makeElement('battle-effect-mark', layer);
    const targetMark = target === source ? sourceMark : makeElement('battle-effect-mark', layer);
    if (targetMark !== sourceMark) targetMark.dataset.target = '';
    const card = makeCard(options, layer);
    const animations = [];
    let layout;
    let frame;
    let expiry;

    function resize() {
      const bounds = layer.getBoundingClientRect();
      const {width, height} = bounds;
      const scale = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.ceil(width * scale);
      canvas.height = Math.ceil(height * scale);
      layout = {
        width, height, scale,
        unit: Math.min(1.3, Math.max(.61, width / 680)),
        from: positionMark(sourceMark, source, bounds),
        to: positionMark(targetMark, target, bounds)
      };
    }

    return new Promise(resolve => {
      const observer = new MutationObserver(() => {
        if (!layer.isConnected || !source.isConnected || !target.isConnected) cleanup();
      });
      const size = new ResizeObserver(resize);
      const started = performance.now();

      function cleanup() {
        cancelAnimationFrame(frame);
        clearTimeout(expiry);
        observer.disconnect();
        size.disconnect();
        still.removeEventListener('change', preferenceChanged);
        animations.forEach(animation => animation.cancel());
        layer.remove();
        if (active.get(table) === cleanup) active.delete(table);
        resolve();
      }

      function showStatic() {
        cancelAnimationFrame(frame);
        clearTimeout(expiry);
        animations.forEach(animation => animation.cancel());
        canvas.hidden = true;
        layer.style.opacity = '1';
        sourceMark.style.opacity = '1';
        targetMark.style.opacity = '1';
        layer.dataset.still = '';
        expiry = setTimeout(cleanup, 540);
      }

      function preferenceChanged(event) {
        if (event.matches) showStatic();
      }

      function tick(timestamp) {
        if (!layer.isConnected || timestamp - started >= duration) {
          cleanup();
          return;
        }
        const time = clamp((timestamp - started) / duration);
        layer.style.opacity = Math.min(step(time, 0, .12), 1 - step(time, .75, 1));
        sourceMark.style.opacity = Math.min(step(time, .08, .2), 1 - step(time, .57, .9));
        targetMark.style.opacity = targetMark === sourceMark ? sourceMark.style.opacity :
          Math.min(step(time, .42, .58), 1 - step(time, .83, 1));
        drawFrame(ctx, palette, layout, time);
        frame = requestAnimationFrame(tick);
      }

      active.set(table, cleanup);
      observer.observe(table.closest('main') || document.body, {subtree:true, childList:true});
      size.observe(table);
      still.addEventListener('change', preferenceChanged);
      resize();

      if (still.matches || !ctx || typeof card.card.animate !== 'function') {
        showStatic();
      } else {
        layer.style.opacity = '0';
        animations.push(...animateCard(card, duration));
        frame = requestAnimationFrame(tick);
        expiry = setTimeout(cleanup, duration + 90);
      }
    });
  }

  window.BattleEffects = {play, impactDelay, feedback};
})();
