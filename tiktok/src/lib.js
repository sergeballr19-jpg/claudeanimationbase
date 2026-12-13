// lib.js: math, easing and the drawing kit (cosmos, islands, characters, the cosmic narrator, props).
// Flat 2D vector look: solid fills, one-sided rim light, soft glows, nebula backgrounds.
const W = 1080, H = 1920;
const TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const E = {
  inOut: k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2,
  out: k => 1 - Math.pow(1 - k, 3),
  in: k => k * k * k,
  back: k => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); },
  elastic: k => k === 0 || k === 1 ? k : Math.pow(2, -10 * k) * Math.sin((k * 10 - .75) * TAU / 3) + 1,
  outQuint: k => 1 - Math.pow(1 - k, 5),
};
// deterministic hash / noise
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const rng = seed => { let s = seed >>> 0 || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; };
const noise = x => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(hash(i), hash(i + 1), u) * 2 - 1; };
const wob = (t, seed, amp = 1, speed = 1) => noise(t * speed + seed * 17.3) * amp;

const C = {
  bg0: '#07051a', bg1: '#140c34', bg2: '#22104a',
  du: '#d81f6c', duDark: '#9c0f4c', duRim: '#ffae4a', duHi: '#f2589a',
  sie: '#22b8b0', sieDark: '#137a7a', sieRim: '#fff09a', sieHi: '#5fe0d6',
  being: '#3a1886', beingDark: '#22104f', beingRim: '#ff5136',
  rock: '#3b1a7a', rockTop: '#5a2aa8', rockRim: '#ff3d5e',
  gold: '#ffd23f', mint: '#7cf2c8', pink: '#ff7eb6', red: '#ff3344', cream: '#fff5e4', ink: '#0d0824',
};

// ---------- primitives ----------
function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function circle(ctx, x, y, r, fill) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); if (fill) { ctx.fillStyle = fill; ctx.fill(); } }
function glow(ctx, x, y, r, color, a = 1) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save(); ctx.globalAlpha *= a; ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, 2 * r, 2 * r); ctx.restore();
}
function heartPath(ctx, x, y, s) {
  ctx.beginPath(); ctx.moveTo(x, y + s * .35);
  ctx.bezierCurveTo(x - s * 1.1, y - s * .35, x - s * .55, y - s * 1.05, x, y - s * .5);
  ctx.bezierCurveTo(x + s * .55, y - s * 1.05, x + s * 1.1, y - s * .35, x, y + s * .35); ctx.closePath();
}
function heart(ctx, x, y, s, col = C.pink, rim = '#fff') {
  ctx.save(); heartPath(ctx, x, y + s * .25, s); ctx.fillStyle = col; ctx.fill();
  ctx.lineWidth = s * .09; ctx.strokeStyle = rim; ctx.globalAlpha *= .9; ctx.stroke();
  ctx.globalAlpha = .45; circle(ctx, x - s * .38, y - s * .3, s * .14, '#fff'); ctx.restore();
}
function text(ctx, str, x, y, size, color, { weight = 900, align = 'center', family = 'Inter Display', base = 'middle', stroke, sw = 0 } = {}) {
  ctx.font = `${weight} ${size}px '${family}'`; ctx.textAlign = align; ctx.textBaseline = base;
  if (stroke) { ctx.lineJoin = 'round'; ctx.lineWidth = sw; ctx.strokeStyle = stroke; ctx.strokeText(str, x, y); }
  ctx.fillStyle = color; ctx.fillText(str, x, y);
}

