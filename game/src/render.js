// Painting the twin pictures. drawScene paints one 600x500 panel of a scene;
// `mutated` is the set of difference ids applied to it (empty for the left
// panel, every difference of the scene for the right). All art is code-drawn
// shapes with a seeded scatter, so both panels share every star and cobble
// except where a difference deliberately changes one thing.

function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function circle(c, x, y, r, fill) {
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
}

function rr(c, x, y, w, h, r, fill) {
  c.beginPath(); c.roundRect(x, y, w, h, r);
  if (fill) { c.fillStyle = fill; c.fill(); }
}

function line(c, x1, y1, x2, y2, stroke, w = 2) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
  c.strokeStyle = stroke; c.lineWidth = w; c.lineCap = 'round'; c.stroke();
}

function text(c, s, x, y, size, fill, align = 'center', weight = 700) {
  c.font = `${weight} ${size}px Georgia, "Times New Roman", serif`;
  c.textAlign = align; c.textBaseline = 'middle';
  c.fillStyle = fill; c.fillText(s, x, y);
}

function drawSky(c, scene, D, rand) {
  const p = scene.palette;
  const g = c.createLinearGradient(0, 0, 0, 500);
  g.addColorStop(0, p.skyTop); g.addColorStop(0.45, p.skyMid); g.addColorStop(0.78, p.skyLow);
  c.fillStyle = g; c.fillRect(0, 0, 600, 500);
  // Scattered stars (dawn keeps only a few, high up).
  for (let i = 0; i < 90; i++) {
    const x = rand() * 600, y = rand() * (p.dawn ? 110 : 210), r = 0.7 + rand() * 1.5;
    circle(c, x, y, r, `rgba(255,244,214,${0.35 + rand() * 0.6})`);
  }
  if (D('stars')) { // the extra constellation, top-left
    const pts = [[38, 40], [56, 58], [66, 42], [82, 62], [96, 48]];
    c.strokeStyle = 'rgba(255,230,160,0.75)'; c.lineWidth = 1.4;
    c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke();
    pts.forEach(([x, y]) => circle(c, x, y, 3.4, '#ffe9a8'));
  }
  // The moon (or the rising sun at the harbour): crescent vs full disc.
  const mx = 522, my = 64;
  circle(c, mx, my, 40, 'rgba(255,225,160,0.20)');
  circle(c, mx, my, 29, p.dawn ? '#ffd98a' : '#f7e7bd');
  if (!p.dawn && !D('moon')) circle(c, mx + 15, my - 7, 25, p.skyTop);
  if (!p.dawn && D('moon')) { circle(c, mx - 9, my + 6, 5, '#e3cf9f'); circle(c, mx + 10, my - 10, 4, '#e3cf9f'); }
  // Clouds drifting in three bands.
  c.fillStyle = p.dawn ? 'rgba(255,240,220,0.55)' : 'rgba(40,26,74,0.5)';
  for (const [cx, cy, s] of [[110, 66, 1], [330, 44, 0.8], [452, 104, 0.65], [196, 116, 0.55]]) {
    for (const [dx, dy, r] of [[0, 0, 26], [24, 4, 20], [-25, 5, 18], [8, -9, 18]]) {
      circle(c, cx + dx * s, cy + dy * s, r * s, c.fillStyle);
    }
  }
  // Birds: a small flock; one more joins in the mutated panel.
  const birds = [[368, 74], [392, 88], [416, 72], [438, 92]];
  if (D('birds')) birds.push([402, 108]);
  c.strokeStyle = 'rgba(24,20,44,0.85)'; c.lineWidth = 2.2; c.lineCap = 'round';
  for (const [x, y] of birds) {
    c.beginPath(); c.moveTo(x - 9, y); c.quadraticCurveTo(x - 3, y - 6, x, y);
    c.quadraticCurveTo(x + 3, y - 6, x + 9, y); c.stroke();
  }
  // Far hills (or snowy ridge) and, at the harbour, a strip of sea with a sail.
  c.fillStyle = p.hill;
  c.beginPath(); c.moveTo(0, 216);
  for (let x = 0; x <= 600; x += 60) c.lineTo(x, 196 + Math.sin(x / 71) * 20);
  c.lineTo(600, 500); c.lineTo(0, 500); c.closePath(); c.fill();
  if (scene.id === 'harbor') {
    c.fillStyle = p.sea; c.fillRect(0, 176, 600, 42);
    c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 1.6;
    for (let i = 0; i < 14; i++) {
      const x = rand() * 580, y = 182 + rand() * 30;
      line(c, x, y, x + 16 + rand() * 18, y, 'rgba(255,255,255,0.45)', 1.6);
    }
    // The little sailboat on the horizon, right side, sails above the roofs.
    c.fillStyle = '#5e4030';
    c.beginPath(); c.moveTo(532, 162); c.lineTo(580, 162); c.lineTo(570, 172); c.lineTo(542, 172); c.closePath(); c.fill();
    line(c, 556, 162, 556, 104, '#3a2c20', 3);
    c.fillStyle = D('sail') ? '#c1443c' : '#f4ead2';
    c.beginPath(); c.moveTo(559, 106); c.lineTo(559, 158); c.lineTo(586, 158); c.closePath(); c.fill();
    c.fillStyle = D('sail') ? '#f4ead2' : '#7fb3c8';
    c.beginPath(); c.moveTo(553, 112); c.lineTo(553, 158); c.lineTo(532, 158); c.closePath(); c.fill();
    c.fillStyle = '#e5534b';
    c.beginPath(); c.moveTo(556, 104); c.lineTo(572, 108); c.lineTo(556, 113); c.closePath(); c.fill();
  }
}

