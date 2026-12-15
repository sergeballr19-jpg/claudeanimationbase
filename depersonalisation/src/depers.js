// depers.js: what is new for the Depersonalisation episode.
// Mira's bedroom at night, the glass hoodie (the phenomenon) and the "foreign hand" close-up.
// Drawn in the same flat-vector language as cast.js / props.js (body() with warm rim, glow, star4).

// ---------- Mira's room on a rainy night (local box -960..960 x -540..540) ----------
// o: { u: unreality 0..1 (wall swings back like a stage flat), mood, look, talk, armL, armR, tilt, mirror: 0..1 how "other" the reflection looks }
function curtain(x, y, w, h, t, flip = 1) {
  X.save(); X.translate(x, y); X.scale(flip, 1);
  const sway = Math.sin(t * .9) * 6;
  body(() => { X.beginPath(); X.moveTo(0, 0); X.lineTo(w, 0); X.quadraticCurveTo(w * .55 + sway, h * .55, w * .8 + sway, h); X.lineTo(0, h); X.closePath(); }, '#e0605f', '#b8444b', P.rim, 8, 0, 3);
  X.strokeStyle = 'rgba(80,20,40,.25)'; X.lineWidth = 6; X.lineCap = 'round';
  for (let i = 1; i < 4; i++) { X.beginPath(); X.moveTo(w * i / 4.5, 10); X.quadraticCurveTo(w * i / 4.5 + sway * .5, h * .5, w * i / 4.5 * .9 + sway, h - 10); X.stroke(); }
  X.restore();
}
function fairyLights(x0, x1, y, sag, t, a = 1) {
  X.strokeStyle = '#3a2f2a'; X.lineWidth = 3; X.beginPath(); X.moveTo(x0, y); X.quadraticCurveTo((x0 + x1) / 2, y + sag * 2, x1, y); X.stroke();
  const n = 14;
  for (let i = 1; i < n; i++) {
    const k = i / n, bx = lerp(x0, x1, k), by = y + sag * 4 * k * (1 - k) + 10;
    const tw = .75 + .25 * Math.sin(t * 2.3 + i * 1.7), col = i % 3 === 0 ? '#ffcf6e' : i % 3 === 1 ? '#ff9e5e' : '#fff1c4';
    glow(bx, by, 46, 'rgba(255,200,120,.55)', a * tw);
    circ(bx, by, 9); X.fillStyle = col; X.globalAlpha = .6 + .4 * a; X.fill(); X.globalAlpha = 1;
  }
}
function deskLamp(x, y, t, a = 1) {
  // a beam of light first so the lamp head sits on top of it
  X.save(); X.globalAlpha = .16 * a; X.fillStyle = '#ffd98a';
  X.beginPath(); X.moveTo(x + 120, y - 210); X.lineTo(x - 120, y + 60); X.lineTo(x + 360, y + 60); X.lineTo(x + 175, y - 200); X.fill(); X.restore();
  glow(x + 150, y - 190, 170, 'rgba(255,210,130,.7)', a);
  body(() => ell(x, y + 6, 70, 18), '#3d3354', '#2a2240', null, 3, 3);
  X.strokeStyle = '#3d3354'; X.lineWidth = 16; X.lineCap = 'round';
  X.beginPath(); X.moveTo(x, y); X.lineTo(x - 30, y - 140); X.lineTo(x + 110, y - 230); X.stroke();
  circ(x - 30, y - 140, 14); X.fillStyle = '#ffcf6e'; X.fill();
  X.save(); X.translate(x + 130, y - 225); X.rotate(.55);
  body(() => { X.beginPath(); X.moveTo(-60, 30); X.quadraticCurveTo(0, -70, 60, 30); X.closePath(); }, '#44d5b3', '#2a9c84', P.rim, 6, 4, 3);
  circ(0, 30, 16); X.fillStyle = '#fff3cf'; X.fill(); X.restore();
}
function phone(x, y, t, lit = 1) {
  body(() => rr(x - 34, y - 14, 120, 30, 10), '#2b2346', '#1b1530', null, 2, 2);
  X.fillStyle = `rgba(124,200,255,${.35 * lit})`; rr(x - 28, y - 10, 108, 14, 6); X.fill();
}
function bookStack(x, y) {
  const cols = [['#7cc8ff', '#4f97d1'], ['#ffcf6e', '#d89a3a'], ['#c8b7ff', '#9b88e6']];
  cols.forEach(([a, b], i) => { body(() => rr(x - 90 + i * 8, y - 36 - i * 34, 180 - i * 16, 34, 8), a, b, null, 3, 3); X.fillStyle = P.cream; X.fillRect(x - 84 + i * 8, y - 14 - i * 34, 168 - i * 16, 6); });
}
function planetPoster(x, y, w, h) {
  X.fillStyle = '#e9d8bd'; X.fillRect(x, y, w, h);
  X.fillStyle = '#2b2a6e'; X.fillRect(x + 12, y + 12, w - 24, h - 24);
  for (let i = 0; i < 10; i++) star4(x + 20 + hash(i + 70) * (w - 40), y + 20 + hash(i + 80) * (h - 40), 4 + hash(i) * 4, '#fff1c4', .8);
  circ(x + w * .5, y + h * .55, w * .22); X.fillStyle = '#ff9e5e'; X.fill();
  X.strokeStyle = '#ffcf6e'; X.lineWidth = 6; X.beginPath(); X.ellipse(x + w * .5, y + h * .55, w * .36, w * .09, -.3, 0, TAU); X.stroke();
}
function plantPot(x, y, t, s = 1) {
  X.save(); X.translate(x, y); X.scale(s, s);
  for (let i = 0; i < 7; i++) { X.save(); X.translate(0, -70); X.rotate(-1.3 + i * .43 + Math.sin(t * 1.1 + i) * .05); body(() => ell(0, -62, 18, 62), '#4fc98a', '#2f9c66', null, 4, 2); X.restore(); }
  body(() => rr(-46, -80, 92, 84, 16), '#ff9e5e', '#d4673a', P.rim, 5, 4, 3);
  X.restore();
}
// the tall mirror: its own little copy of Mira inside, slightly cooler and a beat behind
function mirror(x, y, w, h, t, o) {
  X.save();
  body(() => rr(x - 14, y - 14, w + 28, h + 28, w / 2), '#ffcf6e', '#d89a3a', P.rim, 6, 4, 3);
  rr(x, y, w, h, w / 2 - 10); X.save(); X.clip();
  const g = X.createLinearGradient(x, y, x + w, y + h); g.addColorStop(0, '#9fb8d8'); g.addColorStop(1, '#5f6f9c'); X.fillStyle = g; X.fillRect(x, y, w, h);
  // the reflected room: a hint of wall and window glow
  X.fillStyle = 'rgba(30,65,82,.65)'; X.fillRect(x, y, w, h);
  glow(x + w * .2, y + h * .3, 160, 'rgba(255,210,140,.35)');
  // the reflection lags a little (o.lag seconds), and drifts out of sync when o.mirror grows
  const lt = t - (o.lag || 0), dr = o.mirror || 0;
  X.save(); X.translate(x + w * .5 + Math.sin(t * 1.7) * 6 * dr, y + h * .78); X.scale(-1, 1);
  X.globalAlpha = .9;
  mira(0, 0, .55, { t: lt, mood: o.mood || 'calm', look: o.mlook || [.4, -.3], talk: 0, armL: 'table', armR: o.mArmR || o.armR || 'table', seated: true, tilt: (o.tilt || 0) + dr * .12 });
  X.restore();
  if (dr > 0) { X.fillStyle = `rgba(200,183,255,${.22 * dr})`; X.fillRect(x, y, w, h); }
  // glass shine
  X.translate(x + w / 2, y + h / 2); X.rotate(-.5);
  X.fillStyle = 'rgba(255,255,255,.22)'; X.fillRect(-60, -h, 34, 2 * h); X.fillStyle = 'rgba(255,255,255,.12)'; X.fillRect(-10, -h, 14, 2 * h);
  X.restore();
  X.restore();
}
function zimmer(t, o = {}) {
  const u = o.u || 0, rain = o.rain == null ? .7 : o.rain;
  X.save(); X.beginPath(); X.rect(-960, -540, 1920, 1080); X.clip();
  X.fillStyle = '#0c0a1c'; X.fillRect(-960, -540, 1920, 1080);
  // stage braces behind the flat (seen when the room turns into a set)
  X.strokeStyle = '#8a6a4a'; X.lineWidth = 22;
  X.beginPath(); X.moveTo(700, -500); X.lineTo(940, 420); X.moveTo(700, 0); X.lineTo(940, 420); X.stroke();
  glow(820, -420, 260, 'rgba(255,230,180,.3)', u);
  X.save(); X.translate(-960, 0); X.transform(1 - u * .16, u * .05, 0, 1, 0, 0); X.translate(960, 0);
  // wall: warm plum with soft stripes, wainscot band
  X.fillStyle = '#3a2a55'; X.fillRect(-960, -540, 1920, 760);
  for (let i = -960; i < 960; i += 64) { X.fillStyle = 'rgba(255,255,255,.03)'; X.fillRect(i, -540, 30, 760); }
  X.fillStyle = '#2b2346'; X.fillRect(-960, 160, 1920, 120);
  // window (left) with the rainy city and the moon
  cityNight(-860, -430, 700, 500, t, 1);
  rainStreaks(-860, -430, 700, 500, t, 50 + rain * 70, .4 + rain * .6);
  for (let i = 0; i < 18; i++) { X.fillStyle = `rgba(220,235,255,${.25 + rain * .3})`; ell(-840 + hash(i) * 660, -410 + ((hash(i + 4) * 460 + t * 30 * hash(i + 7)) % 460), 4, 6); X.fill(); }
  X.strokeStyle = '#e9d8bd'; X.lineWidth = 20; X.strokeRect(-860, -430, 700, 500);
  X.lineWidth = 12; X.beginPath(); X.moveTo(-510, -430); X.lineTo(-510, 70); X.moveTo(-860, -190); X.lineTo(-160, -190); X.stroke();
  curtain(-960, -470, 150, 600, t, 1); curtain(-60, -470, 150, 600, t + 1, -1);
  X.fillStyle = '#8a5a44'; X.fillRect(-980, -486, 960, 16);
  // fairy lights across the top
  fairyLights(-940, 940, -500, 50, t, 1 - u * .6);
  // poster and shelf with plant
  planetPoster(60, -330, 170, 220);
  X.fillStyle = '#b86b3c'; X.fillRect(-20, -60, 300, 18);
  plantPot(60, -60, t, .7); bookStack(200, -60);
  // the mirror on the right
  mirror(400, -430, 260, 560, t, o);
  X.restore();
  lamp(-330, -330, t, 1 - u * .5); lamp(330, -330, t, 1 - u * .5);
  // Mira at the desk, between window and mirror
  mira(-220, 500, .95, { t, mood: o.mood || 'calm', look: o.look || [.4, -.3], talk: o.talk || 0, armL: o.armL || 'table', armR: o.armR || 'table', seated: true, tilt: o.tilt || 0 });
  // desk
  body(() => rr(-1000, 260, 2000, 320, 40), '#c47a45', '#9c5a30', P.rim, 0, 10, 4);
  X.fillStyle = 'rgba(255,255,255,.08)'; X.fillRect(-1000, 280, 2000, 10);
  deskLamp(-760, 300, t, 1 - u * .5);
  mug(160, 330, t, o.warm || 0);
  phone(330, 318, t, 1 - u);
  body(() => rr(-640, 300, 200, 56, 10), '#7cc8ff', '#4f97d1', null, 4, 4); X.fillStyle = P.cream; X.fillRect(-636, 336, 192, 12);
  X.restore();
}

