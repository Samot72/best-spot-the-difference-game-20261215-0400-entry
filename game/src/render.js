// Frame rendering: header HUD with the remaining counter, the twin panels with
// found markers, footer controls, and the title / clear / time-up overlays.
import { PANEL } from './scenes.js';
import { paintScene } from './paint.js';

export const VIEW = { w: 1280, h: 720 };
export const LEFT = { x: 36, y: 118 };
export const RIGHT = { x: 684, y: 118 };
export const BUTTONS = [
  { id: 'hint', x: 36, y: 648, w: 168, h: 48, label: 'HINT  (H)' },
  { id: 'restart', x: 220, y: 648, w: 168, h: 48, label: 'RESTART  (R)' },
  { id: 'level', x: 404, y: 648, w: 212, h: 48, label: 'NEXT SCENE  (N)' },
  { id: 'mute', x: 1076, y: 648, w: 168, h: 48, label: 'SOUND  (M)' },
];

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}
function text(c, s, x, y, font, col, align = 'center') {
  c.font = font; c.fillStyle = col; c.textAlign = align; c.textBaseline = 'middle';
  c.fillText(s, x, y);
}

export function drawFrame(c, s) {
  const bg = c.createLinearGradient(0, 0, 0, VIEW.h);
  bg.addColorStop(0, '#241740'); bg.addColorStop(0.6, '#1a1230'); bg.addColorStop(1, '#120c22');
  c.fillStyle = bg; c.fillRect(0, 0, VIEW.w, VIEW.h);
  // faint lantern dots in the frame
  for (let i = 0; i < 26; i++) {
    const x = (i * 197) % 1280, y = (i * 89) % 720;
    c.fillStyle = i % 3 ? 'rgba(255,190,110,0.10)' : 'rgba(120,220,200,0.10)';
    c.beginPath(); c.arc(x, y, 3 + (i % 4), 0, Math.PI * 2); c.fill();
  }
  drawHeader(c, s);
  drawPanel(c, s, LEFT, 0, 'ORIGINAL');
  drawPanel(c, s, RIGHT, 1, 'ALMOST THE SAME');
  drawFooter(c, s);
  if (s.screen === 'title') drawTitle(c, s);
  if (s.screen === 'clear') drawClear(c, s);
  if (s.screen === 'over') drawOver(c, s);
  if (s.toast && s.toastT > 0) drawToast(c, s);
}

function drawHeader(c, s) {
  const lvl = s.level;
  text(c, 'TWIN MARKETS', 36, 34, 'bold 30px Georgia, serif', '#ffe9b8', 'left');
  text(c, 'spot the difference', 38, 64, 'italic 16px Georgia, serif', '#c9a8e0', 'left');
  text(c, lvl.name, 640, 32, 'bold 27px Georgia, serif', '#ffffff');
  text(c, lvl.subtitle, 640, 62, 'italic 15.5px Georgia, serif', '#b8a8d8');
  const remain = lvl.differences.length - s.found.size;
  // The counter the hunt turns on: found pips + big remaining number.
  c.fillStyle = 'rgba(255,233,184,0.12)';
  rr(c, 452, 76, 376, 34, 17); c.fill();
  c.strokeStyle = 'rgba(255,201,110,0.55)'; c.lineWidth = 1.6; rr(c, 452, 76, 376, 34, 17); c.stroke();
  lvl.differences.forEach((d, i) => {
    const x = 478 + i * 21;
    c.beginPath(); c.arc(x, 93, 7.6, 0, Math.PI * 2);
    if (s.found.has(d.id)) { c.fillStyle = '#57d98d'; c.fill(); }
    else { c.strokeStyle = '#e8c98a'; c.lineWidth = 2; c.stroke(); }
    if (s.found.has(d.id)) text(c, '✓', x, 94, 'bold 11px sans-serif', '#12351f');
  });
  text(c, `${remain} REMAIN`, 748, 94, 'bold 21px Georgia, serif', remain === 0 ? '#57d98d' : '#ffd98a');
  // Timer + score, right side
  const secs = Math.max(0, Math.ceil(s.timeLeft));
  const mm = String(Math.floor(secs / 60));
  const ss = String(secs % 60).padStart(2, '0');
  const urgent = secs <= 30 && s.screen === 'play';
  text(c, `⏱ ${mm}:${ss}`, 1244, 34, 'bold 30px Georgia, serif', urgent ? '#ff7a6a' : '#ffffff', 'right');
  const frac = Math.max(0, Math.min(1, s.timeLeft / lvl.seconds));
  c.fillStyle = 'rgba(255,255,255,0.14)'; rr(c, 1024, 56, 220, 10, 5); c.fill();
  c.fillStyle = urgent ? '#ff7a6a' : '#57d98d'; rr(c, 1024, 56, 220 * frac, 10, 5); c.fill();
  text(c, `SCORE ${s.score}`, 1244, 86, 'bold 19px Georgia, serif', '#ffd98a', 'right');
  text(c, `hints left: ${'●'.repeat(s.hints)}${'○'.repeat(Math.max(0, lvl.hints - s.hints))}`, 36, 92, '15px Georgia, serif', '#b8a8d8', 'left');
  if (s.combo >= 2) text(c, `combo ×${s.combo}`, 880, 93, 'bold italic 16px Georgia, serif', '#7fe8c9');
}

