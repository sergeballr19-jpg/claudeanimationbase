// scenes.js — "Du bist wach, aber dein Gehirn fühlt sich an, als würde es noch schlafen." (30 s)
'use strict';
const hand_ = t => ({ x: noise1(t * .35) * 9, y: noise1(t * .3 + 7) * 6, r: noise1(t * .25 + 3) * .004 });
function camApply(c, t, cam, fn) { const h = hand_(t); withCam(c, cam.x + h.x, cam.y + h.y, cam.z, (cam.r || 0) + h.r, fn); }
function pill(c, x, y, w, label, col, k = 1, size = 32) { if (k <= 0) return; c.save(); c.translate(x, y); c.scale(k, k); card(c, 0, 0, w, size * 2.3, { r: size * 1.15 }); text(c, label, 0, 2, size, col, { weight: 900, ls: 3 }); c.restore(); }
// drifting fog, drawn in screen space; density 0..1
function fog(c, t, d, o = {}) {
  if (d <= 0) return; c.save(); c.setTransform(SC, 0, 0, SC, 0, 0);
  const n = 26, col = o.col || [214, 204, 240];
  for (let i = 0; i < n; i++) {
    const sp = .15 + hash(i + 3) * .35, x = ((hash(i) * 2400 + t * 60 * sp * (i % 2 ? 1 : -1) + noise1(t * .2 + i) * 120) % 2400 + 2400) % 2400 - 240, y = 80 + hash(i + 9) * 920 + noise1(t * .15 + i * 3) * 80;
    const r = 260 + hash(i + 5) * 340, a = d * (.18 + .12 * hash(i + 7)) * (o.hole ? clamp(Math.hypot(x - o.hole[0], y - o.hole[1]) / o.hole[2]) : 1);
    const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
  }
  c.restore();
}
// side-view brain, front to the right. lit: {fr, pa, oc, te, ce} in 0..1
const LOBES = { fr: [150, -40, 190, 150, '#ff8fb1'], pa: [-60, -110, 175, 110, '#b79cff'], oc: [-235, -10, 115, 115, '#5ee6b5'], te: [30, 80, 195, 82, '#ffc94a'], ce: [-170, 145, 92, 56, '#7fd3ff'] };
function brainPath(c) { c.beginPath(); c.moveTo(330, -20); c.bezierCurveTo(330, -170, 190, -230, 40, -222); c.bezierCurveTo(-140, -214, -330, -140, -345, 0); c.bezierCurveTo(-352, 90, -290, 160, -200, 150); c.bezierCurveTo(-120, 175, -40, 160, 30, 160); c.bezierCurveTo(140, 160, 240, 150, 290, 90); c.bezierCurveTo(320, 60, 330, 20, 330, -20); c.closePath(); }
function brain(c, x, y, s, t, o = {}) {
  const lit = o.lit || {};
  c.save(); c.translate(x, y); c.scale(s, s);
  // stem
  rr(c, -70, 130, 60, 130, 26); fillWith(c, '#4a3a7a');
  flat(c, cc => brainPath(cc), '#3a2f6a', '#221a46', 10, 10);
  c.save(); brainPath(c); c.clip();
  for (const [k, [lx, ly, rx, ry, col]] of Object.entries(LOBES)) {
    const L = clamp(lit[k] || 0);
    ell(c, lx, ly, rx, ry); fillWith(c, mix('#4a3d86', col, L * .85));
    // gyri
    c.save(); ell(c, lx, ly, rx, ry); c.clip(); c.strokeStyle = mix('#5a4c9c', mix(col, '#3a1840', .45), L); c.globalAlpha = .55; c.lineWidth = 6; c.lineCap = 'round';
    const nf = Math.round(rx * ry / 2400);
    for (let i = 0; i < nf; i++) { const h1 = hash(i * 13 + k.length * 7), h2 = hash(i * 17 + k.length * 3), h3 = hash(i * 5 + k.length);
      const gx = lx + (h1 - .5) * rx * 1.8, gy = ly + (h2 - .5) * ry * 1.8, r = 18 + h3 * 22, a0 = h3 * TAU;
      c.beginPath(); c.arc(gx, gy, r, a0, a0 + Math.PI * 1.3); c.arc(gx + Math.cos(a0 + Math.PI * 1.3) * r * 1.6, gy + Math.sin(a0 + Math.PI * 1.3) * r * 1.6, r * .6, a0 + Math.PI * 2.3, a0 + Math.PI * 1.2, true); c.stroke(); }
    c.restore();
    if (L > 0) { c.save(); c.globalCompositeOperation = 'lighter'; glowDot(c, lx, ly, Math.max(rx, ry) * 1.2, col, .35 * L * (.85 + .15 * Math.sin(t * 6 + lx))); c.restore(); }
  }
  c.strokeStyle = 'rgba(20,12,40,.55)'; c.lineWidth = 10; c.lineCap = 'round'; c.beginPath(); c.moveTo(-250, 60); c.bezierCurveTo(-120, 40, 0, 50, 120, 20); c.stroke();
  if (o.inner) o.inner(c);
  c.restore();
  brainPath(c); c.strokeStyle = rgba('#e9e0ff', .75); c.lineWidth = 6; c.stroke();
  if (o.mask) { // sleep mask + zzz
    c.save(); c.translate(150, -60); c.rotate(-.1); rr(c, -160, -44, 320, 88, 44); fillWith(c, '#2a2350'); c.strokeStyle = '#7d62d6'; c.lineWidth = 6; c.beginPath(); c.moveTo(-160, 0); c.lineTo(-330, -40); c.stroke();
    c.strokeStyle = P.lav; c.lineWidth = 7; c.lineCap = 'round'; for (const sd of [-1, 1]) { c.beginPath(); c.arc(sd * 70, -6, 26, .15 * Math.PI, .85 * Math.PI); c.stroke(); } c.restore();
    for (let i = 0; i < 3; i++) { const q = ((t * .5 + i / 3) % 1); text(c, 'Z', 300 + q * 140, -230 - q * 220, 60 + i * 14 + q * 40, P.lav, { weight: 900, alpha: Math.sin(q * Math.PI) }); }
  }
  c.restore();
}
function alarm(c, x, y, s, t, ring) {
  const sh = ring ? Math.sin(t * 60) * .12 : 0;
  c.save(); c.translate(x, y); c.rotate(sh); c.scale(s, s);
  circ(c, -42, -58, 24); fillWith(c, P.gold); circ(c, 42, -58, 24); fillWith(c, P.gold);
  c.fillStyle = '#2a2350'; c.fillRect(-46, 46, 12, 26); c.fillRect(34, 46, 12, 26);
  flat(c, cc => circ(cc, 0, 0, 70), P.coral, P.coralD, 5, 5); circ(c, 0, 0, 54); fillWith(c, '#fff6ea');
  c.strokeStyle = P.ink; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -36); c.moveTo(0, 0); c.lineTo(24, 10); c.stroke();
  c.restore();
  if (ring) { c.strokeStyle = rgba(P.gold, .9); c.lineWidth = 6; c.lineCap = 'round'; for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + sd * (.5 + i * .35), r0 = 100 * s, r1 = (130 + (t * 8 % 1) * 20) * s; c.beginPath(); c.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0); c.lineTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1); c.stroke(); } }
}

