// lib.js: math, timing, palette, background, characters and props. Everything is a pure function of time.
'use strict';
const W = 1920, H = 1080, FPS = 60, DUR = 30, FRAMES = DUR * FPS;
const QS = new URLSearchParams(location.search);
const SC = +(QS.get('scale') || 1);

// ---------- math ----------
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const pr = (t, a, b) => clamp((t - a) / (b - a));
const eio = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const eo = t => 1 - Math.pow(1 - t, 3);
const eo5 = t => 1 - Math.pow(1 - t, 5);
const ei = t => t * t * t;
const lin = t => t;
const eback = t => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
const eel = t => t <= 0 ? 0 : t >= 1 ? 1 : Math.pow(2, -10 * t) * Math.sin((t * 10 - .75) * 2 * Math.PI / 3) + 1;
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const noise1 = x => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(hash(i), hash(i + 1), u) * 2 - 1; };
const TAU = Math.PI * 2;
// keyframes: [[t, value, easeIntoThisKey], ...]; value can be a number or an array
function kf(t, keys) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [a, va] = keys[i], [b, vb, e] = keys[i + 1];
    if (t <= b) { const f = (e || eio)((t - a) / (b - a)); return Array.isArray(va) ? va.map((v, j) => lerp(v, vb[j], f)) : lerp(va, vb, f); }
  }
  return keys[keys.length - 1][1];
}
// a pop: 0 before t0, overshoots to 1
const pop = (t, t0, d = .35) => eback(pr(t, t0, t0 + d));
// a pulse that rises fast and decays
const hit = (t, t0, d = .4) => t < t0 ? 0 : Math.exp(-(t - t0) / d * 3) * clamp((t - t0) / .03);

// ---------- word timing ----------
const norm = s => s.replace(/[^A-Za-zÄÖÜäöüß]/g, ''); // case-sensitive: 'Und' ≠ 'und'
function T(word, n = 1) {
  let k = 0;
  for (const w of window.WORDS) if (norm(w.w) === norm(word) && ++k === n) return w.s;
  throw new Error('word not found: ' + word + ' #' + n);
}
function TE(word, n = 1) { let k = 0; for (const w of window.WORDS) if (norm(w.w) === norm(word) && ++k === n) return w.e; }

