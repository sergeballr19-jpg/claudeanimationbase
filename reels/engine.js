// Shared engine for the 5:7 glow reels. Classic script: everything here is global for the reel's scene.js.
const W = 1080, H = 1512, CX = W / 2;
const cv = document.getElementById('c');
const scn = document.createElement('canvas'); scn.width = W; scn.height = H;
const ctx = scn.getContext('2d');
// ---------- math ----------
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const easeOut = k => 1 - Math.pow(1 - k, 3);
const easeIn = k => k * k * k;
const ease = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
const backOut = k => { const c = 1.9; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
const eo = (t, a, d = .45) => easeOut(seg(t, a, a + d));
const bo = (t, a, d = .45) => t <= a ? 0 : backOut(seg(t, a, a + d));
const hash = i => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const TAU = Math.PI * 2;
const frac = x => x - Math.floor(x);

// ---------- drawing state ----------
let SA = 1;              // scene alpha (cross-fades)
const WHITE = '255,255,255';
function col(a) { return `rgba(${WHITE},${clamp(a * SA)})`; }
function withT(x, y, s, rot, fn) { ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); if (s !== 1) ctx.scale(s, s); fn(); ctx.restore(); }

function glowOn(r, a = 1) { ctx.shadowColor = `rgba(255,255,255,${clamp(a * SA)})`; ctx.shadowBlur = r; }
function glowOff() { ctx.shadowBlur = 0; ctx.shadowColor = 'transparent'; }

// text: size px, spacing in em
function txt(s, x, y, size, o = {}) {
  const { w = 800, a = 1, sp = .22, align = 'center', glow = 0, color = null, base = 'middle' } = o;
  ctx.font = `${w} ${size}px M`;
  ctx.letterSpacing = `${size * sp}px`;
  ctx.textBaseline = base;
  // letterSpacing adds trailing space after the last glyph: compensate for centring
  let tw = ctx.measureText(s).width - size * sp;
  let xx = align === 'center' ? x - tw / 2 : align === 'right' ? x - tw : x;
  ctx.textAlign = 'left';
  ctx.fillStyle = color || col(a);
  if (glow) { glowOn(glow, a * .55); ctx.fillText(s, xx, y); glowOff(); }
  ctx.fillText(s, xx, y);
  return tw;
}
function txtW(s, size, w = 800, sp = .22) { ctx.font = `${w} ${size}px M`; ctx.letterSpacing = `${size * sp}px`; return ctx.measureText(s).width - size * sp; }

function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function strokeRR(x, y, w, h, r, lw = 4, a = 1) { rr(x, y, w, h, r); ctx.lineWidth = lw; ctx.strokeStyle = col(a); ctx.stroke(); }
function fillRR(x, y, w, h, r, a = 1, c) { rr(x, y, w, h, r); ctx.fillStyle = c || col(a); ctx.fill(); }
function line(pts, lw = 4, a = 1, cap = 'round') {
  ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
  ctx.lineWidth = lw; ctx.lineCap = cap; ctx.lineJoin = 'round'; ctx.strokeStyle = col(a); ctx.stroke();
}
function circ(x, y, r, a = 1, fill = true, lw = 4) {
  ctx.beginPath(); ctx.arc(x, y, Math.max(0, r), 0, TAU);
  if (fill) { ctx.fillStyle = col(a); ctx.fill(); } else { ctx.lineWidth = lw; ctx.strokeStyle = col(a); ctx.stroke(); }
}

