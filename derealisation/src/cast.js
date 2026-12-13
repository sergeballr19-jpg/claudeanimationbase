// cast.js: Mira (the person) and Nebel (the derealisation, a living pane of frosted glass),
// plus the therapist and the small crowd figures.

// ---------- Mira ----------
// local coords: feet at (0,0), up is negative, ~600 units tall at s=1.
// o: { t, mood: 'calm'|'worried'|'scared'|'smile'|'focus'|'closed', look:[x,y], talk, armL, armR (pose names or [shoulder, elbow] radians),
//      seated, tilt, noLegs }
const POSES = {
  down: [.12, .05], hip: [.55, -1.6], up: [2.7, .3], wave: [2.4, -.9], head: [2.6, 2.0], front: [-.9, -.9],
  push: [1.55, .0], hold: [.6, -1.5], chin: [.4, -2.6], shrug: [1.0, -1.9], point: [1.9, .1], table: [.5, -1.0],
};
function arm(sx, sy, side, pose, t) {
  const [a1, a2] = typeof pose === 'string' ? POSES[pose] : pose;
  const s = side; // -1 left (screen), +1 right
  const ex = sx + Math.sin(a1) * 110 * s, ey = sy + Math.cos(a1) * 110;
  const hx = ex + Math.sin(a1 + a2) * 100 * s, hy = ey + Math.cos(a1 + a2) * 100;
  X.lineCap = 'round'; X.lineJoin = 'round';
  X.strokeStyle = P.hood2; X.lineWidth = 44; X.beginPath(); X.moveTo(sx, sy); X.lineTo(ex, ey); X.lineTo(hx, hy); X.stroke();
  X.strokeStyle = P.hood; X.lineWidth = 30; X.beginPath(); X.moveTo(sx - 4, sy - 4); X.lineTo(ex - 4, ey - 4); X.lineTo(hx - 4, hy - 4); X.stroke();
  body(() => circ(hx, hy, 24), P.skin, P.skin2, null, 4, 4);
  return [hx, hy];
}
function face(mood, look, talk, t, blinkSeed = 0) {
  const lx = look[0] * 9, ly = look[1] * 6;
  // blink every few seconds
  const bp = (t + blinkSeed) % 3.7, blink = bp < .12 ? 1 - Math.abs(bp - .06) / .06 : 0;
  const closed = mood === 'closed';
  for (const s of [-1, 1]) {
    const ex = s * 30, ey = 4;
    if (closed) { X.strokeStyle = P.ink; X.lineWidth = 6; X.lineCap = 'round'; X.beginPath(); X.arc(ex, ey - 4, 14, .3, Math.PI - .3); X.stroke(); continue; }
    const open = mood === 'scared' ? 1.25 : mood === 'focus' ? .7 : 1;
    X.save(); X.translate(ex, ey); X.scale(1, Math.max(.08, (1 - blink) * open));
    ell(0, 0, 16, 20); X.fillStyle = '#fff'; X.fill();
    circ(lx, ly, mood === 'scared' ? 7 : 9.5); X.fillStyle = P.ink; X.fill();
    circ(lx + 3, ly - 4, 3); X.fillStyle = '#fff'; X.fill(); X.restore();
  }
  // brows
  X.strokeStyle = P.hair2; X.lineWidth = 7; X.lineCap = 'round';
  const br = { calm: [0, 0], worried: [-.35, 6], scared: [-.45, -6], smile: [.12, -2], focus: [.35, 4], closed: [0, 0] }[mood] || [0, 0];
  for (const s of [-1, 1]) { X.save(); X.translate(s * 30, -26 + br[1]); X.rotate(br[0] * s); X.beginPath(); X.moveTo(-14, 0); X.lineTo(14, 0); X.stroke(); X.restore(); }
  // cheeks
  X.fillStyle = 'rgba(255,110,120,.28)'; ell(-50, 28, 14, 8); X.fill(); ell(50, 28, 14, 8); X.fill();
  // mouth
  X.save(); X.translate(0, 44);
  if (talk > 0) { ell(0, 2, 13, 4 + talk * 11); X.fillStyle = '#5a1e35'; X.fill(); ell(0, 6 + talk * 6, 7, 3); X.fillStyle = '#ff8a9a'; X.fill(); }
  else {
    X.strokeStyle = '#5a1e35'; X.lineWidth = 6; X.lineCap = 'round'; X.beginPath();
    if (mood === 'smile' || mood === 'closed' || mood === 'calm') X.arc(0, -8, 16, .35, Math.PI - .35);
    else if (mood === 'worried') { X.moveTo(-14, 4); X.quadraticCurveTo(-5, -4, 0, 2); X.quadraticCurveTo(6, 8, 14, 0); }
    else if (mood === 'scared') { X.restore(); X.save(); X.translate(0, 46); ell(0, 0, 9, 12); X.fillStyle = '#5a1e35'; X.fill(); X.restore(); return; }
    else { X.moveTo(-12, 0); X.lineTo(12, 0); }
    X.stroke();
  }
  X.restore();
}
function mira(x, y, s, o = {}) {
  const t = o.t || 0, br = Math.sin(t * 2.1) * 3;
  X.save(); X.translate(x, y); X.scale(s, s);
  if (!o.noLegs && !o.seated) {
    body(() => rr(-62, -215, 50, 205, 24), P.pants, P.pants2, null, 6, 0);
    body(() => rr(12, -215, 50, 205, 24), P.pants, P.pants2, null, 6, 0);
    body(() => ell(-40, -8, 40, 18), P.shoe, P.shoe2, null, 0, 4); body(() => ell(40, -8, 40, 18), P.shoe, P.shoe2, null, 0, 4);
  }
  // back arm layer is skipped: both arms in front reads clearer in flat style
  body(() => rr(-92, -420 + br, 184, 240, 70), P.hood, P.hood2, P.rim, 12, 6, 4);
  // hoodie strings + pocket
  X.strokeStyle = P.cream; X.lineWidth = 5; X.lineCap = 'round';
  X.beginPath(); X.moveTo(-18, -392 + br); X.lineTo(-22, -340 + br); X.moveTo(18, -392 + br); X.lineTo(22, -340 + br); X.stroke();
  X.fillStyle = 'rgba(0,0,0,.1)'; rr(-55, -270 + br, 110, 50, 22); X.fill();
  // head
  X.save(); X.translate(0, -505 + br); X.rotate(o.tilt || 0);
  body(() => rr(-94, -66, 188, 156, 74), P.hair, P.hair2, null, 6, 0); // back hair (bob)
  X.fillStyle = P.skin2; X.fillRect(-20, 70, 40, 40);
  body(() => circ(0, 4, 82), P.skin, P.skin2, P.rim, 9, 6, 4);
  X.save(); circ(0, 4, 82); X.clip(); X.fillStyle = P.hair;
  X.beginPath(); X.ellipse(-10, -60, 118, 58, -.12, 0, TAU); X.fill(); X.restore();
  X.fillStyle = P.hair; X.beginPath(); X.ellipse(-78, -4, 26, 62, .15, 0, TAU); X.fill(); X.beginPath(); X.ellipse(78, -4, 24, 58, -.15, 0, TAU); X.fill();
  // a small gold clip in the hair
  X.fillStyle = P.gold; rr(30, -46, 30, 10, 5); X.fill();
  face(o.mood || 'calm', o.look || [0, 0], o.talk || 0, t, 1.3);
  X.restore();
  const L = arm(-80, -380 + br, -1, o.armL || 'down', t), R = arm(80, -380 + br, 1, o.armR || 'down', t);
  X.restore();
  return { L: [x + L[0] * s, y + L[1] * s], R: [x + R[0] * s, y + R[1] * s] };
}

