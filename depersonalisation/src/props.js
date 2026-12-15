// props.js: the café, the globe, the reality-check card, the control panel, grounding icons, the city.

// ---------- the café on a rainy night (local box -960..960 x -540..540) ----------
// u = how unreal it feels (0 real .. 1 a cardboard set); warm = colour returning around the cup; rain = vivid rain
function rainStreaks(x0, y0, w, h, t, n, a, col = 'rgba(190,215,255,') {
  X.save(); X.beginPath(); X.rect(x0, y0, w, h); X.clip(); X.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const sp = 900 + hash(i) * 500, len = 30 + hash(i + 2) * 40;
    const x = x0 + hash(i + 5) * (w + 100) - ((t * sp * .18) % 100);
    const y = y0 + ((hash(i + 9) * h + t * sp) % (h + 80)) - 40;
    X.strokeStyle = col + (a * (.3 + hash(i + 1) * .5)) + ')'; X.lineWidth = 2 + hash(i + 3) * 2;
    X.beginPath(); X.moveTo(x, y); X.lineTo(x - len * .18, y + len); X.stroke();
  }
  X.restore();
}
function cityNight(x0, y0, w, h, t, lit = 1) {
  const g = X.createLinearGradient(0, y0, 0, y0 + h); g.addColorStop(0, '#1a1f4e'); g.addColorStop(1, '#3b2c63');
  X.fillStyle = g; X.fillRect(x0, y0, w, h);
  glow(x0 + w * .75, y0 + h * .25, 160, 'rgba(255,220,170,.35)');
  circ(x0 + w * .75, y0 + h * .25, 40); X.fillStyle = '#fff1d0'; X.fill();
  for (let i = 0; i < 14; i++) {
    const bw = 70 + hash(i) * 90, bx = x0 + i * w / 13 - 30, bh = h * (.35 + hash(i + 2) * .45);
    X.fillStyle = i % 2 ? '#241d4a' : '#2d2558'; X.fillRect(bx, y0 + h - bh, bw, bh);
    for (let r = 0; r < 12; r++) for (let c = 0; c < 3; c++) {
      if (hash(i * 50 + r * 3 + c) > .55 * lit + .2) continue;
      X.fillStyle = hash(i + r + c) > .5 ? '#ffd27a' : '#ffb36b'; X.fillRect(bx + 12 + c * (bw - 24) / 3, y0 + h - bh + 18 + r * 34, 14, 18);
    }
  }
}
function lamp(x, y, t, a = 1) {
  X.strokeStyle = '#151024'; X.lineWidth = 4; X.beginPath(); X.moveTo(x, -560); X.lineTo(x, y - 40); X.stroke();
  X.save(); X.globalAlpha = .18 * a; X.fillStyle = '#ffcf6e'; X.beginPath(); X.moveTo(x - 50, y); X.lineTo(x - 330, y + 700); X.lineTo(x + 330, y + 700); X.lineTo(x + 50, y); X.fill(); X.restore();
  glow(x, y + 10, 180, 'rgba(255,205,120,.55)', a);
  body(() => { X.beginPath(); X.moveTo(x - 70, y + 10); X.quadraticCurveTo(x, y - 90, x + 70, y + 10); X.closePath(); }, '#ff9e5e', '#d4673a', null, 6, 4);
  circ(x, y + 12, 20); X.fillStyle = '#fff3cf'; X.fill();
}
function mug(x, y, t, warm) {
  glow(x, y - 30, 170, 'rgba(255,170,90,.55)', .4 + warm * .8);
  for (let i = 0; i < 3; i++) { // steam
    X.strokeStyle = `rgba(255,240,220,${.25 + warm * .35})`; X.lineWidth = 7; X.lineCap = 'round'; X.beginPath();
    for (let k = 0; k <= 20; k++) { const yy = y - 70 - k * 8, xx = x - 24 + i * 24 + Math.sin(k * .45 - t * 3 + i) * 10; k ? X.lineTo(xx, yy) : X.moveTo(xx, yy); }
    X.stroke();
  }
  body(() => rr(x - 58, y - 70, 116, 104, 26), '#ff6f7d', '#cf4659', P.rim, 8, 5, 4);
  X.strokeStyle = '#cf4659'; X.lineWidth = 16; circ(x + 64, y - 22, 26); X.stroke();
  ell(x, y - 66, 52, 11); X.fillStyle = '#5a2c1b'; X.fill();
}
function cafe(t, o = {}) {
  const u = o.u || 0, warm = o.warm || 0, rain = o.rain == null ? .7 : o.rain;
  // the void behind the set, visible when the wall peels away like a stage flat
  X.save(); X.beginPath(); X.rect(-960, -540, 1920, 1080); X.clip();
  X.fillStyle = '#0c0a1c'; X.fillRect(-960, -540, 1920, 1080);
  // stage braces behind the flat
  X.strokeStyle = '#8a6a4a'; X.lineWidth = 22;
  X.beginPath(); X.moveTo(700, -500); X.lineTo(940, 420); X.moveTo(700, 0); X.lineTo(940, 420); X.stroke();
  glow(820, -420, 260, 'rgba(255,230,180,.3)', u);
  // the back wall is a flat hinged at its left edge: it swings back as unreality grows
  X.save(); X.translate(-960, 0); X.transform(1 - u * .16, u * .05, 0, 1, 0, 0); X.translate(960, 0);
  X.fillStyle = '#1e4152'; X.fillRect(-960, -540, 1920, 760);
  for (let i = -960; i < 960; i += 64) { X.fillStyle = 'rgba(255,255,255,.025)'; X.fillRect(i, -540, 30, 760); }
  X.fillStyle = '#2b2346'; X.fillRect(-960, 160, 1920, 120);
  // window
  cityNight(-560, -440, 1120, 520, t, 1);
  rainStreaks(-560, -440, 1120, 520, t, 70 + rain * 90, .4 + rain * .6);
  for (let i = 0; i < 26; i++) { X.fillStyle = `rgba(220,235,255,${.25 + rain * .3})`; ell(-540 + hash(i) * 1080, -420 + ((hash(i + 4) * 480 + t * 30 * hash(i + 7)) % 480), 4, 6); X.fill(); }
  X.strokeStyle = '#e9d8bd'; X.lineWidth = 22; X.strokeRect(-560, -440, 1120, 520);
  X.lineWidth = 12; X.beginPath(); X.moveTo(0, -440); X.lineTo(0, 80); X.moveTo(-560, -180); X.lineTo(560, -180); X.stroke();
  // shelf and plant (left)
  X.fillStyle = '#b86b3c'; X.fillRect(-900, -60, 260, 18);
  body(() => rr(-830, -150, 90, 90, 18), '#ff9e5e', '#d4673a', null, 5, 4);
  for (let i = 0; i < 6; i++) { X.save(); X.translate(-785, -150); X.rotate(-1.2 + i * .48 + Math.sin(t * 1.2 + i) * .05); body(() => ell(0, -60, 18, 60), '#4fc98a', '#2f9c66', null, 4, 2); X.restore(); }
  // picture frame (right)
  X.fillStyle = '#e9d8bd'; X.fillRect(660, -360, 210, 160); X.fillStyle = '#ffb36b'; X.fillRect(675, -345, 180, 130);
  circ(800, -310, 26); X.fillStyle = '#ff6f7d'; X.fill(); X.fillStyle = '#5e2a74'; X.beginPath(); X.moveTo(675, -215); X.lineTo(750, -290); X.lineTo(855, -215); X.fill();
  X.restore();
  lamp(-430, -250, t, 1 - u * .5); lamp(430, -250, t, 1 - u * .5);
  // Mira seated behind the table
  mira(330, 500, .95, { t, mood: o.mood || 'calm', look: o.look || [-.3, 0], talk: o.talk || 0, armL: 'table', armR: o.armR || 'table', seated: true, tilt: o.tilt || 0 });
  // table
  body(() => rr(-1000, 260, 2000, 320, 40), '#c47a45', '#9c5a30', P.rim, 0, 10, 4);
  X.fillStyle = 'rgba(255,255,255,.08)'; X.fillRect(-1000, 280, 2000, 10);
  mug(140, 330, t, warm);
  // a book
  body(() => rr(-520, 300, 220, 60, 10), '#7cc8ff', '#4f97d1', null, 4, 4); X.fillStyle = P.cream; X.fillRect(-516, 340, 212, 12);
  X.restore();
  // warm colour returns radially from the cup
  if (warm < 1 || u > 0) {
    // handled by caller via desatExcept
  }
}

