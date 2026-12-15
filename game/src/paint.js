// Procedural painters for the twin pictures. paintScene(ctx, levelId, variant)
// draws one 560x500 panel; variant 1 quietly applies that level's differences,
// so the two panels are the same code with a handful of honest changes.
import { PANEL } from './scenes.js';

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}
function circ(c, x, y, r, fill) {
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function grad(c, x0, y0, x1, y1, stops) {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  for (const [at, col] of stops) g.addColorStop(at, col);
  return g;
}
// Deterministic scatter so both panels (and every screenshot) agree.
function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
function stars(c, seed, n, ymax, col) {
  const r = rng(seed);
  c.fillStyle = col;
  for (let i = 0; i < n; i++) {
    const x = r() * PANEL.w, y = r() * ymax, s = 0.8 + r() * 1.9;
    c.globalAlpha = 0.35 + r() * 0.65;
    c.beginPath();
    c.moveTo(x, y - s * 2); c.lineTo(x + s * 0.55, y - s * 0.55); c.lineTo(x + s * 2, y);
    c.lineTo(x + s * 0.55, y + s * 0.55); c.lineTo(x, y + s * 2); c.lineTo(x - s * 0.55, y + s * 0.55);
    c.lineTo(x - s * 2, y); c.lineTo(x - s * 0.55, y - s * 0.55);
    c.closePath(); c.fill();
  }
  c.globalAlpha = 1;
}
function lantern(c, x, y, r, col, glow) {
  if (glow) {
    const g = c.createRadialGradient(x, y, 2, x, y, r * 3.4);
    g.addColorStop(0, 'rgba(255,196,96,0.5)');
    g.addColorStop(1, 'rgba(255,196,96,0)');
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r * 3.4, 0, Math.PI * 2); c.fill();
  }
  c.strokeStyle = 'rgba(40,24,16,0.8)'; c.lineWidth = 1.6;
  c.beginPath(); c.moveTo(x, y - r - 12); c.lineTo(x, y - r); c.stroke();
  const body = grad(c, x - r, y, x + r, y, [[0, col], [0.5, '#fff3d6'], [1, col]]);
  c.fillStyle = body;
  c.beginPath(); c.ellipse(x, y, r, r * 1.18, 0, 0, Math.PI * 2); c.fill();
  c.strokeStyle = 'rgba(90,40,20,0.45)'; c.lineWidth = 1;
  for (const k of [-0.62, -0.3, 0, 0.3, 0.62]) {
    c.beginPath(); c.ellipse(x, y, Math.abs(r * k) + 0.6, r * 1.18, 0, 0, Math.PI * 2); c.stroke();
  }
  c.fillStyle = '#5a3418';
  c.fillRect(x - r * 0.42, y - r * 1.3, r * 0.84, 5);
  c.fillRect(x - r * 0.42, y + r * 1.18, r * 0.84, 5);
  c.strokeStyle = '#c9452c'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(x, y + r * 1.24); c.lineTo(x, y + r * 1.24 + 13); c.stroke();
  circ(c, x, y + r * 1.24 + 16, 3.2, '#e8b23a');
}
function cat(c, x, y, s, col, awake) {
  c.fillStyle = col;
  c.beginPath(); c.ellipse(x, y, 26 * s, 15 * s, 0, 0, Math.PI * 2); c.fill(); // body loaf
  circ(c, x - 20 * s, y - 9 * s, 12 * s, col); // head
  for (const dx of [-29, -12]) { // ears
    c.beginPath();
    c.moveTo(x + dx * s, y - 17 * s);
    c.lineTo(x + (dx + 4) * s, y - 29 * s);
    c.lineTo(x + (dx + 9) * s, y - 16 * s);
    c.closePath(); c.fill();
  }
  c.strokeStyle = col; c.lineWidth = 6 * s; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x + 24 * s, y + 4 * s);
  c.quadraticCurveTo(x + 42 * s, y - 4 * s, x + 38 * s, y - (awake ? 24 : 12) * s); c.stroke();
  c.strokeStyle = 'rgba(30,20,26,0.85)'; c.lineWidth = 1.8 * s;
  for (const dx of [-25, -15]) {
    c.beginPath();
    if (awake) { circ(c, x + dx * s, y - 10 * s, 1.9 * s, '#221826'); }
    else { c.arc(x + dx * s, y - 11 * s, 3.4 * s, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke(); }
  }
  c.beginPath(); c.arc(x - 20 * s, y - 4 * s, 3 * s, 0.1 * Math.PI, 0.9 * Math.PI); c.stroke();
  c.fillStyle = '#e88ca0';
  c.beginPath(); c.moveTo(x - 22 * s, y - 6 * s); c.lineTo(x - 18 * s, y - 6 * s); c.lineTo(x - 20 * s, y - 3.4 * s); c.closePath(); c.fill();
}
function jar(c, x, y, w, h, col, lid) {
  c.fillStyle = col;
  c.beginPath();
  c.moveTo(x - w / 2, y);
  c.quadraticCurveTo(x - w / 2 - 3, y - h * 0.55, x - w * 0.3, y - h * 0.82);
  c.lineTo(x - w * 0.3, y - h);
  c.lineTo(x + w * 0.3, y - h);
  c.lineTo(x + w * 0.3, y - h * 0.82);
  c.quadraticCurveTo(x + w / 2 + 3, y - h * 0.55, x + w / 2, y);
  c.closePath(); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.28)';
  c.fillRect(x - w * 0.32, y - h * 0.78, w * 0.16, h * 0.62);
  c.fillStyle = lid;
  rr(c, x - w * 0.38, y - h - 7, w * 0.76, 9, 3); c.fill();
}
function crate(c, x, y, w, h, col) {
  c.fillStyle = col; c.fillRect(x, y, w, h);
  c.strokeStyle = 'rgba(60,36,18,0.55)'; c.lineWidth = 2;
  c.strokeRect(x + 1, y + 1, w - 2, h - 2);
  c.beginPath();
  c.moveTo(x, y + h / 3); c.lineTo(x + w, y + h / 3);
  c.moveTo(x, y + (2 * h) / 3); c.lineTo(x + w, y + (2 * h) / 3);
  c.moveTo(x, y); c.lineTo(x + w, y + h);
  c.moveTo(x + w, y); c.lineTo(x, y + h);
  c.stroke();
}

