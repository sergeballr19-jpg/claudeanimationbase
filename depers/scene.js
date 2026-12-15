// Depersonalisation – 30 s, 1920x1080. All story times are in VOICE seconds (T);
// the voice is sped up by SPEED, so video time = T / SPEED.
const W = 1920, H = 1080, FPS = 30, SPEED = 1.1;
const cv = document.getElementById('c');
const ctx = cv.getContext('2d');
const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
const LA = mk(), LB = mk(), OFF = mk(), GL = mk();

// ---------- math ----------
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => (t = clamp(t), t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = t => 1 - Math.pow(1 - clamp(t), 3);
const easeIn = t => Math.pow(clamp(t), 3);
const backOut = t => { t = clamp(t); const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const k = (T, a, b, f = ease) => f((T - a) / (b - a));
const hash = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const TAU = Math.PI * 2;

// ---------- palette ----------
const P = {
  ink: '#1c1230', hair: '#2b1a40', skin: '#e8a98a', skinD: '#d48f72', mint: '#54e3b1', mintD: '#40c497',
  pants: '#28295f', shoe: '#dcd8e4', cream: '#f7f0e3', lav: '#c8b4f8', yel: '#f7c553', mintC: '#6ee6b8',
  gold: '#f2c14e', pink: '#f26d86',
};

// ---------- shapes ----------
function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
function circ(c, x, y, r, fill) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = fill; c.fill(); }
function ell(c, x, y, rx, ry, fill) { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fillStyle = fill; c.fill(); }
function capsule(c, x1, y1, x2, y2, w, fill) {
  c.save(); c.strokeStyle = fill; c.lineWidth = w; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); c.restore();
}

// ---------- space background ----------
function space(c, T, cam = { x: 0, y: 0 }) {
  c.fillStyle = '#140b26'; c.fillRect(0, 0, W, H);
  const neb = [[260, 180, 650, 'rgba(25,95,105,0.42)'], [1100, 260, 760, 'rgba(95,40,150,0.40)'],
    [1700, 980, 650, 'rgba(150,85,45,0.28)'], [520, 960, 620, 'rgba(110,35,120,0.30)'], [1500, 120, 500, 'rgba(70,40,130,0.3)']];
  for (const [x, y, r, col] of neb) {
    const xx = x - cam.x * 0.05, yy = y - cam.y * 0.05;
    const g = c.createRadialGradient(xx, yy, 0, xx, yy, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
  }
  for (let i = 0; i < 190; i++) {
    const x = ((hash(i) * W * 1.3 - cam.x * 0.1) % W + W) % W, y = ((hash(i + 500) * H - cam.y * 0.1) % H + H) % H;
    const tw = 0.35 + 0.65 * Math.abs(Math.sin(T * (0.8 + hash(i + 9)) + i));
    c.globalAlpha = tw * (0.35 + hash(i + 77) * 0.5); circ(c, x, y, 0.8 + hash(i + 3) * 1.6, '#e8e2ff');
  }
  c.globalAlpha = 1;
  for (let i = 0; i < 26; i++) { // bokeh dust
    const x = ((hash(i + 40) * W + T * 8 * (hash(i) - .5) - cam.x * 0.25) % W + W) % W;
    const y = ((hash(i + 90) * H - T * 6 * hash(i + 2) - cam.y * 0.25) % H + H) % H;
    const r = 5 + hash(i + 7) * 8;
    c.globalAlpha = 0.18 + 0.12 * Math.sin(T * 1.3 + i);
    circ(c, x, y, r * 1.8, 'rgba(255,230,190,0.25)'); circ(c, x, y, r * 0.5, '#fff3d6');
  }
  c.globalAlpha = 1;
  // small distant floating islands
  for (let i = 0; i < 7; i++) {
    const x = ((hash(i + 300) * (W + 300) - cam.x * 0.45) % (W + 300) + W + 300) % (W + 300) - 150;
    const y = 80 + hash(i + 320) * 900 + Math.sin(T * 0.7 + i) * 8 - cam.y * 0.45;
    island(c, x, y, 70 + hash(i + 330) * 90, 0.75);
  }
}
function island(c, x, y, w, alpha = 1, dots = true) {
  c.save(); c.globalAlpha *= alpha;
  const rx = w / 2, ry = w * 0.11, d = w * 0.36;
  c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI); c.ellipse(x, y, rx, d, 0, Math.PI, 0, true);
  c.beginPath(); c.moveTo(x - rx, y); c.ellipse(x, y, rx, d, 0, Math.PI, 0, true); c.closePath();
  const g = c.createLinearGradient(0, y, 0, y + d); g.addColorStop(0, '#3a2287'); g.addColorStop(1, '#1d1248');
  c.fillStyle = g; c.fill();
  ell(c, x, y, rx, ry, '#4a2fa2');
  const g2 = c.createRadialGradient(x, y - ry * .3, 0, x, y, rx); g2.addColorStop(0, 'rgba(120,90,220,0.35)'); g2.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g2; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fill();
  c.strokeStyle = '#e0765f'; c.lineWidth = Math.max(1.5, w * 0.008);
  c.beginPath(); c.ellipse(x, y + ry * 0.12, rx * 0.995, ry, 0, 0.05, Math.PI - 0.05); c.stroke();
  if (dots) for (let i = 0; i < 7; i++) {
    const a = 0.2 + hash(i + w) * 0.6, rr_ = 0.55 + hash(i + 9 + w) * 0.3;
    circ(c, x + (a - 0.5) * rx * 1.3, y + d * rr_ * 0.85, Math.max(1.5, w * 0.009), 'rgba(170,150,230,0.55)');
  }
  c.restore();
}

