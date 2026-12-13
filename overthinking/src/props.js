// props.js: what the Overthinking film needs beyond the shared kit:
// the brain, the problem monsters, the phone chat, the head cinema, and the small machines of worry.

function cloud(list) { X.beginPath(); for (const [x, y, rx, ry] of list) { X.moveTo(x + rx, y); X.ellipse(x, y, rx, ry, 0, 0, TAU); } }

// ---------- the brain: pink, eager, a little too helpful ----------
const BR = { c1: '#ff8fb8', c2: '#e0628f', line: '#c94a7a' };
function brainPath(w = 1) {
  X.beginPath();
  for (const [x, y, r] of [[-95, -10, 80], [-40, -70, 85], [40, -72, 85], [98, -12, 80], [60, 50, 72], [-55, 52, 72], [0, 20, 90]]) { X.moveTo(x * w + r, y); X.arc(x * w, y, r, 0, TAU); }
}
// o: { t, mood:'happy'|'proud'|'shock'|'sweat'|'innocent'|'sheepish', talk, armL, armR (angles), look, hat }
function brain(x, y, s, o = {}) {
  const t = o.t || 0, bob = Math.sin(t * 2.4) * 8;
  X.save(); X.translate(x, y + bob * s); X.scale(s, s);
  // stubby legs
  X.lineCap = 'round'; X.strokeStyle = BR.c2; X.lineWidth = 26;
  for (const sg of [-1, 1]) { X.beginPath(); X.moveTo(sg * 45, 110); X.lineTo(sg * 55, 190); X.stroke(); body(() => ell(sg * 62, 196, 30, 14), '#5e2a74', '#40195a', null, 0, 3); }
  // arms (behind the body)
  const arm = (sg, a) => { const sx = sg * 150, sy = 10, ex = sx + Math.sin(a) * 120 * sg, ey = sy + Math.cos(a) * 120; X.strokeStyle = BR.c2; X.lineWidth = 24; X.beginPath(); X.moveTo(sx - 40 * sg, sy); X.lineTo(ex, ey); X.stroke(); body(() => circ(ex, ey, 24), BR.c1, BR.c2, null, 3, 3); return [ex, ey]; };
  const hL = arm(-1, o.armL == null ? .5 : o.armL), hR = arm(1, o.armR == null ? .5 : o.armR);
  body(() => brainPath(), BR.c1, BR.c2, P.rim, 12, 10, 5);
  // folds
  X.strokeStyle = BR.line; X.lineWidth = 7; X.lineCap = 'round'; X.globalAlpha = .55;
  X.beginPath(); X.moveTo(0, -140); X.bezierCurveTo(-20, -90, 20, -60, 0, -20);
  X.moveTo(-120, -50); X.bezierCurveTo(-90, -70, -70, -30, -100, 0); X.moveTo(120, -50); X.bezierCurveTo(90, -70, 70, -30, 100, 0);
  X.moveTo(-60, -110); X.quadraticCurveTo(-40, -80, -70, -60); X.moveTo(60, -110); X.quadraticCurveTo(40, -80, 70, -60); X.stroke(); X.globalAlpha = 1;
  // face
  const mood = o.mood || 'happy', lk = o.look || [0, 0];
  for (const sg of [-1, 1]) {
    X.save(); X.translate(sg * 42, 20);
    if (mood === 'sheepish') { X.strokeStyle = P.ink; X.lineWidth = 8; X.beginPath(); X.arc(0, 6, 18, Math.PI + .4, -.4); X.stroke(); X.restore(); continue; }
    const big = mood === 'shock' ? 1.25 : 1;
    ell(0, 0, 26 * big, 30 * big); X.fillStyle = '#fff'; X.fill();
    circ(lk[0] * 9, lk[1] * 8, mood === 'shock' ? 9 : 14); X.fillStyle = P.ink; X.fill(); circ(lk[0] * 9 + 5, lk[1] * 8 - 6, 5); X.fillStyle = '#fff'; X.fill();
    X.restore();
  }
  X.strokeStyle = P.ink; X.lineWidth = 6; X.lineCap = 'round';
  if (mood === 'innocent') for (const sg of [-1, 1]) { X.beginPath(); X.moveTo(sg * 20, -24); X.lineTo(sg * 62, -34); X.stroke(); }
  X.save(); X.translate(0, 74);
  if (o.talk > 0) { ell(0, 0, 18, 5 + o.talk * 12); X.fillStyle = '#5a1e35'; X.fill(); }
  else if (mood === 'shock') { ell(0, 4, 13, 17); X.fillStyle = '#5a1e35'; X.fill(); }
  else if (mood === 'sweat') { X.beginPath(); X.moveTo(-22, 4); X.quadraticCurveTo(-10, -6, 0, 4); X.quadraticCurveTo(10, 14, 22, 2); X.stroke(); }
  else { X.beginPath(); X.arc(0, -10, 24, .35, Math.PI - .35); X.stroke(); }
  X.restore();
  if (mood === 'sweat' || o.sweat) for (let i = 0; i < 2; i++) { const k = (t * 1.3 + i * .5) % 1; X.save(); X.globalAlpha = 1 - k; X.translate(130 + i * 26, -60 + k * 80); X.fillStyle = '#9fe0ff'; X.beginPath(); X.moveTo(0, -16); X.quadraticCurveTo(12, 4, 0, 10); X.quadraticCurveTo(-12, 4, 0, -16); X.fill(); X.restore(); }
  if (o.hat) { body(() => { X.beginPath(); X.ellipse(0, -150, 120, 70, 0, Math.PI, 0); X.closePath(); }, '#ffcf6e', '#d89a3a', null, 6, 0); X.fillStyle = '#d89a3a'; rr(-140, -156, 280, 22, 10); X.fill(); }
  if (o.halo) { X.strokeStyle = P.gold; X.lineWidth = 10; ell(0, -190, 70, 18); X.stroke(); glow(0, -190, 120, 'rgba(255,207,110,.35)'); }
  X.restore();
  return { L: [x + hL[0] * s, y + (hL[1] + bob) * s], R: [x + hR[0] * s, y + (hR[1] + bob) * s] };
}