// ================= 1: awake, but the brain still sleeps =================
function sWake(c, t) {
  const tW = T('wach'), tG = T('Gehirn', 1), tS = T('schlafen');
  const cam = { x: kf(t, [[0, -60], [tG, 40], [5.4, 220]]), y: kf(t, [[0, 40], [tG, -40], [5.4, -260]]), z: kf(t, [[0, 1.0], [tG, 1.1], [tS, 1.35], [5.4, 2.2, ei]]) };
  space(c, t, cam, { dim: .3 });
  camApply(c, t, cam, () => {
    platform(c, 0, 380, 900, 90, { glow: .3 });
    // bed
    flat(c, cc => rr(cc, -560, 170, 720, 130, 30), '#5a4fb0', '#3a2f74', 8, 8); rr(c, -600, 60, 60, 300, 24); fillWith(c, '#4a3f98');
    rr(c, -520, 120, 200, 70, 34); fillWith(c, '#efe8ff');
    // Juno sits up, eyes half open, swaying
    const up = eo(pr(t, .15, tW + .2));
    c.save(); c.translate(-330, 260); c.rotate(lerp(-1.35, Math.sin(t * 1.7) * .05, up));
    hero(c, 0, 0, .78, { t, outfit: 'juno', legs: 'stand', eyes: t < tW ? 'closed' : 'half', mouth: t > tS ? 'o' : 'flat', mouthOpen: .3, brow: 'worry', blush: .3, look: .3, headRot: Math.sin(t * 1.3) * .08, armL: { a1: .3, a2: .4 }, armR: { to: [20, -380] }, blinkOff: true });
    c.restore();
    flat(c, cc => { cc.beginPath(); cc.moveTo(-500, 150); cc.quadraticCurveTo(-200, 120, 150, 160); cc.lineTo(160, 300); cc.lineTo(-500, 300); cc.closePath(); }, '#ffb38a', '#d97a5a', 6, 6);
    alarm(c, 330, 250, .9, t, t < tW + .2);
    // the sleeping brain above her head
    const kb = pop(t, tG - .15, .45);
    if (kb > 0) brain(c, 200, -260, .62 * kb, t, { mask: true, lit: {} });
  });
  fog(c, t, .25 + pr(t, tG, tS) * .5);
}

