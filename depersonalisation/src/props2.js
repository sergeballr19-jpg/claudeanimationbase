// props2.js: props for the Depersonalisation storyboard (all new, none taken from the Derealisation shots).

// Mira in other clothes (for her friend) or as a translucent "watching self"
function miraAs(col, fn) { const keep = {}; for (const k in col) { keep[k] = P[k]; P[k] = col[k]; } try { return fn(); } finally { Object.assign(P, keep); } }
const FRIEND = { hood: '#ff8f6b', hood2: '#d9634a', hair: '#6b3b22', hair2: '#4a2716', skin: '#c98b62', skin2: '#a86d48' };
function watcher(x, y, s, o, a = .5) { // the observing self: a pale mint, glowing copy of Mira (opaque, so nothing shows through)
  glow(x, y - 300 * s, 400 * s, 'rgba(124,240,198,.35)', .5 + a * .5);
  miraAs({ hood: '#a8f2dc', hood2: '#74d2b6', pants: '#8f98d6', pants2: '#6c75b8', skin: '#d8f3ea', skin2: '#aedccd', hair: '#4d7f8a', hair2: '#3a6470', shoe: '#eefaf6', shoe2: '#c4e6dc' }, () => mira(x, y, s, o));
}
// a room diorama on a rock: the whole room shrunk into a framed little set
function diorama(x, y, s, t, o = {}) {
  rock(x, y + 440 * s, 1250 * s, t * .3, 9);
  X.save(); X.translate(x, y); X.scale(s, s);
  if (o.desat) X.filter = `saturate(${1 - o.desat})`;
  zimmer(t, o.room || { mood: 'worried', look: [.6, -.3], armR: [1.55, 1.45], lag: .35 });
  X.filter = 'none';
  X.strokeStyle = 'rgba(255,255,255,.55)'; X.lineWidth = 10; X.strokeRect(-960, -540, 1920, 1080);
  X.restore();
}
// head profile (facing right), used as a window into Mira's head
function headPath(s = 1) {
  X.beginPath(); X.moveTo(-260 * s, 330 * s);
  X.bezierCurveTo(-300 * s, 120 * s, -380 * s, -60 * s, -300 * s, -250 * s);
  X.bezierCurveTo(-210 * s, -440 * s, 120 * s, -470 * s, 250 * s, -300 * s);
  X.bezierCurveTo(330 * s, -200 * s, 330 * s, -90 * s, 330 * s, -40 * s);
  X.lineTo(400 * s, 60 * s); X.lineTo(330 * s, 90 * s);
  X.bezierCurveTo(340 * s, 140 * s, 320 * s, 200 * s, 250 * s, 210 * s);
  X.lineTo(150 * s, 230 * s); X.lineTo(140 * s, 330 * s); X.closePath();
}
function gear(x, y, r, teeth, rot, c1, c2) {
  X.save(); X.translate(x, y); X.rotate(rot);
  body(() => { X.beginPath(); for (let i = 0; i < teeth * 2; i++) { const a = i / (teeth * 2) * TAU, rr2 = i % 2 ? r : r * 1.18; X.lineTo(Math.cos(a) * rr2, Math.sin(a) * rr2); } X.closePath(); }, c1, c2, P.rim, 5, 4, 3);
  circ(0, 0, r * .35); X.fillStyle = '#1b1530'; X.fill(); X.restore();
}
// marionette cross with strings to given points
function marionette(cx, cy, pts, t) {
  const sw = Math.sin(t * 2.3) * .12;
  X.save(); X.translate(cx, cy); X.rotate(sw);
  body(() => rr(-220, -16, 440, 32, 14), '#c47a45', '#9c5a30', P.rim, 3, 3, 3);
  body(() => rr(-16, -120, 32, 240, 14), '#c47a45', '#9c5a30', P.rim, 3, 3, 3);
  X.restore();
  const ends = [[-210, 0], [210, 0], [0, -110], [0, 110]];
  X.strokeStyle = 'rgba(255,240,220,.75)'; X.lineWidth = 3;
  pts.forEach(([px, py], i) => { const [ex, ey] = ends[i % 4], c = Math.cos(sw), sn = Math.sin(sw);
    X.beginPath(); X.moveTo(cx + ex * c - ey * sn, cy + ex * sn + ey * c); X.lineTo(px, py); X.stroke(); });
}
// a hanging tag card
function tag(x, y, w, label, sub, col, t, wob = 0, k = 1) {
  if (k <= 0) return;
  X.save(); X.translate(x, y); X.scale(k, k); X.rotate(Math.sin(t * 3) * wob);
  X.strokeStyle = 'rgba(255,255,255,.6)'; X.lineWidth = 3; X.beginPath(); X.moveTo(0, -260); X.lineTo(0, -60); X.stroke();
  X.shadowColor = 'rgba(0,0,0,.45)'; X.shadowBlur = 30; X.shadowOffsetY = 14;
  rr(-w / 2, -60, w, 150, 30); X.fillStyle = col; X.fill(); X.shadowColor = 'transparent';
  circ(0, -36, 10); X.fillStyle = '#1b1530'; X.fill();
  text(label, 0, 2, 44, '#1b1530', 900); text(sub, 0, 54, 30, 'rgba(27,21,48,.8)', 800);
  X.restore();
}
function bulb(x, y, s, on, t) {
  X.save(); X.translate(x, y); X.scale(s, s);
  if (on > 0) { glow(0, -20, 260, 'rgba(255,215,120,.8)', on); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + t * .3; X.strokeStyle = `rgba(255,207,110,${on})`; X.lineWidth = 8; X.lineCap = 'round'; X.beginPath(); X.moveTo(Math.cos(a) * 120, -20 + Math.sin(a) * 120); X.lineTo(Math.cos(a) * (150 + on * 20), -20 + Math.sin(a) * (150 + on * 20)); X.stroke(); } }
  circ(0, -20, 85); X.fillStyle = on > .5 ? '#ffe9a8' : '#8d86b8'; X.fill();
  X.strokeStyle = P.rim; X.lineWidth = 5; X.beginPath(); X.arc(0, -20, 82, -.2, 1.6); X.stroke();
  body(() => rr(-42, 55, 84, 60, 14), '#cdbfae', '#9c8f80', null, 3, 3);
  X.strokeStyle = '#9c8f80'; X.lineWidth = 6; for (let i = 0; i < 3; i++) { X.beginPath(); X.moveTo(-42, 70 + i * 16); X.lineTo(42, 70 + i * 16); X.stroke(); }
  X.strokeStyle = on > .5 ? '#ff9e5e' : '#5d567f'; X.lineWidth = 7; X.beginPath(); X.moveTo(-24, 40); X.lineTo(-12, -20); X.lineTo(0, 10); X.lineTo(12, -20); X.lineTo(24, 40); X.stroke();
  X.restore();
}
function kettle(x, y, s, t, k) {
  if (k <= 0) return; X.save(); X.translate(x, y); X.scale(s * k, s * k); X.rotate(Math.sin(t * 30) * .03);
  for (let i = 0; i < 4; i++) { const p = (t * 1.2 + i / 4) % 1; X.fillStyle = `rgba(240,240,255,${.6 * (1 - p)})`; circ(150 + p * 140, -120 - p * 120, 24 + p * 40); X.fill(); }
  body(() => { X.beginPath(); X.moveTo(-120, 80); X.quadraticCurveTo(-140, -90, 0, -100); X.quadraticCurveTo(140, -90, 120, 80); X.closePath(); }, '#ff6f7d', '#cf4659', P.rim, 8, 5, 4);
  body(() => { X.beginPath(); X.moveTo(90, -20); X.lineTo(170, -110); X.lineTo(185, -95); X.lineTo(115, 20); X.closePath(); }, '#ff6f7d', '#cf4659', null, 4, 3);
  X.strokeStyle = '#3d3354'; X.lineWidth = 16; X.beginPath(); X.arc(0, -100, 70, Math.PI * 1.1, Math.PI * 1.9); X.stroke();
  body(() => ell(0, -104, 40, 12), '#3d3354', '#2a2240', null, 2, 2);
  X.restore();
}
function alarmBell(x, y, s, t, k) {
  if (k <= 0) return; X.save(); X.translate(x, y); X.scale(s * k, s * k); X.rotate(Math.sin(t * 40) * .12);
  for (const sg of [-1, 1]) { X.strokeStyle = 'rgba(255,207,110,.8)'; X.lineWidth = 8; X.lineCap = 'round'; for (let i = 0; i < 2; i++) { X.beginPath(); X.arc(0, 0, 150 + i * 36, sg > 0 ? -.6 : Math.PI - .6 + 0, sg > 0 ? .6 : Math.PI + .6); X.stroke(); } }
  for (const sg of [-1, 1]) body(() => circ(sg * 70, -95, 40), '#ffcf6e', '#d89a3a', P.rim, 4, 3, 3);
  body(() => circ(0, 0, 110), '#ffcf6e', '#d89a3a', P.rim, 8, 6, 4);
  circ(0, 0, 82); X.fillStyle = P.cream; X.fill();
  X.strokeStyle = P.ink; X.lineWidth = 9; X.lineCap = 'round'; X.beginPath(); X.moveTo(0, 0); X.lineTo(0, -55); X.moveTo(0, 0); X.lineTo(40, 18); X.stroke();
  X.strokeStyle = '#d89a3a'; X.lineWidth = 12; X.beginPath(); X.moveTo(-70, 95); X.lineTo(-90, 130); X.moveTo(70, 95); X.lineTo(90, 130); X.stroke();
  X.restore();
}
function tiredEye(x, y, s, t, k) {
  if (k <= 0) return; X.save(); X.translate(x, y); X.scale(s * k, s * k);
  const open = .55 + .1 * Math.sin(t * 1.3);
  X.save(); X.scale(1, open); X.beginPath(); X.moveTo(-150, 0); X.quadraticCurveTo(0, -150, 150, 0); X.quadraticCurveTo(0, 150, -150, 0); X.closePath();
  X.fillStyle = P.cream; X.fill(); X.clip(); circ(0, 6, 60); X.fillStyle = '#7cc8ff'; X.fill(); circ(0, 6, 30); X.fillStyle = P.ink; X.fill();
  X.strokeStyle = 'rgba(255,111,125,.7)'; X.lineWidth = 3; for (let i = 0; i < 5; i++) { X.beginPath(); X.moveTo(-150 + i * 8, -10 + i * 6); X.lineTo(-70, -6 + i * 5); X.stroke(); X.beginPath(); X.moveTo(150 - i * 8, -10 + i * 6); X.lineTo(70, -6 + i * 5); X.stroke(); }
  X.restore();
  X.strokeStyle = '#8f6aa8'; X.lineWidth = 10; X.lineCap = 'round'; X.beginPath(); X.arc(0, 50, 120, .45, Math.PI - .45); X.stroke();
  X.strokeStyle = P.cream; X.lineWidth = 12; X.beginPath(); X.moveTo(-150, 0); X.quadraticCurveTo(0, -150 * open, 150, 0); X.stroke();
  rr(-90, 150, 180, 70, 20); X.fillStyle = '#1b1530'; X.fill(); text('3:12', 0, 186, 50, P.coral, 900);
  X.restore();
}
// cinema seat on rails (inside the head)
function seat(x, y, s) {
  X.save(); X.translate(x, y); X.scale(s, s);
  body(() => rr(-150, -360, 300, 300, 60), '#ff6f7d', '#cf4659', P.rim, 8, 6, 4);
  body(() => rr(-170, -120, 340, 110, 40), '#ff6f7d', '#cf4659', null, 6, 4);
  X.fillStyle = '#2a2240'; X.fillRect(-20, -10, 40, 60); X.restore();
}
// apartment tower: many windows, people inside, some with a faint glass double
function tower(x, y, t, k = 1) {
  X.save(); X.translate(x, y);
  body(() => rr(-430, -980, 860, 1000, 20), '#3b2c63', '#2a1f4b', P.rim, 10, 0, 4);
  for (let r = 0; r < 6; r++) for (let c = 0; c < 4; c++) {
    const wx = -380 + c * 200, wy = -930 + r * 158, i = r * 4 + c, on = hash(i + 4) < .82;
    rr(wx, wy, 160, 120, 10); X.fillStyle = on ? '#ffcf6e' : '#1b1530'; X.fill();
    if (!on) continue;
    glow(wx + 80, wy + 60, 120, 'rgba(255,200,120,.35)');
    X.save(); rr(wx, wy, 160, 120, 10); X.clip();
    const dbl = hash(i + 9) < .55 * k;
    if (dbl) { X.save(); X.globalAlpha = .45; person(wx + 98 + Math.sin(t * 1.5 + i) * 4, wy + 132, .62, i + 1, t - .4); X.restore(); }
    person(wx + 80, wy + 132, .62, i, t);
    X.restore();
  }
  X.restore();
}
function lockBubble(x, y, s, t, k, locked = 1) {
  if (k <= 0) return; X.save(); X.translate(x, y); X.scale(s * k, s * k);
  rr(-130, -80, 260, 160, 70); X.fillStyle = P.cream; X.fill();
  X.beginPath(); X.moveTo(-60, 70); X.lineTo(-100, 130); X.lineTo(-10, 76); X.fill();
  if (locked) { X.strokeStyle = '#6a5f8c'; X.lineWidth = 14; X.beginPath(); X.arc(0, -16, 30, Math.PI, 0); X.stroke(); body(() => rr(-46, -16, 92, 70, 14), '#ffcf6e', '#d89a3a', null, 3, 3); circ(0, 14, 9); X.fillStyle = P.ink; X.fill(); }
  else for (let i = 0; i < 3; i++) { circ(-50 + i * 50, 0, 14); X.fillStyle = `rgba(27,21,48,${.3 + .3 * Math.sin(t * 5 - i)})`; X.fill(); }
  X.restore();
}
function camTripod(x, y, s, t) {
  X.save(); X.translate(x, y); X.scale(s, s);
  X.strokeStyle = '#3d3354'; X.lineWidth = 14; X.lineCap = 'round'; X.beginPath(); X.moveTo(0, -200); X.lineTo(-120, 120); X.moveTo(0, -200); X.lineTo(120, 120); X.moveTo(0, -200); X.lineTo(0, 130); X.stroke();
  body(() => rr(-130, -330, 220, 140, 26), '#2b2346', '#1b1530', P.rim, 5, 4, 3);
  body(() => circ(-130, -260, 56), '#3d3354', '#2a2240', null, 3, 3); circ(-130, -260, 34); X.fillStyle = '#7cc8ff'; X.fill(); circ(-142, -272, 10); X.fillStyle = '#fff'; X.fill();
  circ(60, -300, 12); X.fillStyle = (t * 2 % 1) < .5 ? P.coral : '#5a2c3b'; X.fill();
  X.restore();
}
function glassEye(x, y, s, t, a) {
  X.save(); X.translate(x, y); X.scale(s, s); X.globalAlpha *= a;
  X.beginPath(); X.moveTo(-90, 0); X.quadraticCurveTo(0, -80, 90, 0); X.quadraticCurveTo(0, 80, -90, 0); X.closePath();
  X.fillStyle = 'rgba(200,210,255,.35)'; X.fill(); X.strokeStyle = GLASS_EDGE; X.lineWidth = 5; X.stroke();
  circ(Math.sin(t + x) * 10, 0, 30); X.fillStyle = 'rgba(80,60,170,.85)'; X.fill(); circ(Math.sin(t + x) * 10 - 8, -8, 8); X.fillStyle = '#fff'; X.fill();
  X.restore();
}
// big shoes pressing into the ground
function feetClose(t, press) {
  const dip = press * 18;
  for (const sg of [-1, 1]) {
    body(() => rr(sg * 230 - 80, -700, 160, 620 + dip, 60), P.pants, P.pants2, P.rim, 10, 0, 4);
    body(() => { X.beginPath(); X.ellipse(sg * 250, -40 + dip, 200, 90, 0, Math.PI, 0); X.lineTo(sg * 250 + 200, 10 + dip); X.lineTo(sg * 250 - 200, 10 + dip); X.closePath(); }, P.shoe, P.shoe2, P.rim, 10, 6, 4);
    X.fillStyle = '#cdbfae'; X.fillRect(sg * 250 - 200, 0 + dip, 400, 22);
    X.strokeStyle = '#cdbfae'; X.lineWidth = 6; for (let i = 0; i < 3; i++) { X.beginPath(); X.moveTo(sg * 250 - 60 + i * 30, -110 + dip); X.lineTo(sg * 250 - 20 + i * 30, -100 + dip); X.stroke(); }
  }
}
function brickWall(t) {
  X.fillStyle = '#7a3e3a'; X.fillRect(-1100, -700, 2200, 1400);
  for (let r = 0; r < 14; r++) for (let c = -1; c < 13; c++) {
    const bx = -1100 + c * 180 + (r % 2) * 90, by = -700 + r * 100;
    rr(bx + 6, by + 6, 168, 88, 10); X.fillStyle = ['#b85c4a', '#a8503f', '#c46a52'][(r * 7 + c) % 3]; X.fill();
    X.fillStyle = 'rgba(0,0,0,.12)'; for (let i = 0; i < 6; i++) { circ(bx + 20 + hash(r * 40 + c * 7 + i) * 140, by + 20 + hash(r * 9 + c + i * 3) * 60, 3 + hash(i + c) * 4); X.fill(); }
  }
}
function wordTag(x, y, s, label, k, col = P.mint) {
  if (k <= 0) return; X.save(); X.translate(x, y); X.scale(s * k, s * k);
  X.font = '900 44px "Inter Display", Inter, sans-serif'; const w = X.measureText(label).width + 60;
  X.shadowColor = 'rgba(0,0,0,.4)'; X.shadowBlur = 20; X.shadowOffsetY = 8;
  rr(-w / 2, -38, w, 76, 38); X.fillStyle = col; X.fill(); X.shadowColor = 'transparent';
  text(label, 0, 2, 44, '#1b1530', 900); X.restore();
}
function soundWaves(x, y, t, a = 1) { for (let i = 0; i < 3; i++) { const p = (t * 1.4 + i / 3) % 1; X.strokeStyle = `rgba(124,240,198,${a * (1 - p)})`; X.lineWidth = 8; X.lineCap = 'round'; X.beginPath(); X.arc(x, y, 40 + p * 140, -.7, .7); X.stroke(); } }
function bench(x, y) {
  body(() => rr(x - 330, y - 150, 660, 40, 14), '#c47a45', '#9c5a30', P.rim, 4, 4, 3);
  body(() => rr(x - 330, y - 260, 660, 36, 14), '#c47a45', '#9c5a30', null, 4, 4);
  X.fillStyle = '#3d3354'; X.fillRect(x - 300, y - 110, 24, 110); X.fillRect(x + 276, y - 110, 24, 110);
}
function streetLamp(x, y, t) {
  X.fillStyle = '#3d3354'; X.fillRect(x - 12, y - 760, 24, 760);
  X.save(); X.globalAlpha = .15; X.fillStyle = '#ffd98a'; X.beginPath(); X.moveTo(x - 40, y - 720); X.lineTo(x - 380, y); X.lineTo(x + 380, y); X.lineTo(x + 40, y - 720); X.fill(); X.restore();
  glow(x, y - 730, 200, 'rgba(255,210,130,.8)');
  body(() => { X.beginPath(); X.moveTo(x - 70, y - 720); X.quadraticCurveTo(x, y - 820, x + 70, y - 720); X.closePath(); }, '#ff9e5e', '#d4673a', null, 4, 3);
  circ(x, y - 716, 20); X.fillStyle = '#fff3cf'; X.fill();
}
// a picture frame floating in space that contains whatever fn draws (local box -960..960 x -540..540)
function framed(x, y, s, fn, edge = 'rgba(255,255,255,.6)') {
  X.save(); X.translate(x, y); X.scale(s, s);
  X.save(); X.beginPath(); X.rect(-960, -540, 1920, 1080); X.clip(); fn(); X.restore();
  X.strokeStyle = edge; X.lineWidth = 12 / Math.max(.2, s) * .4 + 8; X.strokeRect(-960, -540, 1920, 1080);
  X.restore();
}
function commentCard(x, y, s, t, k) {
  if (k <= 0) return; X.save(); X.translate(x, y); X.scale(s * k, s * k);
  X.shadowColor = 'rgba(0,0,0,.45)'; X.shadowBlur = 40; X.shadowOffsetY = 16;
  rr(-380, -110, 760, 220, 40); X.fillStyle = P.cream; X.fill(); X.shadowColor = 'transparent';
  body(() => circ(-290, -10, 50), P.mint, '#3fbf96', null, 3, 3);
  text('Wer schaut da zu?', -210, -36, 40, '#1b1530', 900, 'left');
  const typed = 'Ich glaube …'.slice(0, Math.floor(clamp((t % 4) / 2) * 12));
  text(typed + ((t * 2 % 1) < .5 ? '|' : ''), -210, 26, 36, '#6a5f8c', 800, 'left');
  body(() => rr(200, 34, 150, 56, 28), P.coral, '#cf4659', null, 2, 2); text('Senden', 275, 62, 28, '#fff', 900);
  X.restore();
}
function heart(x, y, r, col, a = 1) { X.save(); X.globalAlpha *= a; X.translate(x, y); X.fillStyle = col; X.beginPath(); X.moveTo(0, r * .35); X.bezierCurveTo(-r * 1.2, -r * .4, -r * .4, -r * 1.2, 0, -r * .45); X.bezierCurveTo(r * .4, -r * 1.2, r * 1.2, -r * .4, 0, r * .35); X.fill(); X.restore(); }