// ---------- globe ----------
function globe(x, y, r, t, grey = 0) {
  X.save(); X.translate(x, y);
  glow(0, 0, r * 1.5, 'rgba(120,200,255,.35)', 1 - grey * .7);
  circ(0, 0, r); const g = X.createRadialGradient(-r * .3, -r * .3, r * .1, 0, 0, r); g.addColorStop(0, '#5fc3ff'); g.addColorStop(1, '#2457c9'); X.fillStyle = g; X.fill();
  X.save(); circ(0, 0, r); X.clip();
  for (let i = 0; i < 7; i++) {
    const lon = (hash(i) * TAU + t * .35) % TAU, lat = (hash(i + 11) - .5) * 1.6;
    const cx = Math.sin(lon) * r, cy = Math.sin(lat) * r * .9, vis = Math.cos(lon);
    if (vis < -.2) continue;
    X.fillStyle = i % 3 ? '#4fd08a' : '#9be36d'; X.beginPath();
    for (let k = 0; k < 9; k++) { const a = k / 9 * TAU, rad = r * (.18 + hash(i * 9 + k) * .12); X.lineTo(cx + Math.cos(a) * rad * Math.max(.2, vis), cy + Math.sin(a) * rad); }
    X.closePath(); X.fill();
  }
  X.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < 4; i++) { ell(((hash(i + 3) * 2 - 1) * r + t * 40) % (2 * r) - r * .2, (hash(i + 8) - .5) * r * 1.4, r * .3, r * .06); X.fill(); }
  const sh = X.createLinearGradient(-r, 0, r, 0); sh.addColorStop(.55, 'rgba(10,8,30,0)'); sh.addColorStop(1, 'rgba(10,8,30,.55)'); X.fillStyle = sh; X.fillRect(-r, -r, 2 * r, 2 * r);
  X.restore();
  X.strokeStyle = P.rim; X.lineWidth = 6; X.beginPath(); X.arc(0, 0, r - 3, -.9, 1.3); X.stroke();
  X.restore();
}