// ---------- a problem: spiky, angry. holo = it is not real ----------
function problem(x, y, s, t, o = {}) {
  const holo = o.holo || 0, seed = o.seed || 0;
  X.save(); X.translate(x, y + Math.sin(t * 3 + seed) * 8 * s); X.scale(s, s); X.rotate(Math.sin(t * 2 + seed) * .08);
  const path = () => { X.beginPath(); const n = 11; for (let i = 0; i <= n * 2; i++) { const a = i / (n * 2) * TAU, r = i % 2 ? 84 : 112 + Math.sin(t * 6 + i + seed) * 6; X.lineTo(Math.cos(a) * r, Math.sin(a) * r); } X.closePath(); };
  if (holo < 1) { X.save(); X.globalAlpha *= 1 - holo; body(path, P.coral, '#c9405a', P.rim, 8, 6); X.restore(); }
  if (holo > 0) {
    const fl = .7 + .3 * Math.sin(t * 40 + seed) * Math.sin(t * 13);
    X.save(); X.globalAlpha *= holo * fl; path(); X.fillStyle = 'rgba(120,220,255,.16)'; X.fill();
    X.setLineDash([14, 10]); X.lineDashOffset = -t * 60; X.strokeStyle = '#8fe6ff'; X.lineWidth = 5; X.stroke(); X.setLineDash([]);
    X.clip(); X.fillStyle = 'rgba(143,230,255,.22)'; for (let yy = -120; yy < 120; yy += 12) X.fillRect(-120, yy + (t * 40) % 12, 240, 4);
    X.restore();
  }
  // angry face
  X.save(); X.globalAlpha *= holo > 0 ? .4 + .6 * (1 - holo) : 1;
  for (const sg of [-1, 1]) { ell(sg * 30, 4, 18, 20); X.fillStyle = '#fff'; X.fill(); circ(sg * 30 - sg * 4, 8, 9); X.fillStyle = P.ink; X.fill();
    X.strokeStyle = P.ink; X.lineWidth = 8; X.lineCap = 'round'; X.beginPath(); X.moveTo(sg * 50, -26); X.lineTo(sg * 12, -12); X.stroke(); }
  X.strokeStyle = P.ink; X.lineWidth = 7; X.beginPath(); X.arc(0, 52, 20, Math.PI + .5, -.5); X.stroke();
  X.restore(); X.restore();
}

