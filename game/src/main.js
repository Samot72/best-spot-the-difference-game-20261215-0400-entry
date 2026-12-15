// Twin Markets — boot, state, input and the hunt rules.
// Click (or magnifier + Enter) a spot in either twin: a hit rings it on both
// pictures, a miss costs five seconds and breaks the combo.
import { LEVELS, PANEL } from './scenes.js';
import { drawFrame, VIEW, LEFT, RIGHT, BUTTONS } from './render.js';
import { stageShot } from './shots.js';
import { soundFind, soundMiss, soundHint, soundClear, soundClick, toggleMute, isMuted } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const state = {
  screen: 'title',
  levelIndex: 0,
  level: LEVELS[0],
  found: new Set(),
  score: 0,
  timeLeft: LEVELS[0].seconds,
  hints: LEVELS[0].hints,
  combo: 0,
  misses: 0,
  lastBonus: 0,
  hintMark: null, hintT: 0,
  missMark: null, missT: 0,
  popId: null, popT: 0,
  toast: '', toastT: 0,
  muted: false,
  cursor: { on: false, variant: 1, x: PANEL.w / 2, y: PANEL.h / 2 },
  frozen: false,
};

function announce(msg) { status.textContent = msg; }
function toast(msg) { state.toast = msg; state.toastT = 2.6; announce(msg); }

function startLevel(index, keepScore) {
  state.levelIndex = ((index % LEVELS.length) + LEVELS.length) % LEVELS.length;
  state.level = LEVELS[state.levelIndex];
  state.found = new Set();
  state.timeLeft = state.level.seconds;
  state.hints = state.level.hints;
  state.combo = 0;
  state.misses = 0;
  state.hintMark = null; state.missMark = null; state.popId = null;
  if (!keepScore) state.score = 0;
  state.screen = 'play';
  toast(`${state.level.name}: find ${state.level.differences.length} differences`);
}

function remaining() { return state.level.differences.filter((d) => !state.found.has(d.id)); }

function markAt(variant, x, y) {
  if (state.screen !== 'play') return;
  const hit = remaining().find((d) => Math.hypot(d.x - x, d.y - y) <= Math.max(d.r, 38));
  if (hit) {
    state.found.add(hit.id);
    state.combo += 1;
    const gain = 100 + (state.combo - 1) * 25;
    state.score += gain;
    state.popId = hit.id; state.popT = 0.45;
    if (state.hintMark && Math.hypot(state.hintMark.x - hit.x, state.hintMark.y - hit.y) < 4) state.hintT = 0;
    soundFind(state.combo);
    const left = remaining().length;
    toast(left ? `Found: ${hit.label}  (+${gain}) — ${left} remain` : `Found: ${hit.label}  (+${gain})`);
    if (left === 0) clearLevel();
  } else {
    state.combo = 0;
    state.misses += 1;
    state.timeLeft = Math.max(0, state.timeLeft - 5);
    state.missMark = { variant, x, y };
    state.missT = 0.7;
    soundMiss();
    toast('Not a difference — 5 seconds gone. Look twice, tap once.');
    if (state.timeLeft <= 0) timeUp();
  }
}

function clearLevel() {
  state.lastBonus = Math.ceil(state.timeLeft) * 5;
  state.score += state.lastBonus;
  state.screen = 'clear';
  soundClear();
  announce(`Scene clear. Score ${state.score}.`);
}
function timeUp() {
  state.screen = 'over';
  soundMiss();
  announce(`Time up. ${remaining().length} differences remained.`);
}

function useHint() {
  if (state.screen !== 'play') return;
  const left = remaining();
  if (!left.length) return;
  if (state.hints <= 0) { toast('No hints left — trust your eyes.'); return; }
  state.hints -= 1;
  state.score = Math.max(0, state.score - 150);
  const d = left[Math.floor(Math.random() * left.length)];
  state.hintMark = { x: d.x, y: d.y };
  state.hintT = 2.4;
  soundHint();
  toast('A ripple marks one secret… (−150)');
}