// ================= 2: the brain does not wake all at once =================
function sMap(c, t) {
  const tE = T('Einbildung'), tWa = T('wacht'), tAu = T('auf', 2);
  const cam = { x: kf(t, [[5.0, -80], [tWa, 0], [9.9, 140]]), y: kf(t, [[5.0, -20], [9.9, -40]]), z: kf(t, [[5.0, 1.5], [tE, 1.05], [tWa, 1.0], [9.9, 1.25]]) };
  space(c, t, cam);
  const on = (t0) => eo(pr(t, t0, t0 + .35)) * (.85 + .15 * Math.sin(t * 9));
  camApply(c, t, cam, () => {
    brain(c, 0, -20, 1.25, t, { lit: { oc: on(tWa - .1), ce: on(tWa + .35), te: on(tWa + .7), pa: on(tAu - .35), fr: 0 },
      inner: cc => { // scan sweep on "Einbildung"
        const sp = pr(t, tE - .2, tE + .7); if (sp > 0 && sp < 1) { const x = lerp(-380, 360, sp); cc.save(); cc.globalCompositeOperation = 'lighter'; const g = cc.createLinearGradient(x - 60, 0, x + 20, 0); g.addColorStop(0, 'rgba(127,211,255,0)'); g.addColorStop(1, 'rgba(127,211,255,.6)'); cc.fillStyle = g; cc.fillRect(x - 60, -260, 80, 520); cc.restore(); } } });
    // the front stays dark and foggy
    const kf_ = pr(t, tWa + .9, tAu + .2);
    if (kf_ > 0) { c.save(); c.globalAlpha = kf_; for (let i = 0; i < 7; i++) glowDot(c, 190 * 1.25 + Math.cos(t + i) * 60, -70 + Math.sin(t * .8 + i * 2) * 60, 140, '#d6ccf0', .35); c.restore(); }
    // tiny light switches popping on
    [['oc', tWa - .1], ['ce', tWa + .35], ['te', tWa + .7], ['pa', tAu - .35]].forEach(([k, t0]) => { const L = LOBES[k], q = pop(t, t0, .3); if (q > 0) { c.save(); c.translate(L[0] * 1.25, L[1] * 1.25 - 20); c.scale(q, q); rr(c, -22, -34, 44, 68, 12); fillWith(c, '#f7f1ff'); rr(c, -10, -24, 20, 26, 6); fillWith(c, L[4]); c.restore(); } });
  });
}

