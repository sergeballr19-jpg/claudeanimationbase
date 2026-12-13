// „31 Tage“ – minimal glow motion graphics, 1080×1512 (5:7), every frame a pure function of time.
// All scene times are in VOICE time (tv); the voice starts VO_OFFSET seconds into the video.
(() => {
const W = 1080, H = 1512, CX = W / 2;
const VO_OFFSET = 0.4, DURATION = 85;
const cv = document.getElementById('c');
const scn = document.createElement('canvas'); scn.width = W; scn.height = H;
const ctx = scn.getContext('2d');   // scenes draw here; drawFrame composites onto the visible canvas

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

// ---------- captions (VO time) ----------
const CAPS = [
  [0.0, 3.95, 'DU KÖNNTEST AUF DEN JANUAR WARTEN.'],
  [5.6, 7.05, 'MEHR STEHT NICHT ZWISCHEN DIR'],
  [7.05, 10.85, 'UND DER VERSION VON DIR,|DIE ANDERS INS NEUE JAHR GEHT.'],
  [10.9, 17.5, 'DIE MEISTEN HABEN DEN DEZEMBER|LÄNGST ABGESCHRIEBEN.'],
  [17.6, 21.9, 'ABER DER JANUAR VERÄNDERT DICH NICHT.'],
  [22.0, 24.3, 'WAS DU IN DIESEN 31 TAGEN TUST,'],
  [24.3, 27.2, 'ENTSCHEIDET, WER AM 1. JANUAR AUFWACHT.'],
  [28.2, 33.95, 'WÄHREND ALLE ANDEREN RUNTERFAHREN'],
  [34.05, 35.7, 'HAST DU EINEN GANZEN MONAT,'],
  [35.7, 37.35, 'IN DEM DIR NIEMAND ZUSCHAUT.'],
  [63.4, 65.4, 'ALSO, HIER IST DIE CHALLENGE:'],
  [65.4, 67.9, 'SUCH DIR EINE SACHE AUS.'],
  [68.0, 69.0, 'MACH SIE JEDEN TAG,'],
  [69.0, 72.0, 'BIS DIE UHR AM 31.|MITTERNACHT SCHLÄGT.'],
  [72.1, 74.05, 'UND DANN SCHAU, WIE ANDERS DU BIST,'],
  [74.05, 76.55, 'WÄHREND ALLE ANDEREN|GERADE ERST ANFANGEN.'],
];
function drawCaptions(tv) {
  for (const [a, b, s] of CAPS) {
    if (tv < a || tv > b + .02) continue;
    const k = eo(tv, a, .3) * (1 - seg(tv, b - .14, b + .02));
    const lines = s.split('|');
    const saved = SA; SA = 1;
    lines.forEach((l, i) => withT(CX, 196 + i * 52 + (1 - eo(tv, a, .3)) * 14, 1, 0, () => txt(l, 0, 0, 31, { w: 800, sp: .2, a: k, glow: 10 })));
    SA = saved;
  }
}

// ---------- scenes ----------
const S = [];
const scene = (a, b, fn) => S.push({ a, b, fn });

// 1 · waiting vs. today
const ST = { x0: 450, y0: 1080, sw: 70, sh: 72, n: 6 };
function stairScene(tv, o) {
  const { x0, y0, sw, sh, n } = ST;
  const climb = o.climb, dimL = o.dimL;
  // left side: bench + calendar
  const la = (1 - .72 * dimL) * o.left;
  calendar(220, 800, 150, 'JANUAR', 1, la, 8);
  bench(220, y0, 170, la);
  label('WARTEN', 220, y0 + 44, la);
  // ground + stairs
  stairs(x0, y0, n, sw, sh, 1, 5, o.draw);
  // goal: glowing circle at top
  const gx = x0 + n * sw + 40, gy = y0 - n * sh - 150;
  if (o.goal > 0) {
    const pul = 1 + .04 * Math.sin(tv * 5);
    glowOn(30, o.goal); circ(gx, gy, 62 * o.goal * pul, o.goal, false, 4); circ(gx, gy, 16 * o.goal, o.goal); glowOff();
  }
  // figure
  let px, py;
  if (climb <= 0) { px = x0 - 70; py = y0; }
  else {
    const s = climb * (n + .6);
    const i = Math.min(n, Math.floor(s)), f = s - Math.floor(s);
    const k = easeOut(f);
    px = x0 + (i + k) * sw - sw * .5 + (i === 0 ? 0 : 0);
    const yA = y0 - i * sh, yB = y0 - Math.min(n, i + 1) * sh;
    py = lerp(yA, yB, clamp(k * 1.6)) - Math.sin(k * Math.PI) * 22;
    if (i >= n) { px = x0 + n * sw + (s - n) * 60; py = y0 - n * sh; }
  }
  person(px, py, 96, 1, o.figGlow || 0);
  return [px, py];
}
scene(-0.4, 4.0, tv => {
  const dimL = eo(tv, 2.3, .5);
  stairScene(tv, { climb: seg(tv, 2.75, 4.2) * .55, dimL, left: 1, draw: eo(tv, -0.4, 1.2), goal: bo(tv, 3.1, .5), figGlow: 30 * eo(tv, 2.9) });
  headline('ODER', CX, 360, 64, eo(tv, 2.3, .3) * (1 - eo(tv, 3.0, .25)));
  headline('HEUTE.', CX, 360, 118, eo(tv, 3.1, .35));
});

// 2 · 31 Tage
scene(4.0, 5.6, tv => {
  const gx = CX - 3 * 112, gy = 470;
  label('DEZEMBER', CX, 380, eo(tv, 4.0, .3), 24);
  for (let d = 0; d < 31; d++) {
    const r = Math.floor(d / 7), c = d % 7;
    const k = bo(tv, 4.05 + d * .022, .35);
    const x = gx + c * 112, y = gy + r * 104;
    withT(x, y, k, 0, () => {
      if (d === 30) { glowOn(26, k); fillRR(-40, -36, 80, 72, 10, k); glowOff(); txt('31', 0, 2, 26, { w: 800, sp: 0, color: `rgba(10,10,10,${clamp(k * SA)})` }); }
      else { strokeRR(-40, -36, 80, 72, 10, 3, .55 * k); txt(String(d + 1), 0, 2, 24, { w: 700, sp: 0, a: .6 * k }); }
    });
  }
  const n = Math.round(lerp(0, 31, easeOut(seg(tv, 4.1, 4.75))));
  headline(`${n} TAGE.`, CX, 1110, 128, eo(tv, 4.1, .3));
});

// 3 · you now → you next year (vertical path)
scene(5.6, 10.9, tv => {
  const yB = 1240, yT = 520, x = CX;
  const p = easeOut(seg(tv, 6.0, 10.2));
  const n = 31;
  for (let i = 0; i < n; i++) {
    const y = lerp(yB - 70, yT + 200, i / (n - 1));
    const on = i / (n - 1) <= p + 1e-6;
    const k = eo(tv, 5.65 + i * .012, .3);
    if (on) { glowOn(14, k); circ(x, y, 7, k); glowOff(); } else circ(x, y, 4, .28 * k);
  }
  person(x, yB, 110, eo(tv, 5.65, .4) * .75);
  label('DU HEUTE', x, yB + 46, eo(tv, 5.7));
  // counter
  const cnt = Math.round(p * 31);
  txt(`${cnt} / 31`, x - 170, lerp(yB - 70, yT + 200, p), 28, { w: 800, sp: .12, a: eo(tv, 6.0) });
  const fk = bo(tv, 7.8, .6);
  const pul = 1 + .03 * Math.sin(tv * 4);
  person(x, yT + 90, 190 * fk * pul, fk, 28);
  label('DU IM NEUEN JAHR', x, yT + 140, eo(tv, 8.1));
});

// 4 · everyone writes December off
scene(10.9, 17.55, tv => {
  const ck = bo(tv, 10.95, .5), xk = seg(tv, 12.4, 13.0), dim = eo(tv, 12.8, .5);
  withT(CX - 190, 600, ck, -.06 * dim, () => calendar(0, 0, 250, 'DEZEMBER', 31, 1 - .65 * dim, 10));
  cross(CX - 190, 600, 155, 1, xk);
  crowd(CX, 1250, 5, 120, 105, .5, 11.0, tv);
  // speech bubble from the crowd
  const bk = bo(tv, 13.7, .45);
  if (bk > 0) withT(CX + 150, 1010, bk, 0, () => {
    const w = 560, h = 92;
    rr(-w / 2, -h / 2, w, h, 46); ctx.lineWidth = 4; ctx.strokeStyle = col(1); ctx.stroke();
    line([[-60, h / 2], [-110, h / 2 + 52], [-10, h / 2 + 1]], 4, 1);
    txt('ICH FANG IM JANUAR AN.', 0, 2, 24, { w: 800, sp: .16, a: 1 });
  });
  sticker('NEUES JAHR,', CX + 200, 540, 40, -.07, bo(tv, 15.5, .4));
  sticker('NEUES ICH.', CX + 230, 670, 40, .06, bo(tv, 16.45, .4));
});

// 5 · January doesn't change you
scene(17.55, 21.95, tv => {
  const flip = seg(tv, 17.95, 18.55);
  // page flip: December page lifts away upward
  calendar(CX, 610, 270, 'JANUAR', 1, 1, 14 * eo(tv, 18.3));
  if (flip < 1) {
    const k = easeIn(flip);
    withT(CX, 610 - 302 * .5, 1, -.5 * k, () => withT(0, 302 * .5 - k * 160, 1 - .1 * k, 0, () => calendar(0, 0, 270, 'DEZEMBER', 31, 1 - k)));
  }
  const pa = eo(tv, 17.7);
  person(CX - 300, 1150, 130, pa);
  person(CX + 300, 1150, 130, pa);
  label('31. DEZ', CX - 300, 1200, pa);
  label('1. JAN', CX + 300, 1200, pa);
  const ek = bo(tv, 18.9, .4);
  withT(CX, 1080, ek, 0, () => { glowOn(20, ek); fillRR(-40, -22, 80, 13, 6, ek); fillRR(-40, 9, 80, 13, 6, ek); glowOff(); });
  label('GLEICHES DU', CX, 1160, eo(tv, 19.1));
  headline('NUR EIN DATUM.', CX, 1350, 70, eo(tv, 20.6, .35));
});

// 6 · what you do in these 31 days
scene(21.95, 27.25, tv => {
  const gx = CX - 3 * 104, gy = 360;
  const fill = seg(tv, 22.6, 26.0);
  const done = Math.floor(fill * 31 + 1e-6);
  for (let d = 0; d < 31; d++) {
    const r = Math.floor(d / 7), c = d % 7, x = gx + c * 104, y = gy + r * 96;
    const k = eo(tv, 22.0 + d * .012, .3);
    const on = d < done;
    strokeRR(x - 36, y - 36, 72, 72, 10, 3, (on ? .95 : .4) * k);
    if (on) { const ck = seg(fill * 31, d, d + 1.6); glowOn(10, 1); check(x, y, 34, 1, easeOut(ck)); glowOff(); }
  }
  // door to January 1st
  const dx = CX, dy = 1290, dw = 250, dh = 420;
  const dk = eo(tv, 22.1, .5);
  const inner = ctx.createLinearGradient(0, dy - dh, 0, dy);
  inner.addColorStop(0, `rgba(255,255,255,0)`); inner.addColorStop(1, `rgba(255,255,255,${.22 * fill * dk * SA})`);
  ctx.fillStyle = inner; ctx.fillRect(dx - dw / 2, dy - dh, dw, dh);
  glowOn(20, dk); strokeRR(dx - dw / 2, dy - dh, dw, dh, 6, 5, dk); glowOff();
  label('1. JAN', dx, dy - dh - 34, dk);
  const g = .35 + .65 * fill;
  person(dx, dy - 14, lerp(80, 200, easeOut(fill)), g * dk, 70 * fill);
});

// 7 · think about it
scene(27.25, 28.2, tv => { headline('DENK MAL', CX, 700, 96, eo(tv, 27.3, .3)); headline('DRÜBER NACH.', CX, 820, 96, eo(tv, 27.6, .3)); });

// 8 · everyone slows down
function tile(x, y, k, name, icon, a = 1) {
  if (k <= 0) return;
  withT(x, y, k, 0, () => {
    strokeRR(-120, -120, 240, 240, 26, 4, a);
    icon(a);
    label(name, 0, 160, a, 21);
  });
}
const ICON = {
  essen: a => { circ(0, 0, 62, a, false, 5); circ(0, 0, 36, a, false, 4); line([[-92, -50], [-92, 55]], 5, a); line([[-100, -50], [-100, -15], [-84, -15], [-84, -50]], 4, a); line([[92, -55], [92, 55]], 5, a); ctx.beginPath(); ctx.moveTo(92, -55); ctx.quadraticCurveTo(110, -20, 92, 0); ctx.strokeStyle = col(a); ctx.lineWidth = 5; ctx.stroke(); },
  shoppen: a => { strokeRR(-58, -30, 116, 100, 12, 5, a); ctx.beginPath(); ctx.arc(0, -30, 30, Math.PI, 0); ctx.lineWidth = 5; ctx.strokeStyle = col(a); ctx.stroke(); },
  scrollen: (a, t = 0) => { strokeRR(-45, -78, 90, 156, 16, 5, a); for (let i = 0; i < 4; i++) { const yy = -50 + ((i * 30 - t * 60) % 120 + 120) % 120; fillRR(-28, yy, 56, 12, 6, a * .7); } line([[-12, 62], [12, 62]], 4, a); },
  warten: a => { line([[-48, -70], [48, -70]], 5, a); line([[-48, 70], [48, 70]], 5, a); line([[-40, -70], [40, 70]], 4, a); line([[40, -70], [-40, 70]], 4, a); ctx.beginPath(); ctx.moveTo(-22, 40); ctx.lineTo(22, 40); ctx.lineTo(0, 0); ctx.closePath(); ctx.fillStyle = col(a); ctx.fill(); },
};
scene(28.2, 34.0, tv => {
  const pos = [[CX - 170, 560], [CX + 170, 560], [CX - 170, 980], [CX + 170, 980]];
  const at = [30.75, 31.5, 32.1, 32.95];
  const ph = eo(tv, 28.3, .5);
  for (let i = 0; i < 4; i++) if (tv < at[i] + .1) strokeRR(pos[i][0] - 120, pos[i][1] - 120, 240, 240, 26, 2, .14 * ph);
  const names = ['ESSEN', 'SHOPPEN', 'SCROLLEN', 'WARTEN'];
  const ic = [ICON.essen, ICON.shoppen, a => ICON.scrollen(a, tv), ICON.warten];
  for (let i = 0; i < 4; i++) {
    const k = bo(tv, at[i], .45);
    const latest = tv < (at[i + 1] || 99);
    tile(...pos[i], k, names[i], ic[i], latest ? 1 : .45);
  }
  // slow-down meter
  const sl = eo(tv, 28.4, .5);
  const sp = lerp(1, .1, seg(tv, 29, 33.5));
  for (let i = 0; i < 12; i++) fillRR(CX - 330 + i * 56, 1310, 40, 14, 7, sl * (i / 12 < sp ? .9 : .2));
});

// 9 · a whole month where nobody watches
scene(34.0, 37.4, tv => {
  const k = eo(tv, 34.05, .5);
  // spotlight cone
  const g = ctx.createLinearGradient(0, 300, 0, 1150);
  g.addColorStop(0, `rgba(255,255,255,${.34 * k * SA})`); g.addColorStop(1, `rgba(255,255,255,${.04 * k * SA})`);
  ctx.beginPath(); ctx.moveTo(CX - 26, 300); ctx.lineTo(CX + 26, 300); ctx.lineTo(CX + 270, 1150); ctx.lineTo(CX - 270, 1150); ctx.closePath(); ctx.fillStyle = g; ctx.fill();
  ctx.beginPath(); ctx.ellipse(CX, 1150, 270, 40, 0, 0, TAU); ctx.fillStyle = col(.16 * k); ctx.fill();
  fillRR(CX - 46, 282, 92, 30, 10, k);
  // worker at desk
  person(CX - 90, 1140, 170, k, 20);
  line([[CX - 20, 1030], [CX + 190, 1030]], 7, k); line([[CX + 160, 1030], [CX + 160, 1145]], 6, k);
  ctx.save(); ctx.translate(CX + 70, 1030); ctx.rotate(-.35); fillRR(0, -78, 100, 70, 6, k); ctx.restore();
  // dim crowd at the sides, drifting away
  const drift = seg(tv, 34, 37.4) * 30;
  crowd(150 - drift, 1150, 3, 80, 90, .25, -9, tv);
  crowd(W - 150 + drift, 1150, 3, 80, 90, .25, -9, tv);
  // eye, then crossed out
  const ek = bo(tv, 36.0, .4), xk = seg(tv, 36.45, 36.8);
  if (ek > 0) withT(CX, 640, ek, 0, () => {
    ctx.beginPath(); ctx.moveTo(-90, 0); ctx.quadraticCurveTo(0, -70, 90, 0); ctx.quadraticCurveTo(0, 70, -90, 0);
    ctx.lineWidth = 5; ctx.strokeStyle = col(1); ctx.stroke(); circ(0, 0, 22, 1);
    if (xk > 0) { glowOn(16, 1); line([[-80, -70], [lerp(-80, 80, xk), lerp(-70, 70, xk)]], 6, 1); glowOff(); }
  });
});

// 10 · no competition, no noise
scene(37.4, 39.95, tv => {
  const k1 = eo(tv, 37.45, .35), k2 = eo(tv, 38.8, .35);
  headline('KEINE KONKURRENZ.', CX, 330, 62, k1, 1 - .6 * k2);
  // lanes
  for (let i = 0; i < 5; i++) line([[150, 480 + i * 70], [lerp(150, 930, eo(tv, 37.45 + i * .05, .5)), 480 + i * 70]], 3, .5);
  const rx = lerp(200, 860, ease(seg(tv, 37.6, 39.8)));
  person(rx, 480 + 2 * 70 + 30 - 6, 52, 1, 18);
  headline('KEIN LÄRM.', CX, 950, 62, k2);
  // noise → calm
  const amp = 70 * (1 - easeOut(seg(tv, 39.0, 39.8))) + 2;
  const pts = [];
  for (let x = 140; x <= 940; x += 6) {
    const n = Math.sin(x * .09 + tv * 30) * .5 + Math.sin(x * .23 - tv * 47) * .3 + (hash(Math.floor(x / 6) + Math.floor(tv * 24) * 7) - .5) * .6;
    pts.push([x, 1150 + n * amp]);
  }
  if (k2 > 0) { glowOn(12, k2); line(pts.filter((p, i) => i / pts.length <= k2 + .001), 4, k2); glowOff(); }
});

// 11 · just you and the work
scene(39.95, 42.1, tv => {
  headline('NUR DU', CX, 420, 100, eo(tv, 40.0, .35));
  headline('UND DIE ARBEIT.', CX, 540, 64, eo(tv, 41.1, .35), .9);
  person(CX - 230, 1150, 150, eo(tv, 40.0), 30);
  const rows = 5, per = 4, bw = 92, bh = 46;
  const nb = Math.floor(seg(tv, 40.4, 42.0) * rows * per);
  for (let i = 0; i < nb + 1 && i < rows * per; i++) {
    const r = Math.floor(i / per), c = i % per;
    const off = r % 2 ? bw / 2 : 0;
    const k = i < nb ? 1 : seg(tv, 40.4 + (i / (rows * per)) * 1.6, 40.4 + ((i + 1) / (rows * per)) * 1.6);
    const x = CX - 60 + c * (bw + 8) + off, y = 1150 - bh - r * (bh + 8);
    withT(x + bw / 2, y + bh / 2 - (1 - easeOut(k)) * 60, 1, 0, () => fillRR(-bw / 2, -bh / 2, bw, bh, 6, easeOut(k) * .95));
  }
});

// 12 · 31 days is enough
function card(y, k, title, widget) {
  if (k <= 0) return;
  withT(CX, y + (1 - k) * 40, 1, 0, () => {
    strokeRR(-460, -70, 920, 140, 22, 3, k * .9);
    txt(title, -420, 0, 22, { w: 800, sp: .2, a: k, align: 'left' });
    widget(k);
  });
}
scene(42.1, 56.4, tv => {
  headline('31 TAGE REICHEN', CX, 300, 68, eo(tv, 42.15, .35));
  const Y = [520, 700, 880, 1060];
  // 1 habit tracker
  card(Y[0], eo(tv, 44.0), 'GEWOHNHEIT', k => {
    const f = seg(tv, 44.2, 45.6);
    for (let i = 0; i < 31; i++) circ(40 + i * 12.5, 0, 4.2, k * (i / 31 < f ? 1 : .25));
  });
  // 2 save 1.000 €
  card(Y[1], eo(tv, 45.6), '1.000 € SPAREN', k => {
    const v = Math.round(easeOut(seg(tv, 45.8, 47.6)) * 1000);
    circ(120, 0, 24, k, false, 3); txt('€', 120, 2, 24, { w: 800, sp: 0, a: k });
    txt(v.toLocaleString('de-DE'), 410, 2, 44, { w: 900, sp: .04, a: k, align: 'right', glow: v === 1000 ? 18 : 0 });
  });
  // 3 post every day
  card(Y[2], eo(tv, 48.25), 'JEDEN TAG POSTEN', k => {
    const d = 1 + Math.round(easeOut(seg(tv, 48.4, 50.6)) * 30);
    strokeRR(100, -34, 38, 68, 8, 3, k);
    txt(`TAG ${d} / 31`, 410, 2, 36, { w: 900, sp: .08, a: k, align: 'right' });
  });
  // 4 finish what you started
  card(Y[3], eo(tv, 50.9), 'ZU ENDE BRINGEN', k => {
    const f = easeOut(seg(tv, 51.2, 55.4));
    strokeRR(60, -16, 300, 32, 16, 3, k * .5);
    glowOn(14, k); fillRR(64, -12, Math.max(24, 292 * f), 24, 12, k); glowOff();
    if (f > .98) { glowOn(10, 1); check(400, 0, 30, 1, easeOut(seg(tv, 55.4, 55.8))); glowOff(); }
  });
  // bottom: "last January … gave up in February" – the old attempt, faded
  const ok = eo(tv, 52.7, .4) * (1 - eo(tv, 56.0, .3));
  if (ok > 0) {
    label('LETZTER JANUAR', CX - 220, 1250, .7 * ok);
    label('FEBRUAR', CX + 220, 1250, .7 * ok);
    const g = seg(tv, 53.2, 55.0);
    line([[CX - 220, 1300], [lerp(CX - 220, CX + 140, g), 1300]], 4, .35 * ok);
    cross(CX + 220, 1300, 18, .7 * ok, seg(tv, 55.0, 55.5), 4);
  }
});

// 13 · you don't need a new year → a new decision → today
scene(56.4, 63.3, tv => {
  const a1 = 1 - eo(tv, 58.7, .35);
  if (a1 > 0) {
    label('DU BRAUCHST KEIN', CX, 560, eo(tv, 56.5) * a1, 28);
    headline('NEUES JAHR', CX, 660, 104, eo(tv, 56.6, .35), a1);
    for (let i = 0; i < 4; i++) firework(CX + [-330, 320, -250, 290][i], [480, 470, 820, 830][i], 90 + 20 * hash(i), tv - 56.6 - i * .22, .9 * a1, i);
    const w = txtW('NEUES JAHR', 104, 900, .14);
    strike(CX - w / 2 - 20, CX + w / 2 + 20, 660, a1, easeOut(seg(tv, 57.6, 58.0)));
  }
  const a2 = eo(tv, 58.9, .4);
  if (a2 > 0) {
    label('DU BRAUCHST EINE', CX, 340, a2, 28);
    headline('NEUE ENTSCHEIDUNG.', CX, 420, 64, a2);
    // switch
    const on = easeOut(seg(tv, 59.9, 60.25));
    withT(CX, 780, lerp(.9, 1, a2), 0, () => {
      glowOn(30 * on, a2); strokeRR(-85, -165, 170, 330, 85, 5, a2); glowOff();
      if (on > 0) fillRR(-77, -157, 154, 314, 77, .12 * on * a2);
      const ky = lerp(80, -80, on);
      glowOn(40 * on, a2); circ(0, ky, 66, a2); glowOff();
      label(on > .5 ? 'AN' : 'AUS', 150, ky, a2, 22);
    });
    const k3 = eo(tv, 61.15, .35);
    label('UND DIE KANNST DU', CX, 1110, k3, 28);
    sticker('HEUTE', CX, 1210, 58, -.04, bo(tv, 62.1, .45));
    label('TREFFEN.', CX, 1310, eo(tv, 62.5), 28);
  }
});

// 14 · the challenge: pick one thing
const CHIPS = ['SPORT', 'SPAREN', 'POSTEN', 'LESEN', 'BAUEN', 'LERNEN'];
scene(63.3, 67.95, tv => {
  headline('DIE CHALLENGE.', CX, 430, 84, eo(tv, 64.3, .35));
  const pick = 4, pk = easeOut(seg(tv, 67.05, 67.5));
  CHIPS.forEach((c, i) => {
    const r = Math.floor(i / 2), cc = i % 2;
    const x = CX + (cc ? 175 : -175), y = 700 + r * 160;
    const k = bo(tv, 65.4 + i * .1, .4);
    if (i === pick) return;
    withT(x + (x - CX) * .25 * pk, y + (y - 860) * .3 * pk, k, 0, () => { strokeRR(-150, -55, 300, 110, 18, 4, k * (1 - .85 * pk)); txt(c, 0, 2, 32, { w: 800, sp: .2, a: k * (1 - .85 * pk) }); });
  });
  // the chosen one grows to the centre
  {
    const i = pick, r = Math.floor(i / 2), cc = i % 2;
    const x0 = CX + (cc ? 175 : -175), y0 = 700 + r * 160;
    const k = bo(tv, 65.4 + i * .1, .4);
    const x = lerp(x0, CX, pk), y = lerp(y0, 860, pk), s = lerp(1, 1.5, pk);
    withT(x, y, k * s, 0, () => {
      glowOn(50 * pk, k);
      fillRR(-150, -55, 300, 110, 18, k * pk, `rgba(245,245,245,${clamp(k * pk * SA)})`);
      glowOff();
      strokeRR(-150, -55, 300, 110, 18, 4, k * (1 - pk));
      txt(CHIPS[i], 0, 2, 32, { w: 900, sp: .2, color: pk > .5 ? `rgba(10,10,10,${clamp(k * SA)})` : col(k) });
    });
  }
  headline('NUR EINE.', CX, 1300, 64, eo(tv, 67.15, .3));
});

// 15 · every day until midnight on the 31st
scene(67.95, 72.05, tv => {
  const p = seg(tv, 68.1, 70.9);
  const pe = ease(p);
  const day = 1 + Math.floor(pe * 30 + 1e-6);
  const cx = CX, cy = 660, R = 230;
  const hit = eo(tv, 70.85, .2) * (1 - seg(tv, 71.1, 72));
  // ring flash at midnight
  if (tv > 70.85) { const rk = seg(tv, 70.85, 71.8); circ(cx, cy, R + rk * 220, (1 - rk) * .8, false, 4); }
  glowOn(20 + 40 * hit, 1); circ(cx, cy, R, 1, false, 6); glowOff();
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; line([[cx + Math.sin(a) * (R - 26), cy - Math.cos(a) * (R - 26)], [cx + Math.sin(a) * (R - 10), cy - Math.cos(a) * (R - 10)]], i % 3 ? 3 : 6, .9); }
  const turns = pe * 30 + 0.0; // one turn per day (hour hand ≈ day)
  const am = (turns % 1) * TAU, ah = turns / 12 * TAU * 2;
  line([[cx, cy], [cx + Math.sin(ah) * R * .5, cy - Math.cos(ah) * R * .5]], 9, 1);
  line([[cx, cy], [cx + Math.sin(am) * R * .78, cy - Math.cos(am) * R * .78]], 5, 1);
  circ(cx, cy, 10, 1);
  label('TAG', CX, 1000, 1, 24);
  headline(String(day), CX, 1110, 150, 1, 1, { glow: 30 + 60 * hit });
  for (let i = 0; i < 31; i++) fillRR(CX - 310 + i * 20, 1230, 12, 34, 4, i < day ? .95 : .2);
});

// 16 · watch how different you are
scene(72.05, 76.6, tv => {
  const cam = ease(seg(tv, 72.05, 73.6));
  withT(CX, 760, lerp(1.25, 1, cam), 0, () => withT(-CX, -760, 1, 0, () => {
    const n = 7, sw = 82, sh = 92, x0 = 270, y0 = 1250;
    stairs(x0, y0, n, sw, sh, 1, 5, 1);
    const tx = x0 + n * sw + 60, ty = y0 - n * sh;
    const pul = 1 + .03 * Math.sin(tv * 4);
    person(tx, ty, 130 * pul, 1, 55);
    label('DU', tx, ty - 165, eo(tv, 72.3));
    const ck = eo(tv, 74.0, .4);
    crowd(150, y0, 4, 58, 78, .45 * ck, 74.0, tv);
    if (ck > 0) { line([[40, y0 - 106], [260, y0 - 106]], 2, .4 * ck, 'butt'); label('1. JAN: TAG 1', 150, y0 + 42, .6 * ck, 19); }
  }));
});

// 17 · they call it a new year – you call it a head start (split top/bottom)
scene(76.6, 80.85, tv => {
  const dk = eo(tv, 76.65, .5);
  line([[lerp(CX, 90, dk), 756], [lerp(CX, W - 90, dk), 756]], 3, .6 * dk);
  // top: crowd + fireworks
  const ta = 1 - .55 * eo(tv, 78.8, .5);
  label('SIE NENNEN ES', CX, 300, eo(tv, 76.7) * ta, 26);
  headline('EIN NEUES JAHR.', CX, 380, 66, eo(tv, 77.4, .35), ta);
  crowd(CX, 680, 5, 110, 110, .55 * ta, 76.8, tv);
  for (let i = 0; i < 3; i++) firework(CX + [-280, 260, 30][i], [520, 500, 470][i], 70, tv - 77.6 - i * .3, .7 * ta, i * 2);
  // bottom: runner with speed lines
  const bk = eo(tv, 78.85, .4);
  label('DU NENNST ES', CX, 860, bk, 26);
  headline('VORSPRUNG.', CX, 950, 96, eo(tv, 79.7, .35));
  if (bk > 0) {
    const rx = lerp(260, 820, easeOut(seg(tv, 78.9, 80.8)));
    for (let i = 0; i < 5; i++) { const y = 1180 + i * 26 - 50, l = 120 + 140 * hash(i); line([[rx - 90 - l - 40 * hash(i + 9), y], [rx - 80, y]], 3, .55 * bk); }
    person(rx, 1250, 140, bk, 40);
    line([[90, 1252], [W - 90, 1252]], 3, .35 * bk);
  }
});

// 18 · rhyme with the opening: the stairs again, figure at the top
scene(80.85, 85.0, tv => {
  const k = eo(tv, 80.9, .6);
  const [px, py] = stairScene(tv, { climb: 1, dimL: 1, left: 0, draw: 1, goal: 0, figGlow: 50 });
  const pul = 1 + .05 * Math.sin(tv * 3.5);
  glowOn(30, k); circ(px, py - 50, 112 * k * pul, k * .9, false, 4); glowOff();
  if (tv > 81.0) { const rk = seg(tv, 81.0, 82.4); circ(px, py - 50, 112 + rk * 260, (1 - rk) * .5, false, 3); }
  headline('FANG', CX, 270, 120, eo(tv, 81.0, .35));
  headline('HEUTE AN.', CX, 400, 120, eo(tv, 81.2, .35));
});

// ---------- compositor ----------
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

window.drawFrame = function (t) {
  const tv = t - VO_OFFSET;
  // 1. scene into the offscreen canvas
  const main = cv.getContext('2d');
  sctx.setTransform(1, 0, 0, 1, 0, 0);
  sctx.globalCompositeOperation = 'source-over';
  sctx.fillStyle = '#000'; sctx.fillRect(0, 0, W, H);
  // draw scenes with the module-level ctx pointing at the offscreen canvas
  drawScenes(tv); drawCaptions(tv);
  // 2. composite: background, scene, bloom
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
  // 3. vignette + grain + fade in/out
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

window.DURATION = DURATION;
})();
