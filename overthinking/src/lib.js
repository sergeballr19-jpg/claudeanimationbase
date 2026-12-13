// lib.js: canvas, timing, easing, shapes, the cosmic background and the kinetic captions.
// Everything is a pure function of time t (seconds): no state carried between frames.
const C = document.getElementById('c');
let X = C.getContext('2d');
const W = C.width, H = C.height;
const FPS = 60;

// ---------- palette ----------
const P = {
  void0: '#0a0918', void1: '#151231', teal: '#1d6a70', amber: '#8b5a1c', plum: '#5e2a74',
  rock: '#2c2163', rockTop: '#4a389c', rockRim: '#ff8a4c',
  skin: '#f1b38c', skin2: '#d38a63', hair: '#2b1d44', hair2: '#1b1230',
  hood: '#44d5b3', hood2: '#2a9c84', pants: '#36377a', pants2: '#25255a', shoe: '#f5efe4', shoe2: '#cdbfae',
  rim: '#ff8a4c', cream: '#f6efe2', ink: '#1b1530',
  mint: '#7cf0c6', lav: '#c8b7ff', gold: '#ffcf6e', coral: '#ff6f7d', sky: '#7cc8ff',
};

// ---------- math ----------
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
const prog = (t, a, b) => clamp((t - a) / (b - a));
const eo = k => 1 - Math.pow(1 - clamp(k), 3);
const ei = k => Math.pow(clamp(k), 3);
const eio = k => { k = clamp(k); return k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
const back = (k, s = 1.70158) => { k = clamp(k) - 1; return 1 + (s + 1) * k * k * k + s * k * k; };
const spring = (k, f = 3.2, d = 5) => { k = Math.max(0, k); return 1 - Math.exp(-d * k) * Math.cos(f * Math.PI * k); };
const pop = (t, at, dur = .35) => back(prog(t, at, at + dur), 2.2);
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const TAU = Math.PI * 2;

// timeline helpers: word start / end of LINES[line].words[i]
const WS = (l, i) => LINES[l].words[i][1];
const WE = (l, i) => LINES[l].words[i][2];
function talkAmp(who, t) {
  for (const L of LINES) {
    if (L.who !== who || t < L.t0 - .05 || t > L.t1 + .05) continue;
    for (const [, a, b] of L.words) if (t >= a - .02 && t <= b + .02) return .45 + .55 * Math.abs(Math.sin((t - a) * 19));
  }
  return 0;
}

// ---------- shapes ----------
function rr(x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); X.beginPath(); X.moveTo(x + r, y); X.arcTo(x + w, y, x + w, y + h, r); X.arcTo(x + w, y + h, x, y + h, r); X.arcTo(x, y + h, x, y, r); X.arcTo(x, y, x + w, y, r); X.closePath(); }
function circ(x, y, r) { X.beginPath(); X.arc(x, y, Math.max(.01, r), 0, TAU); }
function ell(x, y, rx, ry, rot = 0) { X.beginPath(); X.ellipse(x, y, Math.max(.01, rx), Math.max(.01, ry), rot, 0, TAU); }
// a flat-vector body: shadow side colour, warm rim line on the shadow edge, lit colour shifted up-left
function body(path, c1, c2, rim = P.rim, dx = 9, dy = 7, rimW = 5) {
  X.save(); path(); X.fillStyle = c2; X.fill(); X.clip();
  if (rim) { X.strokeStyle = rim; X.lineWidth = rimW * 2; path(); X.stroke(); }
  X.translate(-dx, -dy); path(); X.fillStyle = c1; X.fill(); X.restore();
}
function star4(x, y, r, col, a = 1) {
  X.save(); X.globalAlpha *= a; X.fillStyle = col; X.beginPath();
  X.moveTo(x, y - r); X.quadraticCurveTo(x, y, x + r, y); X.quadraticCurveTo(x, y, x, y + r);
  X.quadraticCurveTo(x, y, x - r, y); X.quadraticCurveTo(x, y, x, y - r); X.fill(); X.restore();
}
function glow(x, y, r, col, a = 1) {
  const g = X.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)');
  X.save(); X.globalAlpha *= a; X.fillStyle = g; X.fillRect(x - r, y - r, r * 2, r * 2); X.restore();
}
function text(s, x, y, size, col, weight = 800, align = 'center', family = 'Inter Display, Inter, sans-serif') {
  X.font = `${weight} ${size}px ${family}`; X.textAlign = align; X.textBaseline = 'middle'; X.fillStyle = col; X.fillText(s, x, y);
}

// ---------- camera ----------
// cam = {x, y, z, r}: world point (x,y) sits at screen centre, zoomed by z, rotated by r.
function withCam(cam, fn) {
  X.save(); X.translate(W / 2, H / 2); X.scale(cam.z, cam.z); X.rotate(cam.r || 0); X.translate(-cam.x, -cam.y); fn(); X.restore();
}
// subtle handheld float, plus a punch-in on every cut (like the reference's constant motion)
function camOf(lt, base) {
  const punch = 1 + .06 * (1 - eo(lt / .5));
  return { x: base.x + Math.sin(lt * .7) * 6, y: base.y + Math.cos(lt * .53) * 5, z: base.z * punch, r: (base.r || 0) + Math.sin(lt * .4) * .004 };
}