// ---------- the glass hoodie: Depersonalisation ----------
// An empty hoodie made of frosted lilac glass. Its face floats inside the hood opening; nobody is inside.
// local coords: chest centre at (0,0), ~600 tall at s=1. o: { t, mood:'happy'|'calm'|'kind'|'no'|'wow', talk, alpha,
//   armL / armR: pose name or [dx, dy, bend] for the cuff relative to the shoulder, look:[x,y], layers }
const HPOSE = {
  rest: [40, 255, .12], wave: [110, -170, -.5], point: [260, -20, -.15], open: [190, 130, .35], explain: [150, 40, -.5],
  chin: [40, -120, .9], hug: [-40, 150, -.8], up: [60, -260, .2], low: [80, 230, .3],
};
function glassFill(y0, y1) { const g = X.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, 'rgba(205,228,255,.50)'); g.addColorStop(1, 'rgba(150,128,255,.32)'); return g; }
const GLASS_EDGE = 'rgba(236,246,255,.95)';
function sleevePath(sx, sy, ex, ey, bend, w0, w1) {
  // a tapered tube along a quadratic curve from shoulder (sx,sy) to cuff (ex,ey)
  const mx = (sx + ex) / 2 - (ey - sy) * bend, my = (sy + ey) / 2 + (ex - sx) * bend;
  const pts = [], N = 16;
  for (let i = 0; i <= N; i++) {
    const k = i / N, a = (1 - k) * (1 - k), b = 2 * k * (1 - k), c = k * k;
    const px = a * sx + b * mx + c * ex, py = a * sy + b * my + c * ey;
    const dx = 2 * (1 - k) * (mx - sx) + 2 * k * (ex - mx), dy = 2 * (1 - k) * (my - sy) + 2 * k * (ey - my), L = Math.hypot(dx, dy) || 1;
    pts.push([px, py, -dy / L, dx / L, lerp(w0, w1, k)]);
  }
  X.beginPath();
  pts.forEach(([px, py, nx, ny, w], i) => i ? X.lineTo(px + nx * w, py + ny * w) : X.moveTo(px + nx * w, py + ny * w));
  for (let i = pts.length - 1; i >= 0; i--) { const [px, py, nx, ny, w] = pts[i]; X.lineTo(px - nx * w, py - ny * w); }
  X.closePath();
  const e = pts[N]; return { ex: e[0], ey: e[1], nx: e[2], ny: e[3], dx: e[3], dy: -e[2] };
}
function hoodieGlass(x, y, s, o = {}) {
  const t = o.t || 0, a = o.alpha == null ? 1 : o.alpha, bob = Math.sin(t * 1.6) * 12, sway = Math.sin(t * 1.1) * .03;
  X.save(); X.translate(x, y + bob * s); X.scale(s, s); X.rotate(sway + (o.tilt || 0)); X.globalAlpha *= a;
  glow(0, -40, 470, 'rgba(150,160,255,.36)');
  const layers = Math.round(o.layers || 1);
  const torso = () => { X.beginPath(); X.moveTo(-60, -122); X.quadraticCurveTo(-150, -120, -160, -58); X.lineTo(-150, 200); X.quadraticCurveTo(-150, 232, -116, 232);
    X.lineTo(116, 232); X.quadraticCurveTo(150, 232, 150, 200); X.lineTo(160, -58); X.quadraticCurveTo(150, -120, 60, -122); X.closePath(); };
  const hood = () => { X.beginPath(); X.moveTo(-122, -92); X.bezierCurveTo(-178, -250, -100, -350, 8, -342); X.bezierCurveTo(118, -336, 176, -246, 122, -92);
    X.quadraticCurveTo(0, -60, -122, -92); X.closePath(); };
  // sleeves sit behind the torso
  const cuffs = [];
  for (const side of [-1, 1]) {
    const p = o[side < 0 ? 'armL' : 'armR'] || 'rest', [dx, dy, bend] = typeof p === 'string' ? HPOSE[p] : p;
    const sx = side * 150, sy = -80, wob = Math.sin(t * 2 + side) * 8;
    X.save(); X.scale(side, 1);
    const end = sleevePath(146, sy, 146 + dx, sy + dy + wob, bend, 50, 40);
    X.fillStyle = glassFill(-260, 240); X.fill(); X.strokeStyle = GLASS_EDGE; X.lineWidth = 5; X.stroke();
    X.restore();
    cuffs.push({ x: side * end.ex, y: end.ey, ang: Math.atan2(end.dy, end.dx * side), side });
  }
  // the cuffs: ribbed bands, open and empty (dark inside)
  for (const c of cuffs) {
    X.save(); X.translate(c.x, c.y); X.rotate(c.ang);
    rr(-16, -44, 34, 88, 14); X.fillStyle = 'rgba(190,200,255,.55)'; X.fill(); X.strokeStyle = GLASS_EDGE; X.lineWidth = 4; X.stroke();
    X.strokeStyle = 'rgba(255,255,255,.35)'; X.lineWidth = 3; for (let i = -30; i <= 30; i += 12) { X.beginPath(); X.moveTo(-10, i); X.lineTo(12, i); X.stroke(); }
    ell(18, 0, 10, 38); X.fillStyle = 'rgba(40,30,90,.65)'; X.fill();
    X.restore();
  }
  for (let i = layers - 1; i >= 0; i--) {
    X.save(); X.translate(i * 16, i * 10);
    torso(); X.fillStyle = glassFill(-110, 230); X.fill(); X.strokeStyle = i ? 'rgba(220,235,255,.45)' : GLASS_EDGE; X.lineWidth = 5; X.stroke();
    hood(); X.fillStyle = glassFill(-320, -60); X.fill(); X.stroke();
    X.restore();
  }
  // hem rib and pocket
  X.save(); torso(); X.clip();
  X.fillStyle = 'rgba(180,170,255,.25)'; X.fillRect(-170, 196, 340, 40);
  X.strokeStyle = 'rgba(255,255,255,.28)'; X.lineWidth = 3; for (let i = -130; i <= 130; i += 14) { X.beginPath(); X.moveTo(i, 200); X.lineTo(i, 228); X.stroke(); }
  X.restore();
  X.strokeStyle = 'rgba(236,246,255,.7)'; X.lineWidth = 4; X.beginPath(); X.moveTo(-100, 165); X.lineTo(-78, 70); X.lineTo(78, 70); X.lineTo(100, 165); X.stroke();
  // shine + frost inside the glass
  X.save(); torso(); hood(); X.clip();
  X.rotate(-.45); const sh = ((t * 60) % 1000) - 500;
  X.fillStyle = 'rgba(255,255,255,.22)'; X.fillRect(sh - 60, -700, 70, 1400); X.fillStyle = 'rgba(255,255,255,.12)'; X.fillRect(sh + 40, -700, 26, 1400);
  X.rotate(.45);
  for (let i = 0; i < 60; i++) { const k = hash(i + 200); let px, py; if (k < .45) { const an = hash(i) * TAU; px = Math.cos(an) * 122; py = -200 + Math.sin(an) * 132; } else { px = (hash(i + 3) > .5 ? 1 : -1) * (130 + hash(i + 4) * 12); py = -90 + hash(i + 5) * 300; }
    X.fillStyle = `rgba(255,255,255,${.15 + hash(i + 8) * .35})`; circ(px, py, 2 + hash(i + 1) * 4); X.fill(); }
  X.restore();
  // the hood opening: an empty, dark inside where a face floats, with a soft lining band
  X.save(); X.beginPath(); X.ellipse(0, -192, 90, 104, 0, 0, TAU);
  X.strokeStyle = 'rgba(225,232,255,.35)'; X.lineWidth = 26; X.stroke();
  const hg = X.createRadialGradient(0, -185, 10, 0, -192, 104); hg.addColorStop(0, 'rgba(70,58,150,.85)'); hg.addColorStop(1, 'rgba(28,20,70,.92)');
  X.fillStyle = hg; X.fill(); X.strokeStyle = 'rgba(236,246,255,.85)'; X.lineWidth = 5; X.stroke();
  X.clip(); for (let i = 0; i < 9; i++) star4(-70 + hash(i + 300) * 140, -270 + hash(i + 310) * 150, 3 + hash(i) * 3, '#fff1c4', .5);
  X.restore();
  // drawstrings
  X.strokeStyle = 'rgba(255,255,255,.85)'; X.lineWidth = 5; X.lineCap = 'round';
  for (const sg of [-1, 1]) { const sw = Math.sin(t * 2.4 + sg) * 6; X.beginPath(); X.moveTo(sg * 30, -86); X.quadraticCurveTo(sg * 34 + sw, -44, sg * 30 + sw, 4); X.stroke(); circ(sg * 30 + sw, 8, 7); X.fillStyle = '#fff'; X.fill(); }
  // sparkles
  for (let i = 0; i < 7; i++) star4((hash(i + 40) - .5) * 300, -260 + hash(i + 50) * 460, 8 + 6 * Math.sin(t * 3 + i), '#fff', .3 + .5 * Math.abs(Math.sin(t * 1.7 + i)));
  // face (white, like Nebel), cheeks pink
  const mood = o.mood || 'happy', lk = o.look || [0, 0], talk = o.talk || 0;
  X.save(); X.translate(lk[0] * 16, -196 + lk[1] * 10);
  X.strokeStyle = '#fff'; X.fillStyle = '#fff'; X.lineWidth = 10; X.lineCap = 'round';
  const bp = (t + .7) % 4.1, blink = bp < .12;
  for (const sg of [-1, 1]) {
    if (mood === 'happy' || mood === 'kind') { X.beginPath(); X.arc(sg * 38, 0, 17, Math.PI + .35, -.35); X.stroke(); }
    else if (blink) { X.beginPath(); X.moveTo(sg * 38 - 12, -2); X.lineTo(sg * 38 + 12, -2); X.stroke(); }
    else { ell(sg * 38, -4, mood === 'wow' ? 13 : 11, mood === 'wow' ? 17 : 15); X.fill(); }
  }
  if (talk > 0) { ell(0, 34, 14, 4 + talk * 12); X.fillStyle = '#fff'; X.fill(); ell(0, 36 + talk * 6, 7, 3 + talk * 3); X.fillStyle = '#ff9ec0'; X.fill(); }
  else { X.beginPath(); if (mood === 'no') { X.moveTo(-14, 34); X.lineTo(14, 34); } else X.arc(0, 18, 20, .5, Math.PI - .5); X.lineWidth = 8; X.stroke(); }
  X.fillStyle = 'rgba(255,160,200,.45)'; ell(-66, 26, 14, 8); X.fill(); ell(66, 26, 14, 8); X.fill();
  X.restore();
  X.restore();
  // floating glass hands just beyond the empty cuffs (world coords)
  const H = [];
  for (const c of cuffs) {
    const d = 78 + Math.sin(t * 3 + c.side) * 8, cs = Math.cos(c.ang + (sway + (o.tilt || 0))), sn = Math.sin(c.ang + (sway + (o.tilt || 0)));
    const lx = c.x + Math.cos(c.ang) * d, ly = c.y + Math.sin(c.ang) * d;
    const wx = x + (lx * Math.cos(sway) - ly * Math.sin(sway)) * s, wy = y + bob * s + (lx * Math.sin(sway) + ly * Math.cos(sway)) * s;
    X.save(); X.globalAlpha *= a; X.translate(wx, wy); X.scale(s, s);
    ell(0, 0, 40, 34); X.fillStyle = 'rgba(200,220,255,.45)'; X.fill(); X.strokeStyle = GLASS_EDGE; X.lineWidth = 5; X.stroke();
    X.fillStyle = 'rgba(255,255,255,.45)'; ell(-12, -11, 12, 7, -.5); X.fill(); X.restore();
    H.push([wx, wy]); void cs; void sn;
  }
  return { hands: H };
}