// ---------- person rig (origin = between the feet, facing camera) ----------
// o: {armL, armR (radians, 0 = down, + = outward/up), look:[x,y], eyes:'open'|'closed'|'wide'|'happy',
//     mouth:'smile'|'o'|'flat'|'worried'|'big', blink, tilt, sty}
const GIRL = { skin: P.skin, hair: P.hair, top: P.mint, topD: P.mintD, pants: P.pants, hairStyle: 'bob' };
const BOY = { skin: '#a86c47', hair: '#3a2418', top: '#f29a4c', topD: '#d97f35', pants: '#2c3a66', hairStyle: 'curly' };
function person(c, o = {}) {
  const s = o.sty || GIRL;
  const armL = o.armL ?? 0.12, armR = o.armR ?? 0.12;
  // legs + shoes
  c.fillStyle = s.pants; rr(c, -36, -152, 30, 146, 12); c.fill(); rr(c, 6, -152, 30, 146, 12); c.fill();
  ell(c, -24, -6, 25, 10, P.shoe); ell(c, 24, -6, 25, 10, P.shoe);
  // back arm parts drawn after torso; torso
  c.fillStyle = s.top; rr(c, -62, -296, 124, 160, 30); c.fill();
  c.fillStyle = s.topD; rr(c, -62, -156, 124, 22, 10); c.fill();
  rr(c, -40, -214, 80, 40, 14); c.fill();
  // neck
  c.fillStyle = s.skinD || shade(s.skin); rr(c, -14, -312, 28, 24, 6); c.fill();
  // hood collar
  c.fillStyle = s.topD; c.beginPath(); c.ellipse(0, -292, 40, 14, 0, 0, Math.PI); c.fill();
  c.strokeStyle = '#f4f1f8'; c.lineWidth = 3.5; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-14, -284); c.lineTo(-17, -240); c.moveTo(14, -284); c.lineTo(17, -240); c.stroke();
  // arms
  arm(c, -56, -278, -1, armL, s, o.handOpenL);
  arm(c, 56, -278, 1, armR, s, o.handOpenR);
  head(c, o, s);
}
function shade(hex) { return hex; }
function arm(c, sx, sy, side, ang, s, open) {
  const L = 118, a = ang * side;
  const ex = sx + Math.sin(a) * L, ey = sy + Math.cos(a) * L;
  capsule(c, sx, sy, ex, ey, 32, s.top);
  capsule(c, sx + Math.sin(a) * (L - 18), sy + Math.cos(a) * (L - 18), ex, ey, 32, s.topD);
  const hx = sx + Math.sin(a) * (L + 14), hy = sy + Math.cos(a) * (L + 14);
  circ(c, hx, hy, open ? 19 : 15, s.skin);
  if (open) { // little fingers
    for (let i = -2; i <= 2; i++) {
      const fa = Math.PI - a + i * 0.32 + Math.PI; // pointing away from elbow
      const dx = -Math.sin(a + i * 0.3), dy = -Math.cos(a + i * 0.3);
      capsule(c, hx - dx * 10, hy - dy * 10, hx - dx * 30, hy - dy * 30, 9, s.skin);
    }
  }
}
function head(c, o, s) {
  c.save(); c.translate(0, -372); c.rotate(o.tilt || 0);
  const hc = s.hair;
  if (s.hairStyle === 'bob') {
    circ(c, 0, -8, 76, hc); circ(c, -64, 26, 32, hc); circ(c, 64, 26, 32, hc);
  } else {
    for (let i = 0; i < 11; i++) { const a = Math.PI + i * Math.PI / 10; circ(c, Math.cos(a) * 62, -6 + Math.sin(a) * 64, 24, hc); }
  }
  circ(c, 0, 4, 63, s.skin);
  // bangs
  c.fillStyle = hc; c.beginPath();
  if (s.hairStyle === 'bob') {
    c.moveTo(-70, 6); c.bezierCurveTo(-80, -70, 70, -95, 72, -6); c.bezierCurveTo(40, -42, -10, -40, -30, -30);
    c.bezierCurveTo(-45, -22, -60, -10, -70, 6);
  } else {
    c.moveTo(-64, -6); c.bezierCurveTo(-60, -80, 60, -80, 64, -6); c.bezierCurveTo(30, -36, -30, -36, -64, -6);
  }
  c.fill();
  if (s.hairStyle === 'bob') { c.save(); c.translate(32, -50); c.rotate(-0.25); c.fillStyle = P.gold; rr(c, -18, -6, 36, 11, 5); c.fill(); c.restore(); }
  // face
  const lx = (o.look?.[0] || 0) * 6, ly = (o.look?.[1] || 0) * 6;
  const eyes = o.eyes || 'open', bl = o.blink || 0;
  for (const sx of [-25, 25]) {
    if (eyes === 'closed' || eyes === 'happy') {
      c.strokeStyle = P.ink; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath();
      if (eyes === 'happy') c.arc(sx, 4, 11, Math.PI * 1.15, Math.PI * 1.85); else c.arc(sx, -2, 11, Math.PI * 0.15, Math.PI * 0.85);
      c.stroke();
    } else {
      const r = eyes === 'wide' ? 18 : 15;
      c.save(); c.translate(sx, 0); c.scale(1, Math.max(0.08, 1 - bl));
      circ(c, 0, 0, r, '#fbf8ff');
      circ(c, lx, ly, eyes === 'wide' ? 7 : 8.5, P.ink);
      circ(c, lx + 3, ly - 3, 2.6, '#fff');
      c.restore();
    }
    // brow
    c.strokeStyle = hc; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath();
    const by = eyes === 'wide' ? -34 : -27, bt = o.worried ? (sx < 0 ? 5 : -5) : 0;
    c.moveTo(sx - 11, by + bt); c.lineTo(sx + 11, by - bt); c.stroke();
  }
  ell(c, -42, 26, 12, 7, 'rgba(240,105,120,0.45)'); ell(c, 42, 26, 12, 7, 'rgba(240,105,120,0.45)');
  const m = o.mouth || 'smile';
  c.strokeStyle = P.ink; c.lineWidth = 5; c.lineCap = 'round';
  if (m === 'smile') { c.beginPath(); c.arc(0, 22, 13, Math.PI * 0.15, Math.PI * 0.85); c.stroke(); }
  else if (m === 'big') { c.beginPath(); c.moveTo(-16, 26); c.arc(0, 26, 16, 0, Math.PI); c.closePath(); c.fillStyle = P.ink; c.fill(); ell(c, 0, 36, 8, 4, P.pink); }
  else if (m === 'o') { ell(c, 0, 34, 9, 12, P.ink); ell(c, 0, 40, 6, 4, P.pink); }
  else if (m === 'flat') { c.beginPath(); c.moveTo(-10, 34); c.lineTo(10, 34); c.stroke(); }
  else if (m === 'worried') { c.beginPath(); c.moveTo(-12, 36); c.quadraticCurveTo(-6, 28, 0, 34); c.quadraticCurveTo(6, 40, 12, 32); c.stroke(); }
  c.restore();
}
// draw a person at x,y scale sc. glass: 0..1 turns it into the translucent glass version.
function drawPerson(c, x, y, sc, o = {}, glass = 0, alpha = 1) {
  if (glass <= 0.001) { c.save(); c.globalAlpha *= alpha; c.translate(x, y); c.scale(sc, sc); person(c, o); c.restore(); return; }
  const tr = c.getTransform();
  const oc = OFF.getContext('2d'); oc.setTransform(1, 0, 0, 1, 0, 0); oc.clearRect(0, 0, W, H);
  oc.setTransform(tr); oc.translate(x, y); oc.scale(sc, sc); person(oc, o);
  oc.setTransform(1, 0, 0, 1, 0, 0);
  const gc = GL.getContext('2d'); gc.setTransform(1, 0, 0, 1, 0, 0); gc.clearRect(0, 0, W, H);
  // white rim = dilated silhouette minus silhouette
  gc.filter = 'brightness(0) invert(1)';
  const rw = 3.2 * Math.max(0.6, sc * tr.a);
  for (let i = 0; i < 8; i++) { const a = i * TAU / 8; gc.drawImage(OFF, Math.cos(a) * rw, Math.sin(a) * rw); }
  gc.filter = 'none';
  gc.globalCompositeOperation = 'destination-out'; gc.drawImage(OFF, 0, 0);
  gc.globalCompositeOperation = 'source-over';
  // glass body: lavender translucent fill + faint features
  gc.globalAlpha = 0.42; gc.filter = 'grayscale(1) brightness(1.25)'; gc.drawImage(OFF, 0, 0); gc.filter = 'none';
  gc.globalCompositeOperation = 'source-atop'; gc.globalAlpha = 0.55;
  gc.fillStyle = '#7d6ad8'; gc.fillRect(0, 0, W, H);
  gc.globalAlpha = 1; gc.globalCompositeOperation = 'source-over';
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
  if (glass < 1) { c.globalAlpha = alpha * (1 - glass); c.drawImage(OFF, 0, 0); }
  c.globalAlpha = alpha * glass; c.drawImage(GL, 0, 0);
  c.restore();
  // sparkles inside glass
  if (glass > 0.3) {
    c.save(); c.globalAlpha = alpha * glass;
    for (let i = 0; i < 14; i++) {
      const px = x + (hash(i + 11) - 0.5) * 110 * sc, py = y - (60 + hash(i + 23) * 360) * sc;
      const tw = 0.4 + 0.6 * Math.abs(Math.sin(performanceT * 2 + i));
      c.globalAlpha = alpha * glass * tw * 0.8; circ(c, px, py, (1.6 + hash(i) * 2.2) * sc, '#ffffff');
    }
    c.restore();
  }
}
let performanceT = 0;