function drawTower(c, scene, D) {
  const p = scene.palette;
  // Clock tower rising behind the middle rooftops.
  rr(c, 272, 96, 56, 268, 4, '#8a6a72');
  c.fillStyle = p.roofs[1];
  c.beginPath(); c.moveTo(264, 100); c.lineTo(300, 58); c.lineTo(336, 100); c.closePath(); c.fill();
  circle(c, 300, 54, 5, p.accent);
  rr(c, 286, 168, 28, 44, 12, '#5e4550');
  circle(c, 300, 128, 25, '#f7ecd2');
  c.beginPath(); c.arc(300, 128, 25, 0, Math.PI * 2);
  c.strokeStyle = '#5e4030'; c.lineWidth = 3.4; c.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    line(c, 300 + Math.sin(a) * 19, 128 - Math.cos(a) * 19, 300 + Math.sin(a) * 22, 128 - Math.cos(a) * 22, '#5e4030', 2);
  }
  const hour = D('clock') ? 11.4 : 7.1; // hands tell a different time
  const ha = (hour / 12) * Math.PI * 2, ma = ((hour % 1) / 1) * Math.PI * 2;
  line(c, 300, 128, 300 + Math.sin(ha) * 13, 128 - Math.cos(ha) * 13, '#33241c', 3.6);
  line(c, 300, 128, 300 + Math.sin(ma) * 19, 128 - Math.cos(ma) * 19, '#33241c', 2.4);
  circle(c, 300, 128, 3.2, '#33241c');
}