// ---------- close-up: Mira's own hand, and a glass copy of it a beat behind ----------
function handBig(x, y, s, rot, o = {}) { // reuses props.js hand(), with a slow finger curl (o.curl 0..1)
  hand(x, y, s, rot);
}
function ghostHand(x, y, s, rot, a, t) { // the same hand as frosted glass: bright edges, lilac fill, a little shine
  X.save(); X.translate(x, y); X.scale(s, s); X.rotate(rot); X.globalAlpha *= a;
  const F = [[-36, -20, -.22, 150], [-12, -30, -.07, 170], [12, -30, .07, 165], [36, -20, .22, 140], [-70, 40, -1.0, 110]];
  glow(0, -20, 260, 'rgba(170,160,255,.35)');
  for (const [fx, fy, an, l] of F) { X.save(); X.translate(fx, fy); X.rotate(an); rr(-15, -l - 4, 30, l + 24, 15); X.fillStyle = 'rgba(190,200,255,.30)'; X.fill(); X.strokeStyle = GLASS_EDGE; X.lineWidth = 4; X.stroke(); X.restore(); }
  ell(0, 40, 80, 74); X.fillStyle = 'rgba(170,160,255,.30)'; X.fill(); X.strokeStyle = GLASS_EDGE; X.lineWidth = 4; X.stroke();
  rr(-62, 92, 124, 200, 40); X.fillStyle = 'rgba(170,160,255,.22)'; X.fill(); X.stroke();
  X.save(); ell(0, 40, 80, 74); X.clip(); X.rotate(-.5); X.fillStyle = 'rgba(255,255,255,.25)'; X.fillRect(-40 + Math.sin(t) * 20, -200, 26, 400); X.restore();
  for (let i = 0; i < 6; i++) star4((hash(i + 90) - .5) * 220, -160 + hash(i + 95) * 300, 6 + 4 * Math.sin(t * 3 + i), '#fff', .6);
  X.restore();
}