function sparkle(c, x, y, r, a = 1) {
  c.save(); c.globalAlpha *= a; c.fillStyle = '#fff'; c.beginPath();
  c.moveTo(x, y - r); c.quadraticCurveTo(x, y, x + r, y); c.quadraticCurveTo(x, y, x, y + r); c.quadraticCurveTo(x, y, x - r, y); c.quadraticCurveTo(x, y, x, y - r);
  c.fill(); c.restore();
}

// ---------- captions ----------
const RAW = [
  ['Moment', 0.03, 0.55], ['mal…', 0.6, 1.1], ['warum', 1.62, 2.0], ['fühlt', 2.05, 2.24], ['sich', 2.27, 2.4], ['mein', 2.42, 2.64],
  ['Körper', 2.66, 3.04], ['an,', 3.08, 3.32], ['als', 3.34, 3.52], ["wär's", 3.56, 3.76], ['nicht', 3.8, 4.08], ['meiner?', 4.12, 4.7],
  ['Als', 5.2, 5.36], ['würdest', 5.38, 5.68], ['du', 5.7, 5.8], ['dich', 5.8, 6.0], ['selbst', 6.06, 6.48], ['nur', 6.52, 6.64], ['noch', 6.68, 6.88],
  ['von', 6.96, 7.12], ['außen', 7.16, 7.52], ['steuern.', 7.6, 8.1],
  ['Das', 8.42, 8.64], ['nennt', 8.68, 8.88], ['man', 8.92, 9.2], ['Depersonalisation.', 9.28, 10.7],
  ['Bei', 11.0, 11.12], ['zu', 11.16, 11.36], ['viel', 11.38, 11.52], ['Stress', 11.56, 12.08], ['dreht', 12.12, 12.32], ['dein', 12.34, 12.48],
  ['Gehirn', 12.5, 12.88], ['die', 12.9, 12.98], ['Gefühle', 13.0, 13.52], ['einfach', 13.54, 13.92], ['runter.', 13.98, 14.4],
  ['Krass:', 14.76, 15.45], ['Etwa', 15.66, 15.92], ['jeder', 15.96, 16.32], ['Zweite', 16.36, 16.8], ['erlebt', 16.84, 17.12], ['das', 17.2, 17.36],
  ['mindestens', 17.4, 18.08], ['einmal', 18.16, 18.48], ['im', 18.52, 18.64], ['Leben.', 18.68, 19.0],
  ['Es', 19.3, 19.36], ['ist', 19.4, 19.6], ['nicht', 19.62, 19.76], ['gefährlich', 19.9, 20.4], ['–', 20.6, 20.69], ['es', 20.7, 20.8], ['ist', 20.84, 20.96],
  ['ein', 21.0, 21.12], ['Schutzmodus.', 21.14, 21.9],
  ['Spür', 22.25, 22.56], ['deine', 22.58, 22.88], ['Füße', 22.9, 23.2], ['auf', 23.24, 23.36], ['dem', 23.4, 23.52], ['Boden.', 23.56, 23.98],
  ['So', 24.36, 24.48], ['kommst', 24.52, 24.8], ['du', 24.84, 24.96], ['zurück.', 25.0, 25.4],
  ['Aber', 25.88, 26.08], ['wenn', 26.12, 26.24], ['sich', 26.28, 26.48], ['dein', 26.5, 26.72], ['Körper', 26.74, 27.12], ['fremd', 27.16, 27.6],
  ['anfühlt…', 27.64, 28.5], ['wer', 28.88, 29.04], ['ist', 29.08, 29.2], ['dann', 29.22, 29.44], ['eigentlich', 29.46, 30.08], ['„ich“?', 30.16, 30.8],
  ['Schreib’s', 30.9, 31.2], ['in', 31.26, 31.36], ['die', 31.38, 31.44], ['Kommentare.', 31.5, 32.4],
].filter(w => w[0] !== '–');
const YEL = new Set(['MEINER?', 'STEUERN', 'DEPERSONALISATION', 'STRESS', 'RUNTER', 'KRASS', 'ZWEITE', 'SCHUTZMODUS', 'FÜSSE', 'ZURÜCK', 'FREMD', '„ICH“?', 'KOMMENTARE']);
const WORDS = RAW.map(([w, a, b], i) => {
  let t = w.toUpperCase().replace(/[.,:…]+$/, '');
  if (t === 'MAL') t = 'MAL…';
  return { t, a, b };
});
function capStyle(T) { // per section: position + base fill colour
  if (T < 5.0) return { x: 960, y: 118, col: P.mintC };
  if (T < 8.3) return { x: 960, y: 128, col: P.lav };
  if (T < 10.95) return { x: 960, y: 950, col: P.lav };
  if (T < 14.7) return { x: 960, y: 118, col: P.lav };
  if (T < 19.25) return { x: 960, y: 128, col: P.mintC };
  if (T < 22.2) return { x: 960, y: 128, col: P.lav };
  if (T < 25.8) return { x: 960, y: 128, col: P.mintC };
  return { x: 960, y: 940, col: P.lav };
}
function captions(c, T) {
  let idx = -1;
  for (let i = 0; i < WORDS.length; i++) if (T >= WORDS[i].a - 0.04) idx = i;
  if (idx < 0) return;
  const w = WORDS[idx], nx = WORDS[idx + 1];
  const endShow = nx ? Math.min(nx.a - 0.04, w.b + 0.55) : w.b + 1.2;
  if (T > endShow + 0.12) return;
  const st = capStyle(w.a);
  const appear = clamp((T - (w.a - 0.04)) / 0.09);
  const fade = 1 - clamp((T - endShow) / 0.12);
  const scale = lerp(0.82, 1, backOut((T - (w.a - 0.04)) / 0.16));
  const col = YEL.has(w.t) ? P.yel : st.col;
  const n = w.t.length;
  const prog = clamp((T - w.a) / Math.max(0.12, (w.b - w.a)));
  const filled = Math.ceil(prog * n - 0.001);
  c.save();
  let size = 104; c.font = `900 ${size}px IVD`;
  let tw = c.measureText(w.t).width;
  if (tw > 1500) { size = size * 1500 / tw; c.font = `900 ${size}px IVD`; tw = c.measureText(w.t).width; }
  c.translate(st.x, st.y); c.scale(scale, scale);
  c.globalAlpha = appear * fade;
  c.textBaseline = 'middle';
  c.shadowColor = 'rgba(10,4,25,0.55)'; c.shadowBlur = 18; c.shadowOffsetY = 5;
  let x = -tw / 2;
  for (let i = 0; i < n; i++) {
    const ch = w.t[i];
    const pre = c.measureText(w.t.slice(0, i)).width;
    c.fillStyle = i < filled ? col : P.cream;
    c.fillText(ch, x + pre, 0);
  }
  c.restore();
}