// ---------- Nebel: a living pane of frosted glass ----------
// local coords: centre of the pane; ~520 tall at s=1. o: { t, mood:'happy'|'calm'|'kind'|'no', alpha, thick, slim, hands:[[x,y],[x,y]], look }
function slabPath(wd = 1) {
  const w = 160 * wd; X.beginPath(); X.moveTo(-w, 210); X.lineTo(-w, -90); X.arc(0, -90, w, Math.PI, 0); X.lineTo(w, 210);
  for (let i = 0; i < 4; i++) { const x0 = w - i * w / 2, x1 = x0 - w / 2; X.quadraticCurveTo((x0 + x1) / 2, i % 2 ? 236 : 250, x1, 222); }
  X.closePath();
}
function nebel(x, y, s, o = {}) {
  const t = o.t || 0, a = o.alpha == null ? 1 : o.alpha, wd = o.slim == null ? 1 : o.slim;
  const bob = Math.sin(t * 1.6) * 12;
  X.save(); X.translate(x, y + bob * s); X.scale(s, s); X.globalAlpha *= a;
  glow(0, -20, 420, 'rgba(140,170,255,.35)');
  const layers = Math.round(o.thick || 1);
  for (let i = layers - 1; i >= 0; i--) {
    X.save(); X.translate(i * 16, i * 10);
    const g = X.createLinearGradient(0, -250, 0, 240); g.addColorStop(0, 'rgba(205,228,255,.50)'); g.addColorStop(1, 'rgba(150,128,255,.30)');
    slabPath(wd); X.fillStyle = g; X.fill();
    X.strokeStyle = i ? 'rgba(220,235,255,.45)' : 'rgba(236,246,255,.95)'; X.lineWidth = 5; X.stroke();
    X.restore();
  }
  // shine + frost inside the pane
  X.save(); slabPath(wd); X.clip();
  X.rotate(-.45); const sh = ((t * 60) % 900) - 450;
  X.fillStyle = 'rgba(255,255,255,.22)'; X.fillRect(sh - 60, -600, 70, 1200); X.fillStyle = 'rgba(255,255,255,.12)'; X.fillRect(sh + 40, -600, 26, 1200);
  X.rotate(.45);
  for (let i = 0; i < 70; i++) { const ang = hash(i) * TAU, rr2 = 140 * wd + hash(i + 3) * 30; X.fillStyle = `rgba(255,255,255,${.15 + hash(i + 8) * .35})`; circ(Math.cos(ang) * rr2 * .95, Math.sin(ang) * 210 - 20, 2 + hash(i + 1) * 4); X.fill(); }
  X.restore();
  // sparkles
  for (let i = 0; i < 6; i++) star4((hash(i + 40) - .5) * 220 * wd, (hash(i + 50) - .5) * 360, 8 + 6 * Math.sin(t * 3 + i), '#fff', .3 + .5 * Math.abs(Math.sin(t * 1.7 + i)));
  // face
  const mood = o.mood || 'happy', lk = o.look || [0, 0];
  X.save(); X.translate(lk[0] * 14 * wd, -70 + lk[1] * 8);
  X.strokeStyle = '#fff'; X.fillStyle = '#fff'; X.lineWidth = 10; X.lineCap = 'round';
  for (const sgn of [-1, 1]) {
    if (mood === 'happy' || mood === 'kind') { X.beginPath(); X.arc(sgn * 50 * wd, 8, 20, Math.PI + .35, -.35); X.stroke(); }
    else { ell(sgn * 50 * wd, 0, 13, 17); X.fill(); }
  }
  X.beginPath(); if (mood === 'no') { X.moveTo(-16, 48); X.lineTo(16, 48); } else X.arc(0, 30, 22, .5, Math.PI - .5); X.lineWidth = 8; X.stroke();
  X.fillStyle = 'rgba(255,160,200,.35)'; ell(-82 * wd, 36, 16, 9); X.fill(); ell(82 * wd, 36, 16, 9); X.fill();
  X.restore();
  X.restore();
  // floating glass hands (world coords, relative to the pane)
  if (o.hands) for (const [hx, hy] of o.hands) {
    X.save(); X.globalAlpha *= a; X.translate(x + hx * s, y + (hy + bob) * s); X.scale(s, s);
    ell(0, 0, 46, 38); X.fillStyle = 'rgba(200,220,255,.45)'; X.fill(); X.strokeStyle = 'rgba(236,246,255,.95)'; X.lineWidth = 5; X.stroke();
    X.fillStyle = 'rgba(255,255,255,.4)'; ell(-12, -12, 14, 8, -.5); X.fill(); X.restore();
  }
}