// ---------- the phone with a chat ----------
const ME = 'Lust auf Kino morgen?';
function typed(text, t, a, b) { return text.slice(0, Math.round(text.length * clamp((t - a) / (b - a)))); }
// o: { draft:{text,a,b}, msgs:[{me, text, at}], typing:[a,b], buzz, glowA, tick:[at] (grey ticks) }
function phone(x, y, s, t, o = {}) {
  X.save(); X.translate(x + (o.buzz ? Math.sin(t * 90) * 6 * o.buzz : 0), y); X.scale(s, s); X.rotate(o.rot || 0);
  if (o.glowA) glow(0, 0, 700, 'rgba(160,200,255,.35)', o.glowA);
  X.shadowColor = 'rgba(0,0,0,.5)'; X.shadowBlur = 50; X.shadowOffsetY = 24;
  rr(-280, -540, 560, 1080, 70); X.fillStyle = '#1b1530'; X.fill(); X.shadowColor = 'transparent';
  X.strokeStyle = P.rim; X.lineWidth = 6; X.beginPath(); X.arc(210, 470, 60, 0, Math.PI / 2); X.stroke();
  rr(-250, -510, 500, 1020, 50); X.fillStyle = '#f3f0fb'; X.fill();
  X.save(); rr(-250, -510, 500, 1020, 50); X.clip();
  // header
  X.fillStyle = '#ffffff'; X.fillRect(-250, -510, 500, 150);
  body(() => circ(-170, -430, 40), '#ffcf6e', '#d89a3a', null, 3, 3);
  text('L', -170, -428, 40, P.ink, 900);
  text('Lena', -110, -444, 38, P.ink, 800, 'left');
  text(o.typing && t > o.typing[0] && t < o.typing[1] ? 'schreibt…' : 'online', -110, -404, 26, '#8a84a8', 600, 'left');
  // messages, newest at the bottom
  let yy = 380; const shown = (o.msgs || []).filter(m => t >= m.at).slice(-4).reverse();
  if (o.typing && t > o.typing[0] && t < o.typing[1]) {
    rr(-220, yy - 60, 140, 70, 35); X.fillStyle = '#fff'; X.fill();
    for (let i = 0; i < 3; i++) { circ(-185 + i * 34, yy - 25 + Math.sin(t * 10 - i) * 7, 10); X.fillStyle = '#a39cc4'; X.fill(); }
    yy -= 110;
  }
  for (const m of shown) {
    const k = back(prog(t, m.at, m.at + .3), 2);
    X.font = `700 34px Inter, sans-serif`; const tw = X.measureText(m.text).width, bw = tw + 64, bh = 78;
    X.save(); X.translate(m.me ? 220 - bw : -220, yy - bh); X.translate(m.me ? bw : 0, bh); X.scale(k, k); X.translate(m.me ? -bw : 0, -bh);
    rr(0, 0, bw, bh, 36); X.fillStyle = m.me ? '#44d5b3' : '#ffffff'; X.fill();
    if (!m.me) { X.strokeStyle = '#e2ddf2'; X.lineWidth = 3; X.stroke(); }
    text(m.text, 32, bh / 2 + 2, 34, m.me ? '#0f3b33' : P.ink, 700, 'left');
    if (m.big) { X.save(); X.globalAlpha = m.big; X.strokeStyle = P.coral; X.lineWidth = 6; circ(35 + tw - 6, bh / 2 + 14, 14 + m.big * 6); X.stroke(); X.restore(); }
    X.restore(); yy -= bh + 30;
  }
  // input field with a draft being typed
  X.fillStyle = '#fff'; X.fillRect(-250, 410, 500, 100);
  rr(-225, 428, 360, 64, 32); X.fillStyle = '#efeaf9'; X.fill();
  if (o.draft) { const s2 = typed(o.draft.text, t, o.draft.a, o.draft.b); if (t < o.draft.send) { text(s2 + (Math.sin(t * 12) > 0 ? '|' : ''), -205, 461, 36, P.ink, 700, 'left'); } }
  circ(190, 460, 34); X.fillStyle = '#44d5b3'; X.fill(); X.fillStyle = '#fff'; X.beginPath(); X.moveTo(176, 444); X.lineTo(208, 460); X.lineTo(176, 476); X.closePath(); X.fill();
  X.restore();
  X.restore();
}