// ================= SCENES =================
// ---- A / F: bathroom at night ----
function bathroom(c, T, girlOpts, glassAmt, extra = {}) {
  // wall
  c.fillStyle = '#1f4b55'; c.fillRect(0, 0, W, H);
  // tiles
  c.strokeStyle = 'rgba(10,30,40,0.35)'; c.lineWidth = 3;
  for (let y = 380; y < 760; y += 64) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
  for (let x = 0; x < W; x += 64) { c.beginPath(); c.moveTo(x, 380); c.lineTo(x, 760); c.stroke(); }
  c.fillStyle = 'rgba(255,255,255,0.04)'; c.fillRect(0, 380, W, 380);
  c.fillStyle = '#183c45'; c.fillRect(0, 368, W, 14);
  // window top-right: night sky with moon
  c.save(); rr(c, 1470, 70, 330, 250, 14); c.fillStyle = '#e8dcc6'; c.fill();
  rr(c, 1484, 84, 302, 222, 8); c.clip();
  const sk = c.createLinearGradient(0, 84, 0, 306); sk.addColorStop(0, '#1b1346'); sk.addColorStop(1, '#3a2470'); c.fillStyle = sk; c.fillRect(1484, 84, 302, 222);
  circ(c, 1700, 150, 30, '#f3ead2');
  for (let i = 0; i < 14; i++) circ(c, 1490 + hash(i + 600) * 300, 90 + hash(i + 610) * 200, 1.5, 'rgba(255,255,255,0.7)');
  c.fillStyle = '#2a1d55'; for (let i = 0; i < 6; i++) { const bx = 1484 + i * 52, bh = 60 + hash(i + 700) * 80; c.fillRect(bx, 306 - bh, 46, bh); }
  c.fillStyle = '#f7c553'; for (let i = 0; i < 18; i++) { const bx = 1490 + hash(i + 720) * 290, by = 250 + hash(i + 730) * 50; c.fillRect(bx, by, 6, 8); }
  c.restore();
  c.fillStyle = '#e8dcc6'; c.fillRect(1630, 84, 10, 222); c.fillRect(1484, 190, 302, 9);
  // mirror
  rr(c, 560, 40, 800, 560, 40); c.fillStyle = '#e8dcc6'; c.fill();
  c.save(); rr(c, 578, 58, 764, 524, 28); c.clip();
  const mg = c.createLinearGradient(578, 58, 1342, 582); mg.addColorStop(0, '#3d7480'); mg.addColorStop(1, '#2a5560'); c.fillStyle = mg; c.fillRect(578, 58, 764, 524);
  // glints
  c.fillStyle = 'rgba(255,255,255,0.12)'; c.beginPath(); c.moveTo(700, 58); c.lineTo(800, 58); c.lineTo(640, 582); c.lineTo(578, 582); c.lineTo(578, 300); c.fill();
  c.beginPath(); c.moveTo(860, 58); c.lineTo(890, 58); c.lineTo(730, 582); c.lineTo(700, 582); c.fill();
  c.restore();
  // lamps above mirror
  for (const lx of [700, 1220]) {
    const gl = c.createRadialGradient(lx, 40, 0, lx, 40, 380); gl.addColorStop(0, 'rgba(255,214,150,0.30)'); gl.addColorStop(1, 'rgba(255,214,150,0)');
    c.fillStyle = gl; c.fillRect(lx - 400, 0, 800, 500);
    c.fillStyle = '#f0a066'; c.beginPath(); c.ellipse(lx, 34, 64, 34, 0, Math.PI, 0); c.fill();
    circ(c, lx, 34, 18, '#fff0cc');
    c.fillStyle = 'rgba(255,220,160,0.10)'; c.beginPath(); c.moveTo(lx - 60, 36); c.lineTo(lx + 60, 36); c.lineTo(lx + 200, 760); c.lineTo(lx - 200, 760); c.fill();
  }
  // plant on shelf left
  c.fillStyle = '#e8dcc6'; rr(c, 200, 300, 220, 14, 6); c.fill();
  c.fillStyle = '#d0644f'; rr(c, 270, 250, 70, 52, 10); c.fill();
  for (let i = 0; i < 5; i++) { c.save(); c.translate(305, 252); c.rotate(-0.9 + i * 0.45 + Math.sin(T * 1.2 + i) * 0.04); c.fillStyle = i % 2 ? '#3fae7d' : '#4cc28e'; c.beginPath(); c.ellipse(0, -40, 13, 42, 0, 0, TAU); c.fill(); c.restore(); }
  // girl (bust behind counter)
  const g = girlOpts;
  drawPerson(c, 960 + (g.dx || 0), 1075 + (g.dy || 0), 1.72, g, glassAmt);
  // counter / sink
  const cg = c.createLinearGradient(0, 815, 0, H); cg.addColorStop(0, '#c07b46'); cg.addColorStop(1, '#94562f');
  c.fillStyle = cg; c.fillRect(0, 815, W, H - 815);
  c.fillStyle = '#d58f58'; c.fillRect(0, 807, W, 18);
  c.fillStyle = '#eef0f4'; c.beginPath(); c.ellipse(1340, 845, 120, 22, 0, 0, TAU); c.fill();
  c.fillStyle = '#c7ccd6'; c.beginPath(); c.ellipse(1340, 845, 92, 14, 0, 0, TAU); c.fill();
  c.fillStyle = '#b9bfcb'; rr(c, 1330, 773, 20, 60, 6); c.fill(); rr(c, 1330, 773, 62, 16, 6); c.fill();
  // cup with toothbrushes
  c.fillStyle = '#7fd0ff'; rr(c, 1562, 713, 14, 110, 6); c.fill(); c.fillStyle = '#f26d86'; rr(c, 1592, 723, 14, 100, 6); c.fill();
  c.fillStyle = '#f7c553'; rr(c, 1540, 765, 90, 76, 16); c.fill();
  // soap bottle
  c.fillStyle = '#f26d86'; rr(c, 380, 745, 76, 96, 18); c.fill(); c.fillStyle = '#eef0f4'; rr(c, 404, 721, 28, 28, 6); c.fill(); rr(c, 418, 713, 40, 10, 4); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.35)'; rr(c, 392, 765, 12, 50, 6); c.fill();
  // towel
  c.fillStyle = '#8f7be6'; rr(c, 120, 765, 180, 70, 14); c.fill(); c.fillStyle = '#a796f0'; rr(c, 120, 765, 180, 18, 8); c.fill();
}
function sceneA(c, T) {
  // camera: slow push-in + punch on "mal"
  const punch = Math.exp(-Math.pow((T - 0.72) / 0.18, 2)) * 0.035;
  const z = 1 + T * 0.012 + punch;
  c.save(); c.translate(960, 560); c.scale(z, z); c.translate(-960, -560);
  const handUp = backOut((T - 0.0) / 0.45);
  const wide = T > 0.62;
  const look = [lerp(0, 0.9, handUp), lerp(0, -0.2, handUp)];
  const mouth = T < 0.62 ? 'flat' : T < 1.5 ? 'o' : T < 3.8 ? 'worried' : 'o';
  const turn = Math.sin(T * 3.2) * 0.25 * k(T, 1.6, 2.4);
  const g = { armR: lerp(0.15, 2.55 + turn, handUp), armL: 0.18, handOpenR: true, look, eyes: wide ? 'wide' : 'open', mouth, worried: T > 1.5,
    blink: (T > 2.6 && T < 2.72) ? 0.9 : 0, tilt: Math.sin(T * 1.4) * 0.03 };
  // glass flicker on the body ("nicht meiner")
  let glassAmt = 0;
  if (T > 2.6) glassAmt = (Math.sin(T * 38) > 0.2 ? 0.55 : 0.15) * k(T, 2.6, 3.0);
  if (T > 3.75) glassAmt = lerp(glassAmt, 0.72, k(T, 3.75, 4.1));
  bathroom(c, T, g, glassAmt, { reflX: Math.sin(T * 0.8) * 6 });
  c.restore();
}
function sceneF(c, T) {
  const lt = T - 25.7;
  const z = 1.02 + lt * 0.018;
  c.save(); c.translate(960, 560); c.scale(z, z); c.translate(-960, -560);
  const handUp = k(T, 26.4, 27.1, backOut) * (1 - k(T, 28.7, 29.2));
  const lookCam = k(T, 28.7, 29.1);
  const g = { armR: lerp(0.15, 2.45, handUp), armL: 0.16, handOpenR: true,
    look: [lerp(0.9 * handUp, 0, lookCam), lerp(-0.2 * handUp, 0.1, lookCam)],
    eyes: T > 30.1 && T < 30.9 ? 'wide' : 'open', mouth: T < 28.7 ? 'flat' : T < 30.9 ? 'o' : 'smile', worried: T < 30.9,
    blink: (T > 27.9 && T < 28.02) || (T > 31.3 && T < 31.42) ? 0.9 : 0, tilt: Math.sin(T * 1.2) * 0.04 + 0.08 * k(T, 29.2, 30.2) };
  // the reflection drifts out of sync: deep question
  const glassAmt = 0.25 * k(T, 27.1, 27.6) * (1 - k(T, 28.7, 29.1));
  bathroom(c, T, g, glassAmt, { reflX: 40 * k(T, 28.8, 30.6) });
  c.restore();
  // comment card (top)
  const ca = k(T, 30.85, 31.25, backOut);
  if (ca > 0) {
    c.save(); c.translate(960, 150); c.scale(lerp(0.7, 1, ca), lerp(0.7, 1, ca)); c.globalAlpha = clamp(ca * 1.4);
    rr(c, -430, -95, 860, 190, 32); c.fillStyle = 'rgba(28,20,48,0.93)'; c.fill(); c.strokeStyle = 'rgba(200,180,248,0.35)'; c.lineWidth = 2.5; c.stroke();
    // bubble icon
    c.save(); c.translate(-330, 0);
    rr(c, -52, -42, 104, 74, 22); c.fillStyle = P.lav; c.fill(); c.beginPath(); c.moveTo(-26, 28); c.lineTo(-38, 52); c.lineTo(2, 30); c.fill();
    for (let i = 0; i < 3; i++) circ(c, -24 + i * 24, -6 + Math.sin(T * 8 - i) * 4, 8, '#2b2050');
    c.restore();
    c.textBaseline = 'middle'; c.fillStyle = P.cream; c.font = '900 52px IVD'; c.fillText('Wer ist „ich“?', -240, -28);
    c.fillStyle = P.lav; c.font = '700 36px IVB'; c.fillText('Schreib’s in die Kommentare', -240, 34);
    c.restore();
  }
}