// ---- Level 1: Pasar Malam -------------------------------------------------
function paintMarket(c, v) {
  c.fillStyle = grad(c, 0, 0, 0, PANEL.h, [[0, '#1b1440'], [0.45, '#3a2060'], [0.72, '#7a3358'], [1, '#2a1830']]);
  c.fillRect(0, 0, PANEL.w, PANEL.h);
  stars(c, 41, 90, 230, '#ffe9b8');
  // Moon (difference: crescent vs full)
  const mx = 472, my = 66;
  const halo = c.createRadialGradient(mx, my, 8, mx, my, 78);
  halo.addColorStop(0, 'rgba(255,238,190,0.55)'); halo.addColorStop(1, 'rgba(255,238,190,0)');
  c.fillStyle = halo; c.beginPath(); c.arc(mx, my, 78, 0, Math.PI * 2); c.fill();
  circ(c, mx, my, 30, '#f7e3ac');
  circ(c, mx - 9, my - 6, 5, 'rgba(214,178,110,0.7)');
  circ(c, mx + 8, my + 11, 4, 'rgba(214,178,110,0.6)');
  if (v === 0) circ(c, mx + 17, my - 9, 26, '#241a4e'); // the bite
  // Rooftops silhouette
  c.fillStyle = '#241636';
  const roofs = [[0, 196, 92], [78, 168, 84], [150, 204, 96], [236, 158, 88], [316, 192, 92], [398, 166, 84], [472, 200, 88]];
  for (const [x, y, w] of roofs) {
    c.fillRect(x, y, w, 150);
    c.beginPath(); c.moveTo(x - 6, y); c.lineTo(x + w / 2, y - 30); c.lineTo(x + w + 6, y); c.closePath(); c.fill();
  }
  // Windows; one goes dark in variant 1
  const wins = [[34, 226], [104, 204], [188, 238], [262, 196], [318, 176], [356, 230], [428, 202], [500, 236], [70, 262], [282, 240], [466, 268]];
  wins.forEach(([x, y], i) => {
    const dark = v === 1 && x === 318 && y === 176;
    c.fillStyle = dark ? '#191126' : (i % 3 === 0 ? '#ffd98a' : '#ffb45e');
    rr(c, x, y, 17, 23, 3); c.fill();
    c.strokeStyle = 'rgba(30,18,40,0.8)'; c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(x + 8.5, y); c.lineTo(x + 8.5, y + 23); c.moveTo(x, y + 11.5); c.lineTo(x + 17, y + 11.5); c.stroke();
  });
  // Lantern strings
  const strings = [
    { y: 96, sag: 34, cols: ['#e2483d', '#f2a03d', '#e2483d', '#f2d13d', '#e2483d', '#f2a03d', '#e2483d'] },
    { y: 140, sag: 26, cols: ['#f2a03d', '#e2483d', '#f2d13d', '#e2483d', '#f2a03d', '#e2483d'] },
  ];
  strings.forEach((s, si) => {
    c.strokeStyle = 'rgba(20,12,30,0.85)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(-6, s.y);
    c.quadraticCurveTo(PANEL.w / 2, s.y + s.sag * 2, PANEL.w + 6, s.y - 8); c.stroke();
    s.cols.forEach((col, i) => {
      const t = (i + 0.5) / s.cols.length;
      const x = -6 + t * (PANEL.w + 12);
      const y = (1 - t) * (1 - t) * s.y + 2 * (1 - t) * t * (s.y + s.sag * 2) + t * t * (s.y - 8);
      let use = col;
      if (si === 0 && i === 2) { use = v === 1 ? '#2fb7a5' : '#e2483d'; }
      lantern(c, x, y + 26, si === 0 ? 17 : 14, use, true);
    });
  });
  // Ground
  c.fillStyle = grad(c, 0, 330, 0, 500, [[0, '#4a2440'], [1, '#241428']]);
  c.fillRect(0, 330, PANEL.w, 170);
  const r = rng(7);
  c.fillStyle = 'rgba(255,190,120,0.13)';
  for (let i = 0; i < 46; i++) { c.beginPath(); c.ellipse(r() * 560, 344 + r() * 148, 14 + r() * 30, 3.4, 0, 0, Math.PI * 2); c.fill(); }
  // Left stall with sign (difference: TEH vs KOPI)
  stall(c, 26, 252, 196, '#c9452c', '#f6e3c2');
  c.fillStyle = '#3a1f14'; rr(c, 62, 196, 112, 46, 8); c.fill();
  c.strokeStyle = '#e8b23a'; c.lineWidth = 3; rr(c, 62, 196, 112, 46, 8); c.stroke();
  c.fillStyle = '#ffe9b8'; c.font = 'bold 30px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(v === 1 ? 'KOPI' : 'TEH', 118, 220);
  c.font = '11px Georgia, serif'; c.fillStyle = '#f2c98a';
  c.fillText(v === 1 ? '· kopi tubruk ·' : '· teh melati ·', 118, 240 - 6);
  // Right stall (difference: awning stripes)
  stall(c, 338, 252, 196, v === 1 ? '#2f7f8f' : '#7a4fa3', '#f6e3c2');
  // Counter goods: jars (difference: extra jar), fruit, bowls
  jar(c, 66, 372, 34, 52, '#c9452c', '#e8b23a');
  jar(c, 108, 372, 30, 44, '#e8873a', '#7a3418');
  jar(c, 146, 372, 34, 56, '#8fbf4d', '#5a3418');
  jar(c, 186, 372, 28, 42, '#d9b23a', '#8f5a1e');
  jar(c, 218, 388, 30, 46, '#b5533c', '#e8b23a');
  if (v === 1) jar(c, 252, 388, 32, 54, '#2fb7a5', '#14423c');
  else { c.fillStyle = '#8a5f30'; c.beginPath(); c.ellipse(252, 382, 24, 8, 0, 0, Math.PI * 2); c.fill(); }
  fruitPile(c, 386, 366, '#f28c3d');
  fruitPile(c, 438, 366, '#d94f6a');
  fruitPile(c, 490, 366, '#a8c94d');
  // Crates + cat (difference: cat gone)
  crate(c, 404, 408, 62, 48, '#9a6a38');
  crate(c, 472, 420, 56, 42, '#7d5527');
  crate(c, 36, 416, 58, 44, '#8a5f30');
  if (v === 0) cat(c, 448, 400, 1.05, '#3d2c46', false);
  else { circ(c, 448, 398, 9, '#f2a03d'); circ(c, 462, 404, 7, '#e2483d'); circ(c, 434, 405, 7, '#f2d13d'); }
  // Flower basket (difference: colour)
  basket(c, 96, 452, v === 1 ? '#7a4fa3' : '#e85d8a', v === 1 ? '#b79ae0' : '#ffb3c8');
  // String bulbs foreground + hanging sign right
  c.fillStyle = '#2c1a3e'; rr(c, 486, 300, 58, 34, 6); c.fill();
  c.strokeStyle = '#e8b23a'; c.lineWidth = 2; rr(c, 486, 300, 58, 34, 6); c.stroke();
  c.fillStyle = '#ffe9b8'; c.font = 'bold 15px Georgia, serif';
  c.fillText('SATE', 515, 318);
  vignette(c);
}
function stall(c, x, y, w, stripe, cloth) {
  c.fillStyle = '#4a2c18';
  c.fillRect(x + 8, y + 34, 9, 128); c.fillRect(x + w - 17, y + 34, 9, 128);
  // awning
  for (let i = 0; i < 8; i++) {
    c.fillStyle = i % 2 ? cloth : stripe;
    const ax = x + (i * w) / 8;
    c.beginPath();
    c.moveTo(ax, y + 34); c.lineTo(ax + w / 16, y); c.lineTo(ax + w / 8, y + 34);
    c.arc(ax + w / 16, y + 34, w / 16, 0, Math.PI);
    c.closePath(); c.fill();
  }
  c.fillStyle = 'rgba(0,0,0,0.18)'; c.fillRect(x, y + 34, w, 8);
  // counter
  c.fillStyle = '#6b4226'; rr(c, x + 2, y + 112, w - 4, 16, 4); c.fill();
  c.fillStyle = '#54331d'; c.fillRect(x + 10, y + 128, w - 20, 42);
  c.strokeStyle = 'rgba(30,18,10,0.5)'; c.lineWidth = 2;
  for (let i = 1; i < 5; i++) { c.beginPath(); c.moveTo(x + 10 + (i * (w - 20)) / 5, y + 128); c.lineTo(x + 10 + (i * (w - 20)) / 5, y + 170); c.stroke(); }
}
function fruitPile(c, x, y, col) {
  const pts = [[-26, 0], [0, 0], [26, 0], [-13, -17], [13, -17], [0, -33]];
  for (const [dx, dy] of pts) {
    circ(c, x + dx, y + dy, 15, col);
    circ(c, x + dx - 5, y + dy - 5, 4.6, 'rgba(255,255,255,0.45)');
    c.strokeStyle = '#4d7a2e'; c.lineWidth = 2.4;
    c.beginPath(); c.moveTo(x + dx, y + dy - 14); c.quadraticCurveTo(x + dx + 4, y + dy - 21, x + dx + 9, y + dy - 20); c.stroke();
  }
  c.fillStyle = '#7d5527';
  c.beginPath(); c.moveTo(x - 46, y + 12); c.lineTo(x + 46, y + 12); c.lineTo(x + 34, y + 34); c.lineTo(x - 34, y + 34); c.closePath(); c.fill();
}
function basket(c, x, y, col, pale) {
  const r = rng(99);
  for (let i = 0; i < 15; i++) {
    const fx = x - 34 + r() * 68, fy = y - 26 + r() * 24;
    c.strokeStyle = '#4d7a2e'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(x, y + 8); c.lineTo(fx, fy); c.stroke();
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      circ(c, fx + Math.cos(a) * 6, fy + Math.sin(a) * 6, 5.4, i % 3 ? col : pale);
    }
    circ(c, fx, fy, 3.6, '#ffe9b8');
  }
  c.fillStyle = '#9a6a38';
  c.beginPath(); c.moveTo(x - 42, y + 4); c.lineTo(x + 42, y + 4); c.lineTo(x + 30, y + 44); c.lineTo(x - 30, y + 44); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(60,36,18,0.6)'; c.lineWidth = 2;
  for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(x - 40 + i * 4, y + 14 + i * 9); c.lineTo(x + 40 - i * 4, y + 14 + i * 9); c.stroke(); }
}
function vignette(c) {
  const g = c.createRadialGradient(280, 240, 210, 280, 250, 430);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(10,4,20,0.34)');
  c.fillStyle = g; c.fillRect(0, 0, PANEL.w, PANEL.h);
}