function drawPanel(c, s, origin, variant, caption) {
  c.save();
  c.shadowColor = 'rgba(0,0,0,0.55)'; c.shadowBlur = 22; c.shadowOffsetY = 8;
  c.fillStyle = '#0e0a1c';
  rr(c, origin.x - 6, origin.y - 6, PANEL.w + 12, PANEL.h + 12, 16); c.fill();
  c.restore();
  c.save();
  rr(c, origin.x, origin.y, PANEL.w, PANEL.h, 12); c.clip();
  c.translate(origin.x, origin.y);
  paintScene(c, s.level.id, variant);
  // hint ripple
  if (s.hintMark && s.hintT > 0) {
    const p = 1 - s.hintT / 2.4;
    c.strokeStyle = `rgba(127,232,201,${0.95 - p * 0.6})`;
    c.lineWidth = 4;
    c.beginPath(); c.arc(s.hintMark.x, s.hintMark.y, 26 + Math.sin(p * Math.PI * 5) * 9, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.arc(s.hintMark.x, s.hintMark.y, 52 + p * 26, 0, Math.PI * 2);
    c.strokeStyle = `rgba(127,232,201,${0.5 - p * 0.45})`; c.stroke();
  }
  // found markers on both twins
  for (const d of s.level.differences) {
    if (!s.found.has(d.id)) continue;
    const pop = s.popId === d.id ? 1 + Math.max(0, s.popT) * 0.55 : 1;
    c.strokeStyle = '#57d98d'; c.lineWidth = 4.5;
    c.shadowColor = 'rgba(87,217,141,0.9)'; c.shadowBlur = 12;
    c.beginPath(); c.arc(d.x, d.y, d.r * 0.82 * pop, 0, Math.PI * 2); c.stroke();
    c.shadowBlur = 0;
    c.fillStyle = '#57d98d';
    c.beginPath(); c.arc(d.x + d.r * 0.62, d.y - d.r * 0.62, 13, 0, Math.PI * 2); c.fill();
    text(c, '✓', d.x + d.r * 0.62, d.y - d.r * 0.62 + 1, 'bold 15px sans-serif', '#12351f');
  }
  // time-up reveal: the secrets that survived, ringed in amber
  if (s.screen === 'over') {
    for (const d of s.level.differences) {
      if (s.found.has(d.id)) continue;
      c.strokeStyle = '#ffb45e'; c.lineWidth = 4; c.setLineDash([9, 7]);
      c.shadowColor = 'rgba(255,180,94,0.9)'; c.shadowBlur = 10;
      c.beginPath(); c.arc(d.x, d.y, d.r * 0.85, 0, Math.PI * 2); c.stroke();
      c.setLineDash([]); c.shadowBlur = 0;
    }
  }
  // miss X
  if (s.missMark && s.missT > 0 && s.missMark.variant === variant) {
    c.strokeStyle = '#ff6a5a'; c.lineWidth = 6; c.lineCap = 'round';
    const { x, y } = s.missMark;
    c.beginPath();
    c.moveTo(x - 15, y - 15); c.lineTo(x + 15, y + 15);
    c.moveTo(x + 15, y - 15); c.lineTo(x - 15, y + 15);
    c.stroke();
  }
  // keyboard magnifier
  if (s.cursor.on && s.cursor.variant === variant && s.screen === 'play') {
    c.strokeStyle = '#ffe9b8'; c.lineWidth = 3;
    c.beginPath(); c.arc(s.cursor.x, s.cursor.y, 30, 0, Math.PI * 2); c.stroke();
    c.beginPath();
    c.moveTo(s.cursor.x + 21, s.cursor.y + 21); c.lineTo(s.cursor.x + 40, s.cursor.y + 40);
    c.lineWidth = 7; c.lineCap = 'round'; c.stroke();
    c.fillStyle = '#ffe9b8';
    c.beginPath(); c.arc(s.cursor.x, s.cursor.y, 3.4, 0, Math.PI * 2); c.fill();
  }
  c.restore();
  c.strokeStyle = 'rgba(255,201,110,0.5)'; c.lineWidth = 2;
  rr(c, origin.x - 6, origin.y - 6, PANEL.w + 12, PANEL.h + 12, 16); c.stroke();
  c.fillStyle = 'rgba(18,12,34,0.72)'; rr(c, origin.x + 14, origin.y + PANEL.h - 36, caption.length * 9.6 + 22, 24, 12); c.fill();
  text(c, caption, origin.x + 25 + (caption.length * 9.6) / 2, origin.y + PANEL.h - 23, 'bold 13px Georgia, serif', '#ffe9b8');
}

function drawFooter(c, s) {
  for (const b of BUTTONS) {
    const label = b.id === 'hint' ? `HINT ×${s.hints}  (H)` : b.id === 'mute' ? (s.muted ? 'SOUND OFF  (M)' : 'SOUND ON  (M)') : b.label;
    c.fillStyle = b.id === 'hint' && s.hints > 0 ? '#2f6f5e' : 'rgba(255,255,255,0.09)';
    rr(c, b.x, b.y, b.w, b.h, 12); c.fill();
    c.strokeStyle = 'rgba(255,201,110,0.45)'; c.lineWidth = 1.6; rr(c, b.x, b.y, b.w, b.h, 12); c.stroke();
    text(c, label, b.x + b.w / 2, b.y + b.h / 2 + 1, 'bold 16px Georgia, serif', '#ffe9b8');
  }
  text(c, 'Click either picture · miss = −5s', 846, 672, '15.5px Georgia, serif', '#9a88bc');
}

function overlay(c, title, lines, foot) {
  c.fillStyle = 'rgba(14,9,30,0.72)';
  c.fillRect(0, 0, VIEW.w, VIEW.h);
  c.fillStyle = 'rgba(36,23,64,0.96)';
  rr(c, 340, 168, 600, 384, 22); c.fill();
  c.strokeStyle = '#e8b23a'; c.lineWidth = 2.6; rr(c, 340, 168, 600, 384, 22); c.stroke();
  text(c, title, 640, 232, 'bold 46px Georgia, serif', '#ffe9b8');
  lines.forEach((line, i) => text(c, line, 640, 292 + i * 34, '19px Georgia, serif', '#e6dcf5'));
  text(c, foot, 640, 508, 'bold 18px Georgia, serif', '#7fe8c9');
}

function drawTitle(c, s) {
  overlay(c, 'TWIN MARKETS', [
    'Two pictures, side by side. Almost the same.',
    'Find every quiet change before the clock runs out:',
    'a lantern turned teal, a cat that wandered off,',
    'a sign that changed its mind…',
    '',
    '3 scenes · 8, 9 then 10 differences · hints if you must',
    'a wrong click costs 5 seconds — look twice, tap once',
  ], 'CLICK OR PRESS ENTER TO START THE HUNT');
}
function drawClear(c, s) {
  const last = s.levelIndex >= 2;
  overlay(c, last ? 'ALL THREE SCENES CLEAR!' : 'SCENE CLEAR!', [
    `${s.level.name} — every difference found.`,
    `Time left ${Math.ceil(s.timeLeft)}s · time bonus +${s.lastBonus}`,
    `Misses ${s.misses} · hints used ${s.level.hints - s.hints}`,
    `Score ${s.score}`,
    '',
    last ? 'The twins are twins again. Beautifully spotted.' : 'The next pair of pictures is already lying to you.',
  ], last ? 'PRESS ENTER TO HUNT AGAIN FROM THE MARKET' : 'PRESS ENTER FOR THE NEXT SCENE');
}
function drawOver(c, s) {
  const remain = s.level.differences.length - s.found.size;
  overlay(c, 'TIME UP', [
    `${s.level.name} kept ${remain} secret${remain === 1 ? '' : 's'}.`,
    `Found ${s.found.size} of ${s.level.differences.length} · score ${s.score}`,
    '',
    'The differences are ringed in amber — study them,',
    'then take the scene again with fresh eyes.',
  ], 'PRESS ENTER TO RETRY THIS SCENE');
}
function drawToast(c, s) {
  c.globalAlpha = Math.min(1, s.toastT);
  c.fillStyle = 'rgba(20,14,40,0.92)';
  const w = Math.max(320, s.toast.length * 10.4);
  rr(c, 640 - w / 2, 622, w, 40, 20); c.fill();
  c.strokeStyle = 'rgba(127,232,201,0.7)'; c.lineWidth = 1.6; rr(c, 640 - w / 2, 622, w, 40, 20); c.stroke();
  text(c, s.toast, 640, 643, 'italic 17px Georgia, serif', '#d9f5e8');
  c.globalAlpha = 1;
}