// ---------- reality-check card (like a file card in a cosmic office) ----------
function checkCard(x, y, t, rows, stamp, s = 1) {
  X.save(); X.translate(x, y); X.scale(s, s); X.rotate(-.05);
  X.shadowColor = 'rgba(0,0,0,.5)'; X.shadowBlur = 40; X.shadowOffsetY = 20;
  rr(-430, -300, 860, 600, 36); X.fillStyle = '#1d5d6b'; X.fill(); X.shadowColor = 'transparent';
  X.strokeStyle = P.gold; X.lineWidth = 8; X.stroke();
  for (let i = -280; i < 300; i += 34) { X.fillStyle = 'rgba(255,255,255,.035)'; X.fillRect(-410, i, 820, 2); }
  text('REALITÄTSCHECK', -370, -225, 50, P.gold, 900, 'left');
  text('DEREALISATION', -370, -172, 28, P.lav, 800, 'left');
  rows.forEach((r, i) => {
    const k = pop(t, r.at), yy = -95 + i * 108;
    if (k <= 0) return;
    X.save(); X.globalAlpha = clamp(k); X.translate((1 - k) * -40, 0);
    rr(-380, yy - 46, 760, 92, 46); X.fillStyle = 'rgba(0,0,0,.22)'; X.fill();
    text(r.label, -320, yy, 36, P.cream, 800, 'left');
    X.translate(310, yy); X.scale(k, k);
    circ(0, 0, 36); X.fillStyle = r.ok ? '#3ccf8e' : P.coral; X.fill();
    X.strokeStyle = '#fff'; X.lineWidth = 9; X.lineCap = 'round'; X.beginPath();
    if (r.ok) { X.moveTo(-15, 2); X.lineTo(-4, 14); X.lineTo(17, -12); } else { X.moveTo(-12, -12); X.lineTo(12, 12); X.moveTo(12, -12); X.lineTo(-12, 12); }
    X.stroke(); X.restore();
  });
  if (stamp && t > stamp.at) {
    const k = prog(t, stamp.at, stamp.at + .25), sc = 1 + (1 - eo(k)) * 1.4;
    X.save(); X.translate(150, 250); X.rotate(-.12); X.scale(sc, sc); X.globalAlpha = clamp(k * 1.5);
    rr(-250, -52, 500, 104, 18); X.strokeStyle = P.coral; X.lineWidth = 9; X.stroke();
    text(stamp.label, 0, 2, 50, P.coral, 900); X.restore();
  }
  X.restore();
}