// ---- B: space – the controller self, then the term ----
function controller(c, x, y, sc, press) {
  c.save(); c.translate(x, y); c.scale(sc, sc);
  c.fillStyle = '#e6e0f7'; c.beginPath();
  c.moveTo(-90, -30); c.bezierCurveTo(-60, -50, 60, -50, 90, -30); c.bezierCurveTo(130, 10, 130, 70, 95, 70);
  c.bezierCurveTo(70, 70, 60, 30, 30, 30); c.lineTo(-30, 30); c.bezierCurveTo(-60, 30, -70, 70, -95, 70);
  c.bezierCurveTo(-130, 70, -130, 10, -90, -30); c.fill();
  c.fillStyle = '#4b3f78'; rr(c, -72, -6, 44, 14, 4); c.fill(); rr(c, -57, -21, 14, 44, 4); c.fill();
  const bt = [[58, -14, P.pink], [80, 6, P.yel], [36, 6, P.mintC], [58, 26, '#7fb6ff']];
  bt.forEach(([bx, by, col], i) => circ(c, bx, by + (press === i ? 3 : 0), press === i ? 9 : 10, col));
  c.restore();
}
function sceneB(c, T) {
  // camera: x pan in from the left, then push in on the term
  const camX = lerp(-140, 0, k(T, 4.9, 6.0, easeOut));
  space(c, T, { x: camX, y: 0 });
  const push = k(T, 8.3, 9.4);
  const z = lerp(1, 1.12, push);
  c.save(); c.translate(960, 560); c.scale(z, z); c.translate(-960 - camX, -560);
  // girl on her island
  const gx = lerp(820, 960, push), gy = 690 + Math.sin(T * 1.1) * 6;
  island(c, gx, gy + 6, 330);
  // controller self (glass double) floats upper right during "steuern"
  const presses = [5.75, 6.5, 7.15, 7.65];
  let jerkL = 0, jerkR = 0, press = -1;
  presses.forEach((p, i) => {
    const e = Math.exp(-Math.pow((T - p - 0.08) / 0.1, 2));
    if (i % 2) jerkL += e * 1.1; else jerkR += e * 1.3;
    if (T > p && T < p + 0.16) press = i % 4;
  });
  const showDbl = k(T, 5.3, 5.8, backOut) * (1 - k(T, 8.3, 8.6));
  const dx = 1260, dy = 450 + Math.sin(T * 1.6) * 10;
  // strings from controller to wrists
  if (showDbl > 0.01) {
    c.save(); c.globalAlpha = showDbl; c.setLineDash([4, 12]); c.lineCap = 'round'; c.strokeStyle = 'rgba(230,220,255,0.75)'; c.lineWidth = 4;
    const hand = (side, ang) => { const a = ang * side, L = 132; return [gx + side * 56 * 0.95 + Math.sin(a) * L * 0.95, gy - 278 * 0.95 + Math.cos(a) * L * 0.95]; };
    const [hlx, hly] = hand(-1, 0.25 + jerkL), [hrx, hry] = hand(1, 0.25 + jerkR);
    c.beginPath(); c.moveTo(dx - 60, dy + 10); c.quadraticCurveTo((dx + hlx) / 2, dy - 160, hlx, hly); c.stroke();
    c.beginPath(); c.moveTo(dx - 40, dy + 10); c.quadraticCurveTo((dx + hrx) / 2, dy - 100, hrx, hry); c.stroke();
    c.restore();
    c.save(); c.globalAlpha = showDbl; const ds = lerp(0.6, 0.85, showDbl);
    drawPerson(c, dx + 30, dy + 300, ds, { armL: 1.0, armR: 1.0, eyes: 'happy', mouth: 'smile', look: [-1, 0.3] }, 1, showDbl);
    controller(c, dx + 30, dy + 300 - 225 * ds + 40, 0.75, press);
    c.restore();
  }
  // the girl: stiff puppet arms, then the double slides OUT of her body for the term
  const out = k(T, 8.9, 9.9, easeOut);
  const gO = { armL: 0.2 + jerkL, armR: 0.2 + jerkR, look: T < 8.3 ? [0.8, -0.6] : [0.9 * out, -0.1], eyes: T > 9.3 ? 'wide' : 'open',
    mouth: T > 9.3 ? 'o' : 'flat', worried: true, blink: (T > 6.9 && T < 7.02) ? 0.9 : 0, tilt: (jerkR - jerkL) * 0.06 };
  // rings for the term
  if (T > 9.1) {
    c.save();
    for (let i = 0; i < 4; i++) {
      const p = ((T - 9.1) * 0.55 + i * 0.25) % 1;
      c.globalAlpha = (1 - p) * 0.55 * k(T, 9.1, 9.5); c.strokeStyle = i % 2 ? P.lav : '#8f7be6'; c.lineWidth = 4;
      c.beginPath(); c.arc(gx + 70 * out, gy - 230, 140 + p * 420, 0, TAU); c.stroke();
    }
    c.restore();
  }
  drawPerson(c, gx, gy, 0.95, gO, 0);
  if (out > 0.001) drawPerson(c, gx + 175 * out, gy - 22 * out + Math.sin(T * 2) * 5 * out, 0.95, { armL: 0.5, armR: 0.5, eyes: 'closed', mouth: 'flat' }, 1, 0.92 * out);
  c.restore();
}

