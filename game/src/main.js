// Twin Lanterns — a spot-the-difference hunt across three painted places.
// Click a difference in either picture (or move the keyboard crosshair with
// the arrow keys and press Enter). Find all ten before the lanterns burn
// down: wrong clicks cost five seconds, hints are precious, and quick finds
// in a row build a streak bonus.

import { SCENES } from './scenes.js';
import { drawScene } from './render.js';
import { ensureAudio, toggleMute, isMuted, playFind, playMiss, playHint, playWin, playLose, playClick } from './audio.js';

const W = 1280, H = 720;
const PANEL_Y = 108, PANEL_X = [26, 654];
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
canvas.width = W; canvas.height = H;

const params = new URLSearchParams(location.search);
const shot = params.get('shot');

const state = {
  screen: 'title', // title | play | complete | over | campaign
  sceneIndex: 0,
  found: new Set(),
  timeLeft: 0,
  hints: 3,
  mistakes: 0,
  score: 0,
  streak: 0,
  bestStreak: 0,
  toast: '',
  toastAt: 0,
  hintId: null,
  hintUntil: 0,
  misses: [], // {x, y, at} in canvas space
  sparks: [], // celebration particles
  mouse: { x: -99, y: -99 },
  cross: { x: 326, y: 358, active: false },
  paused: false,
  unlocked: Number(localStorage.getItem('twin-lanterns.unlocked') || 0),
  best: Number(localStorage.getItem('twin-lanterns.best') || 0),
  startedAt: 0,
  lastFindAt: 0,
};

const scene = () => SCENES[state.sceneIndex];
const remaining = () => scene().diffs.length - state.found.size;

function announce(msg) { statusEl.textContent = msg; }

function startScene(index, keepScore = false) {
  state.sceneIndex = index;
  state.found = new Set();
  state.timeLeft = scene().seconds;
  state.hints = 3;
  state.mistakes = 0;
  state.streak = 0;
  state.hintId = null;
  state.misses = [];
  state.sparks = [];
  state.paused = false;
  state.screen = 'play';
  if (!keepScore) state.score = 0;
  state.startedAt = performance.now();
  state.lastFindAt = performance.now();
  state.toast = `${scene().title} — find ${scene().diffs.length} differences`;
  state.toastAt = performance.now();
  announce(state.toast);
}

function burst(x, y) {
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2 + Math.random() * 0.3;
    const v = 60 + Math.random() * 150;
    state.sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 50, at: performance.now(), hue: [45, 350, 170, 200][i % 4] });
  }
}

function tryMark(px, py) {
  // px, py in panel space (either panel maps to the same coordinates).
  if (state.screen !== 'play' || state.paused) return;
  ensureAudio();
  const hit = scene().diffs.find((d) => !state.found.has(d.id)
    && Math.hypot(d.x - px, d.y - py) <= d.r + 6);
  const now = performance.now();
  if (hit) {
    state.found.add(hit.id);
    const quick = now - state.lastFindAt < 9000;
    state.streak = quick ? state.streak + 1 : 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    state.lastFindAt = now;
    const points = 100 + (state.streak - 1) * 25;
    state.score += points;
    state.toast = `Found: ${hit.label}  +${points}${state.streak > 1 ? `  ·  streak ×${state.streak}` : ''}`;
    state.toastAt = now;
    if (state.hintId === hit.id) state.hintId = null;
    playFind(state.streak);
    burst(PANEL_X[0] + hit.x, PANEL_Y + hit.y);
    burst(PANEL_X[1] + hit.x, PANEL_Y + hit.y);
    announce(`${state.toast}. ${remaining()} remaining.`);
    if (remaining() === 0) finishScene(true);
  } else {
    state.mistakes += 1;
    state.streak = 0;
    state.timeLeft = Math.max(0, state.timeLeft - 5);
    state.toast = 'Not there — five seconds burn away…';
    state.toastAt = now;
    playMiss();
    announce(`Wrong spot. ${remaining()} remaining.`);
    if (state.timeLeft <= 0) finishScene(false);
  }
}