// ---- Level 2: Harbor Dawn -------------------------------------------------
function gull(c, x, y, s, col) {
  c.strokeStyle = col; c.lineWidth = 2.6 * s; c.lineCap = 'round';
  c.beginPath();
  c.moveTo(x - 15 * s, y + 3 * s);
  c.quadraticCurveTo(x - 6 * s, y - 7 * s, x, y);
  c.quadraticCurveTo(x + 6 * s, y - 7 * s, x + 15 * s, y + 3 * s);
  c.stroke();
}
function paintHarbor(c, v) {
  c.fillStyle = grad(c, 0, 0, 0, PANEL.h, [[0, '#2c3e70'], [0.38, '#7a6a9e'], [0.58, '#e88a5e'], [0.66, '#f7c873'], [1, '#1d3550']]);
  c.fillRect(0, 0, PANEL.w, PANEL.h);
  stars(c, 23, 34, 120, '#ffffff');
  // Sun (difference: higher in variant 1)
  const sx = 96, sy = v === 1 ? 62 : 92;
  const sg = c.createRadialGradient(sx, sy, 6, sx, sy, 110);
  sg.addColorStop(0, 'rgba(255,214,140,0.85)'); sg.addColorStop(1, 'rgba(255,214,140,0)');
  c.fillStyle = sg; c.beginPath(); c.arc(sx, sy, 110, 0, Math.PI * 2); c.fill();
  circ(c, sx, sy, 30, '#ffd98a');
  circ(c, sx, sy, 24, '#ffe9b8');
  // Clouds
  cloud(c, 250, 70, 1.1, 'rgba(255,205,170,0.75)');
  cloud(c, 430, 48, 0.85, 'rgba(255,190,160,0.65)');
  cloud(c, 150, 140, 0.7, 'rgba(240,180,180,0.5)');
  // Gulls (difference: one more)
  const flock = [[292, 76, 1], [330, 58, 0.85], [366, 84, 1.1], [404, 64, 0.8], [262, 104, 0.75]];
  for (const [x, y, s] of flock) gull(c, x, y, s, '#2c2a44');
  if (v === 1) gull(c, 330, 96, 1.05, '#2c2a44');
  else gull(c, 330, 96, 0.001, 'rgba(0,0,0,0)');
  // Distant headland + lighthouse (difference: stripe order)
  c.fillStyle = '#33406e';
  c.beginPath(); c.moveTo(380, 330); c.quadraticCurveTo(470, 250, 560, 286); c.lineTo(560, 340); c.lineTo(380, 340); c.closePath(); c.fill();
  lighthouse(c, 486, 292, v);
  // Sea
  c.fillStyle = grad(c, 0, 330, 0, 500, [[0, '#2e5a7d'], [0.4, '#24486b'], [1, '#16283f']]);
  c.fillRect(0, 330, PANEL.w, 170);
  const r = rng(31);
  for (let i = 0; i < 70; i++) {
    const x = r() * 560, y = 338 + r() * 154, w = 12 + r() * 42;
    c.strokeStyle = `rgba(255,${190 + Math.floor(r() * 50)},140,${0.1 + r() * 0.3})`;
    c.lineWidth = 2;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y); c.stroke();
  }
  // Sun glitter path
  for (let i = 0; i < 26; i++) {
    const y = 336 + i * 6.4, w = 16 + r() * 54;
    c.strokeStyle = 'rgba(255,205,120,0.5)'; c.lineWidth = 2.6;
    c.beginPath(); c.moveTo(96 - w / 2 + (r() - 0.5) * 26, y); c.lineTo(96 + w / 2, y); c.stroke();
  }
  // Big fishing boat
  boat(c, v);
  // Small boat right
  c.save(); c.translate(404, 368); c.scale(0.52, 0.52);
  hull(c, '#7a4fa3', 'LARAS');
  c.strokeStyle = '#4a2c18'; c.lineWidth = 7;
  c.beginPath(); c.moveTo(0, -6); c.lineTo(0, -150); c.stroke();
  c.fillStyle = '#f6e3c2';
  c.beginPath(); c.moveTo(4, -146); c.lineTo(4, -18); c.lineTo(88, -18); c.closePath(); c.fill();
  c.restore();
  // Quay foreground right with lamp (difference: lamp out) + crates (difference: one gone)
  c.fillStyle = '#3a2c34'; c.fillRect(356, 438, 204, 62);
  c.fillStyle = '#54404a'; c.fillRect(356, 438, 204, 10);
  lampPost(c, 392, 438, v === 0);
  crate(c, 428, 402, 54, 40, '#9a6a38');
  if (v === 0) crate(c, 472, 388, 50, 38, '#7d5527');
  else { circ(c, 497, 420, 12, '#c9d6e2'); circ(c, 484, 428, 9, '#aebfd2'); }
  crate(c, 486, 428, 48, 34, '#8a5f30');
  // Buoy (difference: drifted + colour)
  const bx = v === 1 ? 326 : 300, by = v === 1 ? 428 : 414;
  c.fillStyle = v === 1 ? '#2fb7a5' : '#e2483d';
  c.beginPath(); c.moveTo(bx - 17, by + 16); c.lineTo(bx, by - 26); c.lineTo(bx + 17, by + 16); c.closePath(); c.fill();
  c.fillStyle = '#f6e3c2'; c.fillRect(bx - 11, by - 4, 22, 8);
  circ(c, bx, by - 30, 5, '#ffd98a');
  c.strokeStyle = 'rgba(255,220,170,0.55)'; c.lineWidth = 2;
  c.beginPath(); c.ellipse(bx, by + 20, 30, 6, 0, 0, Math.PI * 2); c.stroke();
  vignette(c);
}
function cloud(c, x, y, s, col) {
  c.fillStyle = col;
  for (const [dx, dy, r] of [[-46, 6, 22], [-18, -6, 30], [16, -10, 34], [48, 4, 24], [0, 8, 30]]) {
    c.beginPath(); c.ellipse(x + dx * s, y + dy * s, r * s, r * 0.52 * s, 0, 0, Math.PI * 2); c.fill();
  }
}
function lighthouse(c, x, baseY, v) {
  const cols = v === 1 ? ['#f2ede2', '#e2483d', '#f2ede2', '#e2483d'] : ['#e2483d', '#f2ede2', '#e2483d', '#f2ede2'];
  for (let i = 0; i < 4; i++) {
    const y0 = baseY - i * 34, w0 = 30 - i * 3.4, w1 = 30 - (i + 1) * 3.4;
    c.fillStyle = cols[i];
    c.beginPath();
    c.moveTo(x - w0 / 2, y0); c.lineTo(x + w0 / 2, y0);
    c.lineTo(x + w1 / 2, y0 - 34); c.lineTo(x - w1 / 2, y0 - 34);
    c.closePath(); c.fill();
  }
  const top = baseY - 136;
  c.fillStyle = '#2c2a44'; c.fillRect(x - 15, top - 8, 30, 10);
  c.fillStyle = '#ffd98a'; rr(c, x - 10, top - 30, 20, 22, 3); c.fill();
  const beam = c.createRadialGradient(x, top - 19, 2, x, top - 19, 66);
  beam.addColorStop(0, 'rgba(255,220,140,0.75)'); beam.addColorStop(1, 'rgba(255,220,140,0)');
  c.fillStyle = beam; c.beginPath(); c.arc(x, top - 19, 66, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#2c2a44';
  c.beginPath(); c.moveTo(x - 16, top - 30); c.lineTo(x, top - 48); c.lineTo(x + 16, top - 30); c.closePath(); c.fill();
  c.fillStyle = '#4a2c18'; rr(c, x - 7, baseY - 26, 14, 26, 6); c.fill();
}
function hull(c, col, name) {
  c.fillStyle = col;
  c.beginPath();
  c.moveTo(-118, 0); c.lineTo(122, 0); c.lineTo(92, 44);
  c.quadraticCurveTo(0, 62, -84, 44);
  c.closePath(); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.22)'; c.fillRect(-118, 0, 240, 9);
  c.fillStyle = '#f6e3c2'; c.font = 'bold 21px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(name, -58, 26);
  for (const dx of [6, 42, 78]) { circ(c, dx, 25, 8, '#ffe9b8'); circ(c, dx, 25, 5, '#7a5a2e'); }
}
function boat(c, v) {
  c.save(); c.translate(168, 372);
  // mast + flag (difference: flag colour) + rigging
  c.strokeStyle = '#4a2c18'; c.lineWidth = 7; c.lineCap = 'round';
  c.beginPath(); c.moveTo(6, -4); c.lineTo(6, -218); c.stroke();
  c.lineWidth = 2; c.strokeStyle = 'rgba(40,30,50,0.65)';
  c.beginPath(); c.moveTo(6, -212); c.lineTo(-112, -2); c.moveTo(6, -212); c.lineTo(116, -2); c.stroke();
  c.fillStyle = v === 1 ? '#2fb7a5' : '#e2483d';
  c.beginPath(); c.moveTo(8, -218); c.quadraticCurveTo(34, -212, 52, -218);
  c.quadraticCurveTo(34, -204, 8, -200); c.closePath(); c.fill();
  // sails (difference: patch on big sail)
  c.fillStyle = '#f8ecd4';
  c.beginPath(); c.moveTo(14, -206); c.quadraticCurveTo(84, -120, 104, -14); c.lineTo(14, -14); c.closePath(); c.fill();
  c.fillStyle = 'rgba(220,190,150,0.55)';
  c.beginPath(); c.moveTo(14, -206); c.quadraticCurveTo(50, -120, 58, -14); c.lineTo(14, -14); c.closePath(); c.fill();
  if (v === 0) {
    c.fillStyle = '#c9452c';
    c.save(); c.translate(58, -92); c.rotate(-0.12);
    rr(c, -19, -15, 38, 30, 3); c.fill();
    c.strokeStyle = '#f6e3c2'; c.lineWidth = 2; c.setLineDash([5, 4]);
    rr(c, -15, -11, 30, 22, 2); c.stroke(); c.setLineDash([]);
    c.restore();
  }
  c.fillStyle = '#efdcba';
  c.beginPath(); c.moveTo(-2, -196); c.quadraticCurveTo(-72, -116, -96, -14); c.lineTo(-2, -14); c.closePath(); c.fill();
  // cabin + lanterns
  c.fillStyle = '#6b4226'; rr(c, -64, -52, 62, 50, 5); c.fill();
  c.fillStyle = '#ffd98a'; rr(c, -52, -42, 16, 16, 3); c.fill(); rr(c, -28, -42, 16, 16, 3); c.fill();
  c.fillStyle = '#4a2c18'; c.fillRect(-70, -60, 74, 10);
  lantern(c, 96, -34, 11, '#e2483d', true);
  lantern(c, -104, -30, 10, '#f2a03d', true);
  // hull (difference: name)
  hull(c, '#2f6f7d', v === 1 ? 'BAYU' : 'SENJA');
  c.restore();
  c.strokeStyle = 'rgba(255,220,170,0.4)'; c.lineWidth = 2.4;
  c.beginPath(); c.ellipse(168, 430, 128, 9, 0, 0, Math.PI * 2); c.stroke();
}
function lampPost(c, x, baseY, lit) {
  c.strokeStyle = '#241c2c'; c.lineWidth = 6; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x, baseY); c.lineTo(x, baseY - 104); c.stroke();
  c.lineWidth = 4;
  c.beginPath(); c.moveTo(x, baseY - 104); c.quadraticCurveTo(x + 4, baseY - 122, x + 20, baseY - 120); c.stroke();
  if (lit) {
    const g = c.createRadialGradient(x + 22, baseY - 106, 2, x + 22, baseY - 106, 58);
    g.addColorStop(0, 'rgba(255,214,140,0.8)'); g.addColorStop(1, 'rgba(255,214,140,0)');
    c.fillStyle = g; c.beginPath(); c.arc(x + 22, baseY - 106, 58, 0, Math.PI * 2); c.fill();
  }
  c.fillStyle = lit ? '#ffe9b8' : '#4a4458';
  c.beginPath(); c.arc(x + 22, baseY - 106, 11, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#241c2c';
  c.beginPath(); c.moveTo(x + 8, baseY - 114); c.lineTo(x + 22, baseY - 128); c.lineTo(x + 36, baseY - 114); c.closePath(); c.fill();
}