function drawBuildings(c, scene, D, rand) {
  const p = scene.palette;
  const tops = [168, 150, 186, 158, 176];
  for (let b = 0; b < 5; b++) {
    const x = b * 120, top = tops[b], w = 120, base = 372;
    c.fillStyle = p.walls[b]; c.fillRect(x + 3, top + 22, w - 6, base - top - 22);
    // Roof with a ridge and, on the first house, a smoking chimney.
    c.fillStyle = p.roofs[b];
    c.beginPath(); c.moveTo(x - 2, top + 26); c.lineTo(x + w / 2, top - 14); c.lineTo(x + w + 2, top + 26); c.closePath(); c.fill();
    if (p.snow) {
      c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 5; c.lineCap = 'round';
      c.beginPath(); c.moveTo(x + 6, top + 20); c.lineTo(x + w / 2, top - 12); c.lineTo(x + w - 6, top + 20); c.stroke();
    }
    if (b === 0) {
      c.fillStyle = '#7a5a52'; c.fillRect(108, 118, 20, 44);
      const puffs = D('smoke') ? 2 : 5;
      for (let i = 0; i < puffs; i++) {
        circle(c, 118 + i * 7, 104 - i * 13, 7 + i * 2.6, `rgba(240,238,248,${0.75 - i * 0.11})`);
      }
    }
    // Windows: two columns, lit warm or dark, with cross frames and sills.
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 2; col++) {
        const wx = x + 22 + col * 52, wy = top + 44 + row * 52;
        if (wy > 322) continue;
        const lit = rand() > 0.34;
        const isA = b === 0 && row === 0 && col === 1; // windowA at ~(86,196)
        const isB = b === 4 && row === 0 && col === 0; // windowB at ~(504,186)
        const dark = isA && D('windowA');
        rr(c, wx - 3, wy - 3, 34, 42, 3, '#6b4a3a');
        rr(c, wx, wy, 28, 36, 2, dark ? '#2c2a3e' : lit ? '#ffca7a' : '#46536b');
        if (lit && !dark) {
          const grad = c.createLinearGradient(wx, wy, wx, wy + 36);
          grad.addColorStop(0, 'rgba(255,240,200,0.85)'); grad.addColorStop(1, 'rgba(255,170,80,0.25)');
          c.fillStyle = grad; c.fillRect(wx, wy, 28, 36);
        }
        line(c, wx + 14, wy, wx + 14, wy + 36, '#6b4a3a', 2.4);
        line(c, wx, wy + 18, wx + 28, wy + 18, '#6b4a3a', 2.4);
        c.fillStyle = '#8a6a52'; c.fillRect(wx - 5, wy + 39, 38, 5);
        if (isB && D('windowB')) { // a cat silhouette sits in this window
          circle(c, wx + 14, wy + 24, 8, '#26203a');
          c.fillStyle = '#26203a';
          c.beginPath(); c.moveTo(wx + 7, wy + 19); c.lineTo(wx + 9, wy + 10); c.lineTo(wx + 13, wy + 17); c.closePath(); c.fill();
          c.beginPath(); c.moveTo(wx + 21, wy + 19); c.lineTo(wx + 19, wy + 10); c.lineTo(wx + 15, wy + 17); c.closePath(); c.fill();
          circle(c, wx + 11, wy + 23, 1.5, '#ffd166'); circle(c, wx + 17, wy + 23, 1.5, '#ffd166');
        }
        if (rand() > 0.62) { // flower box under some windows
          c.fillStyle = '#7a4a30'; c.fillRect(wx - 2, wy + 44, 32, 7);
          for (let f = 0; f < 4; f++) circle(c, wx + 3 + f * 8, wy + 42, 3.4, ['#e5534b', '#f2c94c', '#ff8fa3'][f % 3]);
        }
      }
    }
  }
  // The hanging shop sign on the second house.
  line(c, 140, 216, 196, 216, '#4a3428', 4);
  line(c, 152, 216, 152, 228, '#4a3428', 2); line(c, 184, 216, 184, 228, '#4a3428', 2);
  rr(c, 134, 228, 68, 34, 6, '#3d2b4e');
  c.strokeStyle = p.accent; c.lineWidth = 2; c.strokeRect(138, 232, 60, 26);
  const signWord = D('sign') ? scene.signs[1] : scene.signs[0];
  text(c, signWord, 168, 246, signWord.length > 4 ? 15 : 19, '#ffe9a8');
  // The arched door with (or without) its wreath.
  rr(c, 240, 306, 44, 66, 20, '#5e3a2e');
  rr(c, 246, 312, 32, 60, 15, '#7a4a34');
  circle(c, 272, 342, 3.4, p.accent);
  if (!D('door')) {
    c.beginPath(); c.arc(262, 330, 11, 0, Math.PI * 2);
    c.strokeStyle = '#3f7d4e'; c.lineWidth = 6; c.stroke();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      circle(c, 262 + Math.cos(a) * 11, 330 + Math.sin(a) * 11, 2.6, '#e5534b');
    }
  }
  // Shop awning over the left storefront.
  const stripeA = D('awning') ? '#2a9d8f' : '#c1443c';
  const stripeB = D('awning') ? '#f4ead2' : '#f7e7bd';
  for (let i = 0; i < 6; i++) {
    c.fillStyle = i % 2 ? stripeA : stripeB;
    c.beginPath();
    c.moveTo(38 + i * 20, 288); c.lineTo(58 + i * 20, 288); c.lineTo(64 + i * 20, 318); c.lineTo(34 + i * 20, 318);
    c.closePath(); c.fill();
    circle(c, 49 + i * 20, 318, 10, i % 2 ? stripeA : stripeB);
  }
  rr(c, 44, 322, 104, 50, 3, '#4a3428');
  rr(c, 50, 328, 92, 38, 2, '#ffca7a');
  for (let i = 0; i < 5; i++) circle(c, 62 + i * 18, 352, 7, ['#e5534b', '#f2c94c', '#8ac926', '#ff8fa3', '#f4845f'][i]);
}