function advance() {
  if (state.screen === 'title') startLevel(0, false);
  else if (state.screen === 'clear') startLevel(state.levelIndex + 1, state.levelIndex < 2);
  else if (state.screen === 'over') startLevel(state.levelIndex, false);
}

function toView(ev) {
  const rect = canvas.getBoundingClientRect();
  const scale = Math.min(rect.width / VIEW.w, rect.height / VIEW.h);
  const ox = (rect.width - VIEW.w * scale) / 2;
  const oy = (rect.height - VIEW.h * scale) / 2;
  return { x: (ev.clientX - rect.left - ox) / scale, y: (ev.clientY - rect.top - oy) / scale };
}

canvas.addEventListener('pointerdown', (ev) => {
  const p = toView(ev);
  if (state.screen !== 'play') { soundClick(); advance(); return; }
  for (const b of BUTTONS) {
    if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) {
      soundClick();
      if (b.id === 'hint') useHint();
      else if (b.id === 'restart') startLevel(state.levelIndex, false);
      else if (b.id === 'level') startLevel(state.levelIndex + 1, true);
      else if (b.id === 'mute') state.muted = toggleMute();
      return;
    }
  }
  for (const [variant, origin] of [[0, LEFT], [1, RIGHT]]) {
    const x = p.x - origin.x, y = p.y - origin.y;
    if (x >= 0 && x <= PANEL.w && y >= 0 && y <= PANEL.h) { markAt(variant, x, y); return; }
  }
});

window.addEventListener('keydown', (ev) => {
  const key = ev.key.toLowerCase();
  if (key === 'enter' || key === ' ') {
    ev.preventDefault();
    if (state.screen !== 'play') { advance(); return; }
    if (state.cursor.on) markAt(state.cursor.variant, state.cursor.x, state.cursor.y);
    return;
  }
  if (key === 'h') useHint();
  else if (key === 'r' && state.screen === 'play') startLevel(state.levelIndex, false);
  else if (key === 'n' && state.screen === 'play') startLevel(state.levelIndex + 1, true);
  else if (key === 'm') state.muted = toggleMute();
  else if (key === 'tab') { ev.preventDefault(); state.cursor.on = true; state.cursor.variant = 1 - state.cursor.variant; }
  else if (key.startsWith('arrow')) {
    ev.preventDefault();
    state.cursor.on = true;
    const step = ev.shiftKey ? 6 : 22;
    if (key === 'arrowleft') state.cursor.x -= step;
    if (key === 'arrowright') state.cursor.x += step;
    if (key === 'arrowup') state.cursor.y -= step;
    if (key === 'arrowdown') state.cursor.y += step;
    state.cursor.x = Math.max(0, Math.min(PANEL.w, state.cursor.x));
    state.cursor.y = Math.max(0, Math.min(PANEL.h, state.cursor.y));
  }
});

function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(window.innerWidth * dpr);
  canvas.height = Math.round(window.innerHeight * dpr);
}
window.addEventListener('resize', resize);
resize();

// Screenshot scenes (?shot=market|harbor|garden|clear) stage a real hunt state.
const params = new URLSearchParams(location.search);
if (params.has('shot')) {
  stageShot(params.get('shot'), state, startLevel);
  state.frozen = true;
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!state.frozen) {
    if (state.screen === 'play') {
      state.timeLeft -= dt;
      if (state.timeLeft <= 0) { state.timeLeft = 0; timeUp(); }
    }
    state.hintT = Math.max(0, state.hintT - dt);
    state.missT = Math.max(0, state.missT - dt);
    state.popT = Math.max(0, state.popT - dt);
    state.toastT = Math.max(0, state.toastT - dt);
  }
  const scale = Math.min(canvas.width / VIEW.w, canvas.height / VIEW.h);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#120c22';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale, (canvas.width - VIEW.w * scale) / 2, (canvas.height - VIEW.h * scale) / 2);
  drawFrame(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