// ---------- the head cinema ----------
function cinema(t, screenFn, o = {}) {
  // dark auditorium, a big screen, the projector beam, rows of seats with Mira's silhouette
  X.fillStyle = '#120d24'; X.fillRect(-1300, -800, 2600, 1600);
  X.save(); X.globalAlpha = .16 + .04 * Math.sin(t * 9); X.fillStyle = '#cfe3ff';
  X.beginPath(); X.moveTo(0, 520); X.lineTo(-720, -420); X.lineTo(720, -420); X.closePath(); X.fill(); X.restore();
  // curtains
  for (const sg of [-1, 1]) { body(() => { X.beginPath(); X.moveTo(sg * 1300, -800); X.lineTo(sg * 800, -800); X.quadraticCurveTo(sg * 760, -100, sg * 860, 500); X.lineTo(sg * 1300, 500); X.closePath(); }, '#b8344d', '#8a2238', null, sg * 8, 0);
    X.strokeStyle = 'rgba(0,0,0,.18)'; X.lineWidth = 14; for (let i = 0; i < 4; i++) { X.beginPath(); X.moveTo(sg * (860 + i * 110), -800); X.lineTo(sg * (900 + i * 110), 500); X.stroke(); } }
  X.save(); rr(-740, -470, 1480, 760, 18); X.fillStyle = '#f6efe2'; X.fill(); X.clip(); X.translate(0, -90); screenFn && screenFn(t); X.restore();
  X.strokeStyle = '#2b2346'; X.lineWidth = 20; rr(-740, -470, 1480, 760, 18); X.stroke();
  // seats
  for (let row = 0; row < 2; row++) for (let i = -6; i <= 6; i++) { const x = i * 200 + row * 100, y = 470 + row * 170; body(() => rr(x - 80, y - 110, 160, 200, 50), row ? '#5e2a74' : '#6f3a88', '#40195a', null, 0, 6); }
  if (o.mira !== false) { X.save(); X.translate(0, 470); X.fillStyle = '#0c0818'; circ(0, -190, 82); X.fill(); rr(-92, -120, 184, 200, 70); X.fill(); X.restore(); }
  // popcorn flicker
  X.fillStyle = `rgba(255,255,255,${.04 + .03 * Math.sin(t * 23)})`; X.fillRect(-1300, -800, 2600, 1600);
}
// little film frames drawn on the cinema screen
function filmScene(kind, t) {
  X.fillStyle = kind === 'alone' ? '#2a2650' : '#ffd9b0'; X.fillRect(-760, -400, 1520, 800);
  if (kind === 'wrong') {
    mira(-260, 330, .62, { t, mood: 'worried', look: [1, 0], armL: 'down', armR: 'point' });
    person(260, 330, 2.4, 3, t, 'flat'); X.save(); X.translate(260, 330); text('!', 120, -430, 150, P.coral, 900); X.restore();
    bubbleMini(-120, -170, '…?', t);
  } else if (kind === 'leave') {
    mira(-430, 330, .55, { t, mood: 'worried', look: [1, 0], armL: 'down', armR: 'front' });
    for (let i = 0; i < 3; i++) person(150 + i * 170 + t * 90 % 60, 330, 2.0, i * 5 + 1, t, 'calm');
    for (let i = 0; i < 4; i++) { X.strokeStyle = 'rgba(0,0,0,.25)'; X.lineWidth = 8; X.beginPath(); X.moveTo(40 + i * 30, 120 + i * 40); X.lineTo(-20 + i * 30, 120 + i * 40); X.stroke(); }
  } else {
    for (let i = 0; i < 70; i++) { X.fillStyle = 'rgba(255,255,255,.6)'; circ(hash(i) * 1520 - 760, hash(i + 3) * 800 - 400, 2 + hash(i + 5) * 2); X.fill(); }
    rock(0, 300, 120, t, 4); mira(0, 300, .32, { t, mood: 'worried', look: [0, 0] });
    for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + .4; rock(Math.cos(a) * 560, Math.sin(a) * 260, 90, t, i + 9); person(Math.cos(a) * 560, Math.sin(a) * 260, .9, i * 3, t, 'flat'); }
  }
}
function bubbleMini(x, y, s, t) { rr(x - 70, y - 45, 140, 90, 40); X.fillStyle = '#fff'; X.fill(); text(s, x, y + 2, 46, P.ink, 900); }