// ---------- trigger icons ----------
function iconStress(x, y, t, k) {
  X.save(); X.translate(x + Math.sin(t * 40) * 3 * k, y); X.scale(k, k);
  for (let i = 4; i >= 0; i--) { X.save(); X.translate(i * 6 - 12, -i * 28); X.rotate((hash(i) - .5) * .25); body(() => rr(-110, -70, 220, 150, 12), P.cream, '#cdbfae', null, 5, 5); X.fillStyle = '#9aa0c8'; for (let l = 0; l < 4; l++) X.fillRect(-80, -40 + l * 26, 120 + hash(i + l) * 40, 8); X.restore(); }
  X.translate(90, -150); body(() => circ(0, 0, 62), '#ffcf6e', '#d89a3a', P.rim, 5, 5); circ(0, 0, 46); X.fillStyle = '#fff'; X.fill();
  X.strokeStyle = P.ink; X.lineWidth = 7; X.lineCap = 'round'; X.beginPath(); X.moveTo(0, 0); X.lineTo(0, -32); X.moveTo(0, 0); X.lineTo(Math.cos(t * 9) * 26, Math.sin(t * 9) * 26); X.stroke();
  X.restore();
}
function iconHeart(x, y, t, k) {
  const beat = 1 + .12 * Math.pow(Math.abs(Math.sin(t * 7)), 6);
  X.save(); X.translate(x, y); X.scale(k * beat, k * beat);
  glow(0, 0, 220, 'rgba(255,90,120,.45)');
  body(() => { X.beginPath(); X.moveTo(0, 90); X.bezierCurveTo(-170, -20, -110, -150, 0, -70); X.bezierCurveTo(110, -150, 170, -20, 0, 90); X.closePath(); }, P.coral, '#c9405a', P.rim, 10, 8);
  X.strokeStyle = '#fff'; X.lineWidth = 9; X.lineJoin = 'round'; X.beginPath(); X.moveTo(-90, 0); X.lineTo(-40, 0); X.lineTo(-20, -40); X.lineTo(5, 40); X.lineTo(25, -10); X.lineTo(90, -10); X.stroke();
  X.restore();
}
function iconMoon(x, y, t, k) {
  X.save(); X.translate(x, y); X.scale(k, k); X.rotate(Math.sin(t * 1.5) * .08);
  glow(0, 0, 220, 'rgba(200,190,255,.35)');
  X.save(); circ(0, 0, 100); X.clip(); X.fillStyle = '#ffe6a8'; X.fillRect(-100, -100, 200, 200); X.globalCompositeOperation = 'destination-out'; circ(46, -30, 92); X.fill(); X.restore();
  // low battery
  X.translate(30, 150); rr(-70, -32, 140, 64, 14); X.strokeStyle = P.cream; X.lineWidth = 8; X.stroke(); X.fillStyle = P.cream; X.fillRect(70, -14, 12, 28);
  X.fillStyle = Math.sin(t * 8) > 0 ? P.coral : '#7a2a3a'; X.fillRect(-58, -20, 30, 40);
  for (let i = 0; i < 3; i++) { const zk = ((t * .8 + i / 3) % 1); text('z', 80 + zk * 60, -230 - zk * 120, 40 + zk * 30, `rgba(220,210,255,${1 - zk})`, 900); }
  X.restore();
}