// ---------- cosmos background ----------
const STARS = (() => { const r = rng(7); return Array.from({ length: 260 }, () => ({ x: r() * W, y: r() * H, s: r() * 2.6 + .6, p: r() * TAU, d: r() * .6 + .2 })); })();
function cosmos(ctx, t, o = {}) {
  const { hue = 0, nebula = 1, drift = 0, tint } = o;
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, C.bg0); g.addColorStop(.55, C.bg1); g.addColorStop(1, C.bg2);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // nebula clouds
  const neb = [[.2, .25, 620, '#1d8f88'], [.85, .62, 700, '#b36a14'], [.35, .85, 560, '#8a1a7a'], [.8, .1, 500, '#3b2cc0']];
  neb.forEach(([nx, ny, r, c], i) => glow(ctx, nx * W + wob(t * .1, i, 60), ny * H + wob(t * .1, i + 9, 60) + drift * (i + 1) * .3, r, c, .38 * nebula));
  // stars
  for (const s of STARS) {
    const tw = .55 + .45 * Math.sin(t * 2.2 * s.d + s.p);
    const y = (s.y + drift * s.d) % H;
    ctx.globalAlpha = tw; circle(ctx, s.x, y < 0 ? y + H : y, s.s, s.s > 2.6 ? '#ffe9a8' : '#cfc6ff');
    if (s.s > 3) { ctx.globalAlpha = tw * .5; ctx.fillStyle = '#fff'; ctx.fillRect(s.x - s.s * 2.5, y - .6, s.s * 5, 1.2); ctx.fillRect(s.x - .6, y - s.s * 2.5, 1.2, s.s * 5); }
  }
  ctx.globalAlpha = 1;
  if (tint) { ctx.fillStyle = tint; ctx.fillRect(0, 0, W, H); }
}
function planet(ctx, x, y, r, t, col = '#f4a62a', ring = '#ffcf6b') {
  ctx.save(); ctx.translate(x, y); ctx.rotate(-.35);
  ctx.lineWidth = r * .16; ctx.strokeStyle = ring;
  ctx.beginPath(); ctx.ellipse(0, 0, r * 1.9, r * .5, 0, Math.PI, TAU); ctx.stroke();
  circle(ctx, 0, 0, r, col);
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.clip();
  ctx.fillStyle = 'rgba(255,255,255,.18)'; [-.45, 0, .4].forEach(k => ctx.fillRect(-r, k * r, 2 * r, r * .16));
  ctx.fillStyle = 'rgba(80,20,60,.28)'; ctx.beginPath(); ctx.arc(r * .35, r * .3, r * 1.05, 0, TAU); ctx.fill(); ctx.restore();
  ctx.beginPath(); ctx.ellipse(0, 0, r * 1.9, r * .5, 0, 0, Math.PI); ctx.stroke();
  ctx.restore();
}
// floating rock island: top surface centered on (x,y), width w
function island(ctx, x, y, w, seed = 1, o = {}) {
  const { depth = .55, rim = C.rockRim, glowCol } = o, h = w * depth, r = rng(seed);
  ctx.save(); ctx.translate(x, y);
  if (glowCol) glow(ctx, 0, 0, w * .9, glowCol, .5);
  // underside
  ctx.beginPath(); ctx.moveTo(-w / 2, 0);
  const n = 7; for (let i = 1; i < n; i++) { const k = i / n; const px = lerp(-w / 2, w / 2, k); const py = h * Math.sin(k * Math.PI) * (.6 + r() * .5); ctx.lineTo(px, py); }
  ctx.lineTo(w / 2, 0); ctx.closePath();
  const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, C.rock); g.addColorStop(1, '#1b0b3d');
  ctx.fillStyle = g; ctx.fill();
  // speckles
  for (let i = 0; i < 9; i++) { ctx.globalAlpha = .5; circle(ctx, (r() - .5) * w * .7, r() * h * .5 + 10, r() * 4 + 2, ['#ff8a3d', '#c48bff', '#ffd23f'][i % 3]); }
  ctx.globalAlpha = 1;
  // top
  ctx.beginPath(); ctx.ellipse(0, 0, w / 2, w * .085, 0, 0, TAU); ctx.fillStyle = C.rockTop; ctx.fill();
  ctx.lineWidth = 7; ctx.strokeStyle = rim; ctx.beginPath(); ctx.ellipse(0, 0, w / 2, w * .085, 0, Math.PI * .02, Math.PI * .98); ctx.stroke();
  ctx.restore();
}
function smallRocks(ctx, t, list) {
  list.forEach(([x, y, w, s], i) => island(ctx, x + wob(t * .3, i, 10), y + Math.sin(t * .8 + i) * 12, w, s, { depth: .4 }));
}