function finishScene(won) {
  if (won) {
    const bonus = Math.round(state.timeLeft) * 5 + state.hints * 50;
    state.score += bonus;
    state.toast = `Scene complete! Time and hint bonus +${bonus}`;
    playWin();
    state.unlocked = Math.max(state.unlocked, Math.min(SCENES.length - 1, state.sceneIndex + 1));
    localStorage.setItem('twin-lanterns.unlocked', String(state.unlocked));
    state.screen = state.sceneIndex === SCENES.length - 1 ? 'campaign' : 'complete';
    if (state.screen === 'campaign' && state.score > state.best) {
      state.best = state.score;
      localStorage.setItem('twin-lanterns.best', String(state.best));
    }
  } else {
    playLose();
    state.screen = 'over';
  }
  announce(state.toast);
}

function useHint() {
  if (state.screen !== 'play' || state.paused || state.hints <= 0) return;
  const left = scene().diffs.filter((d) => !state.found.has(d.id));
  if (!left.length) return;
  ensureAudio();
  state.hints -= 1;
  state.hintId = left[Math.floor(Math.random() * left.length)].id;
  state.hintUntil = performance.now() + 2600;
  state.score = Math.max(0, state.score - 30);
  playHint();
  announce(`Hint shown. ${state.hints} hints left.`);
}

// ---- drawing helpers -------------------------------------------------------

function rr(x, y, w, h, r, fill) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}

function txt(s, x, y, size, fill, align = 'center', weight = 700, font = 'Georgia, serif') {
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillStyle = fill; ctx.fillText(s, x, y);
}

function panelFrame(x, label) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 8;
  ctx.strokeStyle = 'rgba(255,209,102,0.75)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(x - 4, PANEL_Y - 4, 608, 508, 12); ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = 'rgba(44,30,68,0.9)'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.roundRect(x - 8, PANEL_Y - 8, 616, 516, 15); ctx.stroke();
  rr(x + 14, PANEL_Y + 12, 92, 26, 13, 'rgba(23,16,40,0.72)');
  txt(label, x + 60, PANEL_Y + 26, 14, '#ffe9a8', 'center', 700, 'system-ui, sans-serif');
}