function lanternString(c, x1, y1, x2, y2, sag, count, colors, D, specialAt) {
  c.strokeStyle = 'rgba(30,22,48,0.8)'; c.lineWidth = 1.8;
  c.beginPath(); c.moveTo(x1, y1);
  c.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag, x2, y2); c.stroke();
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count;
    const x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * ((x1 + x2) / 2) + t * t * x2;
    const y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * (Math.max(y1, y2) + sag) + t * t * y2;
    let color = colors[i % colors.length];
    if (specialAt === i && D('lantern')) color = '#2ec4b6';
    circle(c, x, y + 11, 13, 'rgba(255,210,130,0.22)');
    c.fillStyle = color;
    c.beginPath(); c.ellipse(x, y + 11, 9, 11, 0, 0, Math.PI * 2); c.fill();
    c.strokeStyle = 'rgba(90,40,40,0.55)'; c.lineWidth = 1.2;
    for (const dx of [-5, 0, 5]) {
      c.beginPath(); c.ellipse(x, y + 11, Math.max(2, 9 - Math.abs(dx) * 1.1), 11, 0, 0, Math.PI * 2); c.stroke();
    }
    c.fillStyle = '#5e4030'; c.fillRect(x - 4, y - 2, 8, 4); c.fillRect(x - 4, y + 20, 8, 4);
    line(c, x, y + 24, x, y + 31, '#ffd166', 2);
  }
}

function drawStreet(c, scene, D, rand) {
  const p = scene.palette;
  c.fillStyle = p.street; c.fillRect(0, 372, 600, 128);
  // Cobblestones in staggered rows.
  for (let row = 0; row < 5; row++) {
    for (let i = 0; i < 13; i++) {
      const x = i * 48 + (row % 2) * 24 + rand() * 6, y = 384 + row * 24;
      c.beginPath(); c.ellipse(x, y, 21, 8.5, 0, 0, Math.PI * 2);
      c.fillStyle = p.streetLine; c.globalAlpha = 0.35 + rand() * 0.3; c.fill(); c.globalAlpha = 1;
    }
  }
  // The puddle that may or may not hold the moon.
  c.beginPath(); c.ellipse(214, 466, 52, 13, 0, 0, Math.PI * 2);
  c.fillStyle = scene.palette.snow ? 'rgba(160,195,230,0.85)' : 'rgba(90,110,180,0.55)'; c.fill();
  c.beginPath(); c.ellipse(214, 466, 52, 13, 0, 0, Math.PI * 2);
  c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 1.6; c.stroke();
  if (!D('puddle')) {
    circle(c, 228, 464, 8, 'rgba(247,231,189,0.9)');
    line(c, 196, 470, 216, 470, 'rgba(255,233,168,0.7)', 2.4);
    line(c, 238, 471, 254, 471, 'rgba(255,233,168,0.6)', 2);
  }
  line(c, 182, 462, 202, 462, 'rgba(255,255,255,0.45)', 2);
}