// ================= 3: the thinking part takes longest =================
function sFront(c, t) {
  const tV = T('vordere'), tD = T('Denken'), tL = T('längsten');
  const cam = { x: kf(t, [[9.4, 140], [tV, 200], [13.9, 230]]), y: kf(t, [[9.4, -40], [13.9, -60]]), z: kf(t, [[9.4, 1.25], [tV + .3, 1.7, eio], [13.9, 1.85]]) };
  space(c, t, cam);
  const load = Math.min(.34, eo(pr(t, tD - .2, tL)) * .34) + (t > tL ? Math.sin((t - tL) * 2) * .005 : 0);
  camApply(c, t, cam, () => {
    brain(c, 0, -20, 1.25, t, { lit: { oc: .9, ce: .9, te: .9, pa: .9, fr: load * .9 } });
    c.save(); c.globalAlpha = .9; for (let i = 0; i < 8; i++) glowDot(c, 237 + Math.cos(t * .9 + i) * 70, -70 + Math.sin(t * .7 + i * 2) * 70, 150, '#d6ccf0', .3); c.restore();
    const kp = pop(t, tD - .1, .35);
    if (kp > 0) { c.save(); c.translate(230, -170); c.scale(kp * .8, kp * .8); card(c, 0, 0, 380, 150, {}); text(c, 'DENKEN · PLANEN', 0, -36, 28, P.coral, { weight: 900, ls: 2 }); bar(c, -150, 26, 300, 26, load, P.coral);
      if (t > tL - .2) { c.save(); c.translate(160, 26); c.rotate(t * 8); c.strokeStyle = '#fff'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.arc(0, 0, 14, 0, 4.5); c.stroke(); c.restore(); }
      c.restore(); }
    // a pointer to the front of the brain
    
  });
}

// ================= 4: sleep loss, water, stress brake the networks =================
const NODES = (() => { const n = []; for (let i = 0; i < 26; i++) n.push([-760 + (i % 7) * 250 + (hash(i) - .5) * 120, -330 + Math.floor(i / 7) * 220 + (hash(i + 9) - .5) * 100]); return n; })();
const EDGES = (() => { const e = []; NODES.forEach((a, i) => NODES.forEach((b, j) => { if (j > i && Math.hypot(a[0] - b[0], a[1] - b[1]) < 330) e.push([i, j]); })); return e; })();
function sNet(c, t) {
  const tSm = T('Schlafmangel'), tWs = T('Wasser'), tSt = T('Stress'), tB = T('bremst');
  const cam = { x: 0, y: kf(t, [[13.4, 0], [19.8, 20]]), z: kf(t, [[13.4, 1.25], [tSm, 1.0], [tB, .95], [19.8, 1.08]]), r: kf(t, [[13.4, -.02], [19.8, .02]]) };
  space(c, t, cam);
  const brake = eo(pr(t, tB - .1, tB + .8)), hits = [tSm, tWs, tSt].filter(x => t > x).length;
  const slow = 1 - hits * .12 - brake * .55;
  camApply(c, t, cam, () => {
    EDGES.forEach(([i, j], k) => { const [x1, y1] = NODES[i], [x2, y2] = NODES[j]; c.strokeStyle = rgba(P.lav, .25 + .2 * slow); c.lineWidth = 3; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
      // a signal pulse travelling along the edge; speed and brightness drop
      const ph = ((t * (.9 * slow + .08) + hash(k) * 7) % 1); const px = lerp(x1, x2, ph), py = lerp(y1, y2, ph); c.save(); c.globalCompositeOperation = 'lighter'; glowDot(c, px, py, 26, P.sky, .3 + .6 * slow); c.restore(); });
    NODES.forEach(([x, y], i) => { circ(c, x, y, 18); fillWith(c, mix('#4a3d86', P.mint, .3 + .6 * slow * (.6 + .4 * Math.sin(t * 4 + i)))); });
  });
  // the three brakes (screen space)
  c.save(); c.setTransform(SC, 0, 0, SC, 0, 0);
  [[tSm, 'SCHLAFMANGEL', 'moon'], [tWs, 'ZU WENIG WASSER', 'drop'], [tSt, 'STRESS', 'bolt']].forEach(([t0, lbl, ic], i) => {
    const k = pop(t, t0 - .08, .35); if (k <= 0) return; const x = 380 + i * 580, y = 150;
    c.save(); c.translate(x, y + Math.sin(t * 2 + i) * 4); c.scale(k, k); card(c, 0, 0, 440, 120, {});
    c.save(); c.translate(-160, 0);
    if (ic === 'moon') { circ(c, 0, 0, 30); fillWith(c, P.gold); circ(c, 14, -10, 28); fillWith(c, P.card); }
    if (ic === 'drop') { c.beginPath(); c.moveTo(0, -34); c.quadraticCurveTo(30, 6, 0, 30); c.quadraticCurveTo(-30, 6, 0, -34); fillWith(c, P.sky); }
    if (ic === 'bolt') { c.beginPath(); c.moveTo(8, -36); c.lineTo(-18, 6); c.lineTo(2, 6); c.lineTo(-8, 36); c.lineTo(20, -8); c.lineTo(0, -8); c.closePath(); fillWith(c, P.coral); }
    c.restore(); text(c, lbl, 30, 2, 30, '#fff', { weight: 900, ls: 1 }); c.restore();
  });
  // speed gauge
  const kg = pop(t, tB - .2, .35);
  if (kg > 0) { c.translate(W / 2, 930); c.scale(kg, kg); card(c, 0, 0, 520, 90, { r: 45 }); text(c, 'SIGNALTEMPO', -200, 2, 24, P.lav, { align: 'left', weight: 800, ls: 3 }); bar(c, 20, 0, 200, 22, clamp(slow), slow > .5 ? P.mint : P.coral); }
  c.restore();
  fog(c, t, brake * .45);
}