// ---------- cosmic background (cached) ----------
const BG = document.createElement('canvas'); BG.width = 2600; BG.height = 1600;
(function paintBG() {
  const b = BG.getContext('2d'), w = BG.width, h = BG.height;
  const g = b.createLinearGradient(0, 0, 0, h); g.addColorStop(0, P.void0); g.addColorStop(.6, P.void1); g.addColorStop(1, '#0d0b20');
  b.fillStyle = g; b.fillRect(0, 0, w, h);
  const neb = (x, y, r, c, a) => { const q = b.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, c); q.addColorStop(1, 'rgba(0,0,0,0)'); b.globalAlpha = a; b.fillStyle = q; b.fillRect(x - r, y - r, 2 * r, 2 * r); b.globalAlpha = 1; };
  neb(420, 420, 620, P.teal, .55); neb(2100, 1150, 700, P.amber, .45); neb(1500, 300, 520, P.plum, .5); neb(700, 1300, 520, P.plum, .35); neb(2300, 350, 420, P.teal, .3);
  for (let i = 0; i < 520; i++) {
    const x = hash(i) * w, y = hash(i + 999) * h, s = hash(i + 77) ** 3 * 2.6 + .4;
    b.globalAlpha = .25 + hash(i + 5) * .6; b.fillStyle = hash(i + 3) > .8 ? '#ffd9a0' : '#e8e6ff'; b.beginPath(); b.arc(x, y, s, 0, TAU); b.fill();
  }
  b.globalAlpha = 1;
})();
function drawBG(cam, tint) {
  const px = (cam ? cam.x : 0) * .12, py = (cam ? cam.y : 0) * .12;
  X.drawImage(BG, -340 - px, -260 - py);
  if (tint) { X.fillStyle = tint; X.fillRect(0, 0, W, H); }
}
// floating dust and bokeh, drawn in screen space over the background
function bokeh(t, n = 26, a = 1) {
  for (let i = 0; i < n; i++) {
    const x = ((hash(i) * W + t * (8 + hash(i + 4) * 22)) % (W + 80)) - 40;
    const y = (hash(i + 30) * H + Math.sin(t * .5 + i) * 18);
    const r = 2 + hash(i + 9) * 5, tw = .5 + .5 * Math.sin(t * 2 + i * 1.7);
    X.save(); X.globalAlpha = a * (.25 + .5 * tw); X.fillStyle = i % 3 ? '#ffe2a8' : '#cfc2ff'; circ(x, y, r); X.fill();
    X.globalAlpha = a * .12; circ(x, y, r * 3.2); X.fill(); X.restore();
  }
}
// purple rock bowls that drift in the void (signature prop of the reference look)
function rock(x, y, rx, t = 0, seed = 0) {
  const bob = Math.sin(t * .9 + seed) * rx * .05;
  X.save(); X.translate(x, y + bob); X.rotate(Math.sin(t * .4 + seed) * .05);
  X.beginPath(); X.ellipse(0, 0, rx, rx * .62, 0, 0, Math.PI); X.closePath(); X.fillStyle = P.rock; X.fill();
  ell(0, 0, rx, rx * .2); X.fillStyle = P.rockTop; X.fill();
  X.strokeStyle = P.rimrock || '#ff7a59'; X.globalAlpha = .9; X.lineWidth = Math.max(1.5, rx * .025);
  X.beginPath(); X.ellipse(0, 0, rx, rx * .2, 0, .15, Math.PI - .15); X.stroke(); X.globalAlpha = 1;
  for (let i = 0; i < 5; i++) { X.fillStyle = 'rgba(255,190,240,.5)'; circ((hash(seed + i) - .5) * rx * 1.2, rx * (.12 + hash(seed + i + 3) * .3), rx * .025 + 1); X.fill(); }
  X.restore();
}
function rocksField(t, cam, list) {
  for (const [x, y, r, s] of list) {
    const k = .35 + r / 600; // nearer rocks parallax more
    rock(x - (cam ? cam.x * k * .3 : 0), y - (cam ? cam.y * k * .3 : 0), r, t, s);
  }
}
const ROCKS_A = [[-820, -380, 90, 1], [760, -300, 70, 2], [870, 330, 120, 3], [-900, 360, 60, 4], [330, -470, 40, 5]];