// ---------- pictograms ----------
// person: (x, y) = feet centre, h = height
function person(x, y, h, a = 1, glow = 0) {
  if (a <= 0 || h <= 0) return;
  if (glow) glowOn(glow, a);
  const hr = h * .17, bw = h * .5, bt = y - h * .6;
  circ(x, y - h + hr, hr, a);
  ctx.beginPath(); ctx.roundRect(x - bw / 2, bt, bw, y - bt, [h * .22, h * .22, h * .04, h * .04]);
  ctx.fillStyle = col(a); ctx.fill();
  if (glow) { ctx.fill(); glowOff(); }
}
function crowd(x, y, n, gap, h, a, t0 = -99, t = 99) {
  for (let i = 0; i < n; i++) {
    const k = bo(t, t0 + i * .07, .4);
    person(x + (i - (n - 1) / 2) * gap, y + (1 - k) * 30, h * (.94 + .06 * hash(i + 4)), a * k);
  }
}
// calendar page, (x, y) = centre
function calendar(x, y, w, month, day, a = 1, glow = 0) {
  const h = w * 1.12, x0 = x - w / 2, y0 = y - h / 2;
  if (glow) glowOn(glow, a);
  fillRR(x0, y0, w, h, w * .08, a, `rgba(244,244,244,${clamp(a * SA)})`);
  glowOff();
  ctx.fillStyle = `rgba(10,10,10,${clamp(a * SA)})`;
  ctx.fillRect(x0, y0 + h * .22, w, w * .015);
  for (const s of [-1, 1]) { fillRR(x + s * w * .25 - w * .03, y0 - w * .06, w * .06, w * .14, w * .03, 1, `rgba(244,244,244,${clamp(a * SA)})`); }
  txt(month, x, y0 + h * .12, w * .1, { w: 800, sp: .14, color: `rgba(10,10,10,${clamp(a * SA)})` });
  txt(String(day), x, y0 + h * .61, w * .46, { w: 900, sp: 0, color: `rgba(10,10,10,${clamp(a * SA)})` });
}
function stairs(x0, y0, n, sw, sh, a = 1, lw = 5, k = 1) {
  const pts = [[x0 - 420, y0], [x0, y0]];
  for (let i = 0; i < n; i++) { pts.push([x0 + i * sw, y0 - (i + 1) * sh]); pts.push([x0 + (i + 1) * sw, y0 - (i + 1) * sh]); }
  pts.push([x0 + n * sw + 160, y0 - n * sh]);
  // partial draw by k along the polyline
  let L = 0; const segs = [];
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); segs.push(d); L += d; }
  let rem = L * k; const out = [pts[0]];
  for (let i = 1; i < pts.length && rem > 0; i++) {
    const d = segs[i - 1];
    if (rem >= d) out.push(pts[i]); else { const f = rem / d; out.push([lerp(pts[i - 1][0], pts[i][0], f), lerp(pts[i - 1][1], pts[i][1], f)]); }
    rem -= d;
  }
  line(out, lw, a, 'square');
}
function bench(x, y, w, a) {
  line([[x - w / 2, y - w * .32], [x + w / 2, y - w * .32]], 6, a);
  line([[x - w / 2 - 8, y - w * .5], [x + w / 2 + 8, y - w * .5]], 5, a);
  line([[x - w * .38, y - w * .32], [x - w * .38, y]], 5, a);
  line([[x + w * .38, y - w * .32], [x + w * .38, y]], 5, a);
}
function check(x, y, s, a = 1, k = 1, lw = 4) {
  const p = [[x - s * .5, y], [x - s * .15, y + s * .35], [x + s * .55, y - s * .4]];
  const L1 = Math.hypot(p[1][0] - p[0][0], p[1][1] - p[0][1]), L2 = Math.hypot(p[2][0] - p[1][0], p[2][1] - p[1][1]);
  const d = k * (L1 + L2);
  if (d <= 0) return;
  if (d <= L1) line([p[0], [lerp(p[0][0], p[1][0], d / L1), lerp(p[0][1], p[1][1], d / L1)]], lw, a);
  else line([p[0], p[1], [lerp(p[1][0], p[2][0], (d - L1) / L2), lerp(p[1][1], p[2][1], (d - L1) / L2)]], lw, a);
}
function cross(x, y, s, a, k, lw = 7) {
  const k1 = clamp(k * 2), k2 = clamp(k * 2 - 1);
  glowOn(18, a);
  if (k1 > 0) line([[x - s, y - s], [x - s + 2 * s * k1, y - s + 2 * s * k1]], lw, a);
  if (k2 > 0) line([[x + s, y - s], [x + s - 2 * s * k2, y - s + 2 * s * k2]], lw, a);
  glowOff();
}
function strike(x0, x1, y, a, k, lw = 7) { if (k > 0) { glowOn(14, a); line([[x0, y], [lerp(x0, x1, k), y]], lw, a); glowOff(); } }
function firework(x, y, r, age, a = 1, seed = 0) {
  if (age < 0 || age > 1.6) return;
  const k = easeOut(clamp(age / .9)), fade = 1 - seg(age, .7, 1.6);
  const n = 18;
  for (let i = 0; i < n; i++) {
    const ang = i / n * TAU + seed;
    const r1 = r * (.25 + .75 * k), r0 = r * (.1 + .75 * Math.pow(k, .7) * .8);
    line([[x + Math.cos(ang) * r0, y + Math.sin(ang) * r0], [x + Math.cos(ang) * r1, y + Math.sin(ang) * r1]], 3, a * fade);
  }
}
function sticker(s, x, y, size, rot, k, a = 1) {
  if (k <= 0) return;
  const w = txtW(s, size, 900, .16) + size * 1.2, h = size * 1.9;
  withT(x, y, .6 + .4 * k, rot, () => {
    glowOn(30, a * k);
    fillRR(-w / 2, -h / 2, w, h, 10, a * clamp(k * 2), `rgba(245,245,245,${clamp(a * SA * clamp(k * 2))})`);
    glowOff();
    txt(s, 0, 2, size, { w: 900, sp: .16, color: `rgba(10,10,10,${clamp(a * SA * clamp(k * 2))})` });
  });
}
function headline(s, x, y, size, k, a = 1, o = {}) {
  if (k <= 0) return;
  const kk = clamp(k);
  withT(x, y + (1 - kk) * 26, lerp(1.08, 1, kk), 0, () => txt(s, 0, 0, size, { w: 900, sp: .14, a: a * kk, glow: 22, ...o }));
}
function label(s, x, y, a = 1, size = 20) { txt(s, x, y, size, { w: 700, sp: .32, a }); }
// ---------- more pictograms (all centred on x, y; s = overall size) ----------
function fillPath(build, a = 1) { ctx.beginPath(); build(); ctx.fillStyle = col(a); ctx.fill(); }
function strokePath(build, a = 1, lw = 4) { ctx.beginPath(); build(); ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = col(a); ctx.stroke(); }
function coin(x, y, r, a = 1, glow = 0) {
  if (glow) glowOn(glow, a); circ(x, y, r, a, false, Math.max(2, r * .1)); if (glow) glowOff();
  circ(x, y, r * .72, a * .5, false, Math.max(1.5, r * .05));
  txt('€', x, y + r * .04, r * .85, { w: 900, sp: 0, a });
}
function coinStack(x, y, n, r, a = 1) { for (let i = 0; i < n; i++) { ctx.beginPath(); ctx.ellipse(x, y - i * r * .32, r, r * .3, 0, 0, TAU); ctx.fillStyle = `rgba(0,0,0,${clamp(a * SA)})`; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = col(a); ctx.stroke(); } }
function jar(x, y, w, h, fill, a = 1) {
  strokePath(() => { ctx.moveTo(x - w / 2 + 10, y - h); ctx.lineTo(x - w / 2, y - h + 30); ctx.lineTo(x - w / 2, y - 14); ctx.quadraticCurveTo(x - w / 2, y, x - w / 2 + 14, y); ctx.lineTo(x + w / 2 - 14, y); ctx.quadraticCurveTo(x + w / 2, y, x + w / 2, y - 14); ctx.lineTo(x + w / 2, y - h + 30); ctx.lineTo(x + w / 2 - 10, y - h); }, a, 5);
  if (fill > 0) { const fh = (h - 40) * fill; glowOn(20, a); fillRR(x - w / 2 + 12, y - 10 - fh, w - 24, fh, 8, a * .9); glowOff(); }
}
function car(x, y, s, a = 1) {
  strokePath(() => { ctx.moveTo(x - s, y - s * .25); ctx.lineTo(x - s * .55, y - s * .3); ctx.lineTo(x - s * .3, y - s * .62); ctx.lineTo(x + s * .35, y - s * .62); ctx.lineTo(x + s * .62, y - s * .3); ctx.lineTo(x + s, y - s * .22); ctx.lineTo(x + s, y + s * .08); ctx.lineTo(x - s, y + s * .08); ctx.closePath(); }, a, 5);
  circ(x - s * .55, y + s * .1, s * .2, a); circ(x + s * .55, y + s * .1, s * .2, a);
}
function phone(x, y, s, a = 1, lines = 0) {
  strokeRR(x - s * .32, y - s * .58, s * .64, s * 1.16, s * .1, 5, a);
  line([[x - s * .07, y + s * .46], [x + s * .07, y + s * .46]], 4, a);
  for (let i = 0; i < lines; i++) fillRR(x - s * .2, y - s * .4 + i * s * .2, s * .4, s * .08, s * .04, a * .7);
}
function dumbbell(x, y, s, a = 1, rot = 0) {
  withT(x, y, 1, rot, () => {
    line([[-s * .6, 0], [s * .6, 0]], 8, a);
    for (const d of [-1, 1]) { fillRR(d * s * .6 - (d > 0 ? 0 : s * .18), -s * .32, s * .18, s * .64, 6, a); fillRR(d * s * .8 - (d > 0 ? 0 : s * .12), -s * .22, s * .12, s * .44, 5, a); }
  });
}
function alarmClock(x, y, r, a = 1, hh = 6, mm = 0, ring = 0) {
  const sh = ring * Math.sin(ring * 90) * .06;
  withT(x, y, 1, sh, () => {
    glowOn(14, a); circ(0, 0, r, a, false, 6); glowOff();
    for (const d of [-1, 1]) { ctx.beginPath(); ctx.arc(d * r * .72, -r * .82, r * .28, Math.PI, 0); ctx.fillStyle = col(a); ctx.fill(); line([[d * r * .55, r * .85], [d * r * .75, r * 1.1]], 6, a); }
    const am = mm / 60 * TAU, ah = (hh % 12 + mm / 60) / 12 * TAU;
    line([[0, 0], [Math.sin(ah) * r * .45, -Math.cos(ah) * r * .45]], 8, a);
    line([[0, 0], [Math.sin(am) * r * .72, -Math.cos(am) * r * .72]], 5, a);
    circ(0, 0, 7, a);
    if (ring > 0) for (const d of [-1, 1]) for (let i = 0; i < 3; i++) { const ang = -Math.PI / 2 + d * (.75 + i * .25); line([[Math.cos(ang) * r * 1.3, Math.sin(ang) * r * 1.3], [Math.cos(ang) * r * 1.5, Math.sin(ang) * r * 1.5]], 4, a * ring); }
  });
}
function book(x, y, s, a = 1, turn = 0) {
  strokePath(() => { ctx.moveTo(x, y - s * .35); ctx.quadraticCurveTo(x - s * .4, y - s * .5, x - s * .8, y - s * .35); ctx.lineTo(x - s * .8, y + s * .4); ctx.quadraticCurveTo(x - s * .4, y + s * .25, x, y + s * .4); ctx.quadraticCurveTo(x + s * .4, y + s * .25, x + s * .8, y + s * .4); ctx.lineTo(x + s * .8, y - s * .35); ctx.quadraticCurveTo(x + s * .4, y - s * .5, x, y - s * .35); ctx.lineTo(x, y + s * .4); }, a, 5);
  if (turn > 0 && turn < 1) { const px = x + Math.cos(turn * Math.PI) * s * .8; strokePath(() => { ctx.moveTo(x, y - s * .35); ctx.quadraticCurveTo((x + px) / 2, y - s * .55, px, y - s * .38); ctx.lineTo(px, y + s * .37); ctx.quadraticCurveTo((x + px) / 2, y + s * .2, x, y + s * .4); }, a * .8, 4); }
  for (let i = 0; i < 3; i++) { line([[x - s * .65, y - s * .12 + i * s * .15], [x - s * .15, y - s * .12 + i * s * .15]], 3, a * .5); line([[x + s * .15, y - s * .12 + i * s * .15], [x + s * .65, y - s * .12 + i * s * .15]], 3, a * .5); }
}
function star(x, y, r, a = 1, glow = 0, fill = true) {
  if (glow) glowOn(glow, a);
  ctx.beginPath(); for (let i = 0; i < 10; i++) { const rr_ = i % 2 ? r * .45 : r, an = -Math.PI / 2 + i * Math.PI / 5; ctx.lineTo(x + Math.cos(an) * rr_, y + Math.sin(an) * rr_); } ctx.closePath();
  if (fill) { ctx.fillStyle = col(a); ctx.fill(); } else { ctx.lineWidth = 4; ctx.lineJoin = 'round'; ctx.strokeStyle = col(a); ctx.stroke(); }
  if (glow) glowOff();
}
function trophy(x, y, s, a = 1, glow = 0) {
  if (glow) glowOn(glow, a);
  fillPath(() => { ctx.moveTo(x - s * .45, y - s * .7); ctx.lineTo(x + s * .45, y - s * .7); ctx.quadraticCurveTo(x + s * .45, y - s * .05, x, y - s * .02); ctx.quadraticCurveTo(x - s * .45, y - s * .05, x - s * .45, y - s * .7); }, a);
  glowOff();
  for (const d of [-1, 1]) strokePath(() => { ctx.arc(x + d * s * .45, y - s * .5, s * .17, d > 0 ? -Math.PI / 2 : Math.PI / 2, d > 0 ? Math.PI / 2 : Math.PI * 1.5, false); }, a, 5);
  fillRR(x - s * .07, y - s * .05, s * .14, s * .25, 2, a); fillRR(x - s * .3, y + s * .2, s * .6, s * .1, 4, a);
}
function gear(x, y, r, a = 1, rot = 0) {
  withT(x, y, 1, rot, () => {
    ctx.beginPath();
    for (let i = 0; i < 8; i++) { const a0 = i / 8 * TAU; for (const [da, rr_] of [[-.12, r], [.12, r], [.2, r * .78], [.43, r * .78]]) ctx.lineTo(Math.cos(a0 + da) * rr_, Math.sin(a0 + da) * rr_); }
    ctx.closePath(); ctx.lineWidth = 5; ctx.lineJoin = 'round'; ctx.strokeStyle = col(a); ctx.stroke();
    circ(0, 0, r * .3, a, false, 5);
  });
}
function eye(x, y, s, a = 1, crossed = 0) {
  withT(x, y, 1, 0, () => {
    strokePath(() => { ctx.moveTo(-s, 0); ctx.quadraticCurveTo(0, -s * .78, s, 0); ctx.quadraticCurveTo(0, s * .78, -s, 0); }, a, 5);
    circ(0, 0, s * .25, a);
    if (crossed > 0) { glowOn(14, a); line([[-s * .9, -s * .75], [lerp(-s * .9, s * .9, crossed), lerp(-s * .75, s * .75, crossed)]], 6, a); glowOff(); }
  });
}
function spotlight(x, topY, botY, spread, k, a = 1) {
  const g = ctx.createLinearGradient(0, topY, 0, botY);
  g.addColorStop(0, `rgba(255,255,255,${.34 * k * a * SA})`); g.addColorStop(1, `rgba(255,255,255,${.04 * k * a * SA})`);
  ctx.beginPath(); ctx.moveTo(x - 24, topY); ctx.lineTo(x + 24, topY); ctx.lineTo(x + spread, botY); ctx.lineTo(x - spread, botY); ctx.closePath(); ctx.fillStyle = g; ctx.fill();
  ctx.beginPath(); ctx.ellipse(x, botY, spread, spread * .15, 0, 0, TAU); ctx.fillStyle = col(.16 * k * a); ctx.fill();
  fillRR(x - 44, topY - 18, 88, 28, 10, k * a);
}
function sofa(x, y, s, a = 1) {
  strokeRR(x - s, y - s * .55, s * 2, s * .4, s * .12, 5, a);
  strokeRR(x - s * 1.15, y - s * .35, s * .3, s * .45, s * .1, 5, a); strokeRR(x + s * .85, y - s * .35, s * .3, s * .45, s * .1, 5, a);
  strokeRR(x - s * .85, y - s * .15, s * 1.7, s * .25, s * .08, 5, a);
  line([[x - s * .9, y + s * .1], [x - s * .9, y + s * .25]], 5, a); line([[x + s * .9, y + s * .1], [x + s * .9, y + s * .25]], 5, a);
}
function mountain(x, y, s, a = 1, k = 1) {
  const pts = [[x - s, y], [x - s * .35, y - s * .7], [x - s * .1, y - s * .45], [x + s * .25, y - s * 1.0], [x + s, y]];
  let L = 0; const seg_ = []; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg_.push(d); L += d; }
  let rem = L * k; const out = [pts[0]];
  for (let i = 1; i < pts.length && rem > 0; i++) { const d = seg_[i - 1]; out.push(rem >= d ? pts[i] : [lerp(pts[i - 1][0], pts[i][0], rem / d), lerp(pts[i - 1][1], pts[i][1], rem / d)]); rem -= d; }
  line(out, 5, a);
}
function flag(x, y, h, a = 1, wave = 0) {
  line([[x, y], [x, y - h]], 5, a);
  fillPath(() => { ctx.moveTo(x, y - h); ctx.quadraticCurveTo(x + h * .3, y - h * (1.02 + .05 * Math.sin(wave)), x + h * .55, y - h * .88); ctx.lineTo(x + h * .55, y - h * .6); ctx.quadraticCurveTo(x + h * .3, y - h * (.7 + .05 * Math.sin(wave + 1)), x, y - h * .62); ctx.closePath(); }, a);
}
function rain(x0, y0, w, h, t, a = .5) { for (let i = 0; i < 40; i++) { const x = x0 + hash(i) * w, yy = y0 + ((hash(i + 50) * h + t * 900) % h); line([[x, yy], [x - 8, yy + 34]], 3, a); } }
function moon(x, y, r, a = 1) { ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.arc(x + r * .45, y - r * .25, r * .85, 0, TAU, true); ctx.fillStyle = col(a); ctx.fill('evenodd'); ctx.restore(); }
function sun(x, y, r, a = 1, rot = 0) { glowOn(40, a); circ(x, y, r, a); glowOff(); for (let i = 0; i < 12; i++) { const an = rot + i / 12 * TAU; line([[x + Math.cos(an) * r * 1.35, y + Math.sin(an) * r * 1.35], [x + Math.cos(an) * r * 1.7, y + Math.sin(an) * r * 1.7]], 5, a); } }
function videoTile(x, y, w, a = 1, views = null) {
  const h = w * .62; strokeRR(x - w / 2, y - h / 2, w, h, 10, 3, a);
  fillPath(() => { ctx.moveTo(x - w * .08, y - h * .2); ctx.lineTo(x + w * .12, y); ctx.lineTo(x - w * .08, y + h * .2); ctx.closePath(); }, a);
  if (views !== null) txt(String(views), x, y + h / 2 + 20, Math.max(14, w * .14), { w: 800, sp: .1, a: a * .8 });
}
function envelope(x, y, s, a = 1, stamp = 0) {
  strokeRR(x - s, y - s * .62, s * 2, s * 1.24, 8, 5, a);
  line([[x - s, y - s * .62], [x, y + s * .1], [x + s, y - s * .62]], 5, a);
  if (stamp > 0) cross(x, y, s * .8, a, stamp, 6);
}
function chair(x, y, s, a = 1) { line([[x - s * .4, y], [x - s * .4, y - s * 1.1]], 4, a); line([[x - s * .4, y - s * .45], [x + s * .4, y - s * .45], [x + s * .4, y]], 4, a); }
function hands(x, y, s, a = 1, k = 0) {   // two clapping palms; k 0..1 closes them
  for (const d of [-1, 1]) withT(x + d * s * (.55 - .35 * k), y, 1, d * (.35 - .25 * k), () => fillRR(-s * .2, -s * .5, s * .4, s * .9, s * .18, a));
}
function note(x, y, s, a = 1) { circ(x, y, s * .22, a); line([[x + s * .2, y], [x + s * .2, y - s * .8], [x + s * .5, y - s * .65]], 5, a); }
function heart(x, y, s, a = 1, glow = 0) {
  if (glow) glowOn(glow, a);
  fillPath(() => { ctx.moveTo(x, y + s * .7); ctx.bezierCurveTo(x - s * 1.2, y - s * .1, x - s * .6, y - s * .95, x, y - s * .35); ctx.bezierCurveTo(x + s * .6, y - s * .95, x + s * 1.2, y - s * .1, x, y + s * .7); }, a);
  if (glow) glowOff();
}
function bird(x, y, s, a = 1, flap = 0) { const f = Math.sin(flap) * .4; strokePath(() => { ctx.moveTo(x - s, y - s * f); ctx.quadraticCurveTo(x - s * .5, y - s * (.5 + f), x, y); ctx.quadraticCurveTo(x + s * .5, y - s * (.5 + f), x + s, y - s * f); }, a, 5); }
function arrow(x0, y0, x1, y1, a = 1, k = 1, lw = 5) {
  if (k <= 0) return; const x = lerp(x0, x1, k), y = lerp(y0, y1, k), an = Math.atan2(y1 - y0, x1 - x0);
  line([[x0, y0], [x, y]], lw, a);
  line([[x - Math.cos(an - .5) * 22, y - Math.sin(an - .5) * 22], [x, y], [x - Math.cos(an + .5) * 22, y - Math.sin(an + .5) * 22]], lw, a);
}
// polyline drawn up to progress k (0..1)
function partial(pts, k) {
  let L = 0; const d = []; for (let i = 1; i < pts.length; i++) { d.push(Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); L += d[i - 1]; }
  let rem = L * clamp(k); const out = [pts[0]];
  for (let i = 1; i < pts.length && rem > 0; i++) { out.push(rem >= d[i - 1] ? pts[i] : [lerp(pts[i - 1][0], pts[i][0], rem / d[i - 1]), lerp(pts[i - 1][1], pts[i][1], rem / d[i - 1])]); rem -= d[i - 1]; }
  return out;
}
function tile(x, y, k, name, icon, a = 1, size = 240) {
  if (k <= 0) return;
  withT(x, y, k, 0, () => { strokeRR(-size / 2, -size / 2, size, size, 26, 4, a); icon(a); if (name) label(name, 0, size / 2 + 40, a, 21); });
}
function card(y, k, title, widget, a = 1) {
  if (k <= 0) return;
  withT(CX, y + (1 - k) * 40, 1, 0, () => { strokeRR(-460, -70, 920, 140, 22, 3, k * .9 * a); txt(title, -420, 0, 22, { w: 800, sp: .2, a: k * a, align: 'left' }); widget(k); });
}
function chip(x, y, s, k, a = 1, filled = 0, w = 300, h = 110) {
  if (k <= 0) return;
  withT(x, y, k, 0, () => {
    if (filled > 0) { glowOn(40 * filled, a); fillRR(-w / 2, -h / 2, w, h, 18, a * filled, `rgba(245,245,245,${clamp(a * filled * SA)})`); glowOff(); }
    strokeRR(-w / 2, -h / 2, w, h, 18, 4, a * (1 - filled));
    txt(s, 0, 2, 30, { w: 900, sp: .2, color: filled > .5 ? `rgba(10,10,10,${clamp(a * SA)})` : col(a) });
  });
}
function bigNum(s, x, y, size, a = 1, glow = 26) { txt(s, x, y, size, { w: 900, sp: .02, a, glow }); }
const sctx = ctx;
const bloomA = document.createElement('canvas'); bloomA.width = W / 4; bloomA.height = H / 4;
const ba = bloomA.getContext('2d');
const bloomB = document.createElement('canvas'); bloomB.width = W / 8; bloomB.height = H / 8;
const bb = bloomB.getContext('2d');
// grain tiles (deterministic)
const GRAIN = [];
for (let g = 0; g < 6; g++) {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const x = c.getContext('2d'), im = x.createImageData(256, 256);
  for (let i = 0; i < 256 * 256; i++) { const v = Math.floor(hash(i * 1.37 + g * 7919.3) * 255); im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v; im.data[i * 4 + 3] = 255; }
  x.putImageData(im, 0, 0); GRAIN.push(c);
}