function drawStalls(c, scene, D) {
  const p = scene.palette;
  // Fruit stall, left of centre.
  line(c, 108, 372, 108, 440, '#5e4030', 5); line(c, 196, 372, 196, 440, '#5e4030', 5);
  for (let i = 0; i < 5; i++) {
    c.fillStyle = i % 2 ? p.cloth : '#f4ead2';
    c.beginPath(); c.moveTo(96 + i * 22, 356); c.lineTo(118 + i * 22, 356);
    c.lineTo(124 + i * 22, 380); c.lineTo(92 + i * 22, 380); c.closePath(); c.fill();
  }
  rr(c, 100, 406, 104, 12, 3, p.stall);
  rr(c, 104, 418, 96, 26, 3, '#6b4a2f');
  const ripe = D('fruit');
  const piles = [
    { x: 122, colors: ripe ? ['#e5534b', '#d64541'] : ['#f4845f', '#f2a65a'] },
    { x: 152, colors: ripe ? ['#8e44ad', '#7d3c98'] : ['#c77dbb', '#b565a7'] },
    { x: 182, colors: ripe ? ['#f2c94c', '#e5b83b'] : ['#a8d86e', '#8ac926'] },
  ];
  for (const pile of piles) {
    for (let row = 0; row < 3; row++) {
      for (let i = 0; i < 3 - row; i++) {
        circle(c, pile.x - 11 + i * 11 + row * 5.5, 402 - row * 9, 6.4, pile.colors[(i + row) % 2]);
      }
    }
  }
  // Crates of apples, right side; a few go missing in the mutated panel.
  for (const [cx, cy] of [[442, 414], [486, 414], [464, 386]]) {
    rr(c, cx - 24, cy - 14, 48, 30, 3, '#8a6238');
    c.strokeStyle = '#6b4a2f'; c.lineWidth = 2.4; c.strokeRect(cx - 24, cy - 14, 48, 30);
    line(c, cx - 24, cy + 1, cx + 24, cy + 1, '#6b4a2f', 2);
  }
  const apples = D('crate') ? 4 : 8;
  for (let i = 0; i < apples; i++) {
    circle(c, 448 + (i % 4) * 11, 368 - Math.floor(i / 4) * 10, 5.6, i % 2 ? '#e5534b' : '#c93b3b');
    line(c, 448 + (i % 4) * 11, 363 - Math.floor(i / 4) * 10, 450 + (i % 4) * 11, 358 - Math.floor(i / 4) * 10, '#4a6b2f', 1.8);
  }
  // Signpost whose arrow may flip.
  line(c, 434, 372, 434, 286, '#5e4030', 6);
  const dir = D('arrow') ? -1 : 1;
  c.fillStyle = '#7a5230';
  c.beginPath();
  c.moveTo(434 - 26 * dir, 248); c.lineTo(434 + 22 * dir, 248); c.lineTo(434 + 36 * dir, 258);
  c.lineTo(434 + 22 * dir, 268); c.lineTo(434 - 26 * dir, 268); c.closePath(); c.fill();
  text(c, scene.signs[3], 434, 259, scene.signs[3].length > 4 ? 11.5 : 14, '#ffe9a8');
  c.fillStyle = '#6b4a2f'; c.fillRect(408, 276, 52, 16);
  text(c, scene.signs[4], 434, 285, scene.signs[4].length > 4 ? 10.5 : 12, '#f4ead2');
  // Street lamp at the right edge; its glow may be out.
  line(c, 574, 452, 574, 330, '#33304a', 5);
  c.beginPath(); c.moveTo(574, 330); c.quadraticCurveTo(574, 314, 560, 316); c.strokeStyle = '#33304a'; c.lineWidth = 4; c.stroke();
  const lampOn = !D('lamp');
  if (lampOn) circle(c, 560, 332, 26, 'rgba(255,214,140,0.30)');
  rr(c, 550, 318, 20, 26, 5, lampOn ? '#ffd98a' : '#4a4a5e');
  c.strokeStyle = '#33304a'; c.lineWidth = 2.4; c.strokeRect(550, 318, 20, 26);
  c.fillStyle = '#33304a';
  c.beginPath(); c.moveTo(546, 318); c.lineTo(560, 306); c.lineTo(574, 318); c.closePath(); c.fill();
}