// ---------- overlays ----------
// the derealisation pane: a cool frosted sheet between viewer and world
function glassSheet(a, t, crack = 0) {
  if (a <= 0) return;
  X.save(); X.globalAlpha = a;
  X.fillStyle = 'rgba(190,210,255,.13)'; X.fillRect(0, 0, W, H);
  const v = X.createRadialGradient(W / 2, H / 2, H * .35, W / 2, H / 2, H * .95);
  v.addColorStop(0, 'rgba(220,235,255,0)'); v.addColorStop(1, 'rgba(225,238,255,.32)'); X.fillStyle = v; X.fillRect(0, 0, W, H);
  X.translate(W / 2, H / 2); X.rotate(-.5);
  const sh = (t * 40) % 1400 - 700;
  X.fillStyle = 'rgba(255,255,255,.07)'; X.fillRect(sh - 120, -1400, 170, 2800); X.fillRect(sh + 120, -1400, 50, 2800);
  X.restore();
  if (crack > 0) { // a crack spreads from the hand when grounding works
    X.save(); X.globalAlpha = a * .9; X.strokeStyle = 'rgba(255,255,255,.85)'; X.lineWidth = 3; X.lineCap = 'round';
    const branches = 9;
    for (let b = 0; b < branches; b++) {
      let x = W * .5, y = H * .55, ang = b / branches * TAU + hash(b) * .5; X.beginPath(); X.moveTo(x, y);
      const segs = Math.floor(crack * 7);
      for (let s = 0; s < segs; s++) { ang += (hash(b * 13 + s) - .5) * .9; const L = 40 + hash(b + s * 7) * 70; x += Math.cos(ang) * L; y += Math.sin(ang) * L; X.lineTo(x, y); }
      X.stroke();
    }
    X.restore();
  }
}
function desat(a) { if (a <= 0) return; X.save(); X.globalCompositeOperation = 'saturation'; X.globalAlpha = clamp(a); X.fillStyle = '#808080'; X.fillRect(0, 0, W, H); X.restore(); }
function vignette(a = .55) {
  const v = X.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, H * 1.0);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, `rgba(5,3,15,${a})`); X.fillStyle = v; X.fillRect(0, 0, W, H);
}
function grain(t) { // fine film grain so the flat shapes don't band
  X.save(); X.globalAlpha = .045; const f = Math.floor(t * 24);
  for (let i = 0; i < 900; i++) { X.fillStyle = hash(i + f * 3.1) > .5 ? '#fff' : '#000'; X.fillRect(hash(i * 1.3 + f) * W, hash(i * 2.7 + f * .7) * H, 2, 2); }
  X.restore();
}

// ---------- kinetic captions: one word at a time, a colour sweep while it is spoken ----------
const EMPH = new Set(['KULISSE?', 'DEREALISATION', 'GLASSCHEIBE', 'VERRÜCKT?', 'UNWIRKLICH', 'PSYCHOSE', 'STRESS', 'ANGST', 'SCHLAF', 'NOTAUS', 'LEISER', 'SCHUTZSCHALTER?', 'ZWEITE', 'ANSTARRST', 'GLAS', 'FÜNF', 'VIER', 'KALTES', 'ATME', 'WARM', 'LAUT', 'DÜNNER', 'BEHANDELBAR', 'WEG', 'LEISE']);
const WORDS = [];
for (const L of LINES) L.words.forEach((w, i) => WORDS.push({ s: w[0].toUpperCase().replace(/\.\.\.|[.,]/g, ''), a: w[1], b: w[2], who: L.who, line: L.line, last: i === L.words.length - 1 }));
WORDS.forEach((w, i) => { const n = WORDS[i + 1]; w.end = n && n.a - w.b < .45 ? n.a : w.b + (w.last ? .32 : .25); });
let CAPTION_Y = 0, CAPTION_X = 0; // scenes move the caption out of the way of their props
function captions(t) {
  const w = WORDS.find(w => t >= w.a - .03 && t < w.end); if (!w) return;
  const em = EMPH.has(w.s);
  let size = em ? 150 : 124;
  X.font = `900 ${size}px "Inter Display", Inter, sans-serif`;
  const maxW = Math.min(W * .84, (W / 2 - Math.abs(CAPTION_X)) * 1.84); let mw = X.measureText(w.s).width; if (mw > maxW) { size *= maxW / mw; X.font = `900 ${size}px "Inter Display", Inter, sans-serif`; mw = X.measureText(w.s).width; }
  const k = (t - w.a + .03) / .16, sc = 1 + .22 * (1 - back(k, 2.4)), out = 1 - prog(t, w.end - .06, w.end);
  const sweep = prog(t, w.a, Math.max(w.b, w.a + .18));
  const acc = em ? P.gold : w.who === 'M' ? P.mint : P.lav;
  X.save(); X.translate(W / 2 + CAPTION_X, H / 2 + CAPTION_Y + (1 - eo(k)) * 26); X.scale(sc, sc); X.globalAlpha = clamp(k * 2.5) * out;
  X.textAlign = 'center'; X.textBaseline = 'middle';
  X.shadowColor = 'rgba(8,4,20,.7)'; X.shadowBlur = 30; X.shadowOffsetY = 8;
  X.fillStyle = P.cream; X.fillText(w.s, 0, 0); X.shadowColor = 'transparent';
  X.save(); X.beginPath(); X.rect(-mw / 2 - 10, -size, (mw + 20) * sweep, size * 2); X.clip(); X.fillStyle = acc; X.fillText(w.s, 0, 0); X.restore();
  X.restore();
}