// ---------- the nervous system's control desk ----------
function controlDesk(t, press, lower, warn) {
  X.save();
  body(() => rr(-760, -260, 1520, 560, 60), '#2c2a5e', '#1e1c45', P.rim, 0, 14, 5);
  X.fillStyle = '#3a3878'; rr(-730, -230, 1460, 70, 30); X.fill();
  text('NERVENSYSTEM', -690, -195, 34, P.lav, 900, 'left');
  for (let i = 0; i < 6; i++) { circ(380 + i * 52, -195, 12); X.fillStyle = warn > 0 && Math.sin(t * 14 + i) > 0 ? P.coral : '#55507f'; X.fill(); }
  // sliders: feelings, colour, sound
  const labels = ['GEFÜHLE', 'FARBEN', 'NÄHE'];
  const cols = [P.coral, P.gold, P.mint];
  labels.forEach((lb, i) => {
    const sx = -560 + i * 200;
    rr(sx - 14, -120, 28, 330, 14); X.fillStyle = '#14122f'; X.fill();
    const lv = lerp(.82, .12, eio(clamp(lower * 1.15 - i * .08)));
    rr(sx - 14, -120 + 330 * (1 - lv), 28, 330 * lv, 14); X.fillStyle = cols[i]; X.fill();
    body(() => rr(sx - 48, -120 + 330 * (1 - lv) - 22, 96, 44, 16), P.cream, '#bfb2a0', null, 4, 4);
    text(lb, sx, 250, 26, P.cream, 800);
  });
  // big emergency button
  X.save(); X.translate(380, 70);
  glow(0, 0, 300, 'rgba(255,80,90,.5)', warn);
  ell(0, 70, 190, 60); X.fillStyle = '#ffcf6e'; X.fill(); X.strokeStyle = '#1b1530'; X.lineWidth = 6;
  for (let i = -170; i < 190; i += 50) { X.beginPath(); X.moveTo(i, 30); X.lineTo(i + 30, 110); X.stroke(); }
  const d = press * 34;
  body(() => rr(-120, -20 + d, 240, 90 - d, 30), '#d63a4c', '#a32838', null, 0, 0);
  body(() => ell(0, -20 + d, 150, 64), '#ff5a6a', '#d63a4c', P.rim, 0, 10, 4);
  X.fillStyle = 'rgba(255,255,255,.35)'; ell(-40, -36 + d, 50, 16, -.2); X.fill();
  text('NOTAUS', 0, 190, 38, P.cream, 900);
  X.restore();
  X.restore();
}

// ---------- circuit breaker ----------
function breaker(t, off) {
  X.save();
  body(() => rr(-330, -400, 660, 760, 40), '#d8d4e6', '#aaa4c2', P.rim, 0, 14, 5);
  rr(-280, -350, 560, 660, 26); X.fillStyle = '#2b2846'; X.fill();
  for (let i = 0; i < 4; i++) { // small fuses
    const x = -210 + i * 140; rr(x - 40, -310, 80, 120, 12); X.fillStyle = '#4a4670'; X.fill(); rr(x - 14, -290, 28, 50, 8); X.fillStyle = '#9be36d'; X.fill();
  }
  // big main switch
  X.save(); X.translate(0, 80);
  rr(-150, -180, 300, 360, 30); X.fillStyle = '#3a3660'; X.fill();
  const a = lerp(-.9, .9, eio(off));
  X.save(); X.rotate(a); body(() => rr(-46, -170, 92, 170, 30), off > .5 ? '#ff5a6a' : '#3ccf8e', off > .5 ? '#d63a4c' : '#27a06b', null, 6, 0); X.restore();
  body(() => circ(0, 0, 56), P.cream, '#bfb2a0', null, 5, 5);
  text(off > .5 ? 'AUS' : 'AN', 0, 140, 44, off > .5 ? P.coral : '#3ccf8e', 900);
  X.restore();
  // shield badge: it is protection, not damage
  const k = eo(prog(off, .6, 1));
  if (k > 0) {
    X.save(); X.translate(250, -330); X.scale(k, k); glow(0, 0, 160, 'rgba(124,240,198,.5)');
    body(() => { X.beginPath(); X.moveTo(0, -80); X.lineTo(70, -55); X.quadraticCurveTo(70, 40, 0, 85); X.quadraticCurveTo(-70, 40, -70, -55); X.closePath(); }, P.mint, '#3fbf96', null, 6, 6);
    X.strokeStyle = '#fff'; X.lineWidth = 10; X.lineCap = 'round'; X.beginPath(); X.moveTo(-24, 2); X.lineTo(-6, 22); X.lineTo(28, -20); X.stroke();
    X.restore();
  }
  X.restore();
}