// ---------- stopwatch ----------
function stopwatch(x, y, s, secs, t) {
  X.save(); X.translate(x, y); X.scale(s, s);
  glow(0, 0, 360, 'rgba(255,207,110,.35)');
  body(() => rr(-40, -300, 80, 60, 16), '#d8d4e6', '#aaa4c2', null, 4, 4);
  body(() => circ(0, 0, 250), '#ffcf6e', '#d89a3a', P.rim, 12, 10);
  circ(0, 0, 205); X.fillStyle = P.cream; X.fill();
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; X.strokeStyle = P.ink; X.lineWidth = i % 3 ? 5 : 10; X.beginPath(); X.moveTo(Math.sin(a) * 170, -Math.cos(a) * 170); X.lineTo(Math.sin(a) * 195, -Math.cos(a) * 195); X.stroke(); }
  const a = secs / 60 * TAU * 5; X.strokeStyle = P.coral; X.lineWidth = 10; X.lineCap = 'round'; X.beginPath(); X.moveTo(0, 0); X.lineTo(Math.sin(a) * 160, -Math.cos(a) * 160); X.stroke();
  circ(0, 0, 18); X.fillStyle = P.ink; X.fill();
  text('0:0' + Math.min(3, Math.floor(secs)), 0, 100, 70, P.ink, 900);
  X.restore();
}

// ---------- thought carousel around a head ----------
const WORRIES = ['sauer?', 'peinlich!', 'egal?', 'Fehler!', 'warum?', 'zu viel?'];
function carousel(cx, cy, t, speed, n = 6, a = 1, frozen = null) {
  const tt = frozen == null ? t : frozen;
  const items = [];
  for (let i = 0; i < n; i++) { const ang = i / n * TAU + tt * speed; items.push([ang, i]); }
  items.sort((p, q) => Math.sin(p[0]) - Math.sin(q[0]));
  for (const [ang, i] of items) {
    const x = cx + Math.cos(ang) * 600, y = cy + Math.sin(ang) * 150 - 230, d = .7 + .3 * Math.sin(ang);
    X.save(); X.globalAlpha = a; X.translate(x, y); X.scale(d, d);
    body(() => cloud([[0, 0, 160, 88], [-95, 26, 66, 52], [95, 24, 70, 54]]), i % 2 ? '#c8b7ff' : '#ff9ab0', i % 2 ? '#9b88e6' : '#e0628f', null, 4, 4);
    text(WORRIES[i % WORRIES.length], 0, 6, 50, P.ink, 900); X.restore();
  }
}