function drawScenes(tv) {
  const F = .18;
  for (const s of S) {
    if (tv < s.a - F || tv > s.b + F) continue;
    const kin = s.a < 0 ? 1 : seg(tv, s.a - F, s.a + F), kout = 1 - seg(tv, s.b - F, s.b + F);
    SA = ease(kin) * ease(kout);
    if (SA <= 0) continue;
    // cross-fade with a subtle push: arrive from 104 %, leave to 97 %
    const sc = lerp(1.04, 1, ease(kin)) * lerp(.97, 1, ease(kout));
    const drift = Math.sin(tv * .35 + s.a) * 4;
    ctx.save(); ctx.translate(CX, H / 2 + drift); ctx.scale(sc, sc); ctx.translate(-CX, -H / 2);
    s.fn(tv);
    ctx.restore();
  }
  SA = 1;
}
// ---------- timeline: words, scenes, captions, sound cues ----------
// WORDS = [[start, end, word], ...] from the voice (loaded by index.html). T('wort', n) = start of its n-th occurrence.
const norm = s => s.toLowerCase().replace(/[^a-z0-9äöüß]/g, '');
function T(word, n = 1, which = 0) {
  const w = norm(word); let c = 0;
  for (const x of window.WORDS) if (norm(x[2]) === w && ++c === n) return x[which];
  throw new Error(`word not found: ${word} #${n}`);
}
const TE = (word, n = 1) => T(word, n, 1);
const VO_END = () => window.WORDS[window.WORDS.length - 1][1];
const REEL = { voOffset: 0.4, duration: 60, tail: 1.6 };
const S = [], CAPS = [], CUES = [];
const scene = (a, b, fn) => { S.push({ a, b, fn }); if (a > 0.1) CUES.push([a - .28, 'whoosh', .055]); };
const cap = (a, b, s) => CAPS.push([a, b, s]);
const cue = (t, kind = 'pop', gain = 1) => CUES.push([t, kind, gain]);
// headline that also cues a soft pop when it lands
function HL(s, x, y, size, t0, a = 1, o = {}) { return headline(s, x, y, size, eo(T_now, t0, .35), a, o); }
let T_now = 0;