// ---------- grounding ----------
function eyeIcon(x, y, s, t) {
  X.save(); X.translate(x, y); X.scale(s, s);
  X.beginPath(); X.moveTo(-150, 0); X.quadraticCurveTo(0, -130, 150, 0); X.quadraticCurveTo(0, 130, -150, 0); X.fillStyle = P.cream; X.fill(); X.strokeStyle = P.ink; X.lineWidth = 10; X.stroke();
  const lx = Math.sin(t * 2) * 30; circ(lx, 0, 52); X.fillStyle = '#3aa3c9'; X.fill(); circ(lx, 0, 26); X.fillStyle = P.ink; X.fill(); circ(lx + 14, -14, 10); X.fillStyle = '#fff'; X.fill();
  X.restore();
}
function earIcon(x, y, s, t) {
  X.save(); X.translate(x, y); X.scale(s, s);
  body(() => { X.beginPath(); X.moveTo(-30, 120); X.bezierCurveTo(-120, 60, -110, -140, 10, -140); X.bezierCurveTo(120, -140, 120, -10, 40, 30); X.quadraticCurveTo(10, 60, 20, 110); X.quadraticCurveTo(0, 150, -30, 120); X.closePath(); }, P.skin, P.skin2, P.rim, 8, 6);
  X.strokeStyle = P.skin2; X.lineWidth = 14; X.lineCap = 'round'; X.beginPath(); X.arc(10, -40, 50, Math.PI * .9, Math.PI * 2.2); X.stroke();
  X.restore();
}
function soundRings(x, y, t, n, a) {
  for (let i = 0; i < n; i++) { const k = ((t * .9 + i / n) % 1); X.strokeStyle = `rgba(124,240,198,${a * (1 - k)})`; X.lineWidth = 8; X.beginPath(); X.arc(x, y, 160 + k * 380, -.7, .7); X.stroke(); X.beginPath(); X.arc(x, y, 160 + k * 380, Math.PI - .7, Math.PI + .7); X.stroke(); }
}
function badge(x, y, n, k, col) { X.save(); X.translate(x, y); X.scale(k, k); circ(0, 0, 34); X.fillStyle = col; X.fill(); X.strokeStyle = P.ink; X.lineWidth = 5; X.stroke(); text(String(n), 0, 2, 38, P.ink, 900); X.restore(); }
// five things to see
const SEE = [
  (t) => { body(() => rr(-60, -50, 120, 100, 20), '#ff6f7d', '#cf4659', P.rim, 5, 4); X.strokeStyle = '#cf4659'; X.lineWidth = 14; circ(68, -4, 22); X.stroke(); },
  (t) => { for (let i = 0; i < 5; i++) { X.save(); X.rotate(-1 + i * .5); body(() => ell(0, -60, 16, 56), '#4fc98a', '#2f9c66', null, 3, 2); X.restore(); } body(() => rr(-50, -10, 100, 70, 14), '#ff9e5e', '#d4673a', null, 4, 4); },
  (t) => { glow(0, 20, 120, 'rgba(255,205,120,.6)'); body(() => { X.beginPath(); X.moveTo(-60, 20); X.quadraticCurveTo(0, -80, 60, 20); X.closePath(); }, '#ffcf6e', '#d89a3a', null, 4, 4); circ(0, 26, 14); X.fillStyle = '#fff'; X.fill(); },
  (t) => { body(() => rr(-60, -70, 120, 140, 10), '#7cc8ff', '#4f97d1', null, 4, 4); X.fillStyle = P.cream; X.fillRect(-48, -54, 70, 10); X.fillRect(-48, -30, 50, 10); },
  (t) => { rr(-70, -60, 140, 120, 8); X.fillStyle = '#2d2558'; X.fill(); rainStreaks(-70, -60, 140, 120, t, 10, .9); X.strokeStyle = '#e9d8bd'; X.lineWidth = 10; X.strokeRect(-70, -60, 140, 120); },
];
const HEAR = [
  (t) => { body(() => { ell(-30, 0, 50, 34); ell(20, -16, 54, 40); ell(60, 6, 40, 28); }, '#d9e4ff', '#aab8e0', null, 3, 3); for (let i = 0; i < 4; i++) { X.strokeStyle = '#7cc8ff'; X.lineWidth = 6; const yy = 40 + ((t * 120 + i * 20) % 60); X.beginPath(); X.moveTo(-30 + i * 25, yy); X.lineTo(-36 + i * 25, yy + 18); X.stroke(); } },
  (t) => { body(() => ell(0, 0, 50, 36), '#ffcf6e', '#d89a3a', null, 3, 3); circ(32, -26, 22); X.fillStyle = '#ffcf6e'; X.fill(); X.fillStyle = '#ff9e5e'; X.beginPath(); X.moveTo(50, -26); X.lineTo(70, -20); X.lineTo(50, -16); X.fill(); circ(36, -30, 4); X.fillStyle = P.ink; X.fill(); },
  (t) => { body(() => circ(0, 0, 54), P.cream, '#cdbfae', P.rim, 4, 4); X.strokeStyle = P.ink; X.lineWidth = 6; X.lineCap = 'round'; X.beginPath(); X.moveTo(0, 0); X.lineTo(0, -34); X.moveTo(0, 0); X.lineTo(Math.cos(t * 3) * 26, Math.sin(t * 3) * 26); X.stroke(); },
  (t) => { body(() => rr(-70, -44, 110, 70, 30), P.lav, '#9b88e6', null, 3, 3); body(() => rr(-10, -6, 100, 64, 28), P.mint, '#3fbf96', null, 3, 3); for (let i = 0; i < 3; i++) { circ(20 + i * 22, 26, 6); X.fillStyle = P.ink; X.fill(); } },
];
function hand(x, y, s, rot = 0) { // open hand seen from the front, palm up
  X.save(); X.translate(x, y); X.scale(s, s); X.rotate(rot);
  X.lineCap = 'round';
  const F = [[-36, -20, -.22, 150], [-12, -30, -.07, 170], [12, -30, .07, 165], [36, -20, .22, 140], [-70, 40, -1.0, 110]];
  for (const pass of [0, 1]) for (const [fx, fy, a, l] of F) { X.strokeStyle = pass ? P.skin : P.skin2; X.lineWidth = pass ? 22 : 30; const o = pass ? -3 : 0; X.beginPath(); X.moveTo(fx + o, fy + o); X.lineTo(fx + Math.sin(a) * l + o, fy - Math.cos(a) * l + o); X.stroke(); }
  body(() => ell(0, 40, 78, 72), P.skin, P.skin2, P.rim, 8, 6);
  body(() => rr(-60, 90, 120, 200, 40), P.hood, P.hood2, null, 6, 0);
  X.restore();
}
function iceCube(x, y, s, t) {
  X.save(); X.translate(x, y); X.scale(s, s); X.rotate(Math.sin(t * 1.4) * .06);
  glow(0, 0, 220, 'rgba(160,220,255,.6)');
  X.fillStyle = 'rgba(200,235,255,.85)'; X.beginPath(); X.moveTo(-70, -40); X.lineTo(0, -80); X.lineTo(70, -40); X.lineTo(70, 50); X.lineTo(0, 90); X.lineTo(-70, 50); X.closePath(); X.fill();
  X.fillStyle = 'rgba(255,255,255,.9)'; X.beginPath(); X.moveTo(-70, -40); X.lineTo(0, -80); X.lineTo(70, -40); X.lineTo(0, 0); X.closePath(); X.fill();
  X.fillStyle = 'rgba(140,200,240,.8)'; X.beginPath(); X.moveTo(0, 0); X.lineTo(70, -40); X.lineTo(70, 50); X.lineTo(0, 90); X.closePath(); X.fill();
  X.strokeStyle = '#fff'; X.lineWidth = 4; X.beginPath(); X.moveTo(-50, -30); X.lineTo(-30, 30); X.stroke();
  X.restore();
}
function snowflake(x, y, r, a, rot) {
  X.save(); X.translate(x, y); X.rotate(rot); X.globalAlpha *= a; X.strokeStyle = '#e6f4ff'; X.lineWidth = Math.max(2, r * .12); X.lineCap = 'round';
  for (let i = 0; i < 6; i++) { X.rotate(TAU / 6); X.beginPath(); X.moveTo(0, 0); X.lineTo(0, -r); X.moveTo(0, -r * .55); X.lineTo(r * .25, -r * .78); X.moveTo(0, -r * .55); X.lineTo(-r * .25, -r * .78); X.stroke(); }
  X.restore();
}