// ---------- the therapist (a calm older woman, grey bun, round glasses, plum cardigan) ----------
function therapist(x, y, s, o = {}) {
  const t = o.t || 0, br = Math.sin(t * 1.8) * 2;
  X.save(); X.translate(x, y); X.scale(s, s);
  body(() => rr(-96, -420 + br, 192, 250, 72), '#8e4b8a', '#6a3367', P.rim, 12, 6, 4);
  X.fillStyle = '#f3e3c8'; X.beginPath(); X.moveTo(-30, -410 + br); X.lineTo(0, -350 + br); X.lineTo(30, -410 + br); X.fill();
  X.save(); X.translate(0, -505 + br);
  body(() => circ(0, -96, 40), '#d9d6e6', '#b4b0c8', null, 4, 3);
  X.fillStyle = '#8a5a44'; X.fillRect(-20, 70, 40, 40);
  body(() => circ(0, 4, 80), '#c98b62', '#a86d48', P.rim, 9, 6, 4);
  X.save(); circ(0, 4, 80); X.clip(); X.fillStyle = '#d9d6e6'; X.beginPath(); X.ellipse(0, -66, 110, 50, 0, 0, TAU); X.fill(); X.restore();
  // glasses
  X.strokeStyle = '#3b2b4a'; X.lineWidth = 5; circ(-30, 6, 24); X.stroke(); circ(30, 6, 24); X.stroke(); X.beginPath(); X.moveTo(-6, 6); X.lineTo(6, 6); X.stroke();
  for (const sg of [-1, 1]) { circ(sg * 30 + (o.look || 0) * 5, 8, 7); X.fillStyle = P.ink; X.fill(); }
  X.strokeStyle = '#5a1e35'; X.lineWidth = 6; X.lineCap = 'round'; X.beginPath();
  if (o.talk > 0) { ell(0, 46, 12, 3 + o.talk * 9); X.fillStyle = '#5a1e35'; X.fill(); } else { X.arc(0, 36, 16, .4, Math.PI - .4); X.stroke(); }
  X.restore();
  X.lineCap = 'round'; X.strokeStyle = '#6a3367'; X.lineWidth = 42;
  X.beginPath(); X.moveTo(-80, -380 + br); X.lineTo(-120, -280); X.lineTo(-40, -230); X.stroke();
  X.beginPath(); X.moveTo(80, -380 + br); X.lineTo(120, -280); X.lineTo(40, -230); X.stroke();
  body(() => circ(-36, -230, 22), '#c98b62', '#a86d48', null, 3, 3); body(() => circ(36, -230, 22), '#c98b62', '#a86d48', null, 3, 3);
  X.restore();
}