// ---- C: brain dimmer panel ----
function brain(c, x, y, sc, T, sat, stress) {
  c.save(); c.translate(x, y); c.scale(sc, sc); c.rotate(Math.sin(T * 9) * 0.03 * stress);
  c.filter = `saturate(${sat})`;
  const base = '#f49ab3', dk = '#de7898';
  const blobs = [[-70, -20, 70], [0, -55, 75], [70, -20, 70], [-40, 35, 65], [40, 35, 65]];
  for (const [bx, by, r] of blobs) circ(c, bx, by, r + 6, dk);
  for (const [bx, by, r] of blobs) circ(c, bx, by, r, base);
  c.strokeStyle = dk; c.lineWidth = 7; c.lineCap = 'round';
  c.beginPath(); c.moveTo(0, -110); c.bezierCurveTo(-20, -60, 20, -20, 0, 60); c.stroke();
  c.beginPath(); c.moveTo(-100, -30); c.quadraticCurveTo(-70, -60, -50, -20); c.moveTo(100, -30); c.quadraticCurveTo(70, -60, 50, -20); c.stroke();
  c.filter = 'none';
  // face
  for (const sx of [-34, 34]) {
    if (stress > 0.5) { c.strokeStyle = P.ink; c.lineWidth = 6; c.beginPath(); c.moveTo(sx - 12, 0); c.lineTo(sx + 12, 8); c.moveTo(sx - 12, 16); c.lineTo(sx + 12, 8); c.stroke(); }
    else { circ(c, sx, 8, 13, '#fff'); circ(c, sx + 2, 10, 7, P.ink); }
  }
  c.strokeStyle = P.ink; c.lineWidth = 6; c.beginPath();
  if (stress > 0.5) { c.moveTo(-18, 50); c.quadraticCurveTo(-9, 40, 0, 48); c.quadraticCurveTo(9, 56, 18, 46); }
  else c.arc(0, 36, 14, Math.PI * 0.15, Math.PI * 0.85);
  c.stroke();
  if (stress > 0.3) { // sweat drop
    c.fillStyle = '#8fd3ff'; c.beginPath(); c.moveTo(95, -70); c.quadraticCurveTo(110, -40, 95, -32); c.quadraticCurveTo(80, -40, 95, -70); c.fill();
  }
  c.restore();
}
function stressIcon(c, x, y, s, kind, a) {
  if (a <= 0) return;
  c.save(); c.translate(x, y); c.scale(s * a, s * a); c.globalAlpha = clamp(a);
  if (kind === 0) { c.fillStyle = P.yel; c.beginPath(); c.moveTo(8, -40); c.lineTo(-18, 6); c.lineTo(2, 6); c.lineTo(-8, 40); c.lineTo(20, -8); c.lineTo(0, -8); c.closePath(); c.fill(); }
  else if (kind === 1) { circ(c, 0, 0, 32, '#f26d86'); c.fillStyle = '#fff'; c.font = '900 44px IVD'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('!', 0, 2); }
  else { circ(c, 0, 0, 30, '#f2efe8'); c.strokeStyle = '#3a2d5c'; c.lineWidth = 5; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -18); c.moveTo(0, 0); c.lineTo(13, 6); c.stroke();
    circ(c, -22, -26, 9, '#f26d86'); circ(c, 22, -26, 9, '#f26d86'); }
  c.restore();
}
function sceneC(c, T) {
  space(c, T, { x: 200, y: 0 });
  const inA = k(T, 10.9, 11.45, backOut);
  const outP = k(T, 14.45, 14.95, easeIn);
  c.save(); c.translate(960, 600 - outP * 900); c.scale(lerp(0.6, 1, inA), lerp(0.6, 1, inA)); c.globalAlpha = clamp(inA * 1.5);
  // panel
  const pw = 1180, ph = 620;
  rr(c, -pw / 2, -ph / 2, pw, ph, 36);
  const pg = c.createLinearGradient(0, -ph / 2, 0, ph / 2); pg.addColorStop(0, '#2f2850'); pg.addColorStop(1, '#221c3c'); c.fillStyle = pg; c.fill();
  c.strokeStyle = 'rgba(190,170,255,0.35)'; c.lineWidth = 3; c.stroke();
  c.fillStyle = 'rgba(255,255,255,0.05)'; rr(c, -pw / 2, -ph / 2, pw, 56, 36); c.fill();
  [P.pink, P.yel, P.mintC].forEach((col, i) => circ(c, -pw / 2 + 40 + i * 30, -ph / 2 + 28, 8, col));
  c.fillStyle = 'rgba(220,210,255,0.6)'; c.font = '700 22px IVB'; c.textBaseline = 'middle'; c.fillText('GEHIRN · GEFÜHLS-DIMMER', -pw / 2 + 140, -ph / 2 + 29);
  const dim = k(T, 12.95, 14.2, ease); // 0 = full feelings, 1 = dimmed
  const stress = k(T, 11.5, 11.9) * (1 - 0.6 * k(T, 14.0, 14.4));
  // brain left
  brain(c, -300, 40 + Math.sin(T * 2) * 6, 1.25, T, lerp(1, 0.25, dim), stress);
  // stress icons popping around brain
  const ic = [[-520, -150, 0, 11.6], [-110, -170, 1, 11.75], [-540, 170, 2, 11.9], [-90, 190, 0, 12.05], [-310, -230, 1, 12.2]];
  ic.forEach(([ix, iy, kd, t0]) => stressIcon(c, ix + Math.sin(T * 6 + ix) * 4, iy, 1.1, kd, k(T, t0, t0 + 0.25, backOut) * (1 - k(T, 13.6, 14.1))));
  // dimmer knob right
  const kx = 300, ky = 30, R = 150;
  const level = 1 - dim;
  c.lineCap = 'round'; c.lineWidth = 22;
  c.strokeStyle = 'rgba(255,255,255,0.08)'; c.beginPath(); c.arc(kx, ky, R + 50, Math.PI * 0.75, Math.PI * 2.25); c.stroke();
  const arcCol = `rgb(${Math.round(lerp(140, 247, level))},${Math.round(lerp(130, 197, level))},${Math.round(lerp(150, 83, level))})`;
  c.save(); c.shadowColor = arcCol; c.shadowBlur = 30 * level; c.strokeStyle = arcCol;
  c.beginPath(); c.arc(kx, ky, R + 50, Math.PI * 0.75, Math.PI * 0.75 + Math.PI * 1.5 * Math.max(0.02, level)); c.stroke(); c.restore();
  for (let i = 0; i <= 10; i++) { const a = Math.PI * 0.75 + Math.PI * 1.5 * i / 10; c.strokeStyle = 'rgba(220,210,255,0.4)'; c.lineWidth = 4;
    c.beginPath(); c.moveTo(kx + Math.cos(a) * (R + 80), ky + Math.sin(a) * (R + 80)); c.lineTo(kx + Math.cos(a) * (R + 95), ky + Math.sin(a) * (R + 95)); c.stroke(); }
  circ(c, kx, ky + 10, R, 'rgba(0,0,0,0.3)');
  const kg = c.createRadialGradient(kx - 40, ky - 50, 10, kx, ky, R); kg.addColorStop(0, '#5a4f86'); kg.addColorStop(1, '#2d2650'); circ(c, kx, ky, R, kg);
  circ(c, kx, ky, R * 0.72, '#3a3263');
  const ka = Math.PI * 0.75 + Math.PI * 1.5 * level + Math.sin(T * 30) * 0.01 * (dim > 0 && dim < 1 ? 1 : 0);
  c.strokeStyle = P.cream; c.lineWidth = 14; c.beginPath(); c.moveTo(kx + Math.cos(ka) * 40, ky + Math.sin(ka) * 40); c.lineTo(kx + Math.cos(ka) * 98, ky + Math.sin(ka) * 98); c.stroke();
  c.fillStyle = 'rgba(220,210,255,0.6)'; c.font = '700 26px IVB'; c.textAlign = 'center'; c.fillText('GEFÜHLE', kx, ky + R + 110);
  // a little hand of the brain turning the knob (arrow)
  if (T > 12.9 && T < 14.3) { c.save(); c.globalAlpha = 0.8 * k(T, 12.9, 13.1) * (1 - k(T, 14.1, 14.3)); c.strokeStyle = P.lav; c.lineWidth = 8;
    c.beginPath(); c.arc(kx, ky, R + 125, -0.3, -1.4, true); c.stroke();
    const ea = -1.4; const ex = kx + Math.cos(ea) * (R + 125), ey = ky + Math.sin(ea) * (R + 125);
    c.fillStyle = P.lav; c.beginPath(); c.moveTo(ex - 22, ey + 6); c.lineTo(ex + 6, ey - 20); c.lineTo(ex + 10, ey + 18); c.fill(); c.restore(); }
  c.restore();
  // whole frame dims with the knob
  c.fillStyle = `rgba(8,4,20,${0.35 * k(T, 12.95, 14.2)})`; c.fillRect(0, 0, W, H);
}