// ================= 5: deep sleep clears waste; without it, the fog stays =================
function sNight(c, t) {
  const tT = T('Tiefschlaf'), tR = T('räumt'), tWe = T('weg'), tF = T('Fehlt'), tN = T('Nebel', 1);
  const cam = { x: kf(t, [[19.3, 0], [24.9, 0]]), y: kf(t, [[19.3, -40], [tF, -60], [24.9, -40]]), z: kf(t, [[19.3, 1.15], [tR, 1.0], [tF, 1.02], [24.9, 1.3]]) };
  space(c, t, cam, { dim: .2 });
  const woke = t > tF, wash = pr(t, tR - .2, tWe + .3) * (woke ? 1 - pr(t, tF, tF + .3) : 1);
  camApply(c, t, cam, () => {
    // sleeping Juno below
    c.save(); c.translate(-60, 420); c.rotate(-Math.PI / 2 + (woke ? .35 * eo(pr(t, tF, tF + .3)) : 0)); hero(c, 0, 0, .55, { t, outfit: 'juno', eyes: woke ? 'wide' : 'closed', mouth: woke ? 'o' : 'smile', blinkOff: true, armL: { a1: .2, a2: .2 }, armR: { a1: .2, a2: .2 } }); c.restore();
    rr(c, -380, 380, 760, 60, 24); fillWith(c, '#4a3f98');
    brain(c, 0, -120, 1.0, t, { lit: { oc: .4, ce: .4, te: .4, pa: .4, fr: .3 }, inner: cc => {
      // glymphatic wash: blue waves flowing through, carrying debris out to the left
      if (wash > 0) { cc.save(); cc.globalAlpha = wash * .55; for (let j = 0; j < 4; j++) { cc.beginPath(); for (let i = 0; i <= 40; i++) { const x = 380 - i * 20, y = -180 + j * 100 + Math.sin(i * .5 + t * 5 + j) * 22; i ? cc.lineTo(x, y) : cc.moveTo(x, y); } cc.strokeStyle = '#7fd3ff'; cc.lineWidth = 34; cc.lineCap = 'round'; cc.stroke(); } cc.restore(); }
      for (let i = 0; i < 40; i++) {
        const bx = -320 + hash(i) * 620, by = -190 + hash(i + 4) * 320;
        const out = woke ? 0 : eio(clamp((t - tR - hash(i + 8) * .9) / 1.2));
        const accum = woke ? pr(t, tF + hash(i) * .6, tF + .6 + hash(i) * .6) : 1 - out;
        const x = bx - out * 700, a = woke ? accum : 1 - out * .9;
        circ(cc, x, by + Math.sin(t * 3 + i) * 4, 9 + hash(i + 2) * 7); fillWith(cc, rgba('#ffb05a', clamp(a)));
      }
    } });
    if (woke) alarm(c, 330, 330, .7, t, t < tF + .8);
  });
  fog(c, t, pr(t, tF + .2, tN + .3) * 1.0);
  const fl = hit(t, tF, .25); if (fl > 0) { c.save(); c.setTransform(SC, 0, 0, SC, 0, 0); c.fillStyle = `rgba(255,250,240,${fl * .5})`; c.fillRect(0, 0, W, H); c.restore(); }
}