// ---- Level 3: Garden Tea House --------------------------------------------
function paintGarden(c, v) {
  c.fillStyle = grad(c, 0, 0, 0, PANEL.h, [[0, '#bfe3ea'], [0.42, '#e8f2d8'], [0.7, '#b7d69a'], [1, '#6f9a5e']]);
  c.fillRect(0, 0, PANEL.w, PANEL.h);
  circ(c, 512, 54, 26, 'rgba(255,244,200,0.95)');
  cloud(c, 300, 56, 0.8, 'rgba(255,255,255,0.8)');
  cloud(c, 96, 44, 0.6, 'rgba(255,255,255,0.7)');
  // Tea house right
  teaHouse(c, v);
  // Blossom tree left (difference: pink vs white)
  blossomTree(c, 118, 300, v === 1 ? '#f7f3ea' : '#f2a7c3', v === 1 ? '#e3d9c8' : '#e87fa8');
  // Bamboo fence + shrubs
  c.fillStyle = '#c9b078';
  for (let x = 196; x < 356; x += 16) { rr(c, x, 252 + ((x / 16) % 2) * 8, 11, 86, 5); c.fill(); }
  c.fillStyle = '#a98f56'; c.fillRect(192, 282, 168, 8); c.fillRect(192, 316, 168, 8);
  shrub(c, 250, 348, 1.1); shrub(c, 330, 356, 0.9); shrub(c, 52, 366, 1);
  // Stone lantern (difference: lit)
  stoneLantern(c, 468, 218, v === 1);
  // Butterfly (difference: present)
  if (v === 1) butterfly(c, 330, 96, '#7a4fa3', '#e8873a');
  else butterfly(c, 330, 96, '#4d8fc9', '#f2d13d');
  gull(c, 430, 74, 0.8, 'rgba(70,90,110,0.7)');
  // Lawn + stepping stones
  c.fillStyle = grad(c, 0, 356, 0, 500, [[0, '#8fbf6e'], [1, '#5d8a4a']]);
  c.fillRect(0, 356, PANEL.w, 144);
  const r = rng(53);
  c.strokeStyle = 'rgba(70,120,60,0.6)'; c.lineWidth = 2;
  for (let i = 0; i < 90; i++) {
    const x = r() * 560, y = 366 + r() * 128;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + (r() - 0.5) * 7, y - 8 - r() * 8); c.stroke();
  }
  for (const [x, y, w] of [[150, 478, 62], [238, 462, 54], [322, 478, 60], [404, 462, 50]]) {
    c.fillStyle = '#b9bfae';
    c.beginPath(); c.ellipse(x, y, w / 2, 13, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.35)';
    c.beginPath(); c.ellipse(x - 8, y - 4, w / 3.4, 6, 0, 0, Math.PI * 2); c.fill();
  }
  // Pond bottom right with koi (difference: spots)
  pond(c, v);
  // Tea table centre: umbrella (difference: colour), teapot (difference: colour), cups (difference: third cup)
  umbrella(c, 348, 226, v === 1 ? '#2f7f8f' : '#c9452c');
  c.fillStyle = '#6b4226';
  c.beginPath(); c.ellipse(252, 352, 104, 20, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#54331d'; c.fillRect(240, 352, 24, 52);
  c.beginPath(); c.ellipse(252, 408, 52, 10, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#8a5f30';
  c.beginPath(); c.ellipse(252, 346, 104, 19, 0, 0, Math.PI * 2); c.fill();
  teapot(c, 210, 338, v === 1 ? '#7fb8a4' : '#b5533c');
  cup(c, 268, 342); cup(c, 300, 348);
  if (v === 1) cup(c, 292, 330);
  else { circ(c, 292, 336, 7, '#f2a7c3'); circ(c, 306, 340, 5.4, '#e87fa8'); }
  // Cushion cat (difference: awake)
  c.fillStyle = '#7a4fa3';
  c.beginPath(); c.ellipse(96, 378, 58, 17, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#9370c4';
  c.beginPath(); c.ellipse(96, 372, 58, 16, 0, 0, Math.PI * 2); c.fill();
  cat(c, 96, 360, 1.15, '#e8e2d4', v === 1);
  // Iris bed (difference: yellow gone)
  irisBed(c, 170, 452, v);
  // Hanging sign on house post (difference: flipped glyphs)
  c.fillStyle = '#4a2c18'; rr(c, 482, 286, 36, 62, 5); c.fill();
  c.strokeStyle = '#e8b23a'; c.lineWidth = 2.4; rr(c, 482, 286, 36, 62, 5); c.stroke();
  c.fillStyle = '#ffe9b8'; c.font = 'bold 19px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(v === 1 ? '庭' : '茶', 500, 306);
  c.fillText(v === 1 ? '茶' : '庭', 500, 332);
  vignette(c);
}
function shrub(c, x, y, s) {
  for (const [dx, dy, r, col] of [[-34, 6, 30, '#5d8a4a'], [0, -10, 38, '#6f9a5e'], [34, 8, 28, '#557f45'], [-12, 12, 26, '#7cab68'], [18, -2, 26, '#86b873']]) {
    circ(c, x + dx * s, y + dy * s, r * s, col);
  }
  const r = rng(x);
  for (let i = 0; i < 14; i++) circ(c, x - 44 * s + r() * 88 * s, y - 26 * s + r() * 44 * s, 3.2, i % 3 ? '#f2a7c3' : '#ffe9b8');
}
function blossomTree(c, x, baseY, col, deep) {
  c.strokeStyle = '#4a3226'; c.lineCap = 'round';
  c.lineWidth = 17;
  c.beginPath(); c.moveTo(x, baseY); c.quadraticCurveTo(x - 12, baseY - 80, x + 6, baseY - 142); c.stroke();
  c.lineWidth = 9;
  for (const [dx, dy] of [[-72, -196], [-30, -222], [44, -214], [84, -178], [8, -238]]) {
    c.beginPath(); c.moveTo(x + 4, baseY - 128);
    c.quadraticCurveTo(x + dx * 0.55, baseY - 168, x + dx, baseY + dy + 40); c.stroke();
  }
  const puffs = [[-78, -196, 46], [-34, -228, 54], [22, -240, 58], [76, -208, 48], [104, -162, 36], [-104, -156, 38], [0, -196, 52], [48, -168, 42], [-52, -168, 42]];
  for (const [dx, dy, r] of puffs) {
    circ(c, x + dx, baseY + dy + 44, r, col);
    circ(c, x + dx - r * 0.3, baseY + dy + 44 - r * 0.34, r * 0.55, 'rgba(255,255,255,0.5)');
    circ(c, x + dx + r * 0.34, baseY + dy + 44 + r * 0.3, r * 0.42, deep);
  }
  const r = rng(17);
  c.fillStyle = col;
  for (let i = 0; i < 30; i++) {
    c.globalAlpha = 0.55 + r() * 0.45;
    c.beginPath(); c.ellipse(x - 90 + r() * 210, baseY - 150 + r() * 150, 4.6, 2.8, r() * 3, 0, Math.PI * 2); c.fill();
  }
  c.globalAlpha = 1;
}
function teaHouse(c, v) {
  c.fillStyle = '#e8dcc2'; c.fillRect(384, 196, 164, 150);
  c.fillStyle = '#d9c8a4';
  for (let i = 0; i < 4; i++) c.fillRect(384, 232 + i * 30, 164, 4);
  // roof
  c.fillStyle = '#4a4a63';
  c.beginPath(); c.moveTo(362, 204); c.quadraticCurveTo(466, 138, 570, 204);
  c.lineTo(548, 220); c.quadraticCurveTo(466, 168, 384, 220); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(255,255,255,0.25)'; c.lineWidth = 2.4;
  for (let i = 0; i < 7; i++) {
    c.beginPath(); c.moveTo(392 + i * 24, 198 - Math.sin((i / 6) * Math.PI) * 34);
    c.lineTo(392 + i * 24, 214 - Math.sin((i / 6) * Math.PI) * 30); c.stroke();
  }
  circ(c, 466, 158, 9, '#e8b23a');
  // sliding doors + window glow
  c.fillStyle = '#f7efda'; rr(c, 402, 238, 56, 108, 4); c.fill();
  c.strokeStyle = '#8a6a42'; c.lineWidth = 3; rr(c, 402, 238, 56, 108, 4); c.stroke();
  c.beginPath(); c.moveTo(430, 238); c.lineTo(430, 346); c.moveTo(402, 292); c.lineTo(458, 292); c.stroke();
  c.fillStyle = '#ffd98a'; rr(c, 478, 238, 52, 62, 4); c.fill();
  c.strokeStyle = '#8a6a42'; rr(c, 478, 238, 52, 62, 4); c.stroke();
  c.beginPath(); c.moveTo(504, 238); c.lineTo(504, 300); c.stroke();
  lantern(c, 466, 232, 13, '#e2483d', true);
}
function stoneLantern(c, x, y, lit) {
  c.fillStyle = '#9aa39a';
  c.beginPath(); c.moveTo(x - 26, y - 44); c.lineTo(x, y - 70); c.lineTo(x + 26, y - 44); c.closePath(); c.fill();
  circ(c, x, y - 74, 6, '#7d877d');
  rr(c, x - 17, y - 44, 34, 30, 4); c.fill();
  c.fillStyle = lit ? '#ffd98a' : '#5d665d';
  rr(c, x - 10, y - 38, 20, 18, 3); c.fill();
  if (lit) {
    const g = c.createRadialGradient(x, y - 29, 2, x, y - 29, 52);
    g.addColorStop(0, 'rgba(255,214,140,0.75)'); g.addColorStop(1, 'rgba(255,214,140,0)');
    c.fillStyle = g; c.beginPath(); c.arc(x, y - 29, 52, 0, Math.PI * 2); c.fill();
  }
  c.fillStyle = '#8b948b';
  c.fillRect(x - 7, y - 14, 14, 44);
  rr(c, x - 22, y + 30, 44, 12, 4); c.fill();
}
function butterfly(c, x, y, col, spot) {
  for (const s of [-1, 1]) {
    c.fillStyle = col;
    c.beginPath(); c.ellipse(x + s * 13, y - 8, 15, 9, s * -0.6, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.ellipse(x + s * 11, y + 8, 12, 7.4, s * 0.55, 0, Math.PI * 2); c.fill();
    circ(c, x + s * 15, y - 9, 3.6, spot);
  }
  c.fillStyle = '#2c2434';
  c.beginPath(); c.ellipse(x, y, 3.6, 13, 0, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#2c2434'; c.lineWidth = 1.8;
  c.beginPath(); c.moveTo(x, y - 12); c.quadraticCurveTo(x - 9, y - 22, x - 14, y - 21);
  c.moveTo(x, y - 12); c.quadraticCurveTo(x + 9, y - 22, x + 14, y - 21); c.stroke();
}
function umbrella(c, x, y, col) {
  c.strokeStyle = '#6b4a2a'; c.lineWidth = 5; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x - 58, y + 118); c.lineTo(x, y); c.stroke();
  for (let i = 0; i < 6; i++) {
    const a0 = Math.PI + (i / 6) * Math.PI, a1 = Math.PI + ((i + 1) / 6) * Math.PI;
    c.fillStyle = i % 2 ? '#f6e3c2' : col;
    c.beginPath(); c.moveTo(x, y - 8);
    c.arc(x, y + 26, 104, a0, a1);
    c.closePath(); c.fill();
  }
  c.strokeStyle = 'rgba(90,50,30,0.4)'; c.lineWidth = 2;
  c.beginPath(); c.arc(x, y + 26, 104, Math.PI, Math.PI * 2); c.stroke();
  circ(c, x, y - 14, 5, '#e8b23a');
}
function teapot(c, x, y, col) {
  c.fillStyle = col;
  c.beginPath(); c.ellipse(x, y, 34, 25, 0, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.moveTo(x - 30, y - 8); c.quadraticCurveTo(x - 58, y - 26, x - 60, y - 2);
  c.quadraticCurveTo(x - 44, y + 2, x - 28, y + 8); c.closePath(); c.fill();
  c.strokeStyle = col; c.lineWidth = 8; c.lineCap = 'round';
  c.beginPath(); c.arc(x + 36, y - 2, 16, -1.15, 1.15); c.stroke();
  c.fillStyle = 'rgba(255,255,255,0.35)';
  c.beginPath(); c.ellipse(x - 12, y - 11, 13, 7, -0.5, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#4a3226';
  c.beginPath(); c.ellipse(x, y - 24, 15, 6, 0, 0, Math.PI * 2); c.fill();
  circ(c, x, y - 31, 5.4, '#e8b23a');
  c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 2.6;
  for (const dx of [-52, -40]) {
    c.beginPath(); c.moveTo(x + dx, y - 34);
    c.quadraticCurveTo(x + dx - 6, y - 48, x + dx + 2, y - 60); c.stroke();
  }
}
function cup(c, x, y) {
  c.fillStyle = '#f7efda';
  c.beginPath(); c.moveTo(x - 15, y - 12); c.lineTo(x + 15, y - 12); c.lineTo(x + 10, y + 8); c.lineTo(x - 10, y + 8); c.closePath(); c.fill();
  c.fillStyle = '#a8c94d';
  c.beginPath(); c.ellipse(x, y - 12, 15, 4.4, 0, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#c9452c'; c.lineWidth = 2.4;
  c.beginPath(); c.moveTo(x - 13, y - 2); c.lineTo(x + 13, y - 2); c.stroke();
  c.fillStyle = '#d9c8a4';
  c.beginPath(); c.ellipse(x, y + 11, 19, 4.6, 0, 0, Math.PI * 2); c.fill();
}
function pond(c, v) {
  c.fillStyle = grad(c, 330, 396, 560, 500, [[0, '#7fc4c9'], [1, '#3d7f96']]);
  c.beginPath(); c.ellipse(452, 452, 122, 52, 0, 0, Math.PI * 2); c.fill();
  c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 2.4;
  for (const [x, y, w] of [[392, 428, 52], [470, 470, 66], [420, 486, 44]]) {
    c.beginPath(); c.ellipse(x, y, w / 2, 6, 0, 0, Math.PI * 2); c.stroke();
  }
  // lily pads
  for (const [x, y, r] of [[372, 458, 19], [516, 430, 16], [488, 478, 21]]) {
    c.fillStyle = '#5d9a5e';
    c.beginPath(); c.moveTo(x, y); c.arc(x, y, r, 0.5, Math.PI * 2 - 0.5); c.closePath(); c.fill();
  }
  circ(c, 516, 424, 6, '#f2a7c3'); circ(c, 516, 424, 2.8, '#ffe9b8');
  koi(c, 420, 428, -0.5, '#f28c3d', v === 1 ? '#2c2a44' : '#f7efda');
  koi(c, 486, 456, 2.7, '#f7efda', '#e2483d');
  koi(c, 396, 478, 0.25, '#e8b23a', '#b5533c');
}
function koi(c, x, y, ang, col, spot) {
  c.save(); c.translate(x, y); c.rotate(ang);
  c.fillStyle = col;
  c.beginPath(); c.ellipse(0, 0, 30, 11, 0, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.moveTo(-28, 0); c.lineTo(-46, -13); c.quadraticCurveTo(-38, 0, -46, 13); c.closePath(); c.fill();
  circ(c, 8, -3, 7.4, spot); circ(c, -10, 4, 5.6, spot); circ(c, 20, 3, 4.4, spot);
  circ(c, 24, -4, 2.2, '#221826');
  c.restore();
}
function irisBed(c, x, y, v) {
  const r = rng(71);
  for (let i = 0; i < 17; i++) {
    const fx = x - 58 + r() * 116, fy = y - 8 - r() * 30;
    c.strokeStyle = '#4d7a2e'; c.lineWidth = 2.6;
    c.beginPath(); c.moveTo(fx, y + 34); c.quadraticCurveTo(fx + (r() - 0.5) * 16, fy + 22, fx, fy); c.stroke();
    const col = i % 4 === 0 && v === 0 ? '#f2d13d' : (i % 2 ? '#7a4fa3' : '#9370c4');
    for (const a of [-0.8, 0, 0.8]) {
      c.fillStyle = col;
      c.beginPath(); c.ellipse(fx + Math.sin(a) * 9, fy - Math.cos(a) * 8, 6.4, 11, a, 0, Math.PI * 2); c.fill();
    }
    circ(c, fx, fy, 3.4, '#ffe9b8');
  }
}

export function paintScene(c, levelId, variant) {
  c.save();
  c.beginPath(); c.rect(0, 0, PANEL.w, PANEL.h); c.clip();
  if (levelId === 'harbor') paintHarbor(c, variant);
  else if (levelId === 'garden') paintGarden(c, variant);
  else paintMarket(c, variant);
  c.restore();
}