function drawMarkers(now) {
  for (const d of scene().diffs) {
    if (!state.found.has(d.id)) continue;
    for (const px of PANEL_X) {
      const x = px + d.x, y = PANEL_Y + d.y;
      ctx.beginPath(); ctx.arc(x, y, d.r * 0.82, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(46,230,168,0.95)'; ctx.lineWidth = 4; ctx.stroke();
      ctx.beginPath(); ctx.arc(x, y, d.r * 0.82 + 5, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(46,230,168,0.35)'; ctx.lineWidth = 2.4; ctx.stroke();
      // Check badge on the ring.
      const bx = x + d.r * 0.6, by = y - d.r * 0.6;
      ctx.beginPath(); ctx.arc(bx, by, 11, 0, Math.PI * 2);
      ctx.fillStyle = '#12b981'; ctx.fill();
      ctx.strokeStyle = '#eafff5'; ctx.lineWidth = 2; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(bx - 5, by); ctx.lineTo(bx - 1.5, by + 4); ctx.lineTo(bx + 5.5, by - 4.5);
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.stroke();
    }
  }
  // Hint: a breathing golden ring around one unfound difference, both panels.
  if (state.hintId && now < state.hintUntil) {
    const d = scene().diffs.find((q) => q.id === state.hintId);
    if (d) {
      const pulse = 1 + Math.sin(now / 160) * 0.16;
      for (const px of PANEL_X) {
        ctx.beginPath(); ctx.arc(px + d.x, PANEL_Y + d.y, d.r * 1.25 * pulse, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255,209,102,0.95)'; ctx.lineWidth = 3.4;
        ctx.setLineDash([9, 7]); ctx.stroke(); ctx.setLineDash([]);
      }
    }
  }
  // Misses: a fading red cross where the player clicked.
  state.misses = state.misses.filter((m) => now - m.at < 700);
  for (const m of state.misses) {
    const a = 1 - (now - m.at) / 700;
    ctx.strokeStyle = `rgba(255,89,100,${a})`; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(m.x - 12, m.y - 12); ctx.lineTo(m.x + 12, m.y + 12);
    ctx.moveTo(m.x + 12, m.y - 12); ctx.lineTo(m.x - 12, m.y + 12);
    ctx.stroke();
  }
  // Sparks from the last find.
  state.sparks = state.sparks.filter((s) => now - s.at < 850);
  for (const s of state.sparks) {
    const t = (now - s.at) / 1000;
    const x = s.x + s.vx * t, y = s.y + s.vy * t + 190 * t * t;
    ctx.beginPath(); ctx.arc(x, y, 3.4 * (1 - t), 0, Math.PI * 2);
    ctx.fillStyle = `hsla(${s.hue}, 95%, 68%, ${1 - t})`; ctx.fill();
  }
}

function drawHud(now) {
  const s = scene();
  // Title block, left.
  txt('TWIN LANTERNS', 28, 30, 25, '#ffd166', 'left');
  txt(s.title, 28, 60, 17, '#f4ead2', 'left', 400);
  txt(s.subtitle, 28, 82, 13.5, '#b9a8d9', 'left', 400, 'system-ui, sans-serif');
  // The big remaining counter, centre — the number the whole game turns on.
  const rem = remaining();
  rr(500, 14, 280, 62, 31, rem <= 3 ? '#7a2436' : '#2c1e44');
  ctx.strokeStyle = rem <= 3 ? '#ff8fa3' : '#ffd166'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.roundRect(500, 14, 280, 62, 31); ctx.stroke();
  txt(String(rem), 592, 46, 44, '#ffffff');
  txt(rem === 1 ? 'DIFFERENCE LEFT' : 'DIFFERENCES LEFT', 686, 46, 15, '#ffe9a8', 'center', 700, 'system-ui, sans-serif');
  // Found dots under the counter.
  for (let i = 0; i < s.diffs.length; i++) {
    ctx.beginPath(); ctx.arc(566 + i * 16.5, 92, 5.6, 0, Math.PI * 2);
    ctx.fillStyle = i < state.found.size ? '#2ee6a8' : 'rgba(244,234,210,0.28)';
    ctx.fill();
  }
  // Timer, score, hints, right.
  const mm = Math.floor(state.timeLeft / 60), ss = Math.floor(state.timeLeft % 60);
  const urgent = state.timeLeft <= 20 && state.screen === 'play';
  txt(`${mm}:${String(ss).padStart(2, '0')}`, 1010, 34, 34, urgent && Math.floor(now / 400) % 2 ? '#ff5964' : '#ffffff', 'center', 700, 'system-ui, sans-serif');
  txt('TIME', 1010, 62, 12, '#b9a8d9', 'center', 700, 'system-ui, sans-serif');
  txt(String(state.score), 1128, 34, 30, '#ffd166', 'center', 700, 'system-ui, sans-serif');
  txt('SCORE', 1128, 62, 12, '#b9a8d9', 'center', 700, 'system-ui, sans-serif');
  txt('✦'.repeat(state.hints) + '·'.repeat(3 - state.hints), 1226, 34, 24, '#ffe9a8');
  txt('HINTS (H)', 1226, 62, 12, '#b9a8d9', 'center', 700, 'system-ui, sans-serif');
  // Timer bar across the top of the panels.
  const frac = Math.max(0, state.timeLeft / s.seconds);
  rr(26, 96, 1228, 7, 3.5, 'rgba(244,234,210,0.16)');
  if (frac > 0) rr(26, 96, 1228 * frac, 7, 3.5, urgent ? '#ff5964' : '#2ee6a8');
  // Footer: scene tabs, controls, toast.
  SCENES.forEach((sc, i) => {
    const x = 26 + i * 196;
    const active = i === state.sceneIndex;
    const locked = i > state.unlocked && !shot;
    rr(x, 636, 184, 34, 17, active ? '#ffd166' : 'rgba(44,30,68,0.9)');
    txt(`${i + 1} · ${['Night Market', 'Harbour', 'Winter Fair'][i]}${locked ? ' 🔒' : ''}`,
      x + 92, 654, 14.5, active ? '#2c1e44' : '#d9cdf2', 'center', 700, 'system-ui, sans-serif');
  });
  txt('Click either picture · H hint · P pause · R restart · M mute · Arrows + Enter',
    1254, 654, 14, '#b9a8d9', 'right', 400, 'system-ui, sans-serif');
  if (state.toast && now - state.toastAt < 4200) {
    const w = Math.min(860, 60 + state.toast.length * 9.2);
    rr(640 - w / 2, 680, w, 32, 16, 'rgba(23,16,40,0.88)');
    ctx.strokeStyle = 'rgba(255,209,102,0.5)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.roundRect(640 - w / 2, 680, w, 32, 16); ctx.stroke();
    txt(state.toast, 640, 697, 16.5, '#ffe9a8', 'center', 600, 'system-ui, sans-serif');
  }
  if (state.streak > 1 && state.screen === 'play') {
    txt(`STREAK ×${state.streak}`, 880, 92, 15, '#ffd166', 'center', 800, 'system-ui, sans-serif');
  }
}

function overlay(title, lines, button) {
  ctx.fillStyle = 'rgba(16,10,32,0.66)'; ctx.fillRect(0, 0, W, H);
  rr(340, 196, 600, 330, 22, 'rgba(32,22,56,0.96)');
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.roundRect(340, 196, 600, 330, 22); ctx.stroke();
  txt(title, 640, 256, 42, '#ffd166');
  lines.forEach((ln, i) => txt(ln, 640, 312 + i * 34, 19, '#f4ead2', 'center', 400, 'system-ui, sans-serif'));
  if (button) {
    rr(500, 452, 280, 52, 26, '#ffd166');
    txt(button, 640, 479, 20, '#2c1e44', 'center', 800, 'system-ui, sans-serif');
  }
}

function stars(n, cx, cy) {
  for (let i = 0; i < 3; i++) {
    txt(i < n ? '★' : '☆', cx + (i - 1) * 64, cy, 52, i < n ? '#ffd166' : '#6b5a8f');
  }
}

function draw(now) {
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#241743'); grad.addColorStop(1, '#171126');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H);
  const mutated = new Set(scene().diffs.map((d) => d.id));
  drawScene(ctx, scene(), PANEL_X[0], PANEL_Y, new Set());
  drawScene(ctx, scene(), PANEL_X[1], PANEL_Y, mutated);
  panelFrame(PANEL_X[0], 'ORIGINAL');
  panelFrame(PANEL_X[1], 'TWIN');
  drawMarkers(now);
  // Hover ring / keyboard crosshair.
  if (state.screen === 'play' && !state.paused) {
    const p = state.cross.active ? state.cross : state.mouse;
    if (p.x > 0) {
      ctx.beginPath(); ctx.arc(p.x, p.y, 17, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,233,168,0.9)'; ctx.lineWidth = 2.2; ctx.stroke();
      ctx.beginPath(); ctx.arc(p.x, p.y, 2.6, 0, Math.PI * 2);
      ctx.fillStyle = '#ffe9a8'; ctx.fill();
    }
  }
  drawHud(now);
  if (state.paused && state.screen === 'play') {
    overlay('Paused', ['The lanterns hold their breath.', 'Press P or click to keep hunting.'], 'RESUME');
  } else if (state.screen === 'title') {
    overlay('Twin Lanterns', [
      'Two pictures, painted almost alike.',
      'Ten differences hide in each scene — click one in either picture.',
      'Wrong clicks burn five seconds. Hints cost 30 points.',
      'Three scenes: the night market, the harbour, the winter fair.',
      state.best ? `Best campaign score: ${state.best}` : 'Find them all before the lanterns go out.',
    ], 'START THE HUNT');
  } else if (state.screen === 'complete') {
    const n = state.mistakes === 0 && state.hints === 3 ? 3 : state.mistakes <= 3 ? 2 : 1;
    overlay('Scene Complete!', [
      `${scene().title} — every difference found.`,
      `Score ${state.score} · mistakes ${state.mistakes} · best streak ×${state.bestStreak}`,
    ], 'NEXT SCENE →');
    stars(n, 640, 404);
  } else if (state.screen === 'campaign') {
    overlay('All Lanterns Lit! 🏮', [
      'Market, harbour and winter fair — every twin unmasked.',
      `Final score ${state.score} · best streak ×${state.bestStreak}`,
      `Best campaign score: ${Math.max(state.best, state.score)}`,
    ], 'PLAY AGAIN');
    stars(3, 640, 404);
  } else if (state.screen === 'over') {
    overlay('The Lanterns Went Out', [
      `${remaining()} difference${remaining() === 1 ? '' : 's'} stayed hidden in ${scene().title}.`,
      `Score ${state.score} · found ${state.found.size} of ${scene().diffs.length}`,
      'The pictures keep their secrets — this time.',
    ], 'TRY AGAIN');
  }
}

// ---- input -----------------------------------------------------------------

function toCanvas(e) {
  const r = canvas.getBoundingClientRect();
  return { x: (e.clientX - r.left) * (W / r.width), y: (e.clientY - r.top) * (H / r.height) };
}

canvas.addEventListener('pointermove', (e) => {
  state.mouse = toCanvas(e);
  state.cross.active = false;
});

canvas.addEventListener('pointerdown', (e) => {
  ensureAudio();
  const { x, y } = toCanvas(e);
  if (state.screen === 'title') { playClick(); startScene(0); return; }
  if (state.paused) { state.paused = false; return; }
  if (state.screen === 'complete') { playClick(); startScene(state.sceneIndex + 1, true); return; }
  if (state.screen === 'campaign') { playClick(); startScene(0); return; }
  if (state.screen === 'over') { playClick(); startScene(state.sceneIndex, true); return; }
  // Scene tabs.
  if (y >= 636 && y <= 670) {
    SCENES.forEach((sc, i) => {
      if (x >= 26 + i * 196 && x <= 210 + i * 196 && i <= state.unlocked) {
        playClick(); startScene(i, true);
      }
    });
    return;
  }
  for (const px of PANEL_X) {
    if (x >= px && x <= px + 600 && y >= PANEL_Y && y <= PANEL_Y + 500) {
      const before = state.found.size;
      tryMark(x - px, y - PANEL_Y);
      if (state.found.size === before && state.screen === 'play') {
        state.misses.push({ x, y, at: performance.now() });
      }
      return;
    }
  }
});

window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (state.screen === 'title' && (k === 'enter' || k === ' ')) { ensureAudio(); startScene(0); return; }
  if (k === 'h') useHint();
  else if (k === 'p' && state.screen === 'play') state.paused = !state.paused;
  else if (k === 'r' && state.screen !== 'title') startScene(state.sceneIndex, true);
  else if (k === 'm') { ensureAudio(); state.toast = toggleMute() ? 'Sound off' : 'Sound on'; state.toastAt = performance.now(); }
  else if (['1', '2', '3'].includes(k)) {
    const i = Number(k) - 1;
    if (i <= state.unlocked && state.screen !== 'title') startScene(i, true);
  } else if (k.startsWith('arrow')) {
    e.preventDefault();
    state.cross.active = true;
    const step = e.shiftKey ? 42 : 14;
    if (k === 'arrowleft') state.cross.x -= step;
    if (k === 'arrowright') state.cross.x += step;
    if (k === 'arrowup') state.cross.y -= step;
    if (k === 'arrowdown') state.cross.y += step;
    state.cross.x = Math.max(26, Math.min(1254, state.cross.x));
    state.cross.y = Math.max(PANEL_Y, Math.min(PANEL_Y + 500, state.cross.y));
  } else if (k === 'enter' && state.cross.active) {
    for (const px of PANEL_X) {
      if (state.cross.x >= px && state.cross.x <= px + 600) {
        tryMark(state.cross.x - px, state.cross.y - PANEL_Y);
      }
    }
  }
});