// ---------- therapy room ----------
function armchair(x, y, col, col2, flip = 1) {
  X.save(); X.translate(x, y); X.scale(flip, 1);
  body(() => rr(-170, -360, 340, 380, 80), col, col2, P.rim, 10, 8);
  body(() => rr(-210, -170, 90, 230, 40), col, col2, null, 6, 6); body(() => rr(120, -170, 90, 230, 40), col, col2, null, 6, 6);
  X.fillStyle = '#2b1d14'; X.fillRect(-150, 40, 20, 60); X.fillRect(130, 40, 20, 60);
  X.restore();
}
function bubble(x, y, w, h, col, k, tailDir = 1, draw) {
  if (k <= 0) return;
  X.save(); X.translate(x, y); X.scale(k, k); X.globalAlpha *= clamp(k * 1.5);
  rr(-w / 2, -h / 2, w, h, h / 2); X.fillStyle = col; X.fill();
  X.beginPath(); X.moveTo(-20 * tailDir, h / 2 - 4); X.lineTo(-50 * tailDir, h / 2 + 40); X.lineTo(20 * tailDir, h / 2 - 4); X.fill();
  draw && draw(); X.restore();
}

// ---------- finale: city at dawn ----------
function cityDawn(t, k) {
  const g = X.createLinearGradient(0, -540, 0, 540); g.addColorStop(0, '#2b2a6e'); g.addColorStop(.45, '#c76b8e'); g.addColorStop(.75, '#ffb36b'); g.addColorStop(1, '#ffd9a0');
  X.fillStyle = g; X.fillRect(-1400, -900, 2800, 1800);
  glow(0, 260, 700, 'rgba(255,230,170,.9)');
  circ(0, 300, 150); X.fillStyle = '#fff1c4'; X.fill();
  for (let layer = 0; layer < 3; layer++) {
    const cols = ['#a0558a', '#6f3a78', '#3d2660'][layer], base = 380 + layer * 90;
    for (let i = 0; i < 22; i++) {
      const bw = 80 + hash(i + layer * 40) * 110, bx = -1400 + i * 135 + layer * 40, bh = 200 + hash(i * 3 + layer) * (360 - layer * 60);
      X.fillStyle = cols; X.fillRect(bx, base - bh, bw, bh + 600);
      if (layer === 2) for (let r = 0; r < 8; r++) for (let c = 0; c < 2; c++) { if (hash(i * 31 + r * 5 + c) > .5) continue; X.fillStyle = '#ffd27a'; X.fillRect(bx + 16 + c * (bw / 2), base - bh + 24 + r * 40, 16, 20); }
    }
  }
  // birds
  for (let i = 0; i < 6; i++) { const bx = -600 + i * 90 + t * 60, by = -200 - i * 25 + Math.sin(t * 2 + i) * 10, f = Math.sin(t * 9 + i) * 12; X.strokeStyle = '#2b1d44'; X.lineWidth = 5; X.beginPath(); X.moveTo(bx - 22, by - f); X.quadraticCurveTo(bx - 10, by - 6, bx, by); X.quadraticCurveTo(bx + 10, by - 6, bx + 22, by - f); X.stroke(); }
}