// ---------- labelled machines ----------
function gear(x, y, r, a, col) {
  X.save(); X.translate(x, y); X.rotate(a); X.fillStyle = col; X.beginPath();
  for (let i = 0; i < 24; i++) { const rr2 = i % 2 ? r : r * 1.18, an = i / 24 * TAU; X.lineTo(Math.cos(an) * rr2, Math.sin(an) * rr2); }
  X.closePath(); X.fill(); circ(0, 0, r * .35); X.fillStyle = '#1e1c45'; X.fill(); X.restore();
}
function machine(x, y, s, t, label, spin = 1) {
  X.save(); X.translate(x, y); X.scale(s, s);
  body(() => rr(-260, -220, 520, 420, 40), '#2c2a5e', '#1e1c45', P.rim, 0, 12, 5);
  gear(-90, -40, 90, t * 3 * spin, '#8a84c8'); gear(80, 30, 70, -t * 3.9 * spin, '#c8b7ff');
  X.fillStyle = '#3a3878'; rr(-230, 120, 460, 60, 20); X.fill();
  text(label, 0, 151, 34, P.cream, 900);
  // chimney puffs: lots of noise, no output
  for (let i = 0; i < 3; i++) { const k = (t * .9 + i / 3) % 1; X.fillStyle = `rgba(200,190,240,${.45 * (1 - k)})`; circ(170 + k * 40, -260 - k * 220, 30 + k * 40); X.fill(); }
  X.fillStyle = '#4a4670'; X.fillRect(140, -280, 50, 70);
  X.restore();
}
function progressBar(x, y, w, label, v, col) {
  text(label, x, y - 46, 34, P.cream, 800, 'left');
  rr(x, y - 22, w, 44, 22); X.fillStyle = '#14122f'; X.fill();
  rr(x, y - 22, Math.max(44, w * clamp(v)), 44, 22); X.fillStyle = col; X.fill();
  text(Math.round(v * 100) + '%', x + w + 24, y + 2, 38, col, 900, 'left');
}

// ---------- the hook ----------
function fishHook(x, y, s, t) {
  X.save(); X.translate(x, y); X.scale(s, s); X.rotate(Math.sin(t * 2.2) * .08);
  X.strokeStyle = '#d8d4e6'; X.lineWidth = 6; X.beginPath(); X.moveTo(0, -1400); X.lineTo(0, -230); X.stroke();
  X.lineCap = 'round'; X.strokeStyle = '#aaa4c2'; X.lineWidth = 46;
  X.beginPath(); X.moveTo(0, -240); X.lineTo(0, 60); X.arc(-110, 60, 110, 0, Math.PI * .95); X.stroke();
  X.strokeStyle = '#eceaf6'; X.lineWidth = 26; X.beginPath(); X.moveTo(-6, -240); X.lineTo(-6, 60); X.arc(-116, 60, 110, 0, Math.PI * .95); X.stroke();
  X.fillStyle = '#eceaf6'; X.beginPath(); X.moveTo(-236, 40); X.lineTo(-270, -40); X.lineTo(-200, 20); X.fill();
  circ(0, -250, 30); X.strokeStyle = '#d8d4e6'; X.lineWidth = 12; X.stroke();
  X.restore();
}

// ---------- treadmill: running hard, the goal never gets closer ----------
function treadmill(t, s = 1) {
  X.save(); X.scale(s, s);
  // goal flag stays far away
  X.strokeStyle = '#d8d4e6'; X.lineWidth = 8; X.beginPath(); X.moveTo(620, 120); X.lineTo(620, -200); X.stroke();
  X.fillStyle = '#3ccf8e'; X.beginPath(); X.moveTo(620, -200); X.lineTo(760, -160 + Math.sin(t * 6) * 8); X.lineTo(620, -120); X.fill();
  text('LÖSUNG', 690, 170, 34, '#3ccf8e', 900);
  body(() => rr(-520, 150, 900, 70, 35), '#2c2a5e', '#1e1c45', P.rim, 0, 8, 4);
  X.strokeStyle = '#55507f'; X.lineWidth = 8; for (let i = 0; i < 14; i++) { const xx = -500 + ((i * 66 - t * 600) % 924 + 924) % 924; X.beginPath(); X.moveTo(xx, 160); X.lineTo(xx, 210); X.stroke(); }
  X.strokeStyle = '#8a84c8'; X.lineWidth = 22; X.lineCap = 'round'; X.beginPath(); X.moveTo(-480, 150); X.lineTo(-430, -60); X.lineTo(-330, -60); X.stroke();
  // speed lines
  for (let i = 0; i < 6; i++) { X.strokeStyle = 'rgba(255,255,255,.35)'; X.lineWidth = 6; const yy = -120 + i * 40, off = (t * 900 + i * 120) % 400; X.beginPath(); X.moveTo(-200 - off, yy); X.lineTo(-80 - off, yy); X.stroke(); }
  X.restore();
}