// ---- D: "jeder Zweite" ----
function sceneD(c, T) {
  const panX = lerp(500, 0, k(T, 14.7, 15.3, easeOut));
  space(c, T, { x: 400 + panX, y: 0 });
  const krass = Math.exp(-Math.pow((T - 15.0) / 0.2, 2)) * 0.05;
  const zoomOut = k(T, 17.25, 17.9, ease);
  const z = lerp(1, 0.62, zoomOut) + krass;
  c.save(); c.translate(960, 600); c.scale(z, z); c.translate(-960 + panX, -600);
  // two characters
  const by = 760 + Math.sin(T * 1.2) * 5, by2 = 760 + Math.sin(T * 1.2 + 1.5) * 5;
  island(c, 700, by + 6, 300); island(c, 1220, by2 + 6, 300);
  const two = k(T, 16.3, 16.75, ease);
  drawPerson(c, 700, by, 0.82, { armL: 0.18, armR: lerp(0.18, 2.2, k(T, 15.9, 16.3, backOut)) * (1 - k(T, 17.0, 17.3)), look: [0.8, 0], eyes: 'open', mouth: T > 15.0 && T < 15.6 ? 'o' : 'smile' }, 0);
  drawPerson(c, 1220, by2, 0.82, { sty: BOY, armL: 0.15, armR: 0.15, look: [-0.6, 0], eyes: two > 0.5 ? 'closed' : 'open', mouth: two > 0.5 ? 'flat' : 'smile',
    blink: (T > 15.4 && T < 15.52) ? 0.9 : 0 }, two * 0.85);
  // "1 / 2" badges
  const b1 = k(T, 15.95, 16.25, backOut), b2 = k(T, 16.35, 16.65, backOut);
  for (const [bx, byy, a, txt, col] of [[700, by - 470, b1, '1', P.lav], [1220, by2 - 470, b2, '2', P.yel]]) {
    if (a <= 0) continue; c.save(); c.translate(bx, byy); c.scale(a, a); circ(c, 0, 0, 40, col);
    c.fillStyle = '#231a40'; c.font = '900 48px IVD'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, 0, 3); c.restore(); }
  // grid of heads appearing around (zoomed out)
  if (zoomOut > 0) {
    let n = 0;
    for (let r = 0; r < 3; r++) for (let q = 0; q < 8; q++) {
      const x = 960 + (q - 3.5) * 260, y = r === 1 ? -9999 : (r === 0 ? 120 : 1230);
      if (y < -100) continue;
      const t0 = 17.6 + n * 0.045; n++;
      const a = k(T, t0, t0 + 0.3, backOut);
      if (a <= 0) continue;
      const glassy = (q + r) % 2 === 1 ? k(T, 18.2 + q * 0.04, 18.6 + q * 0.04) : 0;
      c.save(); c.translate(x, y); c.scale(a, a);
      const sty = (q + r) % 3 === 0 ? BOY : (q + r) % 3 === 1 ? GIRL : { ...GIRL, top: '#8f7be6', topD: '#7a66d4', hair: '#5a3420', skin: '#f1c2a2' };
      island(c, 0, 0, 220, 0.9);
      drawPerson(c, 0, -4, 0.55, { sty, eyes: glassy > 0.5 ? 'closed' : 'open', mouth: 'smile', blink: Math.sin(T * 3 + q) > 0.97 ? 0.9 : 0 }, glassy * 0.9);
      c.restore();
    }
  }
  c.restore();
}

// ---- E: shield, then feet on the ground, then back ----
function sceneE(c, T) {
  // camera: full → feet close-up → tilt back up
  const toFeet = k(T, 22.2, 22.75, ease) * (1 - k(T, 24.25, 25.0, ease));
  const z = lerp(1, 2.6, toFeet);
  const fy = lerp(560, 860, toFeet);
  space(c, T, { x: 600, y: toFeet * 300 });
  c.save(); c.translate(960, lerp(560, 640, toFeet)); c.scale(z, z); c.translate(-960, -fy);
  const gx = 960, gy = 800 + Math.sin(T * 1.1) * 4 * (1 - toFeet);
  island(c, gx, gy + 6, 420);
  // ground ripples from the feet
  for (const t0 of [22.9, 23.25, 23.6]) {
    const p = clamp((T - t0) / 1.1); if (p <= 0 || p >= 1) continue;
    c.save(); c.globalAlpha = (1 - p) * 0.9; c.strokeStyle = P.mintC; c.lineWidth = 4;
    c.beginPath(); c.ellipse(gx, gy - 4, 40 + p * 170, 10 + p * 34, 0, 0, TAU); c.stroke(); c.restore();
  }
  // glass self floats above, then merges back in
  const merge = k(T, 24.55, 25.35, ease);
  const dblA = (T < 24.4 ? 1 : 1) * (1 - k(T, 25.2, 25.45));
  const press = Math.exp(-Math.pow((T - 23.0) / 0.12, 2));
  const calm = k(T, 20.0, 20.5);
  const happy = T > 25.1;
  const gO = { armL: lerp(0.5, 0.15, calm), armR: lerp(0.5, 0.15, calm), look: T > 24.4 && T < 25.0 ? [0, -1] : [0, 0.2],
    eyes: happy ? 'happy' : T < 19.9 ? 'wide' : 'open', mouth: happy ? 'big' : T < 20.0 ? 'worried' : 'smile', worried: T < 20.0,
    blink: (T > 21.0 && T < 21.12) ? 0.9 : 0 };
  c.save(); c.translate(gx, gy); c.scale(1 + press * 0.04, 1 - press * 0.05); c.translate(-gx, -gy);
  drawPerson(c, gx, gy, 0.95, gO, 0);
  c.restore();
  if (dblA > 0.01) {
    const dyy = lerp(-150, 0, merge), dxx = lerp(110, 0, merge);
    drawPerson(c, gx + dxx, gy + dyy + Math.sin(T * 2) * 6 * (1 - merge), 0.95, { armL: 0.4, armR: 0.4, eyes: 'closed', mouth: 'flat' }, 1, 0.75 * dblA);
  }
  // merge flash
  const fl = Math.exp(-Math.pow((T - 25.3) / 0.12, 2));
  if (fl > 0.01) { const g = c.createRadialGradient(gx, gy - 220, 0, gx, gy - 220, 380); g.addColorStop(0, `rgba(255,255,255,${0.6 * fl})`); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(gx - 400, gy - 620, 800, 800); }
  // protective shield
  const sh = k(T, 21.05, 21.5, backOut) * (1 - k(T, 22.1, 22.4));
  if (sh > 0) {
    const cx = gx, cy = gy - 220, R = 290 * sh;
    c.save();
    const g = c.createRadialGradient(cx, cy, R * 0.6, cx, cy, R); g.addColorStop(0, 'rgba(110,230,184,0.04)'); g.addColorStop(1, 'rgba(110,230,184,0.32)');
    c.fillStyle = g; c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(140,245,200,0.9)'; c.lineWidth = 5; c.stroke();
    c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.clip(); c.strokeStyle = 'rgba(140,245,200,0.16)'; c.lineWidth = 2;
    for (let yy = -R; yy < R; yy += 46) for (let xx = -R; xx < R; xx += 54) { const ox = (Math.round(yy / 46) % 2) * 27;
      c.beginPath(); for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + Math.PI / 6; c.lineTo(cx + xx + ox + Math.cos(a) * 26, cy + yy + Math.sin(a) * 26); } c.closePath(); c.stroke(); }
    c.restore();
    // shine
    c.save(); c.globalAlpha = 0.5 * sh; c.strokeStyle = '#fff'; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.arc(cx, cy, R * 0.85, Math.PI * 1.15, Math.PI * 1.4); c.stroke(); c.restore();
    // check badge
    const cb = k(T, 21.35, 21.65, backOut) * (1 - k(T, 22.1, 22.4));
    if (cb > 0) { c.save(); c.translate(cx + R * 0.72, cy - R * 0.72); c.scale(cb, cb); circ(c, 0, 0, 42, P.mintC);
      c.strokeStyle = '#163b32'; c.lineWidth = 9; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(-18, 2); c.lineTo(-5, 15); c.lineTo(19, -12); c.stroke(); c.restore(); }
  }
  // sparkles after merging
  if (T > 25.2) for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + T; const p = k(T, 25.25, 25.8); sparkle(c, gx + Math.cos(a) * (120 + p * 160), gy - 220 + Math.sin(a) * (120 + p * 160), 14 * (1 - p), 1 - p); }
  c.restore();
}