// ================= 6: do you know this fog? =================
function sEnd(c, t) {
  const cam = { x: 0, y: kf(t, [[24.6, -20], [30, 0]]), z: kf(t, [[24.6, 1.25], [30, 1.05]]) };
  space(c, t, cam, { dim: .2 });
  camApply(c, t, cam, () => {
    platform(c, 0, 400, 600, 80, { glow: .5 });
    hero(c, 0, 380, .95, { t, outfit: 'juno', eyes: 'half', look: Math.sin(t * .8) * .5, lookY: -.2, mouth: 'flat', brow: 'worry', armR: { to: [40, -400] }, armL: { a1: .3, a2: .3 } });
    for (let i = 0; i < 3; i++) { const q = ((t * .6 + i / 3) % 1); circ(c, 60 + Math.sin(q * 6 + i) * 30, -120 - q * 160, 10 + q * 24); fillWith(c, rgba('#e6dcff', (1 - q) * .7)); }
  });
  // fog thick, a clearing opens around her face as the question is asked
  fog(c, t, 1, { hole: [W / 2, 560, lerp(10, 420, eo(pr(t, 25.0, 27.0)))] });
  c.save(); c.setTransform(SC, 0, 0, SC, 0, 0);
  const L1 = ['KENNST', 'DU', 'DIESEN'], L2 = ['NEBEL', 'IM', 'KOPF?'], times = WORDS.filter(w => w.p === 5).map(w => w.s);
  const drawLine = (words, y, size, base) => { c.font = `900 ${size}px "Inter Display", Inter, sans-serif`; const sp = size * .28; const ws = words.map(w => c.measureText(w).width); let x = W / 2 - (ws.reduce((a, b) => a + b, 0) + sp * (words.length - 1)) / 2;
    words.forEach((w, i) => { const k = pop(t, times[base + i] - .04, .35); if (k > 0) { c.save(); c.translate(x + ws[i] / 2, y + (1 - Math.min(1, k)) * 26); c.scale(k, k); text(c, w, 0, 8, size, 'rgba(20,8,40,.55)', { weight: 900 }); text(c, w, 0, 0, size, w === 'NEBEL' ? P.lav : '#FFF6EA', { weight: 900 }); c.restore(); } x += ws[i] + sp; }); };
  drawLine(L1, 140, 92, 0); drawLine(L2, 258, 92, 3);
  const kp = pop(t, T('Schreib\'s') - .1, .4);
  if (kp > 0) { c.translate(W / 2, 985 + Math.sin(t * 4) * 4); c.scale(kp, kp); card(c, 0, 0, 620, 86, { r: 43, fill: 'rgba(30,18,40,.88)', border: rgba(P.lav, .8) }); text(c, 'Schreib\'s in die Kommentare', -26, 2, 34, '#FFF6EA', { weight: 800 });
    c.strokeStyle = P.lav; c.lineWidth = 6; c.lineCap = 'round'; c.lineJoin = 'round'; const by = Math.sin(t * 6) * 4; c.beginPath(); c.moveTo(262, -14 + by); c.lineTo(262, 16 + by); c.moveTo(248, 4 + by); c.lineTo(262, 18 + by); c.lineTo(276, 4 + by); c.stroke(); }
  c.restore();
}