// ---------- colour ----------
const P = {
  ink: '#1b1336', inkS: '#120c26', cream: '#FFF4E4', paper: '#F6ECDA', paperS: '#E6D6BC',
  lav: '#B79CFF', lavD: '#7d62d6', mint: '#5EE6B5', mintD: '#2fae84', gold: '#FFC94A', goldD: '#e09a22',
  coral: '#FF5A6E', coralD: '#d23452', sky: '#7fd3ff',
  hood: '#F4B942', hoodS: '#D9822B', hoodD: '#b8661c', skin: '#F2B48C', skinS: '#D98E6A', hair: '#3B2148', hairS: '#2a1735',
  pants: '#2E327A', pantsS: '#20235a', shoe: '#EFE8FA', shoeS: '#b9aad8', glass: '#2a1d3d',
  card: '#221a46', cardB: '#3d3178', disc: '#33275f', discTop: '#4f3f92',
};
function hex2rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
function mix(a, b, t) { const A = hex2rgb(a), B = hex2rgb(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], clamp(t)))).join(',')})`; }
function rgba(h, a) { const [r, g, b] = hex2rgb(h); return `rgba(${r},${g},${b},${a})`; }

// ---------- path helpers ----------
function rr(c, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function circ(c, x, y, r) { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); }
function ell(c, x, y, rx, ry, rot = 0) { c.beginPath(); c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), rot, 0, TAU); }
function fillWith(c, col) { c.fillStyle = col; c.fill(); }
// flat shape with the reference's offset shade edge: draw the path in shade shifted, then in the main colour
function flat(c, pathFn, col, shade, dx = 7, dy = 5) {
  c.save(); c.translate(dx, dy); pathFn(c); c.fillStyle = shade; c.fill(); c.restore();
  pathFn(c); c.fillStyle = col; c.fill();
}
function glowDot(c, x, y, r, col, a = 1) {
  const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgba(col, a)); g.addColorStop(1, rgba(col, 0));
  c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
}
function withCam(c, cx, cy, z, rot, fn) {
  c.save(); c.translate(W / 2, H / 2); c.rotate(rot || 0); c.scale(z, z); c.translate(-cx, -cy); fn(); c.restore();
}
function text(c, s, x, y, size, col, o = {}) {
  c.save(); c.font = `${o.weight || 800} ${size}px ${o.font || '"Inter Display", Inter, sans-serif'}`;
  c.textAlign = o.align || 'center'; c.textBaseline = o.base || 'middle'; c.fillStyle = col;
  if (o.ls) c.letterSpacing = o.ls + 'px';
  if (o.shadow) { c.shadowColor = o.shadow; c.shadowBlur = o.blur || 0; c.shadowOffsetY = o.sy || 0; }
  c.globalAlpha *= o.alpha ?? 1; c.fillText(s, x, y); c.restore();
}

// ---------- background: space ----------
const neb = document.createElement('canvas'); neb.width = 480; neb.height = 270; const nx = neb.getContext('2d');
const NEB = [[.12, .16, .42, '#1f6070', .55], [.55, .02, .45, '#4f2a8c', .5], [.88, .86, .40, '#77421f', .42], [.28, .95, .42, '#3a1f6e', .5], [.93, .28, .30, '#62205f', .35], [.5, .5, .35, '#24204f', .3]];
const NEBW = [[.15, .2, .45, '#6a3a5e', .5], [.6, .05, .5, '#7a4a8c', .45], [.85, .85, .5, '#c0702a', .6], [.3, .9, .45, '#8a3f3f', .45], [.92, .3, .35, '#d08a3a', .45], [.5, .55, .4, '#5a2f5f', .3]];
function space(c, t, cam = { x: 0, y: 0, z: 1 }, o = {}) {
  const warm = o.warm || 0, dim = o.dim || 0;
  nx.globalCompositeOperation = 'source-over';
  const g = nx.createLinearGradient(0, 0, 0, 270);
  g.addColorStop(0, mix('#0b0a20', '#2b1838', warm)); g.addColorStop(1, mix('#161137', '#4a2430', warm));
  nx.fillStyle = g; nx.fillRect(0, 0, 480, 270);
  nx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < NEB.length; i++) {
    const A = NEB[i], B = NEBW[i];
    const bx = lerp(A[0], B[0], warm), by = lerp(A[1], B[1], warm), br = lerp(A[2], B[2], warm), a = lerp(A[4], B[4], warm) * (1 - dim * .7);
    const x = (bx + .035 * Math.sin(t * .09 + i * 1.7)) * 480 - cam.x * .012, y = (by + .03 * Math.cos(t * .07 + i * 2.3)) * 270 - cam.y * .012;
    const col = warm > 0 ? mix(A[3], B[3], warm) : A[3];
    const rg = nx.createRadialGradient(x, y, 0, x, y, br * 480);
    rg.addColorStop(0, col.startsWith('#') ? rgba(col, a) : col.replace('rgb', 'rgba').replace(')', `,${a})`));
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    nx.fillStyle = rg; nx.fillRect(0, 0, 480, 270);
  }
  c.save(); c.setTransform(SC, 0, 0, SC, 0, 0); c.imageSmoothingQuality = 'high'; c.drawImage(neb, 0, 0, W, H);
  // stars, three parallax depths, twinkling
  const z = cam.z || 1;
  for (let i = 0; i < 300; i++) {
    const depth = .04 + .3 * hash(i + 900), span = 2600;
    let x = hash(i) * span - cam.x * depth * z, y = hash(i + 300) * 1600 - cam.y * depth * z;
    x = ((x % span) + span) % span - (span - W) / 2; y = ((y % 1600) + 1600) % 1600 - 260;
    // zoom spreads stars from the centre a little
    x = W / 2 + (x - W / 2) * (1 + (z - 1) * depth * 1.5); y = H / 2 + (y - H / 2) * (1 + (z - 1) * depth * 1.5);
    if (x < -5 || x > W + 5 || y < -5 || y > H + 5) continue;
    const tw = .35 + .65 * (.5 + .5 * Math.sin(t * (1.2 + 2.5 * hash(i + 77)) + i * 3.1));
    const r = (.7 + 1.9 * hash(i + 41) ** 3) * (1 + depth);
    c.globalAlpha = tw * (1 - dim * .6) * (.45 + .55 * hash(i + 13));
    c.fillStyle = hash(i + 5) > .85 ? (warm > .5 ? '#ffd9a0' : '#cfe0ff') : '#fff6ea';
    c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
  }
  c.globalAlpha = 1;
  // floating discs (the reference's little platforms), far layer
  if (!o.noDiscs) for (let i = 0; i < 9; i++) {
    const depth = .15 + .35 * hash(i + 60);
    let x = hash(i + 61) * 2400 - cam.x * depth - 240, y = hash(i + 62) * 1100 + Math.sin(t * .6 + i * 2) * 10 - cam.y * depth;
    x = ((x % 2400) + 2400) % 2400 - 240;
    const s = (.5 + hash(i + 63)) * (14 + depth * 30);
    c.globalAlpha = (.55 + depth) * (1 - dim * .8);
    ell(c, x, y + s * .25, s * 1.6, s * .42); fillWith(c, mix('#2a2050', '#4a2f4a', warm));
    ell(c, x, y, s * 1.6, s * .38); fillWith(c, mix('#4a3a8a', '#8a5a6a', warm));
  }
  c.globalAlpha = 1; c.restore();
}
function vignette(c, a = .55) {
  const g = c.createRadialGradient(W / 2, H / 2, H * .35, W / 2, H / 2, H * 1.05);
  g.addColorStop(0, 'rgba(5,3,15,0)'); g.addColorStop(1, `rgba(5,3,15,${a})`);
  c.fillStyle = g; c.fillRect(0, 0, W, H);
}
// grain tile
const grainC = document.createElement('canvas'); grainC.width = grainC.height = 256;
{ const g = grainC.getContext('2d'), im = g.createImageData(256, 256); let s = 7; for (let i = 0; i < im.data.length; i += 4) { s = (s * 16807) % 2147483647; const v = s % 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; } g.putImageData(im, 0, 0); }
let grainPat = null;
function grain(c, t, a = .035) {
  if (!grainPat) grainPat = c.createPattern(grainC, 'repeat');
  const f = Math.floor(t * 30);
  c.save(); c.globalAlpha = a; c.globalCompositeOperation = 'overlay'; c.translate((hash(f) * 256) | 0, (hash(f + 9) * 256) | 0);
  c.fillStyle = grainPat; c.fillRect(-256, -256, W + 512, H + 512); c.restore();
}

// ---------- the hero: Juno ----------
// origin at the feet, ~480 units tall. o: look [-1..1], lookY, eyes ('open'|'wide'|'closed'|'happy'|'half'), brow ('worry'|'neutral'|'up'|'angry'),
// mouth ('smile'|'o'|'flat'|'wobble'|'grin'|'sad'), armL/armR {a1,a2} or {to:[x,y]} (local), legs ('stand'|'float'|'walk'), walk phase,
// tremble, sweat, blush, outfit, glasses, emote, phone, rot, squash
const OUTFITS = {
  juno: { hood: P.hood, hoodS: P.hoodS, pants: P.pants, pantsS: P.pantsS, glasses: true, strings: true },
  stone: { hood: '#9b6a3e', hoodS: '#6e4523', pants: '#7a4f2c', pantsS: '#553419', glasses: false, fur: true },
  egypt: { hood: '#e9dcc0', hoodS: '#bfae8a', pants: '#e9dcc0', pantsS: '#bfae8a', glasses: false, belt: '#3f8fb5' },
  medieval: { hood: '#3f7d55', hoodS: '#2a5a3b', pants: '#5b3f2a', pantsS: '#3f2a1a', glasses: false, belt: '#2b1d14' },
  victorian: { hood: '#5a5f78', hoodS: '#3d4157', pants: '#2c2f40', pantsS: '#1c1e2b', glasses: true, collar: true },
  mo: { hood: '#3fc9a0', hoodS: '#279a78', pants: '#3a2f6a', pantsS: '#271f4d', glasses: false, strings: true },
  kidmo: { hood: '#3fc9a0', hoodS: '#279a78', pants: '#5a4fb0', pantsS: '#3f3590', glasses: false, stripes: '#e9fff6' },
  police: { hood: '#33437f', hoodS: '#222e5c', pants: '#222a4f', pantsS: '#161c38', glasses: false, belt: '#c9a04a' },
  stranger: { hood: '#ff8a6b', hoodS: '#d9603f', pants: '#2b3466', pantsS: '#1d2349', glasses: false, strings: true },
  kid: { hood: '#FF7A59', hoodS: '#d9533a', pants: '#3fb8a0', pantsS: '#2a8f7c', glasses: false, stripes: '#ffd27a' },
  sixties: { hood: '#4aa3d8', hoodS: '#2e78a8', pants: '#33354f', pantsS: '#222338', glasses: true },
};
function ik(sx, sy, tx, ty, l1, l2, bend) {
  let dx = tx - sx, dy = ty - sy, d = Math.hypot(dx, dy); const dd = Math.min(d, l1 + l2 - .01);
  const a = Math.atan2(dy, dx), cosA = clamp((l1 * l1 + dd * dd - l2 * l2) / (2 * l1 * dd), -1, 1);
  const ang = a + bend * Math.acos(cosA);
  const ex = sx + Math.cos(ang) * l1, ey = sy + Math.sin(ang) * l1;
  const hx = sx + dx / d * dd, hy = sy + dy / d * dd;
  return [ex, ey, hx, hy];
}
function limb(c, pts, w, col, shade) {
  c.lineCap = 'round'; c.lineJoin = 'round';
  const draw = () => { c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); };
  if (shade) { c.save(); c.translate(5, 4); draw(); c.strokeStyle = shade; c.lineWidth = w; c.stroke(); c.restore(); }
  draw(); c.strokeStyle = col; c.lineWidth = w; c.stroke();
}
function armPts(side, a, t) {
  const sx = side * 76, sy = -284, L1 = 92, L2 = 86;
  if (a.to) { const [ex, ey, hx, hy] = ik(sx, sy, a.to[0], a.to[1], L1, L2, a.bend ?? (side > 0 ? -1 : 1)); return [sx, sy, ex, ey, hx, hy]; }
  const a1 = a.a1 ?? .15, a2 = a.a2 ?? .1;
  const d1 = [side * Math.sin(a1), Math.cos(a1)], d2 = [side * Math.sin(a1 + a2), Math.cos(a1 + a2)];
  const ex = sx + d1[0] * L1, ey = sy + d1[1] * L1; return [sx, sy, ex, ey, ex + d2[0] * L2, ey + d2[1] * L2];
}
function hand(c, x, y, r = 21) { flat(c, c => circ(c, x, y, r), P.skin, P.skinS, 3, 3); }
function hero(c, x, y, s, o = {}) {
  const H0 = P.hair, H1 = P.hairS; if (o.hairCol) { P.hair = o.hairCol; P.hairS = o.hairColS || o.hairCol; }
  try { heroBody(c, x, y, s, o); } finally { P.hair = H0; P.hairS = H1; }
}
function heroBody(c, x, y, s, o) {
  const t = o.t ?? 0, of = OUTFITS[o.outfit || 'juno'];
  const tr = o.tremble || 0;
  const jx = tr * 4 * Math.sin(t * 73), jy = tr * 2.5 * Math.sin(t * 59 + 1);
  const breathe = Math.sin(t * 2.4 + (o.seed || 0)) * 3.5 * (o.idle ?? 1);
  const sq = o.squash || 0; // + squash, - stretch
  c.save(); c.translate(x + jx * s, y + jy * s); c.scale(s * (o.flip ? -1 : 1) * (1 + sq * .12), s * (1 - sq * .15)); c.rotate(o.rot || 0);
  const look = clamp(o.look ?? 0, -1, 1), lookY = o.lookY ?? 0;
  // legs
  const legs = o.legs || 'stand';
  let lf, rf;
  if (legs === 'walk') { const ph = o.walk || 0; lf = [-26 + Math.sin(ph) * 46, -Math.max(0, Math.cos(ph)) * 22]; rf = [26 + Math.sin(ph + Math.PI) * 46, -Math.max(0, Math.cos(ph + Math.PI)) * 22]; }
  else if (legs === 'float') { lf = [-60 + Math.sin(t * 1.3) * 10, -30]; rf = [48 + Math.sin(t * 1.1 + 1) * 10, -6]; }
  else if (legs === 'crouch') { lf = [-46, 0]; rf = [46, 0]; }
  else { lf = [-30, 0]; rf = [30, 0]; }
  const KD = o.kid ? 62 : 0;
  const hipY = (legs === 'crouch' ? -110 : -150) + KD;
  const bodyLift = legs === 'walk' ? -Math.abs(Math.sin(o.walk || 0)) * 8 : 0;
  c.translate(0, bodyLift);
  const leg = (hx, f, knee) => { limb(c, [hx, hipY, lerp(hx, f[0], .5) + knee, lerp(hipY, f[1], .5), f[0], f[1] - 14], 38, of.pants, of.pantsS); };
  leg(-30, lf, legs === 'crouch' ? -26 : legs === 'float' ? -18 : 0); leg(30, rf, legs === 'crouch' ? 26 : legs === 'float' ? 10 : 0);
  const shoe = (f, dir) => { flat(c, c => { c.beginPath(); c.ellipse(f[0] + dir * 8, f[1] - 10, 32, 17, 0, 0, TAU); }, P.shoe, P.shoeS, 0, 5); };
  shoe(lf, -1); shoe(rf, 1);
  c.translate(0, breathe * .3 + KD);
  // arms behind? (drawn before torso when flagged)
  const aL = armPts(-1, o.armL || { a1: .18, a2: .12 }, t), aR = armPts(1, o.armR || { a1: .18, a2: .12 }, t);
  const drawArm = (p) => { limb(c, p, 36, of.hood, of.hoodS); hand(c, p[4], p[5]); };
  if (o.armLBehind) drawArm(aL); if (o.armRBehind) drawArm(aR);
  // torso
  const tw = 176, top = -306, bot = hipY - KD + 26;
  flat(c, c => rr(c, -tw / 2, top, tw, bot - top, 58), of.hood, of.hoodS, 9, 4);
  if (of.fur) { c.fillStyle = of.hoodS; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(-tw / 2 + i * 32, bot - 8); c.lineTo(-tw / 2 + i * 32 + 16, bot + 14); c.lineTo(-tw / 2 + i * 32 + 32, bot - 8); c.fill(); } c.strokeStyle = of.hoodS; c.lineWidth = 8; c.beginPath(); c.moveTo(-60, top + 20); c.lineTo(70, bot - 30); c.stroke(); }
  else if (of.belt) { c.fillStyle = of.belt; c.fillRect(-tw / 2 + 4, bot - 58, tw - 8, 16); }
  else if (of.stripes) { c.save(); rr(c, -tw / 2, top, tw, bot - top, 58); c.clip(); c.fillStyle = of.stripes; for (let yy = top + 40; yy < bot; yy += 44) c.fillRect(-tw / 2, yy, tw, 16); c.restore(); }
  else { rr(c, -54, bot - 78, 108, 46, 20); fillWith(c, of.hoodS); }
  if (of.strings) { c.strokeStyle = P.cream; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(-16, top + 22); c.lineTo(-19, top + 74); c.moveTo(16, top + 22); c.lineTo(19, top + 70); c.stroke(); }
  if (of.collar) { c.fillStyle = P.cream; c.beginPath(); c.moveTo(-30, top + 4); c.lineTo(0, top + 40); c.lineTo(30, top + 4); c.fill(); }
  if (o.heart !== undefined) o.heart(c); // x-ray heart hook
  if (!o.armLBehind) drawArm(aL);
  // head
  c.save(); c.translate(0, breathe * .4); const hy = -386 + (o.headDY || 0); c.rotate(o.headRot || 0);
  rr(c, -20, -322, 40, 30, 10); fillWith(c, P.skinS); // neck
  circ(c, 0, hy - 18, 92); fillWith(c, P.hair); // back hair volume
  ell(c, -78, hy + 40, 24, 46); fillWith(c, P.hair); ell(c, 78, hy + 40, 24, 46); fillWith(c, P.hairS);
  flat(c, c => circ(c, 0, hy + 6, 80), P.skin, P.skinS, 6, 4);
  circ(c, -80, hy + 14, 15); fillWith(c, P.skinS); circ(c, 80, hy + 14, 15); fillWith(c, P.skinS);
  // bangs
  c.beginPath(); c.moveTo(-90, hy + 2); c.bezierCurveTo(-92, hy - 92, 92, hy - 104, 92, hy - 4); c.bezierCurveTo(70, hy - 44, 40, hy - 52, 18, hy - 40);
  c.bezierCurveTo(4, hy - 26, -20, hy - 50, -40, hy - 46); c.bezierCurveTo(-62, hy - 40, -80, hy - 20, -90, hy + 2); c.closePath(); fillWith(c, P.hair);
  // sprout curl with lag
  const lag = Math.sin(t * 3.1) * .12 + (o.sprout || 0);
  if (o.curls) { [[-60, -70], [-30, -92], [6, -100], [42, -92], [70, -70]].forEach(([cx, cy]) => { circ(c, cx, hy + cy, 30); fillWith(c, P.hair); }); }
  if (o.cap) { c.save(); c.translate(0, hy - 74); flat(c, cc => { cc.beginPath(); cc.ellipse(0, 0, 92, 44, 0, Math.PI, TAU); cc.closePath(); }, o.cap, '#141a36', 0, 5); rr(c, -96, -8, 192, 22, 10); fillWith(c, '#141a36'); circ(c, 0, -22, 13); fillWith(c, P.gold); c.restore(); }
  else if (!o.curls) {
  c.save(); c.translate(6, hy - 96); c.rotate(lag); c.strokeStyle = P.hair; c.lineWidth = 11; c.lineCap = 'round';
  c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(4, -40, 46, -50, 40, -20); c.bezierCurveTo(36, -6, 20, -14, 24, -24); c.stroke(); c.restore(); }
  // face features
  const ex = look * 12, ey = hy + 10 + lookY * 6;
  const blink = (o.blinkOff ? 0 : (((t + (o.seed || 0) * 1.3) % 3.6) < .11)) ;
  let eyes = o.eyes || 'open'; if (blink && (eyes === 'open' || eyes === 'wide')) eyes = 'closed';
  for (const sd of [-1, 1]) {
    const cx = sd * 33 + ex, cy = ey;
    if (eyes === 'closed') { c.strokeStyle = P.ink; c.lineWidth = 5.5; c.lineCap = 'round'; c.beginPath(); c.arc(cx, cy - 2, 13, .2 * Math.PI, .8 * Math.PI); c.stroke(); }
    else if (eyes === 'happy') { c.strokeStyle = P.ink; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.arc(cx, cy + 6, 13, 1.15 * Math.PI, 1.85 * Math.PI); c.stroke(); }
    else {
      const wide = eyes === 'wide', r = wide ? 20 : 17;
      circ(c, cx, cy, r); fillWith(c, '#fffaf2');
      const pr_ = wide ? 6.5 : 9.5;
      circ(c, cx + look * 5, cy + lookY * 4 + 1, pr_); fillWith(c, P.ink);
      circ(c, cx + look * 5 - 3, cy + lookY * 4 - 3, 2.8); fillWith(c, '#fff');
      if (eyes === 'half') { c.fillStyle = P.skin; c.fillRect(cx - r - 1, cy - r - 2, r * 2 + 2, r + 1); c.strokeStyle = P.ink; c.lineWidth = 4; c.beginPath(); c.moveTo(cx - r, cy - 1); c.lineTo(cx + r, cy - 1); c.stroke(); }
    }
    if (of.glasses) { c.strokeStyle = P.glass; c.lineWidth = 6; circ(c, sd * 33 + ex * .7, ey, 27); c.stroke(); }
  }
  if (of.glasses) { c.strokeStyle = P.glass; c.lineWidth = 6; c.beginPath(); c.moveTo(-8 + ex * .7, ey - 4); c.quadraticCurveTo(ex * .7, ey - 10, 8 + ex * .7, ey - 4); c.stroke(); }
  // brows
  const brow = o.brow || 'neutral';
  const bA = brow === 'worry' ? .32 : brow === 'angry' ? -.32 : brow === 'up' ? .12 : 0, bY = brow === 'up' ? -10 : brow === 'worry' ? -2 : 0;
  c.strokeStyle = P.hair; c.lineWidth = 7; c.lineCap = 'round';
  for (const sd of [-1, 1]) { c.save(); c.translate(sd * 34 + ex * .8, ey - 40 + bY); c.rotate(sd * bA); c.beginPath(); c.moveTo(-14, 0); c.lineTo(14, 0); c.stroke(); c.restore(); }
  // blush
  const bl = o.blush ?? .45; c.globalAlpha = bl; ell(c, -50 + ex * .6, ey + 32, 15, 9); fillWith(c, '#ff8a8a'); ell(c, 50 + ex * .6, ey + 32, 15, 9); fillWith(c, '#ff8a8a'); c.globalAlpha = 1;
  // mouth
  const mx = ex * .8, my = hy + 52, m = o.mouth || 'smile';
  c.strokeStyle = P.ink; c.lineWidth = 5.5; c.lineCap = 'round';
  if (m === 'smile') { c.beginPath(); c.arc(mx, my - 8, 14, .2 * Math.PI, .8 * Math.PI); c.stroke(); }
  else if (m === 'grin') { c.beginPath(); c.arc(mx, my - 10, 18, 0, Math.PI); c.closePath(); fillWith(c, P.ink); c.save(); c.clip(); ell(c, mx, my + 6, 10, 6); fillWith(c, '#ff7f8f'); c.restore(); }
  else if (m === 'o') { const r = 9 + (o.mouthOpen || 0) * 6; ell(c, mx, my, r * .8, r); fillWith(c, P.ink); ell(c, mx, my + r * .45, r * .5, r * .3); fillWith(c, '#ff7f8f'); }
  else if (m === 'flat') { c.beginPath(); c.moveTo(mx - 12, my); c.lineTo(mx + 12, my); c.stroke(); }
  else if (m === 'sad') { c.beginPath(); c.arc(mx, my + 12, 13, 1.2 * Math.PI, 1.8 * Math.PI); c.stroke(); }
  else if (m === 'wobble') { c.beginPath(); for (let i = 0; i <= 8; i++) { const xx = mx - 16 + i * 4, yy = my + (i % 2 ? -4 : 3) + Math.sin(t * 30) * 1; i ? c.lineTo(xx, yy) : c.moveTo(xx, yy); } c.stroke(); }
  // sweat
  if (o.sweat) { const k = o.sweat, sp = ((t * .9) % 1); c.globalAlpha = k * (1 - sp * .7);
    const sx = 84, sy = hy - 40 + sp * 40; c.beginPath(); c.moveTo(sx, sy - 18); c.quadraticCurveTo(sx + 12, sy, sx, sy + 8); c.quadraticCurveTo(sx - 12, sy, sx, sy - 18); fillWith(c, P.sky); c.globalAlpha = 1; }
  c.restore();
  if (!o.armRBehind) drawArm(aR);
  if (o.phone) { const [hx, hy2] = [aR[4], aR[5]]; c.save(); c.translate(hx - 6, hy2 - 30); c.rotate(-.15); rr(c, -24, -42, 48, 84, 10); fillWith(c, '#1e1838'); rr(c, -19, -36, 38, 70, 6); fillWith(c, o.phoneGlow ? '#bfe9ff' : '#3a3470'); c.restore(); hand(c, hx, hy2); }
  if (o.prop) o.prop(c, aL, aR);
  c.restore();
}
// emote marks above a point
function emote(c, kind, x, y, s, t, t0) {
  const k = pop(t, t0, .3); if (k <= 0) return;
  c.save(); c.translate(x, y); c.scale(s * k, s * k);
  if (kind === '!') { rr(c, -9, -70, 18, 50, 9); fillWith(c, P.coral); circ(c, 0, -6, 10); fillWith(c, P.coral); }
  if (kind === '?') { c.strokeStyle = P.lav; c.lineWidth = 14; c.lineCap = 'round'; c.beginPath(); c.arc(0, -52, 20, Math.PI * 1.05, Math.PI * 2.35); c.lineTo(0, -22); c.stroke(); circ(c, 0, -2, 8); fillWith(c, P.lav); }
  if (kind === 'spark') { c.strokeStyle = P.gold; c.lineWidth = 8; c.lineCap = 'round'; for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + (i - 1) * .7; c.beginPath(); c.moveTo(Math.cos(a) * 30, Math.sin(a) * 30 - 10); c.lineTo(Math.cos(a) * 60, Math.sin(a) * 60 - 10); c.stroke(); } }
  c.restore();
}

// ---------- the fear: a spiky shadow creature ----------
function spikyPath(c, x, y, r, n, t, amp = .22, seed = 0) {
  c.beginPath();
  for (let i = 0; i <= n * 2; i++) {
    const a = i / (n * 2) * TAU + seed, out = i % 2 === 0;
    const rr_ = r * (out ? 1 + amp * (.8 + .4 * Math.sin(t * 3 + i)) : 1 - amp * .35);
    const px = x + Math.cos(a) * rr_, py = y + Math.sin(a) * rr_;
    i ? c.lineTo(px, py) : c.moveTo(px, py);
  }
  c.closePath();
}
function spikyPoints(x, y, r, n, amp = .22, seed = 0) { const pts = []; for (let i = 0; i <= n * 2; i++) { const a = i / (n * 2) * TAU + seed, out = i % 2 === 0; const rr_ = r * (out ? 1 + amp : 1 - amp * .35); pts.push([x + Math.cos(a) * rr_, y + Math.sin(a) * rr_]); } return pts; }
function monster(c, x, y, r, t, o = {}) {
  const a = o.alpha ?? 1; if (a <= 0) return;
  c.save(); c.globalAlpha = a;
  const br = 1 + Math.sin(t * 2.2) * .03;
  if (o.dashed) {
    spikyPath(c, x, y, r * br, o.n || 13, t, .2, o.seed || 0);
    c.save(); c.clip(); c.globalAlpha = a * .3; c.fillStyle = o.col || P.sky; for (let yy = y - r * 1.4; yy < y + r * 1.4; yy += 12) c.fillRect(x - r * 1.4, yy + (t * 30 % 12), r * 2.8, 4); c.restore();
    c.setLineDash([18, 12]); c.lineDashOffset = -t * 40; c.strokeStyle = o.col || P.sky; c.lineWidth = 6; c.stroke(); c.setLineDash([]);
  } else {
    c.save(); c.translate(10, 8); spikyPath(c, x, y, r * br, o.n || 13, t, .2, o.seed || 0); c.fillStyle = o.shade || '#0d0820'; c.fill(); c.restore();
    spikyPath(c, x, y, r * br, o.n || 13, t, .2, o.seed || 0); c.fillStyle = o.col || '#241640'; c.fill();
  }
  // face
  const ea = o.eyesA ?? 1, look = o.look || 0;
  if (ea > 0) {
    c.globalAlpha = a * ea;
    const eyeCol = o.dashed ? (o.col || P.sky) : P.coral;
    for (const sd of [-1, 1]) {
      c.save(); c.translate(x + sd * r * .3 + look * r * .06, y - r * .1); c.rotate(sd * .35);
      if (!o.dashed) glowDot(c, 0, 0, r * .3, P.coral, .35);
      ell(c, 0, 0, r * .14, r * .085 * (o.blink ? .15 : 1)); fillWith(c, eyeCol); c.restore();
    }
    const mo = o.mouth ?? .3;
    c.beginPath(); c.moveTo(x - r * .28, y + r * .28); for (let i = 1; i <= 6; i++) c.lineTo(x - r * .28 + i * r * .56 / 6, y + r * .28 + (i % 2 ? r * .1 * (1 + mo) : 0)); c.strokeStyle = eyeCol; c.lineWidth = r * .035; c.lineJoin = 'round'; c.stroke();
  }
  c.restore();
}

// ---------- props ----------
function door(c, x, y, w, h, o = {}) {
  // y = bottom. open: 0..1 swing; light: 0..1
  const t = o.t || 0, open = o.open || 0, light = o.light ?? .6, warm = o.warm || 0;
  const top = y - h;
  // frame
  const fpath = (c, ex = 0) => { c.beginPath(); c.moveTo(x - w / 2 - ex, y); c.lineTo(x - w / 2 - ex, top + w / 2); c.arc(x, top + w / 2, w / 2 + ex, Math.PI, 0); c.lineTo(x + w / 2 + ex, y); c.closePath(); };
  flat(c, c => fpath(c, 26), mix('#3b2d72', '#6a3f5a', warm), mix('#211846', '#3a2232', warm), 10, 6);
  // light behind (visible when open)
  if (open > 0 || light > 0) {
    c.save(); fpath(c, 0); c.clip();
    const lg = c.createLinearGradient(x, top, x, y); lg.addColorStop(0, '#fff6d8'); lg.addColorStop(1, '#ffc26a');
    c.fillStyle = lg; c.fillRect(x - w, top - 10, w * 2, h + 20); c.restore();
  }
  // panel (swings: shrinks toward the hinge on the left)
  const pw = w * Math.cos(open * Math.PI * .46);
  if (pw > 2) {
    c.save(); fpath(c, 0); c.clip();
    c.beginPath(); c.rect(x - w / 2, top - 5, pw, h + 10);
    const pg = c.createLinearGradient(x - w / 2, 0, x - w / 2 + pw, 0); pg.addColorStop(0, mix('#5b46a8', '#a0606a', warm)); pg.addColorStop(1, mix('#4a3890', '#80485a', warm));
    c.fillStyle = pg; c.fill();
    // panel insets
    c.globalAlpha = .5; const s = pw / w;
    rr(c, x - w / 2 + w * .14 * s, top + w * .32, w * .72 * s, h * .3, 16); fillWith(c, mix('#3f2f80', '#6a3a4a', warm));
    rr(c, x - w / 2 + w * .14 * s, top + h * .55, w * .72 * s, h * .33, 16); fillWith(c, mix('#3f2f80', '#6a3a4a', warm)); c.globalAlpha = 1;
    // handle + keyhole
    const kx = x - w / 2 + pw * .82, ky = top + h * .55;
    circ(c, kx, ky - 30, 15); fillWith(c, P.gold); circ(c, kx - 3, ky - 33, 5); fillWith(c, '#fff1b8');
    c.beginPath(); c.arc(kx, ky + 22, 10, 0, TAU); c.moveTo(kx - 6, ky + 26); c.lineTo(kx - 10, ky + 52); c.lineTo(kx + 10, ky + 52); c.lineTo(kx + 6, ky + 26); c.closePath();
    c.fillStyle = light > 0 ? '#ffe7a8' : '#140d2c'; c.fill();
    if (light > 0) { c.globalCompositeOperation = 'lighter'; glowDot(c, kx, ky + 34, 60, '#ffcf70', light * .7); c.globalCompositeOperation = 'source-over'; }
    c.restore();
  }
  // light leaking from the gaps
  if (light > 0) {
    c.save(); c.globalCompositeOperation = 'lighter';
    const fl = light * (.85 + .15 * Math.sin(t * 13) * Math.sin(t * 7.3));
    c.strokeStyle = rgba('#ffd27a', .9 * fl); c.lineWidth = 6; fpath(c, 1); c.stroke();
    c.filter = 'blur(14px)'; c.strokeStyle = rgba('#ffb84a', .55 * fl); c.lineWidth = 26; fpath(c, 4); c.stroke(); c.filter = 'none';
    // spill on the floor
    const sg = c.createRadialGradient(x, y, 0, x, y, w * 1.4 + open * w * 2); sg.addColorStop(0, rgba('#ffc46a', .5 * fl + open * .4)); sg.addColorStop(1, 'rgba(255,190,100,0)');
    c.fillStyle = sg; c.save(); c.translate(x, y); c.scale(1, .22); c.beginPath(); c.arc(0, 0, w * 1.4 + open * w * 2, 0, TAU); c.restore(); c.fill();
    c.restore();
  }
  return { keyhole: [x - w / 2 + w * .82, top + h * .55 + 34] };
}
function platform(c, x, y, rx, ry, o = {}) {
  const warm = o.warm || 0, glow = o.glow ?? 0;
  ell(c, x, y + ry * .55, rx, ry * 1.05); fillWith(c, mix('#1e1745', '#3a2236', warm));
  ell(c, x, y, rx, ry); fillWith(c, mix('#3d2f86', '#8a4f5e', warm));
  ell(c, x, y - ry * .08, rx * .94, ry * .82); fillWith(c, mix('#4a3a9c', '#a0606a', warm));
  if (glow > 0) { c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = rgba(o.glowCol || P.lav, .5 * glow); c.lineWidth = 5; ell(c, x, y - ry * .08, rx * .7, ry * .58); c.stroke(); c.filter = 'blur(10px)'; c.lineWidth = 18; c.stroke(); c.filter = 'none'; c.restore(); }
}
function card(c, x, y, w, h, o = {}) {
  c.save(); c.globalAlpha *= o.alpha ?? 1;
  c.shadowColor = 'rgba(5,2,20,.5)'; c.shadowBlur = 40; c.shadowOffsetY = 14;
  rr(c, x - w / 2, y - h / 2, w, h, o.r ?? 26); fillWith(c, o.fill || P.card); c.shadowColor = 'transparent';
  if (o.border !== false) { c.strokeStyle = o.border || P.cardB; c.lineWidth = 3; c.stroke(); }
  c.restore();
}
function bar(c, x, y, w, h, p, col, o = {}) {
  rr(c, x, y - h / 2, w, h, h / 2); fillWith(c, o.bg || 'rgba(255,255,255,.08)');
  if (p > 0) { rr(c, x, y - h / 2, Math.max(h, w * p), h, h / 2); fillWith(c, col); c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .35; c.filter = 'blur(8px)'; c.fill(); c.restore(); }
}
function spotlight(c, x, topY, botY, wTop, wBot, a, col = '#e9e2ff') {
  if (a <= 0) return;
  c.save(); c.globalCompositeOperation = 'lighter';
  const g = c.createLinearGradient(0, topY, 0, botY); g.addColorStop(0, rgba(col, .0)); g.addColorStop(.25, rgba(col, .18 * a)); g.addColorStop(1, rgba(col, .32 * a));
  c.fillStyle = g; c.beginPath(); c.moveTo(x - wTop / 2, topY); c.lineTo(x + wTop / 2, topY); c.lineTo(x + wBot / 2, botY); c.lineTo(x - wBot / 2, botY); c.closePath(); c.fill();
  c.save(); c.translate(x, botY); c.scale(1, .2); glowDot(c, 0, 0, wBot * .62, col, .5 * a); c.restore();
  c.restore();
}
function eyePair(c, x, y, s, t, o = {}) {
  const open = o.open ?? 1; if (open <= 0) return;
  for (const sd of [-1, 1]) {
    const ex = x + sd * s * 1.25;
    ell(c, ex, y, s, s * .62 * open); fillWith(c, o.white || '#f4eefc');
    if (open > .25) { circ(c, ex + (o.look || 0) * s * .35, y + (o.lookY || 0) * s * .2, s * .38 * Math.min(1, open * 1.3)); fillWith(c, P.ink); }
    if (o.lid) { c.fillStyle = o.lidCol || '#120d27'; c.fillRect(ex - s - 1, y - s * .7, s * 2 + 2, s * .7 * o.lid); }
  }
}
// projector (also reused inside the head)
function projector(c, x, y, s, t, o = {}) {
  c.save(); c.translate(x, y); c.scale(s, s);
  const spin = o.spin ?? t * 4;
  for (const [rx, ry] of [[-38, -62], [34, -70]]) {
    flat(c, c => circ(c, rx, ry, 34), '#5c4aa8', '#2d2264', 4, 4);
    c.save(); c.translate(rx, ry); c.rotate(spin); c.fillStyle = '#2d2264'; for (let i = 0; i < 5; i++) { c.rotate(TAU / 5); circ(c, 0, -18, 7); c.fill(); } c.restore();
    circ(c, rx, ry, 6); fillWith(c, P.gold);
  }
  flat(c, c => rr(c, -70, -32, 140, 76, 18), '#7b64d6', '#45358f', 6, 6);
  flat(c, c => rr(c, 62, -12, 40, 38, 8), '#45358f', '#2d2264', 3, 3);
  circ(c, 104, 7, 16); fillWith(c, o.on ? '#fff3c4' : '#2d2264');
  if (o.on) { c.globalCompositeOperation = 'lighter'; glowDot(c, 104, 7, 60, '#ffe39a', .8 * o.on); c.globalCompositeOperation = 'source-over'; }
  rr(c, -40, 44, 16, 50, 6); fillWith(c, '#2d2264'); rr(c, 24, 44, 16, 50, 6); fillWith(c, '#2d2264');
  c.restore();
  return [x + 104 * s, y + 7 * s];
}
function beam(c, x0, y0, x1, y1, w0, w1, a, col = '#fff0c8') {
  if (a <= 0) return;
  c.save(); c.globalCompositeOperation = 'lighter';
  const ang = Math.atan2(y1 - y0, x1 - x0), L = Math.hypot(x1 - x0, y1 - y0);
  c.translate(x0, y0); c.rotate(ang);
  const g = c.createLinearGradient(0, 0, L, 0); g.addColorStop(0, rgba(col, .45 * a)); g.addColorStop(1, rgba(col, .08 * a));
  c.fillStyle = g; c.beginPath(); c.moveTo(0, -w0 / 2); c.lineTo(L, -w1 / 2); c.lineTo(L, w1 / 2); c.lineTo(0, w0 / 2); c.closePath(); c.fill();
  c.restore();
}
function lion(c, x, y, s, t, a, col = P.sky) {
  if (a <= 0) return;
  c.save(); c.translate(x, y); c.scale(s, s); c.globalAlpha = a;
  const flick = .75 + .25 * Math.sin(t * 40) * Math.sin(t * 17);
  c.globalAlpha = a * flick;
  c.setLineDash([16, 10]); c.lineDashOffset = -t * 50; c.strokeStyle = col; c.lineWidth = 6; c.lineJoin = 'round'; c.lineCap = 'round';
  // body
  ell(c, 40, 0, 150, 70); c.stroke();
  // legs
  for (const lx of [-60, -20, 90, 130]) { c.beginPath(); c.moveTo(lx, 50); c.lineTo(lx + 4, 130); c.stroke(); }
  // tail
  c.beginPath(); c.moveTo(185, -10); c.quadraticCurveTo(260, -40, 250, -100); c.stroke();
  // mane + head
  spikyPath(c, -120, -40, 92, 12, t, .2); c.stroke();
  circ(c, -128, -36, 56); c.stroke();
  c.setLineDash([]);
  // scan fill
  c.save(); spikyPath(c, -120, -40, 92, 12, t, .2); c.clip(); c.globalAlpha = a * .22; c.fillStyle = col; for (let yy = -150; yy < 70; yy += 12) c.fillRect(-230, yy + (t * 30 % 12), 220, 4); c.restore();
  c.globalAlpha = a * flick; c.fillStyle = col;
  ell(c, -150, -46, 9, 6); c.fill(); ell(c, -106, -46, 9, 6); c.fill();
  c.restore();
}
function grassBlade(c, x, y, h, bend, w, col) {
  c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x - w * .3 + bend * .5, y - h * .55, x + bend, y - h); c.quadraticCurveTo(x + w * .3 + bend * .5, y - h * .55, x + w, y); c.closePath(); c.fillStyle = col; c.fill();
}

// ---------- time-video props ----------
function icon(c, k, x, y, s, t = 0) {
  c.save(); c.translate(x, y); c.scale(s, s); c.lineCap = 'round'; c.lineJoin = 'round';
  if (k === 'sun') { c.save(); c.rotate(t * .5); c.strokeStyle = P.gold; c.lineWidth = 7; for (let i = 0; i < 8; i++) { c.rotate(TAU / 8); c.beginPath(); c.moveTo(0, -30); c.lineTo(0, -42); c.stroke(); } c.restore(); circ(c, 0, 0, 22); fillWith(c, P.gold); }
  if (k === 'wave') { c.strokeStyle = P.sky; c.lineWidth = 8; for (let j = 0; j < 2; j++) { c.beginPath(); for (let i = 0; i <= 20; i++) { const xx = -36 + i * 3.6, yy = j * 22 - 8 + Math.sin(i * .6 + t * 4) * 7; i ? c.lineTo(xx, yy) : c.moveTo(xx, yy); } c.stroke(); } }
  if (k === 'ice') { rr(c, -14, -36, 28, 50, 14); fillWith(c, P.coral); rr(c, -14, -36, 28, 18, 10); fillWith(c, '#ffb3c0'); rr(c, -4, 12, 8, 26, 4); fillWith(c, '#e8c590'); }
  if (k === 'ball') { circ(c, 0, 0, 30); fillWith(c, '#fff4e4'); c.save(); circ(c, 0, 0, 30); c.clip(); c.fillStyle = P.coral; c.fillRect(-30, -30, 20, 60); c.fillStyle = P.sky; c.fillRect(10, -30, 20, 60); c.restore(); }
  if (k === 'star') { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 14 : 34; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); fillWith(c, P.gold); }
  if (k === 'splash') { c.fillStyle = P.sky; for (let i = 0; i < 5; i++) { const a = -Math.PI * (.15 + i * .175); ell(c, Math.cos(a) * 26, Math.sin(a) * 26 + 10, 6, 13, a + Math.PI / 2); c.fill(); } ell(c, 0, 18, 34, 9); fillWith(c, '#4aa3d8'); }
  if (k === 'shell') { c.beginPath(); c.moveTo(0, 26); c.lineTo(-30, -6); c.quadraticCurveTo(0, -40, 30, -6); c.closePath(); fillWith(c, '#ffb38a'); c.strokeStyle = '#d97a5a'; c.lineWidth = 4; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(0, 24); c.lineTo(i * 12, -18 + Math.abs(i) * 5); c.stroke(); } }
  if (k === 'kite') { c.beginPath(); c.moveTo(0, -36); c.lineTo(24, 0); c.lineTo(0, 30); c.lineTo(-24, 0); c.closePath(); fillWith(c, P.mint); c.strokeStyle = P.coral; c.lineWidth = 4; c.beginPath(); c.moveTo(0, 30); c.quadraticCurveTo(10, 44, -4, 56); c.stroke(); }
  if (k === 'coffee') { rr(c, -22, -20, 40, 44, 8); fillWith(c, '#e9e2f5'); c.strokeStyle = '#e9e2f5'; c.lineWidth = 7; c.beginPath(); c.arc(22, 0, 11, -1.3, 1.3); c.stroke(); ell(c, -2, -20, 20, 5); fillWith(c, '#6a4a3a'); }
  if (k === 'laptop') { rr(c, -32, -28, 64, 40, 6); fillWith(c, '#9a94b8'); rr(c, -27, -23, 54, 30, 4); fillWith(c, '#3a3470'); rr(c, -40, 12, 80, 9, 4); fillWith(c, '#c7c1dc'); }
  if (k === 'bus') { rr(c, -36, -24, 72, 46, 10); fillWith(c, '#9a94b8'); c.fillStyle = '#3a3470'; c.fillRect(-28, -16, 22, 16); c.fillRect(-2, -16, 22, 16); circ(c, -20, 24, 8); fillWith(c, '#2a2350'); circ(c, 20, 24, 8); fillWith(c, '#2a2350'); }
  if (k === 'bed') { rr(c, -36, -4, 72, 22, 6); fillWith(c, '#9a94b8'); rr(c, -36, -18, 26, 16, 6); fillWith(c, '#e9e2f5'); c.fillStyle = '#6a648a'; c.fillRect(-36, 18, 6, 12); c.fillRect(30, 18, 6, 12); }
  if (k === 'snow') { c.strokeStyle = '#e9f4ff'; c.lineWidth = 6; for (let i = 0; i < 3; i++) { c.rotate(Math.PI / 3); c.beginPath(); c.moveTo(0, -30); c.lineTo(0, 30); c.stroke(); } }
  c.restore();
}
function polaroid(c, x, y, s, rot, k, t, o = {}) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.globalAlpha *= o.alpha ?? 1;
  c.shadowColor = 'rgba(5,2,20,.45)'; c.shadowBlur = 24; c.shadowOffsetY = 10;
  rr(c, -70, -82, 140, 164, 8); fillWith(c, o.gray ? '#cfcadb' : '#fbf6ec'); c.shadowColor = 'transparent';
  rr(c, -58, -70, 116, 112, 4); fillWith(c, o.gray ? '#8f89a6' : (o.bg || '#2a2a5e'));
  const dev = o.develop ?? 1; if (dev > 0) { c.save(); c.globalAlpha *= dev; c.beginPath(); c.rect(-58, -70, 116, 112); c.clip(); if (!o.gray && o.sky) { const g = c.createLinearGradient(0, -70, 0, 42); g.addColorStop(0, o.sky[0]); g.addColorStop(1, o.sky[1]); c.fillStyle = g; c.fillRect(-58, -70, 116, 112); } icon(c, k, 0, -14, 1.2, t); c.restore(); }
  if (o.flash) { c.globalCompositeOperation = 'lighter'; rr(c, -70, -82, 140, 164, 8); c.fillStyle = `rgba(255,255,255,${o.flash})`; c.fill(); }
  c.restore();
}