// ---------- bed seen from above, at night ----------
function bedTop(t, o = {}) {
  X.fillStyle = '#1a1838'; X.fillRect(-1300, -800, 2600, 1600);
  for (let i = -1300; i < 1300; i += 160) { X.fillStyle = 'rgba(255,255,255,.02)'; X.fillRect(i, -800, 80, 1600); }
  // moonlight from the window
  X.save(); X.globalAlpha = .12; X.fillStyle = '#cfe3ff'; X.beginPath(); X.moveTo(-1300, -800); X.lineTo(-500, -800); X.lineTo(400, 800); X.lineTo(-1300, 800); X.fill(); X.restore();
  body(() => rr(-430, -560, 860, 1260, 50), '#3b3570', '#2c2758', P.rim, 0, 10, 4);
  body(() => rr(-300, -520, 600, 200, 80), '#e6e1f6', '#bdb5dd', null, 0, 8);
  mira(0, 150, 1.1, { t, mood: o.mood || 'worried', look: o.look || [0, -1], armL: 'down', armR: 'down', noLegs: true });
  body(() => rr(-420, -250, 840, 940, 60), '#6f5bd6', '#5240b0', P.rim, 0, 10, 4);
  X.strokeStyle = 'rgba(255,255,255,.12)'; X.lineWidth = 10; for (let i = 0; i < 8; i++) { X.beginPath(); X.moveTo(-420, -150 + i * 110); X.lineTo(420, -150 + i * 110); X.stroke(); }
  // nightstand with a clock
  body(() => rr(520, -460, 280, 260, 30), '#8a5a44', '#6a4030', null, 6, 6);
  rr(560, -410, 200, 110, 20); X.fillStyle = '#14122f'; X.fill();
  text(o.clock || '03:12', 660, -354, 62, P.coral, 900);
}

// ---------- the golden question card ----------
function questionCard(x, y, s, t, open) {
  X.save(); X.translate(x, y); X.scale(s, s); X.rotate(Math.sin(t * 1.3) * .04 * (1 - open));
  glow(0, 0, 640, 'rgba(255,207,110,.45)');
  const flip = Math.cos(clamp(open) * Math.PI);
  X.scale(Math.abs(flip) < .02 ? .02 : Math.abs(flip), 1);
  body(() => rr(-380, -250, 760, 500, 40), flip > 0 ? '#ffcf6e' : P.cream, flip > 0 ? '#d89a3a' : '#cdbfae', P.rim, 8, 10, 5);
  if (flip > 0) { X.strokeStyle = '#d89a3a'; X.lineWidth = 10; rr(-340, -210, 680, 420, 28); X.stroke(); text('?', 0, 10, 300, '#b0731f', 900); }
  else {
    text('Kann ich gerade', 0, -120, 54, P.ink, 900); text('etwas tun?', 0, -50, 54, P.ink, 900);
    rr(-300, 50, 260, 110, 55); X.fillStyle = '#3ccf8e'; X.fill(); text('JA', -170, 107, 54, '#fff', 900);
    rr(40, 50, 260, 110, 55); X.fillStyle = P.coral; X.fill(); text('NEIN', 170, 107, 54, '#fff', 900);
  }
  X.restore();
}