// ---- screenshot staging (?shot=cover|harbor|winter|title) -------------------
// Each shot stages a real mid-game state through the same rules the player
// uses, so the frame is exactly what a hunt in progress looks like.

function stageShot(name) {
  if (name === 'title') {
    startScene(0); state.screen = 'title'; state.timeLeft = scene().seconds;
    return;
  }
  if (name === 'harbor') {
    startScene(1, true);
    state.score = 1425; state.timeLeft = 96; state.hints = 2; state.streak = 3;
    ['stars', 'birds', 'windowB', 'balloon', 'arrow', 'door'].forEach((id) => state.found.add(id));
    state.hintId = 'sail'; state.hintUntil = performance.now() + 60000;
    state.toast = 'Found: the signpost points the other way  +150  ·  streak ×3';
    state.toastAt = performance.now();
    return;
  }
  if (name === 'winter') {
    startScene(2, true);
    state.score = 2680; state.timeLeft = 58; state.hints = 1; state.streak = 2;
    ['smoke', 'banner', 'windowA', 'sign', 'lamp', 'awning', 'plant'].forEach((id) => state.found.add(id));
    state.toast = 'Found: the street lamp went out  +125  ·  streak ×2';
    state.toastAt = performance.now();
    return;
  }
  // cover: the night market, four found, six still hiding.
  startScene(0, true);
  state.score = 475; state.timeLeft = 134; state.hints = 3; state.streak = 2;
  ['moon', 'clock', 'sign', 'cat'].forEach((id) => state.found.add(id));
  state.toast = 'Found: the cat raised its tail  +125  ·  streak ×2';
  state.toastAt = performance.now();
}

if (shot) stageShot(shot);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (state.screen === 'play' && !state.paused && !shot) {
    state.timeLeft -= dt;
    if (state.timeLeft <= 0) { state.timeLeft = 0; finishScene(false); }
  }
  draw(now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