function person(c, x, groundY, coat, skin, hatColor, opts = {}) {
  const headY = groundY - 74;
  // Legs and shoes.
  line(c, x - 5, groundY - 30, x - 8, groundY - 2, '#3a3450', 7);
  line(c, x + 5, groundY - 30, x + 9, groundY - 2, '#3a3450', 7);
  circle(c, x - 9, groundY - 1, 4.6, '#26203a'); circle(c, x + 10, groundY - 1, 4.6, '#26203a');
  // Coat: a rounded trapezoid with buttons and a scarf.
  c.fillStyle = coat;
  c.beginPath();
  c.moveTo(x - 15, groundY - 26); c.lineTo(x - 11, headY + 16); c.lineTo(x + 11, headY + 16);
  c.lineTo(x + 15, groundY - 26); c.closePath(); c.fill();
  circle(c, x, headY + 30, 2.2, '#f4ead2'); circle(c, x, headY + 42, 2.2, '#f4ead2');
  rr(c, x - 11, headY + 12, 22, 8, 4, opts.scarf || '#f2c94c');
  // Arms.
  line(c, x - 11, headY + 24, x - 20, groundY - 38, coat, 8);
  line(c, x + 11, headY + 24, x + (opts.armUp ? 20 : 19), opts.armUp ? headY + 2 : groundY - 38, coat, 8);
  circle(c, x - 20, groundY - 36, 4.4, skin);
  circle(c, x + (opts.armUp ? 20 : 19), opts.armUp ? headY : groundY - 36, 4.4, skin);
  // Head, hair, eyes, smile, cheeks.
  circle(c, x, headY, 13.5, skin);
  c.fillStyle = opts.hair || '#4a3226';
  c.beginPath(); c.arc(x, headY - 2, 13.5, Math.PI * 1.02, Math.PI * 1.98); c.fill();
  circle(c, x - 4.6, headY + 1, 1.7, '#26203a'); circle(c, x + 4.6, headY + 1, 1.7, '#26203a');
  c.beginPath(); c.arc(x, headY + 4, 5, 0.15 * Math.PI, 0.85 * Math.PI);
  c.strokeStyle = '#8a4b3a'; c.lineWidth = 1.8; c.stroke();
  circle(c, x - 8.6, headY + 5, 3, 'rgba(255,140,140,0.55)');
  circle(c, x + 8.6, headY + 5, 3, 'rgba(255,140,140,0.55)');
  if (hatColor) { // a bobble hat
    c.fillStyle = hatColor;
    c.beginPath(); c.arc(x, headY - 5, 14, Math.PI, Math.PI * 2); c.fill();
    rr(c, x - 15, headY - 8, 30, 6.5, 3, hatColor);
    circle(c, x, headY - 20, 5, '#f4ead2');
  }
}