function drawCaptions(tv) {
  for (const [a, b, s] of CAPS) {
    if (tv < a || tv > b + .02) continue;
    const k = eo(tv, a, .3) * (1 - seg(tv, b - .14, b + .02));
    const saved = SA; SA = 1;
    s.split('|').forEach((l, i) => withT(CX, 196 + i * 52 + (1 - eo(tv, a, .3)) * 14, 1, 0, () => txt(l, 0, 0, 31, { w: 800, sp: .2, a: k, glow: 10 })));
    SA = saved;
  }
}

window.drawFrame = function (t) {
  const DURATION = REEL.duration;
  const tv = t - REEL.voOffset; T_now = tv;
  const main = cv.getContext('2d');
  sctx.setTransform(1, 0, 0, 1, 0, 0);
  sctx.globalCompositeOperation = 'source-over';
  sctx.fillStyle = '#000'; sctx.fillRect(0, 0, W, H);
  drawScenes(tv); drawCaptions(tv);
  main.setTransform(1, 0, 0, 1, 0, 0);
  main.globalCompositeOperation = 'source-over'; main.globalAlpha = 1; main.filter = 'none';
  const bg = main.createRadialGradient(CX, H * .45, 0, CX, H * .45, H * .75);
  bg.addColorStop(0, '#101010'); bg.addColorStop(.6, '#050505'); bg.addColorStop(1, '#000');
  main.fillStyle = bg; main.fillRect(0, 0, W, H);
  main.globalCompositeOperation = 'lighter';
  main.drawImage(scn, 0, 0);
  ba.clearRect(0, 0, W / 4, H / 4); ba.filter = 'blur(5px)'; ba.drawImage(scn, 0, 0, W / 4, H / 4); ba.filter = 'none';
  bb.clearRect(0, 0, W / 8, H / 8); bb.filter = 'blur(7px)'; bb.drawImage(scn, 0, 0, W / 8, H / 8); bb.filter = 'none';
  main.imageSmoothingQuality = 'high';
  main.globalAlpha = .32; main.drawImage(bloomA, 0, 0, W, H);
  main.globalAlpha = .30; main.drawImage(bloomB, 0, 0, W, H);
  main.globalCompositeOperation = 'source-over'; main.globalAlpha = 1;
  const vg = main.createRadialGradient(CX, H / 2, H * .35, CX, H / 2, H * .8);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.55)');
  main.fillStyle = vg; main.fillRect(0, 0, W, H);
  const fi = Math.round(t * 30);
  main.globalAlpha = .045; main.globalCompositeOperation = 'screen';
  const gt = GRAIN[fi % 6], ox = Math.floor(hash(fi) * 256), oy = Math.floor(hash(fi + 77) * 256);
  main.fillStyle = main.createPattern(gt, 'repeat');
  main.save(); main.translate(-ox, -oy); main.fillRect(0, 0, W + 256, H + 256); main.restore();
  main.globalCompositeOperation = 'source-over';
  const fade = Math.max(1 - seg(t, 0, .35), seg(t, DURATION - 1.0, DURATION - .1));
  if (fade > 0) { main.globalAlpha = fade; main.fillStyle = '#000'; main.fillRect(0, 0, W, H); }
  main.globalAlpha = 1;
};