// ---------- character ----------
// pose angles: 0 = pointing down, +PI/2 = pointing right (screen), PI = up.
const dir = a => [Math.sin(a), Math.cos(a)];
const POSE = {
  idle: { lean: 0, armL: [-.12, .05], armR: [.12, -.05], legL: [-.08, 0], legR: [.08, 0] },
  shrug: { lean: 0, armL: [-.9, .9], armR: [.9, -.9], legL: [-.1, 0], legR: [.1, 0] },
  cross: { lean: 0, armL: [-.25, 2.1], armR: [.25, -2.1], legL: [-.1, 0], legR: [.1, 0] },
  headHands: { lean: 0, armL: [-2.5, -1.7], armR: [2.5, 1.7], legL: [-.12, 0], legR: [.12, 0] },
  reachR: { lean: .06, armL: [-.2, 0], armR: [1.45, .05], legL: [-.1, 0], legR: [.12, 0] },
  reachL: { lean: -.06, armL: [-1.45, -.05], armR: [.2, 0], legL: [-.12, 0], legR: [.1, 0] },
  pushR: { lean: .12, armL: [-.3, .2], armR: [1.55, .0], legL: [-.3, .1], legR: [.2, 0] },
  armsUp: { lean: 0, armL: [-2.6, .2], armR: [2.6, -.2], legL: [-.15, 0], legR: [.15, 0] },
  hugR: { lean: .1, armL: [-.5, 1.8], armR: [1.2, 1.1], legL: [-.08, 0], legR: [.1, 0] },
  hugL: { lean: -.1, armL: [-1.2, -1.1], armR: [.5, -1.8], legL: [-.1, 0], legR: [.08, 0] },
  phone: { lean: 0, armL: [-.4, 2.2], armR: [.4, -2.2], legL: [-.08, 0], legR: [.08, 0] },
  sit: { lean: 0, armL: [-.15, .1], armR: [.15, -.1], legL: [-1.5, -1.5], legR: [-1.3, -1.6] },
  step: { lean: -.08, armL: [-.5, .3], armR: [.4, -.3], legL: [-.35, .1], legR: [.25, .05] },
  hold: { lean: 0, armL: [-.6, 1.3], armR: [.6, -1.3], legL: [-.1, 0], legR: [.1, 0] },
  yawn: { lean: -.04, armL: [-2.7, -.6], armR: [.5, -1.9], legL: [-.08, 0], legR: [.08, 0] },
};
function mixPose(a, b, k) {
  const o = {}; for (const key of Object.keys(a)) o[key] = Array.isArray(a[key]) ? a[key].map((v, i) => lerp(v, b[key][i], k)) : lerp(a[key], b[key], k); return o;
}
// figure: feet at (x,y). s = scale (1 ≈ 560px tall). o: pose, col, look, blink, brow, mouth, flip, extras
function figure(ctx, x, y, s, o = {}) {
  const col = o.col || { body: C.du, dark: C.duDark, rim: C.duRim, hi: C.duHi };
  const p = o.pose || POSE.idle, t = o.t || 0;
  const breathe = Math.sin(t * 2.4 + (o.seed || 0)) * 4;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.flip ? -1 : 1), s);
  const legLen = 125, armLen = 112, lw = 46;
  const hipY = -260, shY = -470 + breathe;
  ctx.rotate(p.lean || 0);
  const limb = (ox, oy, [a1, a2], len, color, w) => {
    const [dx1, dy1] = dir(a1), [dx2, dy2] = dir(a1 + a2);
    const ex = ox + dx1 * len, ey = oy + dy1 * len, hx = ex + dx2 * len, hy = ey + dy2 * len;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const path = () => { ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ex, ey); ctx.lineTo(hx, hy); };
    path(); ctx.lineWidth = w; ctx.strokeStyle = col.rim; ctx.stroke();
    ctx.save(); ctx.translate(-w * .13, 0); path(); ctx.lineWidth = w * .82; ctx.strokeStyle = color; ctx.stroke(); ctx.restore();
    return [hx, hy];
  };
  // back limbs darker
  limb(-26, hipY, p.legL, legLen, col.dark, lw);
  const handL = limb(-62, shY + 30, p.armL, armLen, col.dark, lw * .86);
  // torso
  ctx.fillStyle = col.rim; rr(ctx, -78, shY - 10, 156, hipY - shY + 50, 46); ctx.fill();
  ctx.fillStyle = col.body; rr(ctx, -84, shY - 10, 150, hipY - shY + 46, 44); ctx.fill();
  ctx.fillStyle = col.hi; ctx.globalAlpha = .35; rr(ctx, -66, shY + 6, 34, 120, 17); ctx.fill(); ctx.globalAlpha = 1;
  limb(26, hipY, p.legR, legLen, col.body, lw);
  // head
  const hx = (o.headX || 0), hy = shY - 108, hr = 82;
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(o.tilt || 0);
  if (o.hair) { circle(ctx, -40, -58, 38, col.dark); }
  ctx.fillStyle = col.dark; ctx.fillRect(-22, 60, 44, 40);
  circle(ctx, 0, 0, hr, col.rim); circle(ctx, -9, 0, hr * .93, col.body);
  ctx.globalAlpha = .5; ctx.beginPath(); ctx.ellipse(-30, -38, 26, 16, -.6, 0, TAU); ctx.fillStyle = col.hi; ctx.fill(); ctx.globalAlpha = 1;
  face(ctx, o);
  ctx.restore();
  const handR = limb(62, shY + 30, p.armR, armLen, col.body, lw * .86);
  if (o.siren) siren(ctx, hx, hy - hr - 30, 1, o.siren);
  ctx.restore();
  // world-space hand positions (approx, ignoring lean) for props
  const m = (h) => [x + h[0] * s * (o.flip ? -1 : 1), y + h[1] * s];
  return { handL: m(handL), handR: m(handR), head: [x + hx * s * (o.flip ? -1 : 1), y + hy * s] };
}
function face(ctx, o) {
  const [lx, ly] = o.look || [0, 0], blink = o.blink || 0, brow = o.brow || 0;
  const ex = 30, ey = -8;
  for (const sx of [-1, 1]) {
    const cx = sx * ex + lx * 14 - 6, cy = ey + ly * 10;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(1, Math.max(.08, 1 - blink));
    circle(ctx, 0, 0, 19, '#fff'); circle(ctx, lx * 7, ly * 6 + 2, 9, C.ink);
    circle(ctx, lx * 7 + 3, ly * 6 - 2, 3, '#fff');
    ctx.restore();
    if (brow) { // + worried (inner up), - angry (inner down)
      ctx.save(); ctx.translate(cx, cy - 32); ctx.rotate(sx * brow * .45);
      ctx.lineCap = 'round'; ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.moveTo(-16, 0); ctx.lineTo(16, 0); ctx.stroke(); ctx.restore();
    }
  }
  const m = o.mouth || 0, mx = lx * 12 - 6, my = 40;
  ctx.fillStyle = C.ink; ctx.strokeStyle = C.ink; ctx.lineCap = 'round'; ctx.lineWidth = 7;
  if (o.smile) { ctx.beginPath(); ctx.arc(mx, my - 14, 20, .2 * Math.PI, .8 * Math.PI); ctx.stroke(); }
  else if (o.frown) { ctx.beginPath(); ctx.arc(mx, my + 14, 18, 1.2 * Math.PI, 1.8 * Math.PI); ctx.stroke(); }
  if (m > .05) { ctx.beginPath(); ctx.ellipse(mx, my, 12 + m * 6, 3 + m * 16, 0, 0, TAU); ctx.fill(); }
  else if (!o.smile && !o.frown) { ctx.beginPath(); ctx.moveTo(mx - 10, my); ctx.lineTo(mx + 10, my); ctx.stroke(); }
}
// talking mouth from word timings
function mouthFor(t, words) {
  for (const w of words) if (t >= w.s - .02 && t <= w.e + .02) return .35 + .65 * Math.abs(Math.sin((t - w.s) * 22));
  return 0;
}
function siren(ctx, x, y, s, on) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (on > 0) { // rotating beams
    const a = (typeof on === 'number' ? on : 0) * 9;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const off of [0, Math.PI]) {
      ctx.rotate(off); const g = ctx.createLinearGradient(0, 0, 700, 0); g.addColorStop(0, 'rgba(255,60,60,.75)'); g.addColorStop(1, 'rgba(255,60,60,0)');
      ctx.save(); ctx.rotate(a); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(700, -120); ctx.lineTo(700, 120); ctx.closePath(); ctx.fill(); ctx.restore();
    }
    ctx.restore(); glow(ctx, 0, -20, 160, '#ff3344', .9);
  }
  ctx.fillStyle = '#5b5f7a'; rr(ctx, -46, 0, 92, 22, 6); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-36, 0); ctx.lineTo(-30, -48); ctx.quadraticCurveTo(0, -78, 30, -48); ctx.lineTo(36, 0); ctx.closePath();
  ctx.fillStyle = on > 0 ? '#ff4a4a' : '#a3263a'; ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.55)'; rr(ctx, -20, -50, 12, 36, 6); ctx.fill();
  ctx.restore();
}