function drawPeople(c, scene, D) {
  // The hatted shopper by the fruit stall.
  person(c, 186, 448, '#2a7f8f', '#f2c49b', D('hat') ? '#e5534b' : '#f2c94c', { scarf: '#e5534b' });
  // A paper shopping bag in her hand.
  rr(c, 152, 404, 20, 26, 2, '#d9b48f');
  circle(c, 158, 402, 5, '#e5534b'); circle(c, 167, 401, 5, '#8ac926');
  // The umbrella bearer in the middle of the street.
  const umb = D('umbrella') ? '#2a9d8f' : '#e5534b';
  person(c, 352, 456, '#5e4a8a', '#c98a5e', null, { scarf: '#ffd166', hair: '#26203a', armUp: true });
  line(c, 372, 384, 352, 338, '#4a3428', 3.4);
  for (let i = 0; i < 6; i++) {
    const a1 = Math.PI + (i / 6) * Math.PI, a2 = Math.PI + ((i + 1) / 6) * Math.PI;
    c.fillStyle = i % 2 ? umb : '#f4ead2';
    c.beginPath(); c.moveTo(352, 366);
    c.lineTo(352 + Math.cos(a1) * 52, 366 + Math.sin(a1) * 40);
    c.lineTo(352 + Math.cos(a2) * 52, 366 + Math.sin(a2) * 40);
    c.closePath(); c.fill();
  }
  circle(c, 352, 324, 3.6, '#ffd166');
  // The child with balloons (one may have slipped away).
  person(c, 462, 452, '#c1443c', '#f2c49b', '#2a9d8f', { scarf: '#f4ead2' });
  const balloons = [
    { x: 448, y: 240, color: '#e5534b' },
    { x: 474, y: 222, color: '#f2c94c' },
    { x: 492, y: 248, color: '#2ec4b6' },
  ];
  for (const b of balloons) {
    if (D('balloon') && b.color === '#2ec4b6') continue;
    c.strokeStyle = 'rgba(40,32,60,0.7)'; c.lineWidth = 1.4;
    c.beginPath(); c.moveTo(482, 380); c.quadraticCurveTo(b.x - 6, (380 + b.y) / 2, b.x, b.y + 24); c.stroke();
    c.fillStyle = b.color;
    c.beginPath(); c.ellipse(b.x, b.y, 17, 21, 0, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.ellipse(b.x - 6, b.y - 7, 5, 8, -0.5, 0, Math.PI * 2);
    c.fillStyle = 'rgba(255,255,255,0.45)'; c.fill();
    c.fillStyle = b.color;
    c.beginPath(); c.moveTo(b.x - 4, b.y + 20); c.lineTo(b.x + 4, b.y + 20); c.lineTo(b.x, b.y + 27); c.closePath(); c.fill();
  }
  // The vendor peeking over the fruit stall.
  person(c, 76, 442, '#8a5a2e', '#a86b42', '#c1443c', { scarf: '#2a9d8f', hair: '#1d1830' });
}

function drawForeground(c, scene, D) {
  // Potted plant at the left edge; its blooms may change.
  c.fillStyle = '#b05a3a';
  c.beginPath(); c.moveTo(24, 446); c.lineTo(60, 446); c.lineTo(54, 478); c.lineTo(30, 478); c.closePath(); c.fill();
  rr(c, 20, 438, 44, 10, 3, '#c96a45');
  c.strokeStyle = '#3f7d4e'; c.lineWidth = 3;
  for (const dx of [-13, -5, 3, 11]) {
    c.beginPath(); c.moveTo(42, 440); c.quadraticCurveTo(42 + dx, 424, 42 + dx * 1.5, 412); c.stroke();
    circle(c, 42 + dx * 1.5, 410, 6, D('plant') ? '#7d5ba6' : '#ff8fa3');
    circle(c, 42 + dx * 1.5, 410, 2.4, '#ffd166');
  }
  // The ginger street cat: tail down, or proudly up.
  const cx = 428, cy = 452;
  c.strokeStyle = '#d97b36'; c.lineWidth = 6; c.lineCap = 'round';
  c.beginPath();
  if (D('cat')) { c.moveTo(cx + 16, cy); c.quadraticCurveTo(cx + 34, cy - 8, cx + 30, cy - 34); }
  else { c.moveTo(cx + 16, cy + 2); c.quadraticCurveTo(cx + 36, cy + 8, cx + 42, cy - 2); }
  c.stroke();
  c.fillStyle = '#e8913f';
  c.beginPath(); c.ellipse(cx, cy, 21, 13, 0, 0, Math.PI * 2); c.fill();
  circle(c, cx - 20, cy - 10, 11, '#e8913f');
  c.beginPath(); c.moveTo(cx - 29, cy - 16); c.lineTo(cx - 27, cy - 27); c.lineTo(cx - 21, cy - 19); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(cx - 12, cy - 17); c.lineTo(cx - 11, cy - 28); c.lineTo(cx - 6, cy - 18); c.closePath(); c.fill();
  circle(c, cx - 24, cy - 11, 1.9, '#33241c'); circle(c, cx - 16, cy - 11, 1.9, '#33241c');
  line(c, cx - 12, cy + 11, cx - 12, cy + 18, '#e8913f', 5);
  line(c, cx + 10, cy + 11, cx + 10, cy + 18, '#e8913f', 5);
  c.strokeStyle = 'rgba(140,70,20,0.55)'; c.lineWidth = 2.4;
  for (const dx of [-6, 2, 10]) { c.beginPath(); c.moveTo(cx + dx, cy - 11); c.lineTo(cx + dx, cy - 3); c.stroke(); }
  // The bicycle leaning at the right; its basket flowers may be gone.
  const bx = 526, by = 452;
  c.strokeStyle = '#2c2a44'; c.lineWidth = 3.4;
  for (const wx of [bx - 34, bx + 36]) {
    c.beginPath(); c.arc(wx, by, 21, 0, Math.PI * 2); c.stroke();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI;
      line(c, wx - Math.cos(a) * 20, by - Math.sin(a) * 20, wx + Math.cos(a) * 20, by + Math.sin(a) * 20, 'rgba(200,205,225,0.7)', 1.3);
    }
    circle(c, wx, by, 3.4, '#2c2a44');
  }
  line(c, bx - 34, by, bx - 6, by - 26, '#c1443c', 4);
  line(c, bx - 6, by - 26, bx + 26, by - 24, '#c1443c', 4);
  line(c, bx + 26, by - 24, bx + 36, by, '#c1443c', 4);
  line(c, bx - 6, by - 26, bx + 2, by, '#c1443c', 4);
  line(c, bx + 2, by, bx + 36, by, '#c1443c', 4);
  line(c, bx - 14, by - 30, bx + 2, by - 30, '#4a3428', 5); // saddle
  line(c, bx + 26, by - 24, bx + 32, by - 38, '#2c2a44', 3.4);
  line(c, bx + 24, by - 40, bx + 40, by - 40, '#2c2a44', 3.4); // handlebar
  // Basket with (or without) flowers.
  c.fillStyle = '#a8763e';
  c.beginPath(); c.moveTo(bx + 34, by - 34); c.lineTo(bx + 58, by - 34); c.lineTo(bx + 54, by - 14); c.lineTo(bx + 38, by - 14); c.closePath(); c.fill();
  c.strokeStyle = '#7a5230'; c.lineWidth = 1.8;
  for (let i = 0; i < 3; i++) line(c, bx + 36 + i * 2, by - 27 + i * 6, bx + 56 - i * 2, by - 27 + i * 6, '#7a5230', 1.8);
  if (!D('bicycle')) {
    for (const [dx, col] of [[40, '#e5534b'], [47, '#f2c94c'], [53, '#ff8fa3']]) {
      circle(c, bx + dx, by - 39, 5.4, col);
      circle(c, bx + dx, by - 39, 2, '#fff3d6');
    }
  }
}