// ---------- crowd figure: tiny, round, in many colours ----------
const CROWD_COLS = ['#ff6f7d', '#44d5b3', '#ffcf6e', '#7cc8ff', '#c8b7ff', '#ff9e5e', '#9be36d', '#f78fd1'];
const SKINS = ['#f1b38c', '#c98b62', '#8a5a44', '#f6cfa8', '#a8714f'];
function person(x, y, s, i, t, mood = 'calm') {
  const bob = Math.abs(Math.sin(t * 2 + i)) * 4;
  X.save(); X.translate(x, y - bob); X.scale(s, s);
  const c = CROWD_COLS[i % CROWD_COLS.length];
  body(() => rr(-34, -110, 68, 100, 30), c, shade(c), null, 5, 3);
  body(() => circ(0, -142, 34), SKINS[i % SKINS.length], shade(SKINS[i % SKINS.length]), null, 4, 3);
  X.fillStyle = ['#2b1d44', '#5a3a22', '#e8c36a', '#1b1230', '#b5543a'][i % 5]; X.save(); circ(0, -142, 34); X.clip(); ell(0, -170, 44, 22); X.fill(); X.restore();
  X.fillStyle = P.ink; circ(-11, -140, 4); X.fill(); circ(11, -140, 4); X.fill();
  X.strokeStyle = '#5a1e35'; X.lineWidth = 3; X.beginPath();
  if (mood === 'calm') X.arc(0, -130, 8, .4, Math.PI - .4); else { X.moveTo(-7, -124); X.lineTo(7, -124); } X.stroke();
  X.restore();
}
function shade(hex) { const n = parseInt(hex.slice(1), 16); const r = (n >> 16) * .74, g = (n >> 8 & 255) * .72, b = (n & 255) * .8; return `rgb(${r | 0},${g | 0},${b | 0})`; }