// ================= COMPOSITION =================
function layer(cnv, fn, T) { const c = cnv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.filter = 'none'; c.clearRect(0, 0, W, H); fn(c, T); return cnv; }
function card(c, cnv, cx, cy, s, rot = 0, alpha = 1, sat = 1) {
  c.save(); c.globalAlpha = alpha; c.translate(cx, cy); c.rotate(rot); c.scale(s, s);
  c.shadowColor = 'rgba(0,0,0,0.45)'; c.shadowBlur = 50; c.shadowOffsetY = 20;
  const r = lerp(0, 40, clamp((1 - s) * 4));
  rr(c, -W / 2, -H / 2, W, H, r / s); c.fillStyle = '#000'; c.fill(); c.shadowColor = 'transparent';
  c.save(); rr(c, -W / 2, -H / 2, W, H, r / s); c.clip(); c.filter = sat < 1 ? `saturate(${sat})` : 'none'; c.drawImage(cnv, -W / 2, -H / 2); c.restore();
  c.strokeStyle = `rgba(235,225,255,${0.7 * clamp((1 - s) * 5)})`; c.lineWidth = 4 / s; rr(c, -W / 2, -H / 2, W, H, r / s); c.stroke();
  c.restore();
}
function whip(c, A, B, p) { // horizontal whip pan with smear from A to B
  const e = ease(p);
  for (let i = 0; i < 5; i++) {
    const o = e + (i - 2) * 0.025;
    c.globalAlpha = i === 2 ? 1 : 0.28;
    c.drawImage(A, -o * W * 1.1, 0); c.drawImage(B, W * 1.1 - o * W * 1.1, 0);
  }
  c.globalAlpha = 1;
}

window.renderFrame = function (f) {
  const T = f / FPS * SPEED; performanceT = T;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none';
  ctx.fillStyle = '#140b26'; ctx.fillRect(0, 0, W, H);
  if (T < 4.85) {
    const sat = 1 - 0.78 * k(T, 3.75, 4.2);
    layer(LA, sceneA, T);
    // fade in from black at the very start + desaturation for "nicht meiner"
    ctx.filter = `saturate(${sat}) brightness(${lerp(1, 0.85, 1 - sat)})`; ctx.drawImage(LA, 0, 0); ctx.filter = 'none';
    ctx.fillStyle = `rgba(0,0,0,${1 - clamp(T / 0.12)})`; ctx.fillRect(0, 0, W, H);
  } else if (T < 5.6) {
    // bathroom shrinks into a card and flies off left, space revealed
    layer(LB, sceneB, T); ctx.drawImage(LB, 0, 0);
    layer(LA, sceneA, 4.85);
    const p = k(T, 4.85, 5.55, ease);
    const s = lerp(1, 0.38, ease(clamp(p * 1.6)));
    const x = lerp(960, -500, easeIn(clamp((p - 0.45) / 0.55)));
    card(ctx, LA, x, lerp(540, 470, p), s, -0.05 * p, 1, 0.22);
  } else if (T < 10.95) {
    layer(LB, sceneB, T); ctx.drawImage(LB, 0, 0);
  } else if (T < 11.35) {
    // zoom into the girl's head → brain panel
    const p = k(T, 10.95, 11.35, easeIn);
    layer(LB, sceneB, T);
    ctx.save(); ctx.translate(1200, 330); ctx.scale(1 + p * 5, 1 + p * 5); ctx.translate(-1200, -330); ctx.drawImage(LB, 0, 0); ctx.restore();
    layer(LA, sceneC, T); ctx.globalAlpha = k(T, 11.1, 11.35); ctx.drawImage(LA, 0, 0); ctx.globalAlpha = 1;
  } else if (T < 14.7) {
    layer(LA, sceneC, T); ctx.drawImage(LA, 0, 0);
  } else if (T < 15.0) {
    layer(LA, sceneC, T); layer(LB, sceneD, T); whip(ctx, LA, LB, k(T, 14.7, 15.0, x => x));
  } else if (T < 19.2) {
    layer(LB, sceneD, T); ctx.drawImage(LB, 0, 0);
  } else if (T < 19.5) {
    layer(LB, sceneD, T); layer(LA, sceneE, T); whip(ctx, LB, LA, k(T, 19.2, 19.5, x => x));
  } else if (T < 25.6) {
    layer(LA, sceneE, T); ctx.drawImage(LA, 0, 0);
  } else if (T < 26.3) {
    // bathroom card flies in from the right and grows to full frame (rhymes with the opening)
    layer(LA, sceneE, T); ctx.drawImage(LA, 0, 0);
    layer(LB, sceneF, T);
    const p = k(T, 25.6, 26.3, ease);
    const x = lerp(2400, 960, easeOut(clamp(p / 0.5)));
    const s = lerp(0.38, 1, ease(clamp((p - 0.35) / 0.65)));
    card(ctx, LB, x, lerp(470, 540, p), s, 0.05 * (1 - p), 1, 1);
  } else {
    layer(LB, sceneF, T); ctx.drawImage(LB, 0, 0);
    // final soft vignette fade at the very end
    const endF = k(T, 32.85, 33.0);
    ctx.fillStyle = `rgba(10,5,20,${endF * 0.8})`; ctx.fillRect(0, 0, W, H);
  }
  // vignette (as in reference: soft dark edges)
  const vg = ctx.createRadialGradient(960, 540, 500, 960, 540, 1250); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(5,0,15,0.45)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  captions(ctx, T);
};
window.ready = document.fonts.load('900 100px IVD').then(() => document.fonts.load('700 30px IVB')).then(() => true);
