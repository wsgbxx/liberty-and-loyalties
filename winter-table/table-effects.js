(function () {
  'use strict';

  const TAU = Math.PI * 2;
  const ink = '#302b29';
  const paperLight = '#f2dcb2';
  const paperDeep = '#b58b60';
  const redWax = '#7a3930';
  const brass = '#a47843';
  const clamp = value => Math.max(0, Math.min(1, value));
  const phase = (time, first, last) => clamp((time - first) / (last - first));
  const easeOut = amount => 1 - (1 - amount) ** 3;
  const fade = (time, first, full, hold, last) =>
    phase(time, first, full) * (1 - phase(time, hold, last));
  const noise = index => {
    const value = Math.sin(31.7 * index + .94) * 35671.95;
    return value - Math.floor(value);
  };

  const engravings = new Map();

  function engraving(ctx, definition, fill, edge, width = 1) {
    if (!engravings.has(definition)) engravings.set(definition, new Path2D(definition));
    const shape = engravings.get(definition);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill(shape);
    }
    if (edge) {
      ctx.strokeStyle = edge;
      ctx.lineWidth = width;
      ctx.stroke(shape);
    }
  }

  function ellipse(ctx, x, y, rx, ry, color) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, TAU);
    ctx.fillStyle = color;
    ctx.fill();
  }

  function rectangle(ctx, x, y, width, height, radius, fill, edge) {
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, radius);
    ctx.fillStyle = fill;
    ctx.fill();
    if (edge) {
      ctx.strokeStyle = edge;
      ctx.lineWidth = .85;
      ctx.stroke();
    }
  }

  function paper(ctx, width, height, draw, {shadow = true, color} = {}) {
    if (shadow) {
      ctx.shadowColor = '#100b09bd';
      ctx.shadowOffsetY = 4;
      ctx.shadowBlur = 8;
      rectangle(ctx, -width / 2, -height / 2, width, height, 2, paperDeep);
      ctx.shadowColor = 'transparent';
    }
    const surface = ctx.createLinearGradient(-width / 2, -height / 2, width / 2, height / 2);
    surface.addColorStop(0, color || paperLight);
    surface.addColorStop(1, color ? '#b9976f' : '#c6a478');
    rectangle(ctx, -width / 2, -height / 2, width, height, 2, surface, '#735139');
    const grain = Math.round(width + height);
    for (let seed = 0; seed < grain; seed++) {
      ctx.fillStyle = seed % 4 ? '#5535201c' : '#ffefc657';
      ctx.fillRect(
        (noise(seed + 44) - .5) * (width - 2),
        (noise(seed + 140) - .5) * (height - 2),
        .5 + noise(seed + 70) * 2.5,
        seed % 2 ? .48 : 1.25
      );
    }
    if (draw) draw();
  }

  const WATER_INK = '#333b3e';
  const WATER_PALE = '#777469';

  function boat(ctx, rowing) {
    engraving(ctx, 'M-49 9 Q-19 8 -2 6 L30 1 45-5 50-10 48 6 35 17 20 21-24 24-43 18Z',
      '#363635', '#504436');
    engraving(ctx, 'M-45 11 Q-1 18 45 0 M-39 15 Q2 21 38 8 M-26 20 Q12 22 31 14',
      null, '#ac9170', .95);
    engraving(ctx, 'M-37 9 L-33 1 -33-5 -37-9 -34-13 -26-15 -20-10 -24-8 -24-2 -18 5-20 10Z',
      '#514638', WATER_INK);
    engraving(ctx, 'M-28 8 L-23 1 -17-5 -15-2 -19 5 -15 8 2 8 1 1 -5-5 -12-7 -14-11 -21-10 -23-4 -18 4Z',
      '#494439', WATER_INK);
    engraving(ctx, 'M-2 8 L0 1 -1-5 -6-9 -7-16 -12-19 -8-23 -1-23 5-18 4-14 13-9 19 4 17 9Z',
      '#544e47', WATER_INK);
    engraving(ctx, 'M2 2 L8-5 17-1 25-4 27-1 17 5 10 1 M-6 6 -1-3', null, '#b59a76', 1);
    engraving(ctx, 'M14 8 L20 2 18-3 19-14 18-19 10-22 13-28 19-27 21-34 26-35 31-32 30-26 37-26 32-22 32-17 36-9 35-6 40-1Z',
      '#393c3d', WATER_INK);
    engraving(ctx, 'M22-20 27-18 31-19 M24-16 Q21-6 27 3 M30-15 33-8 35-7 M28-12 28 2',
      null, '#ab947c', 1);
    engraving(ctx, 'M21-34 25-37 33-34 27-31 18-29 13-30Z',
      WATER_INK, '#baaa8a', .8);
    engraving(ctx, 'M-42 8 L-48-12 -54-25 M-53-24 Q-45-28-34-21 L-38-10 Q-48-16-50-13Z',
      '#75463b', '#4e4336', 1);
    engraving(ctx, 'M-53-23 Q-43-23-36-19 M-51-18 Q-44-18-37-15', null, '#b69a7b', .85);
    ctx.save();
    ctx.translate(-9, 1);
    ctx.rotate(-.19 + rowing * .27);
    engraving(ctx, 'M6-3 -28 26 -38 31 -39 27 -32 23 4-4Z', '#997650', '#302b29');
    ctx.restore();
    ctx.save();
    ctx.translate(29, -2);
    ctx.rotate(-rowing * .21);
    engraving(ctx, 'M3-1 -7 21 -12 25 -14 22 -9 18 2-2Z', '#aa855a', '#302b29');
    ctx.restore();
  }

  function water(ctx, time, row, color, width, intensity = 1) {
    ctx.save();
    ctx.globalAlpha *= intensity;
    ctx.strokeStyle = color;
    ctx.lineWidth = row > 7 ? 1.26 : .76;
    ctx.beginPath();
    for (let index = 0; index < 11; index++) {
      const x = -112 + index * 23 + noise(index + row * 19) * 9;
      const y = -11 + row * 5 + noise(index + row * 9) * 4;
      const pull = (row > 7 ? 15 : 5) * time;
      const crest = (2 + noise(index + 26) * 2.7) * (row / 12 + .37);
      const length = (6 + noise(index + row * 7) * 25) * width;
      ctx.moveTo(x + pull, y);
      ctx.quadraticCurveTo(x + length * .46 + pull, y - crest, x + length + pull, y + crest * .2);
    }
    ctx.stroke();
    ctx.restore();
  }

  function delaware(ctx, time) {
    const across = easeOut(phase(time, .12, .74));
    const rowing = Math.sin(across * Math.PI * 2.3);
    ctx.save();
    ctx.beginPath();
    ctx.rect(-100, -55, 200, 110);
    ctx.clip();
    paper(ctx, 200, 110, null, {shadow:false, color:'#e5cfaa'});
    engraving(ctx, 'M-105-23 -89-23 -58-29 -42-27 -12-36 7-32 20-31 49-29 65-24 83-25 104-20 105-10 -105-10Z',
      '#8c8a7d71', null);
    engraving(ctx, 'M-101-18 Q-80-23-61-24 Q-40-25-18-23 T19-19 Q39-24 60-21 T99-15',
      null, '#53564e', 1.05);
    for (let index = 0; index < 31; index++) {
      const x = -102 + index * 6.55;
      const tall = 2.8 + noise(index + 108) ** 3 * 9;
      const y = -17 - Math.sin(index / 5 + .45) * 5;
      ctx.strokeStyle = index % 4 ? '#53564e9c' : '#6c665f';
      ctx.lineWidth = index % 5 ? .69 : 1.25;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + 1.3, y - tall * .52, x + (index % 3 - 1) * 2, y - tall);
      ctx.stroke();
    }
    engraving(ctx, 'M-100-8 Q-89-14-72-11 L-53-9 -44-6 -69-5 -84-1 -100-3Z M36-10 53-13 70-10 98-12 98-6 71-7 57-5Z',
      '#78776b', null);
    for (let row = 0; row < 10; row++) water(ctx, across, row, row % 3 ? WATER_PALE : WATER_INK, .85, .68);
    engraving(ctx, 'M-80 21 -61 17 -36 19 -30 25 -48 26 -54 29 -76 27Z M58 17 83 12 95 16 96 21 75 25Z',
      '#eeddb9', '#9d927c', .8);
    ctx.save();
    ctx.translate(-38 + across * 61, 5 + Math.sin(across * Math.PI) * 6);
    ctx.rotate(-.075 + across * .05);
    ctx.scale(.99, .99);
    ellipse(ctx, -5, 21, 51, 5, '#8173604f');
    boat(ctx, rowing);
    ctx.restore();
    const nearShore = easeOut(phase(time, .40, .86));
    engraving(ctx, 'M-100 42 -87 38 -76 38 -65 32 -52 32 -43 29 -34 34 -10 39 1 47 16 49 36 54 -100 55Z M63 48 74 42 93 42 100 34 100 55 52 55Z',
      '#7f7670', '#504a43');
    for (let row = 9; row < 13; row++) water(ctx, nearShore, row, row % 2 ? WATER_PALE : '#594f41', .7, .84);
    ctx.strokeStyle = '#6b5344';
    ctx.lineWidth = .9;
    ctx.strokeRect(-97, -52, 194, 104);
    ctx.strokeStyle = '#754f365c';
    ctx.strokeRect(-94, -49, 188, 98);
    ctx.restore();
  }

  function frameDelaware(ctx, width, height, time, center) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(-width / 2, -height / 2, width, height);
    ctx.clip();
    ctx.scale(Math.max(width / 200, height / 110), height / 110);
    ctx.translate(-center, 0);
    delaware(ctx, time);
    ctx.restore();
  }

  function paperLines(ctx, firstY, lastY, extent) {
    ctx.strokeStyle = '#5243339c';
    ctx.lineWidth = .73;
    ctx.beginPath();
    for (let y = firstY; y < lastY; y += 5) {
      ctx.moveTo(-extent, y);
      ctx.lineTo(extent - noise(y + 150) * 9, y);
    }
    ctx.stroke();
  }

  function cancellationSeal(ctx, color = redWax, royal = true) {
    engraving(ctx, 'M-24-8 Q-26-15-16-18 Q-11-26-1-23 Q10-26 14-20 Q23-20 24-9 Q30-4 24 5 Q27 14 16 17 Q15 25 5 23 Q-4 27-11 22 Q-20 24-22 14 Q-30 10-25 2Z',
      '#472a24', null);
    ctx.save();
    ctx.translate(0, -2.4);
    engraving(ctx, 'M-24-8 Q-26-15-16-18 Q-11-26-1-23 Q10-26 14-20 Q23-20 24-9 Q30-4 24 5 Q27 14 16 17 Q15 25 5 23 Q-4 27-11 22 Q-20 24-22 14 Q-30 10-25 2Z',
      color, '#b77d59');
    ellipse(ctx, 0, 0, 18.5, 18.5, '#60342b');
    ellipse(ctx, 0, -1, 16.8, 16.8, color);
    if (royal) {
      engraving(ctx, 'M-11 5 -13-7 -6-3 0-11 6-3 13-7 11 5Z M-9 8 9 8 M-12-8-12-9 M0-12 0-13 M12-8 12-9',
        '#cf9268', '#d9a476', 1.15);
    } else {
      engraving(ctx, 'M-1 5 Q-7-8-14-4 Q-18 0-12 4 Q-10-2-5 5 L-4 8-11 8-11 10-4 10-7 15 0 11 7 15 4 10 11 10 11 8 4 8 5 5 Q10-2 12 4 Q18 0 14-4 Q7-8 1 5 L3 1 Q7-8 0-15 Q-7-8-3 1Z',
        '#dbb47f', '#875836', .75);
    }
    ctx.restore();
  }

  function lamp(ctx, lit) {
    const light = ctx.createRadialGradient(0, 0, 3, 0, 0, 38);
    light.addColorStop(0, '#edc58491');
    light.addColorStop(1, '#e2ac5900');
    ellipse(ctx, 0, 0, 37, 36, light);
    ellipse(ctx, 0, 27, 20, 5, '#22191796');
    engraving(ctx, 'M-7-23 Q-11-40 1-39 Q14-37 7-23 M0-22 0-33', null, '#a38158', 2.2);
    engraving(ctx, 'M-15-16 -9-24 9-24 15-16Z M-13 19-18 25 18 25 12 19Z', '#836341', '#1f1b19', 1.5);
    engraving(ctx, 'M-13-16 13-16 10 18-10 18Z', lit ? '#b36b39' : '#997653', '#3c2f22', 1.4);
    if (lit) {
      ellipse(ctx, .5, 5, 8, 8, '#dca955');
      engraving(ctx, 'M-3 10 Q-8 7 0-3 Q-2 1 4 6 Q6 11 0 13Z', '#f7d18a', '#d6aa61', .7);
    }
    engraving(ctx, 'M-11-14 -8 17 M10-14 8 17 M0-14 0 17 M-12 11 12 11', null, '#624c35', 1.7);
    engraving(ctx, 'M-15-17 14-17 M-15 24 14 24', null, '#c6a16c', 1);
  }

  function station(ctx, point, time, draw, size = 1) {
    ctx.save();
    ctx.translate(point.x, point.y);
    ctx.scale(size, size);
    ctx.globalAlpha = fade(time, 0, .16, .74, 1);
    draw();
    ctx.restore();
  }

  function river(ctx, layout, time) {
    const {center, unit, artWidth, artHeight} = layout;
    const reveal = easeOut(phase(time, 0, .32));
    const fold = easeOut(phase(time, .74, .99));
    const fullWidth = Math.min(215 * unit, layout.width * .44, (layout.height * .26) * 1.82);
    const expanded = artWidth + (fullWidth - artWidth) * reveal;
    const width = expanded + (artWidth - expanded) * fold;
    const expandedHeight = artHeight + (expanded * .55 - artHeight) * reveal;
    const height = expandedHeight + (artHeight - expandedHeight) * fold;
    ctx.save();
    ctx.translate(center.x, center.y);
    ctx.rotate(layout.cardAngle * (.28 + .72 * fold));
    ctx.globalAlpha = fade(time, 0, .16, .95, 1);
    ctx.shadowColor = '#150f0bbd';
    ctx.shadowBlur = (5 + reveal * 6) * unit;
    ctx.shadowOffsetY = (3 + reveal * 5) * unit;
    rectangle(ctx, -width / 2 - 2, -height / 2 - 2, width + 4, height + 4, 2.5, '#bea37c', '#75513c');
    ctx.shadowColor = 'transparent';
    frameDelaware(ctx, width, height, time, 13 * fold);
    ctx.restore();
  }

  function franklin(ctx, layout, time) {
    station(ctx, layout.sourceCorner, time, () => {
      const jitter = Math.sin(time * 50) * 3 * fade(time, .21, .43, .65, .82);
      ctx.rotate(-.56 + jitter * .035);
      ellipse(ctx, 0, 12, 29, 4, '#21191786');
      ellipse(ctx, -16, 0, 12, 10, '#332a22');
      ellipse(ctx, -16, -2, 12, 10, brass);
      ellipse(ctx, -16, -2, 6.6, 5.8, '#46372a');
      engraving(ctx, 'M-7-4 27-4 29 1 24 2 24 11 18 11 18 5 12 5 12 9 8 9 8 2-7 2Z',
        brass, '#443322');
      engraving(ctx, 'M-9-4 27-4', null, '#e0bf85', 1);
    }, layout.unit);
  }

  function jefferson(ctx, layout, time) {
    station(ctx, layout.center, time, () => {
      ctx.rotate(-.10);
      const signed = easeOut(phase(time, .29, .72));
      paper(ctx, 109, 65, () => {
        engraving(ctx, 'M-40-20 H40 M-34-16 H34', null, '#67462f', 1.2);
        paperLines(ctx, -9, 10, 36);
        ctx.save();
        ctx.beginPath();
        ctx.rect(-32, 9, 63 * signed, 22);
        ctx.clip();
        engraving(ctx, 'M-30 24 Q-17 11-18 14 Q-22 28-24 27 Q-16 18-15 24 Q-13 18-12 23 Q-8 18-7 22 Q-6 21-4 21 Q0 17 3 21 Q7 16 7 20 Q14 15 16 20 Q24 13 28 18 Q23 26 13 26',
          null, '#47382c', 1.35);
        ctx.restore();
      });
      ctx.translate(-32 + signed * 63, 20 - signed * 4);
      ctx.rotate(-.1);
      engraving(ctx, 'M0 0 Q7-11 13-28 Q28-47 47-44 Q38-22 20-13Z',
        '#b4a18e', '#514133', .9);
      engraving(ctx, 'M0 0 Q19-25 45-42 M13-16 17-30 M21-26 29-40 M16-19 33-24 M26-29 39-33',
        null, '#5d4f43', .8);
    }, layout.unit);
  }

  function pistol(ctx) {
    engraving(ctx, 'M-39-3 16-3 Q25-9 36-7 L41-2 31 5 24 15 15 11 20 1-39 1Z',
      '#75593e', '#342a26', 1.2);
    engraving(ctx, 'M-39-4 18-4 14-1 -39 0Z M11-4 8-8 4-9 7-11 12-9 15-4Z',
      '#a59c85', '#463c36', .75);
    engraving(ctx, 'M20 0 Q6 2 11 8 Q17 11 22 5 M32-2 24 7 -16 0', null, '#bea284', 1);
  }

  function hamilton(ctx, layout, time) {
    station(ctx, layout.center, time, () => {
      ctx.rotate(-.065 + fade(time, 0, .19, .39, .58) * -.10);
      paper(ctx, 129, 75, () => {
        ctx.strokeStyle = '#80593e';
        ctx.lineWidth = .8;
        ctx.strokeRect(-58, -31, 116, 62);
        ctx.strokeRect(-54, -27, 108, 54);
        ctx.save();
        ctx.rotate(.29);
        ctx.translate(-3, -7);
        pistol(ctx);
        ctx.restore();
        ctx.save();
        ctx.scale(-1, 1);
        ctx.rotate(.29);
        ctx.translate(-3, 4);
        pistol(ctx);
        ctx.restore();
        engraving(ctx, 'M-24 24 H24 M-14-20 H14', null, '#9a684a', .9);
      });
    }, layout.unit);
  }

  function paine(ctx, layout, time) {
    station(ctx, layout.center, time, () => {
      const pressed = phase(time, .15, .48);
      const opened = easeOut(phase(time, .50, .73));
      paper(ctx, 108, 72, () => {
        ctx.globalAlpha *= phase(time, .44, .55);
        ctx.fillStyle = '#4d3225';
        ctx.font = 'bold 9px Georgia';
        ctx.textAlign = 'center';
        ctx.fillText('COMMON SENSE', 0, -15);
        engraving(ctx, 'M-35-10 H35', null, '#795138', 1.4);
        paperLines(ctx, -3, 28, 37);
      });
      ctx.translate(0, -25 * (1 - pressed) - 35 * opened);
      ctx.scale(1, 1 - .56 * opened);
      rectangle(ctx, -56, -35, 112, 66, 5, '#60452f', '#9a7454');
      rectangle(ctx, -54, -36, 108, 62, 4, '#76563a', '#af8660');
      rectangle(ctx, -18, -31, 36, 11, 5, '#453729', '#ab8663');
      engraving(ctx, 'M-47 21 H47 M-41 24 H41', null, '#bd9770', .65);
    }, layout.unit);
  }

  function henry(ctx, layout, time) {
    station(ctx, layout.center, time, () => {
      const drop = easeOut(phase(time, .21, .55));
      const lift = easeOut(phase(time, .63, .90));
      ctx.rotate(-.08 + Math.sin(time * 54) * .05 * fade(time, .46, .55, .57, .72));
      paper(ctx, 113, 63, () => {
        engraving(ctx, 'M-39-15 H39 M-32-11 H32 M-39 16 H33 M-39 20 H27', null, '#79523b', 1.5);
        paperLines(ctx, -5, 14, 38);
      });
      ctx.translate(0, -24 * (1 - drop) - 28 * lift);
      engraving(ctx, 'M-31-34 -3-21 13-24 20-21 45-14 Q50-8 45-5 L27-6 49 1 Q55 8 48 11 L25 5 45 17 Q49 23 43 25 L18 14 33 25 Q36 32 29 33 L1 17-7 13-16 15-25 9-42-1Z',
        '#b08864', '#422e25', 1.4);
      engraving(ctx, 'M-27-29 -10-20 -18 7 -39-2Z', '#5a4e48', '#382c27');
      engraving(ctx, 'M-12-16 -20 7 -15 10 -5-15Z', '#d5bc95', '#644d3b');
      engraving(ctx, 'M4-13 27-8 M3-5 25 3 M3 3 17 12 M-6 8 3 14', null, '#7c5b45', .9);
    }, layout.unit);
  }

  function revere(ctx, layout, time) {
    station(ctx, layout.sourceCorner, time, () => {
      ctx.rotate(Math.sin(time * 22) * .13 * (1 - time));
      lamp(ctx, time >= .13);
    }, layout.unit * .84);
    if (layout.self) return;
    station(ctx, layout.targetCorner, phase(time, .40, 1), () => {
      ctx.rotate(-Math.sin(time * 28) * .10 * (1 - time));
      lamp(ctx, time >= .56);
    }, layout.unit * .84);
  }

  function lafayette(ctx, layout, time) {
    station(ctx, layout.targetCorner, time, () => {
      const opened = easeOut(phase(time, .34, .77));
      ctx.rotate(.14);
      paper(ctx, 63, 47, () => {
        ctx.strokeStyle = '#947451';
        ctx.strokeRect(-26, -18, 52, 36);
        engraving(ctx, 'M-22-13 0-5 22-13 M-22 13 0 1 22 13', null, '#a98966', .9);
      });
      ctx.translate(0, opened * -16);
      ctx.rotate(opened * .18);
      engraving(ctx, 'M-33-5 Q-8-2 34-4 L34 4 Q-4 8-32 4Z', '#607386', '#2b353e', 1.1);
      engraving(ctx, 'M-4 0 Q-27-16-27-7 Q-22 5 0 2 Q12-19 23-13 Q26-7 5 1 M-2 4 -18 17 M2 4 10 18',
        null, '#8194a0', 3.8);
    }, layout.unit);
  }

  function george(ctx, layout, time) {
    station(ctx, layout.center, time, () => {
      const rise = 1 - easeOut(phase(time, .10, .55));
      ctx.translate(8, -19 * rise);
      ctx.scale(1 + rise * .26, 1 + rise * .26);
      ctx.rotate(.14);
      cancellationSeal(ctx);
    }, layout.unit);
  }

  function arnold(ctx, layout, time) {
    station(ctx, layout.targetCorner, time, () => {
      const slide = easeOut(phase(time, .22, .75));
      ctx.rotate(-.14 - slide * .13);
      ctx.translate(slide * 16, -slide * 6);
      paper(ctx, 43, 57, () => {
        rectangle(ctx, -17, -24, 34, 48, 1.5, '#4e4a53', '#a98b66');
        engraving(ctx, 'M-13-20 H13 V20 H-13Z M0-15 9 0 0 15-9 0Z M-8-18 8 18 M8-18-8 18',
          null, '#c4a782', .76);
      });
      engraving(ctx, 'M-16 22 -10 9 -1 4 Q5 4 4 8 L0 16 8 21 15 21 21 28 23 36-23 36Z',
        '#6f5545', '#3d2c24', .95);
    }, layout.unit * .9);
  }

  function louis(ctx, layout, time) {
    station(ctx, layout.sourceCorner, time, () => {
      const fall = phase(time, .14, .54) ** 2;
      const settle = easeOut(phase(time, .54, .78));
      ellipse(ctx, 0, 16, 31, 6, '#21170d80');
      ctx.translate(7 * fall, -39 + 42 * fall - Math.sin(Math.PI * settle) * 4);
      ctx.rotate(-.21 + .63 * fall - .16 * settle);
      engraving(ctx, 'M-21 7 -26-14 -12-6 0-21 12-6 26-14 21 7Z M-20 11H20V16H-20Z',
        '#a97334', '#ebc477', 1.6);
      engraving(ctx, 'M-23-10 -12-3 0-16 12-3 23-10 M-18 5H18', null, '#f6d698', 1);
      for (const x of [-13,0,13]) ellipse(ctx, x, 1, 2.2, 2.2, '#76382e');
    }, layout.unit);
    station(ctx, layout.targetCorner, phase(time, .47, 1.1), () => {
      const flare = easeOut(phase(time, .5, .84));
      const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, 38);
      glow.addColorStop(0, '#f0cb7999');
      glow.addColorStop(1, '#f0cb7900');
      ellipse(ctx, 0, 0, 21 + 17 * flare, 21 + 17 * flare, glow);
      for (let index = 0; index < 10; index++) {
        const angle = index * TAU / 10;
        const distance = 9 + (22 + noise(index) * 8) * flare;
        ellipse(ctx, Math.cos(angle) * distance, Math.sin(angle) * distance,
          1.8 - flare, 1.8 - flare, '#e9c47b');
      }
    }, layout.unit);
  }

  const scenes = {
    washington: {draw:river, contact:.59},
    franklin: {draw:franklin, contact:.47},
    jefferson: {draw:jefferson, contact:.68},
    hamilton: {draw:hamilton, contact:.29},
    paine: {draw:paine, contact:.47},
    henry: {draw:henry, contact:.54},
    revere: {draw:revere, contact:.57},
    lafayette: {draw:lafayette, contact:.53},
    george: {draw:george, contact:.55},
    arnold: {draw:arnold, contact:.34},
    louis: {draw:louis, contact:.54}
  };

  const active = new WeakMap();
  const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)');
  const durationFor = speed => {
    const delay = Number(speed);
    return Number.isFinite(delay) && delay < 100
      ? 495
      : Math.round(480 + Math.min(1100, Math.max(100, delay || 650)) * .29);
  };

  function impactDelay(id, speed) {
    return reducedMotion().matches ? 90 : Math.round(durationFor(speed) * (scenes[id]?.contact || .5));
  }

  function makeElement(className, parent, tag) {
    const element = document.createElement(tag);
    element.className = className;
    parent.append(element);
    return element;
  }

  function mountDeclaration(artElement, characterId) {
    if (characterId !== 'washington' || !artElement || artElement.querySelector('.delaware-declaration')) return;
    const canvas = document.createElement('canvas');
    canvas.className = 'delaware-declaration';
    canvas.setAttribute('aria-hidden', 'true');
    canvas.width = 360;
    canvas.height = 320;
    Object.assign(canvas.style, {
      display:'block', width:'100%', height:'72%', borderRadius:'4px 4px 0 0'
    });
    const context = canvas.getContext('2d');
    if (!context) return;
    context.translate(canvas.width / 2, canvas.height / 2);
    frameDelaware(context, canvas.width, canvas.height, .9, 13);
    const art = artElement.querySelector('img');
    if (art) art.replaceWith(canvas);
    else artElement.prepend(canvas);
  }

  function feedback(seat, {type, text, duration = 860}) {
    if (!seat?.isConnected || !text) return;
    seat.querySelector('.battle-feedback')?.remove();
    const indicator = makeElement('battle-feedback', seat, 'span');
    indicator.dataset.type = type;
    indicator.textContent = text;
    indicator.setAttribute('aria-hidden', 'true');
    indicator.style.animationDelay = (duration - 860) + 'ms';
    if (campaignLook) {
      seat.querySelector('.contact-art')?.remove();
      const contact = makeElement('contact-art', seat, 'span');
      contact.setAttribute('aria-hidden', 'true');
      contact.dataset.type = type;
      contact.style.setProperty('--contact-age', (duration - 860) + 'ms');
      setTimeout(() => contact.remove(), duration);
    }
    setTimeout(() => indicator.remove(), duration);
  }

  function play({table, character, source, target = source, speed, title, onAccent}) {
    if (!table?.isConnected || !source?.isConnected || !target?.isConnected) return Promise.resolve();
    active.get(table)?.();
    const scene = scenes[character.id] || scenes.paine;
    const duration = durationFor(speed) + (campaignLook ? 280 : 0);
    const still = reducedMotion();
    const layer = makeElement('battle-effect table-skill-effect', table, 'div');
    layer.dataset.character = character.id;
    layer.setAttribute('aria-hidden', 'true');

    const canvas = makeElement('battle-effect-canvas', layer, 'canvas');
    const ctx = canvas.getContext('2d');
    const label = makeElement('table-skill-label', layer, 'span');
    label.textContent = title;
    if (campaignLook) {
      const plate = makeElement('campaign-cutin', layer, 'div');
      plate.style.setProperty('--scene', 'url("' + campaignArt(character.id) + '")');
      plate.style.setProperty('--cutin-time', duration + 'ms');
      const credit = makeElement('campaign-cutin-actor', plate, 'span');
      credit.textContent = characterName(character);
      plate.append(label);
      plate.append(canvas);
      canvas.className = 'campaign-prop';
    }

    let layout;
    let frame = 0;
    let expiry = 0;
    let accentTimer = 0;
    let accentPlayed = false;
    let isStatic = still.matches;
    let finished = false;

    function localRect(node, tableRect) {
      const area = node.getBoundingClientRect();
      return {left:area.left - tableRect.left, top:area.top - tableRect.top, width:area.width, height:area.height};
    }

    function visibleCorner(rect, unit, width) {
      const mid = rect.left + rect.width / 2;
      const inboard = mid < width * .5 ? 1 : -1;
      return {
        x:Math.max(30, Math.min(width - 30, mid + inboard * (rect.width * .5 - 8 * unit))),
        y:rect.top + rect.height * .64
      };
    }

    function resize() {
      if (finished) return;
      if (campaignLook) {
        const {width, height} = canvas.getBoundingClientRect();
        if (!width || !height) return;
        const scale = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.ceil(width * scale);
        canvas.height = Math.ceil(height * scale);
        const point = {x:width/2, y:height/2};
        const unit = Math.min(width/145, height/95);
        layout = {width,height,scale,unit,center:point,sourceCorner:point,targetCorner:point,self:true};
        if (isStatic) draw(.64);
        return;
      }
      const bounds = layer.getBoundingClientRect();
      const {width, height} = bounds;
      const scale = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.ceil(width * scale);
      canvas.height = Math.ceil(height * scale);
      const unit = Math.max(.68, Math.min(1.25, width / 700));
      const from = localRect(source, bounds);
      const destination = localRect(target, bounds);
      const isGeorge = character.id === 'george';
      const card = table.querySelector('.exchanged-art:not(.defense)');
      const illustration = card?.querySelector('.delaware-declaration, img');
      const center = card ? localRect(illustration || card, bounds) : null;
      const fallback = {x:width * .5, y:height * .49};
      layout = {
        width, height, scale, unit, self:source === target,
        sourceCorner:visibleCorner(from, unit, width),
        targetCorner:visibleCorner(destination, unit, width),
        center:center ? {x:center.left + center.width / 2, y:center.top + center.height / 2 + (isGeorge ? 5 : 0)} : fallback,
        artWidth:card ? card.offsetWidth - 2 : 78 * unit,
        artHeight:illustration ? illustration.offsetHeight : 57 * unit,
        cardAngle:card ? -7 * Math.PI / 180 : 0
      };
      const labelWidth = Math.min(160, width * .28);
      const left = Math.max(labelWidth / 2 + 12, Math.min(width - labelWidth / 2 - 12, from.left + from.width / 2));
      if (!campaignLook) {
        label.style.left = left + 'px';
        label.style.top = (from.top + from.height - (width < 540 ? 49 : 52)) + 'px';
        label.style.maxWidth = Math.min(width * .48, 220) + 'px';
      }
      if (isStatic) draw(.64);
    }

    function draw(time) {
      if (!ctx || !layout) return;
      const {width, height, scale} = layout;
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      ctx.clearRect(0, 0, width, height);
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      if (campaignLook && character.id === 'washington') {
        station(ctx, layout.center, time, () => boat(ctx, Math.sin(time * Math.PI * 2)), layout.unit);
      } else {
        scene.draw(ctx, layout, time);
      }
    }

    return new Promise(resolve => {
      const observer = new MutationObserver(() => {
        if (!layer.isConnected || !source.isConnected || !target.isConnected) cleanup();
      });
      const size = new ResizeObserver(resize);
      const started = performance.now();

      function accent() {
        if (accentPlayed || !layer.isConnected || !source.isConnected || !target.isConnected) return;
        accentPlayed = true;
        if (campaignLook) layer.classList.add('at-contact');
        onAccent?.();
      }

      function cleanup() {
        if (finished) return;
        finished = true;
        cancelAnimationFrame(frame);
        clearTimeout(expiry);
        clearTimeout(accentTimer);
        observer.disconnect();
        size.disconnect();
        still.removeEventListener('change', preferenceChanged);
        layer.remove();
        if (active.get(table) === cleanup) active.delete(table);
        resolve();
      }

      function showStatic() {
        isStatic = true;
        cancelAnimationFrame(frame);
        clearTimeout(expiry);
        layer.dataset.still = '';
        label.style.opacity = '1';
        draw(.64);
        clearTimeout(accentTimer);
        accentTimer = setTimeout(accent, 90);
        expiry = setTimeout(cleanup, 320);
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
        const labelAlpha = fade(time, 0, .11, .64, .97);
        label.style.opacity = labelAlpha;
        draw(time);
        if (time >= scene.contact) accent();
        frame = requestAnimationFrame(tick);
      }

      active.set(table, cleanup);
      observer.observe(table.closest('main') || document.body, {subtree:true, childList:true});
      size.observe(table);
      still.addEventListener('change', preferenceChanged);
      resize();
      if (isStatic || (!campaignLook && !ctx)) {
        showStatic();
      } else {
        label.style.opacity = '0';
        frame = requestAnimationFrame(tick);
        expiry = setTimeout(cleanup, duration + 90);
      }
    });
  }

  window.BattleEffects = {play, impactDelay, feedback, mountDeclaration};
})();