function drawBanner(c, scene, D) {
  // Pennant bunting across the street, above the stalls.
  const colors = ['#e5534b', '#f2c94c', '#2a9d8f', '#ff8fa3', '#7fb3c8'];
  c.strokeStyle = 'rgba(30,22,48,0.75)'; c.lineWidth = 1.8;
  c.beginPath(); c.moveTo(300, 150); c.quadraticCurveTo(430, 196, 592, 142); c.stroke();
  for (let i = 0; i < 9; i++) {
    const t = (i + 0.5) / 9;
    const x = (1 - t) * (1 - t) * 300 + 2 * (1 - t) * t * 430 + t * t * 592;
    const y = (1 - t) * (1 - t) * 150 + 2 * (1 - t) * t * 196 + t * t * 142;
    let color = colors[i % colors.length];
    if (i === 2 && D('banner')) color = '#7d5ba6';
    c.fillStyle = color;
    c.beginPath(); c.moveTo(x - 11, y); c.lineTo(x + 11, y); c.lineTo(x, y + 24); c.closePath(); c.fill();
  }
}

/** Paint one panel of `scene` at (ox, oy); `mutated` holds applied difference ids. */
export function drawScene(c, scene, ox, oy, mutated) {
  const D = (id) => mutated.has(id);
  const rand = rng(scene.id.length * 7919 + 104729);
  c.save();
  c.beginPath(); c.rect(ox, oy, 600, 500); c.clip();
  c.translate(ox, oy);
  drawSky(c, scene, D, rand);
  drawTower(c, scene, D);
  drawBuildings(c, scene, D, rand);
  lanternString(c, 8, 128, 300, 118, 44, 7, ['#ff5964', '#ffd166', '#ff8fa3', '#f4845f'], D, 5);
  lanternString(c, 300, 118, 596, 132, 40, 7, ['#ffd166', '#ff8fa3', '#ff5964', '#f2c94c'], D, -1);
  drawBanner(c, scene, D);
  drawStreet(c, scene, D, rand);
  drawStalls(c, scene, D);
  drawPeople(c, scene, D);
  drawForeground(c, scene, D);
  if (scene.palette.snow) {
    const snowRand = rng(4242);
    for (let i = 0; i < 130; i++) {
      circle(c, snowRand() * 600, snowRand() * 500, 1.2 + snowRand() * 2.2, `rgba(255,255,255,${0.5 + snowRand() * 0.5})`);
    }
  }
  // Soft vignette so the panel reads as one painted picture.
  const v = c.createRadialGradient(300, 240, 240, 300, 250, 470);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(16,8,32,0.30)');
  c.fillStyle = v; c.fillRect(0, 0, 600, 500);
  c.restore();
}