// ---------- the cosmic narrator ("das Universum") ----------
// big nebula blob, center (x,y), radius r. mood: 'happy' | 'neutral' | 'skeptic' | 'soft' | 'sad'
const BEING_SPECK = (() => { const r = rng(42); return Array.from({ length: 70 }, () => ({ a: r() * TAU, d: Math.sqrt(r()), s: r() * 5 + 2, c: ['#ff9a3d', '#c48bff', '#ffd23f', '#7cf2c8'][Math.floor(r() * 4)] })); })();
function being(ctx, x, y, r, t, o = {}) {
  const mood = o.mood || 'happy', talk = o.talk || 0;
  ctx.save(); ctx.translate(x, y);
  glow(ctx, 0, 0, r * 1.5, '#6a2cff', .35);
  // wobbly blob outline
  const blob = (rad) => { ctx.beginPath(); for (let i = 0; i <= 64; i++) { const a = i / 64 * TAU; const rr_ = rad * (1 + .035 * Math.sin(a * 3 + t * 1.3) + .02 * Math.sin(a * 5 - t * 1.9)); const px = Math.cos(a) * rr_, py = Math.sin(a) * rr_; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.closePath(); };
  blob(r); const g = ctx.createRadialGradient(-r * .3, -r * .2, r * .1, 0, 0, r);
  g.addColorStop(0, '#5a2fc0'); g.addColorStop(.7, C.being); g.addColorStop(1, C.beingDark); ctx.fillStyle = g; ctx.fill();
  ctx.lineWidth = r * .028; const rg = ctx.createLinearGradient(-r, 0, r, r); rg.addColorStop(0, '#ff9a3d'); rg.addColorStop(1, C.beingRim); ctx.strokeStyle = rg; ctx.stroke();
  ctx.save(); blob(r); ctx.clip();
  ctx.globalAlpha = .35; [[-.4, .1, .5, '#7a4bff'], [.3, .4, .45, '#2a0e6a'], [.2, -.4, .4, '#8a5cff']].forEach(([a, b, c, col]) => { ctx.beginPath(); ctx.ellipse(a * r, b * r, c * r, c * r * .55, a, 0, TAU); ctx.fillStyle = col; ctx.fill(); });
  ctx.globalAlpha = 1;
  for (const p of BEING_SPECK) { ctx.globalAlpha = .6 + .4 * Math.sin(t * 2 + p.a * 5); circle(ctx, Math.cos(p.a) * p.d * r, Math.sin(p.a) * p.d * r, p.s * r / 600, p.c); }
  ctx.globalAlpha = 1; ctx.restore();
  // eyes
  const ey = (o.eyeY ?? .28) * r, ex = r * .22, es = r * .075, look = o.look || [0, 0];
  const blink = o.blink || 0;
  for (const sx of [-1, 1]) {
    const cx = sx * ex + look[0] * es, cy = ey + look[1] * es;
    circle(ctx, cx, cy, es * 1.25, 'rgba(10,4,30,.85)');
    ctx.strokeStyle = '#fff'; ctx.fillStyle = '#fff'; ctx.lineWidth = es * .32; ctx.lineCap = 'round';
    if (blink > .5) { ctx.beginPath(); ctx.moveTo(cx - es * .6, cy); ctx.lineTo(cx + es * .6, cy); ctx.stroke(); }
    else if (mood === 'happy') { ctx.beginPath(); ctx.arc(cx, cy + es * .3, es * .6, 1.15 * Math.PI, 1.85 * Math.PI); ctx.stroke(); }
    else if (mood === 'soft') { ctx.beginPath(); ctx.arc(cx, cy - es * .2, es * .6, .15 * Math.PI, .85 * Math.PI); ctx.stroke(); }
    else { circle(ctx, cx, cy, es * .55, '#fff');
      if (mood === 'skeptic') { ctx.fillStyle = 'rgba(10,4,30,1)'; ctx.fillRect(cx - es * 1.3, cy - es * 1.4, es * 2.6, sx < 0 ? es * 1.0 : es * .55); }
      if (mood === 'sad') { ctx.save(); ctx.strokeStyle = '#fff'; ctx.lineWidth = es * .25; ctx.beginPath(); ctx.moveTo(cx - es * .9, cy - es * 1.3 + (sx < 0 ? es * .5 : 0)); ctx.lineTo(cx + es * .9, cy - es * 1.3 + (sx > 0 ? es * .5 : 0)); ctx.stroke(); ctx.restore(); }
    }
  }
  if (talk > .05) { ctx.fillStyle = 'rgba(10,4,30,.85)'; ctx.beginPath(); ctx.ellipse(look[0] * es, ey + es * 2.3, es * .9, es * (.25 + talk * .7), 0, 0, TAU); ctx.fill(); }
  ctx.restore();
}

// ---------- props ----------
function phoneFrame(ctx, x, y, w, h) {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = '#1c1636'; rr(ctx, -w / 2 - 22, -h / 2 - 22, w + 44, h + 44, 70); ctx.fill();
  ctx.strokeStyle = '#6c5bd4'; ctx.lineWidth = 6; ctx.stroke();
  const g = ctx.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, '#2a1f57'); g.addColorStop(1, '#1a1240');
  ctx.fillStyle = g; rr(ctx, -w / 2, -h / 2, w, h, 52); ctx.fill();
  ctx.fillStyle = '#0d0824'; rr(ctx, -60, -h / 2 + 18, 120, 30, 15); ctx.fill();
  ctx.restore();
}
function bubble(ctx, x, y, w, h, col, tailRight) {
  ctx.fillStyle = col; rr(ctx, x, y, w, h, 40); ctx.fill();
  ctx.beginPath(); if (tailRight) { ctx.moveTo(x + w - 30, y + h - 10); ctx.lineTo(x + w + 18, y + h + 8); ctx.lineTo(x + w - 64, y + h - 4); }
  else { ctx.moveTo(x + 30, y + h - 10); ctx.lineTo(x - 18, y + h + 8); ctx.lineTo(x + 64, y + h - 4); } ctx.closePath(); ctx.fill();
}
function brick(ctx, x, y, w, h, shade = 0) {
  ctx.fillStyle = shade ? '#8e3a55' : '#a8475f'; rr(ctx, x, y, w, h, 8); ctx.fill();
  ctx.fillStyle = 'rgba(255,190,150,.25)'; rr(ctx, x + 6, y + 5, w - 12, 8, 4); ctx.fill();
  ctx.fillStyle = 'rgba(40,0,30,.25)'; rr(ctx, x + 4, y + h - 10, w - 8, 8, 4); ctx.fill();
}
function sparkle(ctx, x, y, s, a = 1, col = '#fff') {
  ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = col; ctx.beginPath();
  ctx.moveTo(x, y - s); ctx.quadraticCurveTo(x, y, x + s, y); ctx.quadraticCurveTo(x, y, x, y + s); ctx.quadraticCurveTo(x, y, x - s, y); ctx.quadraticCurveTo(x, y, x, y - s); ctx.fill(); ctx.restore();
}