// ---------- stairs and notebook ----------
function stairs(t, step) {
  for (let i = 0; i < 6; i++) body(() => rr(-560 + i * 200, 260 - i * 110, 220, 110 + i * 110 + 300, 18), i % 2 ? '#3ccf8e' : '#4fd89a', '#2a9c6a', P.rim, 0, 10, 4);
  X.save(); X.globalAlpha = .8; text('ZIEL', 700, -480, 40, P.gold, 900); X.restore();
}
function notebook(x, y, s, t, a, b) {
  X.save(); X.translate(x, y); X.scale(s, s); X.rotate(-.06);
  X.shadowColor = 'rgba(0,0,0,.45)'; X.shadowBlur = 40; X.shadowOffsetY = 18;
  rr(-360, -260, 720, 520, 26); X.fillStyle = P.cream; X.fill(); X.shadowColor = 'transparent';
  X.fillStyle = '#ff9e5e'; X.fillRect(-360, -260, 40, 520);
  for (let i = 0; i < 8; i++) { X.fillStyle = '#c7d4f2'; X.fillRect(-300, -170 + i * 56, 620, 3); }
  const l1 = 'Sorge: Ist Lena sauer?', l2 = 'Termin: heute, 18 Uhr';
  X.font = '700 italic 44px Inter, sans-serif';
  text(typed(l1, t, a, a + .9), -280, -120, 44, '#3b2b6a', 700, 'left');
  text(typed(l2, t, a + .9, b), -280, 0, 44, P.coral, 800, 'left');
  // pen following the text
  const k = clamp((t - a) / (b - a)), px = -280 + (k < .5 ? k * 2 : (k - .5) * 2) * 560, py = k < .5 ? -150 : -30;
  if (k > 0 && k < 1) { X.save(); X.translate(px, py); X.rotate(.7); body(() => rr(-12, -170, 24, 170, 10), '#7cc8ff', '#4f97d1', null, 3, 0); X.fillStyle = P.ink; X.beginPath(); X.moveTo(-12, 0); X.lineTo(0, 24); X.lineTo(12, 0); X.fill(); X.restore(); }
  X.restore();
}
function laterBox(x, y, s, t, close, stampK) {
  X.save(); X.translate(x, y); X.scale(s, s);
  body(() => rr(-260, -60, 520, 300, 20), '#c47a45', '#9c5a30', P.rim, 0, 10, 4);
  X.save(); X.translate(-260, -60); X.rotate(-1.9 * (1 - eio(close))); body(() => rr(0, -40, 520, 50, 14), '#d88d58', '#b06a3a', null, 0, 6); X.restore();
  X.fillStyle = P.cream; rr(-140, 50, 280, 90, 14); X.fill();
  text('SPÄTER', 0, 97, 52, '#9c5a30', 900);
  if (stampK > 0) { X.save(); X.translate(0, 95); X.rotate(-.15); X.scale(1 + (1 - eo(stampK)) * 1.4, 1 + (1 - eo(stampK)) * 1.4); X.globalAlpha = clamp(stampK * 2); rr(-200, -60, 400, 120, 16); X.strokeStyle = P.coral; X.lineWidth = 10; X.stroke(); text('18:00', 0, 4, 64, P.coral, 900); X.restore(); }
  X.restore();
}

// ---------- recap card ----------
function recap(k) {
  if (k <= 0) return;
  X.save(); X.globalAlpha = k; X.translate(W / 2, H / 2 + (1 - k) * 40); X.scale(1.32, 1.32);
  X.shadowColor = 'rgba(10,5,25,.6)'; X.shadowBlur = 50; rr(-620, -250, 1240, 500, 50); X.fillStyle = 'rgba(27,21,48,.9)'; X.fill(); X.shadowColor = 'transparent';
  X.strokeStyle = P.gold; X.lineWidth = 5; rr(-620, -250, 1240, 500, 50); X.stroke();
  text('WENN DER KOPF ZU LAUT WIRD', 0, -170, 52, P.gold, 900);
  const rows = [['1', 'Kann ich gerade etwas tun?', P.mint], ['2', 'Ja: kleinster Schritt. Nein: aufschreiben, Termin geben.', P.lav], ['3', 'Zurück ins Jetzt: Füße, Boden, Atem.', P.coral]];
  rows.forEach(([n, s, c], i) => { const yy = -60 + i * 95; circ(-520, yy, 32); X.fillStyle = c; X.fill(); text(n, -520, yy + 2, 38, P.ink, 900); text(s, -460, yy + 2, 38, P.cream, 700, 'left'); });
  X.restore();
}
