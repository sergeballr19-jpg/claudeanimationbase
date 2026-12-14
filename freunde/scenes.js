// scenes.js — "Was, wenn dein bester Freund nur deshalb dein bester Freund ist, weil ein Lehrer euch nebeneinandergesetzt hat?"
'use strict';
const hand_ = t => ({ x: noise1(t * .35) * 9, y: noise1(t * .3 + 7) * 6, r: noise1(t * .25 + 3) * .004 });
function camApply(c, t, cam, fn) { const h = hand_(t); withCam(c, cam.x + h.x, cam.y + h.y, cam.z, (cam.r || 0) + h.r, fn); }
const JUNO = { outfit: 'juno' }, MO = { outfit: 'mo', curls: true, hairCol: '#6b3a2a', hairColS: '#4f2a1e' };
const KJ = { kid: true, outfit: 'kid' }, KM = { kid: true, outfit: 'kidmo', curls: true, hairCol: '#6b3a2a', hairColS: '#4f2a1e' };
const PEOPLE = [{ outfit: 'sixties' }, { outfit: 'stranger', curls: true, hairCol: '#2a1a14' }, { outfit: 'medieval', hairCol: '#c98a3a' }, { outfit: 'victorian', hairCol: '#1d1630' }, { outfit: 'egypt', curls: true, hairCol: '#3a2a1a' }, { outfit: 'stone', hairCol: '#8a4a2a' }];
function pill(c, x, y, w, label, col, k = 1, size = 32) { if (k <= 0) return; c.save(); c.translate(x, y); c.scale(k, k); card(c, 0, 0, w, size * 2.3, { r: size * 1.15 }); text(c, label, 0, 2, size, col, { weight: 900, ls: 3 }); c.restore(); }
// the golden thread between two people (sag, glow, thickness)
function thread(c, x1, y1, x2, y2, t, o = {}) {
  const a = o.a ?? 1, w = o.w ?? 4, p = o.p ?? 1; if (a <= 0 || p <= 0) return;
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + (o.sag ?? 60) + Math.sin(t * 2 + x1 * .01) * 6;
  const pt = u => { const v = 1 - u; return [v * v * x1 + 2 * v * u * mx + u * u * x2, v * v * y1 + 2 * v * u * my + u * u * y2]; };
  c.save(); c.globalAlpha *= a; c.lineCap = 'round';
  const path = () => { c.beginPath(); for (let i = 0; i <= 30 * p; i++) { const [x, y] = pt(i / 30); i ? c.lineTo(x, y) : c.moveTo(x, y); } };
  c.globalCompositeOperation = 'lighter'; path(); c.strokeStyle = rgba(o.col || P.gold, .35); c.lineWidth = w * 4; c.filter = 'blur(6px)'; c.stroke(); c.filter = 'none';
  c.globalCompositeOperation = 'source-over'; path(); c.strokeStyle = o.col || P.gold; c.lineWidth = w; c.stroke();
  if (o.rope) { c.strokeStyle = 'rgba(160,100,20,.55)'; c.lineWidth = 2; for (let i = 1; i < 30 * p; i += 2) { const [x, y] = pt(i / 30), [x2_, y2_] = pt((i + .6) / 30); c.beginPath(); c.moveTo(x, y - w * .4); c.lineTo(x2_, y2_ + w * .4); c.stroke(); } }
  if (o.spark) { const [sx, sy] = pt(((t * .7) % 1)); glowDot(c, sx, sy, 22, '#fff2c0', .9 * a); }
  c.restore();
}
function desk(c, x, y, w) { flat(c, cc => rr(cc, x - w / 2, y - 26, w, 34, 10), '#c98f5a', '#8a5a34', 0, 8); c.fillStyle = '#6a4630'; c.fillRect(x - w / 2 + 20, y + 8, 14, 90); c.fillRect(x + w / 2 - 34, y + 8, 14, 90); rr(c, x - w / 2 + 8, y + 8, w - 16, 54, 8); fillWith(c, '#a8744a'); }
function die(c, x, y, s, rot, face) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); flat(c, cc => rr(cc, -50, -50, 100, 100, 22), '#fff6ea', '#c9bfe0', 6, 8);
  const P_ = { 1: [[0, 0]], 2: [[-22, -22], [22, 22]], 3: [[-24, -24], [0, 0], [24, 24]], 4: [[-22, -22], [22, -22], [-22, 22], [22, 22]], 5: [[-24, -24], [24, -24], [0, 0], [-24, 24], [24, 24]], 6: [[-22, -26], [22, -26], [-22, 0], [22, 0], [-22, 26], [22, 26]] };
  for (const [px, py] of P_[face]) { circ(c, px, py, 10); fillWith(c, P.coral); } c.restore();
}
function bigHand(c, x, y, t, o = {}) { // a giant hand reaching down from above, fingers pinching
  c.save(); c.translate(x, y); c.rotate(o.rot || 0); c.lineCap = 'round';
  c.save(); c.translate(8, 8); c.beginPath(); c.moveTo(0, -60); c.lineTo(0, -1400); c.strokeStyle = '#3a4a8a'; c.lineWidth = 150; c.stroke(); c.restore();
  c.beginPath(); c.moveTo(0, -60); c.lineTo(0, -1400); c.strokeStyle = '#4f62b0'; c.lineWidth = 150; c.stroke();
  rr(c, -82, -120, 164, 40, 14); fillWith(c, '#e9e2f7');
  flat(c, cc => ell(cc, 0, -10, 80, 92), P.skin, P.skinS, 6, 6);
  const pinch = o.pinch ?? 0;
  flat(c, cc => { cc.beginPath(); cc.ellipse(-34 + pinch * 18, 80, 20, 52, .15, 0, TAU); }, P.skin, P.skinS, 3, 3);
  flat(c, cc => { cc.beginPath(); cc.ellipse(30 - pinch * 18, 76, 20, 50, -.2, 0, TAU); }, P.skin, P.skinS, 3, 3);
  c.restore();
}

// ================= 1: the teacher's hand (hook) =================
function sHook(c, t) {
  const tF = T('Freund', 1), tF2 = T('Freund', 2), tN = T('nebeneinandergesetzt');
  const cam = { x: kf(t, [[0, 80], [2.4, 40], [tN, 0], [6.9, 0]]), y: kf(t, [[0, -60], [2.4, 20], [tN, 60], [6.9, 90]]), z: kf(t, [[0, 1.55], [2.4, 1.3], [3.6, 1.25], [tN + .1, .72, eio], [6.9, .66]]) };
  space(c, t, cam, { warm: .35 });
  // Juno is carried in and set down next to Mo
  const land = 1.35, jx = kf(t, [[0, 520], [land, 70, eio]]), jy = kf(t, [[0, -120], [land - .2, 200], [land, 300, eo]]);
  camApply(c, t, cam, () => {
    platform(c, 0, 470, 1500, 120, { glow: .5, warm: .35 });
    // the rest of the class (appears as the camera pulls back)
    const rows = [[-620, 330], [620, 330], [-620, 620], [620, 620], [0, 620]];
    rows.forEach(([x, y], r) => { [-70, 70].forEach((dx, k) => hero(c, x + dx, y, .72, { t, seed: r * 2 + k, kid: true, ...PEOPLE[(r * 2 + k) % 6], outfit: (r + k) % 2 ? 'kid' : 'kidmo', look: dx < 0 ? .5 : -.5, eyes: 'open', mouth: 'smile', blinkOff: false })); desk(c, x, y - 150, 330); });
    // Mo, already seated
    hero(c, -70, 300, .8, { t, ...KM, look: t > land ? .9 : .2, lookY: t < land ? -.5 : 0, eyes: t > tF2 ? 'happy' : 'open', mouth: t > tF2 ? 'grin' : 'o', brow: 'up', blush: .7 });
    // Juno: dangling in the pinch, then set down
    const held = t < land + .15;
    hero(c, jx, jy, .8, { t, ...KJ, look: held ? -.6 : -.9, eyes: held ? 'wide' : t > tF2 ? 'happy' : 'open', mouth: held ? 'o' : t > tF2 ? 'grin' : 'smile', legs: held ? 'float' : 'stand', rot: held ? Math.sin(t * 5) * .12 : 0, armL: held ? { a1: 2.4, a2: .2 } : { a1: .2, a2: .2 }, armR: held ? { a1: 2.4, a2: -.2 } : { a1: .2, a2: .2 }, blush: .8 });
    desk(c, 0, 150, 360);
    // the thread snaps into place on "Freund"
    thread(c, -70, 0, jx, 0, t, { p: eo(pr(t, tF - .1, tF + .4)), w: 3 + hit(t, tF2, .5) * 5, a: 1, sag: 50, spark: true });
    // the teacher's hand
    const hx = kf(t, [[0, 560], [land, 70, eio], [land + .9, 240], [tN - .2, 160], [tN + .1, 120, eo], [6.9, 900, ei]]), hy = kf(t, [[0, -560], [land, -170, eio], [land + .9, -520], [tN - .2, -260], [tN + .1, -110, eo], [6.9, -900, ei]]);
    bigHand(c, hx, hy, t, { pinch: t < land + .1 ? 1 : 0, rot: kf(t, [[0, -.25], [land, 0]]) });
  });
}

// ================= 2: chance, more powerful than we think =================
function sDice(c, t) {
  const tZ = T('Zufall', 1), tA = T('auch'), tFo = T('Forschung'), tZ2 = T('Zufall', 2), tM = T('mächtiger');
  const cam = { x: kf(t, [[6.4, -40], [tFo, 0], [13.9, 40]]), y: 0, z: kf(t, [[6.4, 1.15], [tFo, 1.0], [tM, .82, eio], [13.9, .72]]), r: kf(t, [[6.4, .03], [13.9, -.02]]) };
  space(c, t, cam);
  camApply(c, t, cam, () => {
    const roll = (t0, x0, x1, face, i) => { const p = pr(t, t0 - .7, t0); const x = lerp(x0, x1, eo(p)), y = -40 - Math.abs(Math.sin(p * Math.PI * 2.5)) * 200 * (1 - p) + (1 - p) * -200; die(c, x, y, 2.6 * (1 - pr(t, tFo + .2, tFo + .7) * .6), (1 - eo(p)) * 9 + i * .2, p < 1 ? 1 + (Math.floor(t * 14 + i) % 6) : face); };
    if (t < tFo + 1.2) { c.save(); c.globalAlpha = 1 - pr(t, tFo + .6, tFo + 1.2); roll(tZ, -1100, -180, 5, 0); roll(tA, 1100, 200, 3, 1); c.restore(); }
    // the network of people: pips become people, friendships light up between neighbours
    const kN = pr(t, tFo - .1, tFo + .6);
    if (kN > 0) {
      const N = 46, pts = []; for (let i = 0; i < N; i++) { const a = i * 2.399, r = 70 * Math.sqrt(i + 1) * 1.1; pts.push([Math.cos(a) * r * 1.5, Math.sin(a) * r * .95]); }
      const grow = pr(t, tZ2 - .2, 13.6);
      for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) { const d = Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]); if (d > 190) continue; const on = grow * N * 1.4 > (i + j) * .5 + hash(i * 99 + j) * 8;
        if (on) thread(c, pts[i][0], pts[i][1], pts[j][0], pts[j][1], t, { w: 3, sag: 10, a: .85 * kN }); }
      pts.forEach(([x, y], i) => { const k = pop(t, tFo - .1 + i * .012, .3) * kN; if (k <= 0) return; c.save(); c.translate(x, y); c.scale(k, k); circ(c, 0, -14, 16); fillWith(c, [P.hood, '#3fc9a0', '#FF7A59', P.lav, P.sky][i % 5]); rr(c, -18, 2, 36, 30, 14); fillWith(c, [P.hoodS, '#279a78', '#d9533a', P.lavD, '#3a8fb0'][i % 5]); c.restore(); });
    }
  });
}

// ================= 3: the dorm (Festinger, Schachter & Back) =================
const INTR = ['ball', 'book', 'music', 'chess', 'ball', 'music', 'book', 'chess', 'book', 'ball'];
function interestIcon(c, k, x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); card(c, 0, 0, 64, 64, { r: 18, fill: '#2a2152' });
  if (k === 'ball') { circ(c, 0, 0, 18); fillWith(c, '#fff6ea'); c.strokeStyle = P.ink; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 18, .5, 2.6); c.stroke(); }
  if (k === 'book') { rr(c, -20, -14, 18, 28, 3); fillWith(c, P.coral); rr(c, 2, -14, 18, 28, 3); fillWith(c, P.sky); }
  if (k === 'music') { c.fillStyle = P.gold; circ(c, -8, 12, 8); c.fill(); circ(c, 14, 8, 8); c.fill(); c.fillRect(-2, -16, 4, 28); c.fillRect(20, -20, 4, 28); c.fillRect(-2, -18, 26, 6); }
  if (k === 'chess') { c.fillStyle = P.lav; circ(c, 0, -12, 9); c.fill(); c.beginPath(); c.moveTo(-10, 16); c.lineTo(-5, -4); c.lineTo(5, -4); c.lineTo(10, 16); c.fill(); rr(c, -14, 14, 28, 6, 3); c.fill(); }
  c.restore(); }
function sDorm(c, t) {
  const tP = T('Fünfzigern'), tS = T('Studentenwohnheim'), tFr = T('Freundschaften'), tK = T('kaum'), tT = T('Türen'), tW = T('Wer', 1), tWo = T('wohnte');
  const cam = { x: kf(t, [[13.3, -300], [tS, -80], [tT, 0], [24.2, 40]]), y: kf(t, [[13.3, -60], [tS, -20], [24.2, 20]]), z: kf(t, [[13.3, 1.35], [tS, .95], [tT, .9], [tW, 1.0], [24.2, 1.08]]) };
  space(c, t, cam, { warm: .2 });
  camApply(c, t, cam, () => {
    const kb = eo(pr(t, 13.5, tS));
    c.save(); c.translate(0, (1 - kb) * 400);
    flat(c, cc => rr(cc, -880, -380, 1760, 740, 26), '#2e2760', '#1c1740', 12, 10);
    c.beginPath(); c.moveTo(-920, -380); c.lineTo(0, -560); c.lineTo(920, -380); c.closePath(); fillWith(c, '#3a2f74');
    rr(c, -880, -20, 1760, 16, 6); fillWith(c, '#1c1740');
    const doors = []; for (let f = 0; f < 2; f++) for (let i = 0; i < 5; i++) doors.push([-700 + i * 350, f ? 330 : -40, f * 5 + i]);
    const lit = pr(t, tT - .1, tT + .3);
    doors.forEach(([x, y, i]) => { rr(c, x - 62, y - 220, 124, 220, 14); fillWith(c, mix('#4f3f92', '#ffcf70', lit * (.6 + .4 * Math.sin(t * 3 + i)))); circ(c, x + 40, y - 110, 8); fillWith(c, P.gold); text(c, String((y > 0 ? 100 : 200) + (i % 5) + 1), x, y - 190, 20, '#fff', { weight: 800, alpha: .6 }); });
    // residents
    doors.forEach(([x, y, i]) => { const k = pop(t, tS - .2 + i * .05, .3); if (k <= 0) return; hero(c, x - 110, y + 10, .38 * k, { t, seed: i, ...PEOPLE[i % 6], look: (i % 2 ? .6 : -.6), eyes: 'open', mouth: 'smile', blinkOff: false }); });
    // interests: dashed links between equal interests (that mostly do not matter)
    const ki = pr(t, tFr - .1, tFr + .3), kx = pr(t, tK, tK + .4);
    if (ki > 0) {
      doors.forEach(([x, y, i]) => interestIcon(c, INTR[i], x - 110, y - 250, ki));
      for (let i = 0; i < 10; i++) for (let j = i + 1; j < 10; j++) if (INTR[i] === INTR[j] && Math.abs((i % 5) - (j % 5)) > 1) { const [x1, y1] = doors[i], [x2, y2] = doors[j];
        c.save(); c.globalAlpha = ki * (1 - kx * .85); c.setLineDash([12, 12]); c.lineDashOffset = -t * 30; c.strokeStyle = P.lav; c.lineWidth = 4; c.beginPath(); c.moveTo(x1 - 110, y1 - 250); c.quadraticCurveTo((x1 + x2) / 2 - 110, Math.min(y1, y2) - 420, x2 - 110, y2 - 250); c.stroke(); c.restore(); }
      if (kx > 0) { c.save(); c.globalAlpha = kx; c.strokeStyle = P.coral; c.lineWidth = 18; c.lineCap = 'round'; const q1 = eo(pr(kx, 0, .5)), q2 = eo(pr(kx, .5, 1)); c.beginPath(); c.moveTo(-80, -540); c.lineTo(-80 + 160 * q1, -540 + 160 * q1); if (q2 > 0) { c.moveTo(80, -540); c.lineTo(80 - 160 * q2, -540 + 160 * q2); } c.stroke(); c.restore(); }
    }
    // neighbours become friends
    for (let i = 0; i < 10; i++) { if (i % 5 === 4) continue; const [x1, y1] = doors[i], [x2] = doors[i + 1]; thread(c, x1 + 20, y1 - 120, x2 - 20, y1 - 120, t, { p: eo(pr(t, tW + (i % 5) * .15 + (i > 4 ? .3 : 0), tW + .6 + (i % 5) * .15 + (i > 4 ? .3 : 0))), w: 6, sag: 30 }); }
    for (let i = 0; i < 8; i++) { const k = pop(t, tWo + .3 + i * .08, .3); if (k > 0) { c.save(); c.translate(-525 + (i % 4) * 350, (i < 4 ? -40 : 330) - 165); c.scale(k * 1.3, k * 1.3); c.beginPath(); c.moveTo(0, 14); c.bezierCurveTo(-24, -2, -16, -22, 0, -10); c.bezierCurveTo(16, -22, 24, -2, 0, 14); fillWith(c, P.coral); c.restore(); } }
    c.restore();
  });
  c.save(); c.setTransform(SC, 0, 0, SC, 0, 0); pill(c, 220, 110, 280, '1950', P.gold, pop(t, tP - .1, .35) * (1 - pr(t, 22.8, 23.3)), 34); c.restore();
}

// ================= 4: the police academy (Segal) =================
const NAMES = ['ADLER', 'BAUER', 'BECK', 'BERG', 'DORN', 'EBERT', 'FISCHER'];
const SHUF = [4, 0, 6, 2, 5, 1, 3];
function sPolice(c, t) {
  const tPo = T('Polizeischule'), tAl = T('Alphabet'), tW = T('Wer', 2), tSa = T('saß'), tWu = T('wurde', 2);
  const cam = { x: kf(t, [[23.9, 200], [tAl, 0], [31.6, -40]]), y: kf(t, [[23.9, -40], [tSa, 0], [31.6, 40]]), z: kf(t, [[23.9, 1.2], [tAl, .92], [tSa, .95], [31.6, 1.05]]) };
  space(c, t, cam);
  camApply(c, t, cam, () => {
    // floating alphabet
    const ka = pr(t, tAl - .1, tAl + .4) * (1 - pr(t, tSa, tSa + .5));
    if (ka > 0) 'ABCDEFGHIJKLMNOP'.split('').forEach((ch, i) => text(c, ch, -900 + i * 120, -400 + Math.sin(t * 2 + i) * 14, 90, i % 3 ? P.lav : P.gold, { weight: 900, alpha: ka * (.4 + .6 * pop(t, tAl - .1 + i * .03, .3)) }));
    // cadets: shuffled, then sorted by name, then seated
    const sortP = eio(pr(t, tW, tW + 1.1)), sit = eio(pr(t, tSa - .1, tSa + .5));
    const n = NAMES.length;
    platform(c, 0, 360, 1100, 90, { glow: .4 });
    for (let k = 0; k < n; k++) {
      const slot0 = SHUF.indexOf(k), x = lerp(-780 + slot0 * 260, -780 + k * 260, sortP), y = 330 - Math.sin(sortP * Math.PI) * (k % 2 ? 60 : -30) + sit * 20;
      const kk = pop(t, tPo - .1 + k * .06, .3); if (kk <= 0) continue;
      hero(c, x, y, .62 * kk, { t, seed: k, outfit: 'police', cap: '#2a3870', ...(k % 3 === 1 ? { curls: false, hairCol: '#c98a3a' } : k % 3 === 2 ? { hairCol: '#2a1a14' } : {}), look: sit > .5 ? (k % 2 ? -.8 : .8) : 0, eyes: 'open', mouth: t > tWu ? 'grin' : 'flat', brow: 'neutral', blinkOff: false });
      // name tag
      c.save(); c.translate(x, y - 340 * .62 - 150); card(c, 0, 0, 190, 54, { r: 14, fill: '#f7f1ff', border: false }); text(c, NAMES[k], 0, 2, 26, '#2a2147', { weight: 900, ls: 1 }); c.restore();
    }
    if (sit > 0) { c.save(); c.globalAlpha = sit; for (let k = 0; k < n; k++) desk(c, -780 + k * 260, 260 + 10, 220); c.restore(); }
    for (let k = 0; k < n - 1; k++) thread(c, -780 + k * 260 + 40, 160, -780 + (k + 1) * 260 - 40, 160, t, { p: eo(pr(t, tWu - .2 + k * .08, tWu + .3 + k * .08)), w: 6, sag: 30, spark: k === 2 });
  });
  c.save(); c.setTransform(SC, 0, 0, SC, 0, 0); pill(c, 290, 110, 420, 'POLIZEISCHULE', P.sky, pop(t, tPo - .1, .35) * (1 - pr(t, 30.6, 31.2)), 30); c.restore();
}

// ================= 5: Leipzig: seats by lottery (Back, Schmukle & Egloff) =================
function sLeipzig(c, t) {
  const tL = T('Leipzig'), tZu = T('zufällige'), tJ = T('Jahr'), tSi = T('Sitznachbarn');
  const cam = { x: kf(t, [[31.2, -260], [tZu, -60], [tJ, 0], [39.3, 30]]), y: kf(t, [[31.2, 0], [39.3, 0]]), z: kf(t, [[31.2, 1.15], [tZu, .95], [tSi, .9], [39.3, .96]]) };
  space(c, t, cam, { warm: .15 });
  camApply(c, t, cam, () => {
    // lottery drum
    const kd = pop(t, tL - .1, .4);
    if (kd > 0) { c.save(); c.translate(-650, 0); c.scale(kd, kd); c.rotate(t * (t > tZu - .3 && t < tZu + 1.2 ? 9 : 1)); c.strokeStyle = P.lav; c.lineWidth = 10; circ(c, 0, 0, 150); c.stroke(); for (let i = 0; i < 8; i++) { c.rotate(TAU / 8); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 150); c.stroke(); } c.restore();
      c.save(); c.translate(-650, 0); c.scale(kd, kd); for (let i = 0; i < 9; i++) { circ(c, Math.cos(t * 3 + i) * 80, 40 + Math.sin(t * 4 + i * 2) * 60, 20); fillWith(c, [P.gold, P.coral, P.mint][i % 3]); } c.restore(); c.fillStyle = '#4a4470'; c.fillRect(-660, 150, 20, 230); }
    // lecture hall: 3 rows of 6 seats
    const seats = []; for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) seats.push([-150 + i * 170, -230 + r * 250, r * 6 + i]);
    seats.forEach(([x, y]) => { rr(c, x - 64, y + 40, 128, 40, 12); fillWith(c, '#3a2f74'); });
    const order = seats.map((_, i) => i).sort((a, b) => hash(a + 3) - hash(b + 3));
    seats.forEach(([x, y, i]) => {
      const tt = tZu + order.indexOf(i) * .07, p = eo(pr(t, tt, tt + .4)); if (p <= 0) return;
      if (p < 1) { circ(c, lerp(-650, x, p), lerp(0, y - 40, p) - Math.sin(p * Math.PI) * 160, 22); fillWith(c, [P.gold, P.coral, P.mint][i % 3]); return; }
      const k = pop(t, tt + .35, .3); hero(c, x, y + 40, .38 * k, { t, seed: i, ...PEOPLE[i % 6], look: (i % 2 ? -.6 : .6), eyes: 'open', mouth: 'smile', blinkOff: false });
    });
    // one year later
    const ky = pop(t, tJ - .2, .35); if (ky > 0) { c.save(); c.translate(780, -400); c.scale(ky, ky); card(c, 0, 0, 260, 90, { r: 45 }); text(c, '+1 JAHR', 0, 3, 40, P.gold, { weight: 900, ls: 2 }); c.restore(); }
    // neighbours more likely friends: threads mostly between adjacent seats
    seats.forEach(([x, y, i]) => { if (i % 6 < 5) thread(c, x + 30, y - 60, x + 140, y - 60, t, { p: eo(pr(t, tSi + (i % 6) * .05 + Math.floor(i / 6) * .1, tSi + .5 + (i % 6) * .05)), w: 5, sag: 22, a: hash(i * 7) > .25 ? 1 : 0 }); });
    [[0, 14], [3, 16]].forEach(([a, b], k) => { const [x1, y1] = seats[a], [x2, y2] = seats[b]; thread(c, x1, y1 - 60, x2, y2 - 60, t, { p: eo(pr(t, tSi + .9 + k * .2, tSi + 1.4 + k * .2)), w: 2, sag: 40, a: .45, col: P.lav }); });
  });
  c.save(); c.setTransform(SC, 0, 0, SC, 0, 0); pill(c, 230, 110, 300, 'LEIPZIG', P.mint, pop(t, tL - .1, .35) * (1 - pr(t, 38.4, 38.9)), 32); c.restore();
}

// ================= 6: why: proximity = repetition (mere exposure) =================
function sRepeat(c, t) {
  const tWa = T('Warum'), tWi = T('Wiederholung'), tMo = T('mögen'), tNi = T('Nicken'), tG1 = T('Gespräch', 1), tG2 = T('Gespräch', 2), tV = T('Vertrauen');
  const cam = { x: 0, y: kf(t, [[38.9, 0], [tNi, 20], [48.5, 40]]), z: kf(t, [[38.9, 1.0], [tWi, .95], [tNi - .2, 1.0], [tNi + .4, 1.3, eio], [48.5, 1.45]]) };
  space(c, t, cam, { warm: pr(t, tNi, tV) * .6 });
  // number of encounters: speeds up on "Wiederholung"
  const enc = Math.floor(clamp(Math.pow(pr(t, tWi - .1, tNi - .2), 1.6) * 100, 0, 100));
  camApply(c, t, cam, () => {
    emote(c, '?', 0, -260, 2.6 * (1 - pr(t, tWa + .9, tWa + 1.2)), t, tWa - .05);
    platform(c, 0, 360, 900, 90, { glow: .4 });
    // passing each other in a loop until they stop and face each other
    const stop = t > tNi - .2, ph = (t - tWi) * 2.6;
    const swing = stop ? 0 : Math.sin(ph * Math.PI);
    const jx = stop ? -190 : swing * 420, mx = stop ? 190 : -swing * 420, dir = Math.cos(ph * Math.PI);
    const nod = stop ? Math.max(0, Math.sin(pr(t, tNi, tNi + .6) * Math.PI * 2)) : 0;
    hero(c, jx, 330, .9, { t, ...JUNO, flip: !stop && dir < 0, legs: stop ? 'stand' : 'walk', walk: t * 10, look: stop ? .9 : -.2, headDY: nod * 12, eyes: stop ? 'open' : 'open', mouth: t > tG2 ? 'grin' : 'smile', brow: 'up', blush: .5 + pr(t, tMo, tV) * .4 });
    hero(c, mx, 330, .9, { t, ...MO, flip: stop ? true : dir > 0, legs: stop ? 'stand' : 'walk', walk: t * 10 + 1, look: stop ? .9 : -.2, headDY: nod * 12, mouth: t > tG2 ? 'grin' : 'smile', brow: 'up', blush: .5 + pr(t, tMo, tV) * .4 });
    // conversation bubbles that merge into trust
    const kb = pr(t, tG1 - .2, tG1 + .2), mg = eio(pr(t, tG2, tV));
    if (kb > 0) for (let i = 0; i < 4; i++) { const k = pop(t, tG1 - .2 + i * .18, .3); if (k <= 0) continue; const bx = lerp((i % 2 ? 120 : -120) + (i % 2 ? 60 : -60) * Math.floor(i / 2), 0, mg), by = lerp(-170 - i * 50, -230, mg);
      c.save(); c.translate(bx, by); c.scale(k * (1 - mg * .5), k * (1 - mg * .5)); rr(c, -70, -36, 140, 72, 30); fillWith(c, i % 2 ? '#d9fff0' : '#fff2d8'); for (let d = 0; d < 3; d++) { circ(c, -30 + d * 30, 0, 8); fillWith(c, '#8c80b8'); } c.restore(); }
    if (mg > .6) { const k = pop(t, tV - .1, .4); c.save(); c.translate(0, -230); c.scale(k * 1.6, k * 1.6); c.beginPath(); c.moveTo(0, 30); c.bezierCurveTo(-50, -2, -34, -42, 0, -18); c.bezierCurveTo(34, -42, 50, -2, 0, 30); fillWith(c, P.coral); c.restore(); }
    thread(c, jx + 40, 130, mx - 40, 130, t, { w: 2 + enc * .09, sag: 40, a: .3 + enc / 140, spark: stop, rope: enc > 60 });
  });
  // encounter + liking meter (screen space)
  c.save(); c.setTransform(SC, 0, 0, SC, 0, 0);
  const km = pop(t, tWi - .1, .35) * (1 - pr(t, tNi + .2, tNi + .6));
  if (km > 0) { c.translate(W - 330, 150); c.scale(km, km); card(c, 0, 0, 520, 200, {}); text(c, 'BEGEGNUNGEN', -220, -56, 24, P.lav, { align: 'left', weight: 800, ls: 3 }); text(c, '×' + enc, 220, -56, 40, '#fff', { align: 'right', weight: 900 });
    text(c, 'SYMPATHIE', -220, 22, 24, P.lav, { align: 'left', weight: 800, ls: 3 }); bar(c, -220, 66, 440, 24, Math.min(1, .1 + enc / 110), P.coral); }
  c.restore();
}

// ================= 7: tension: are they replaceable? =================
function sReplace(c, t) {
  const tH = T('Heißt'), tAu = T('austauschbar'), tAn = T('anderer'), tAs = T('anderes');
  const cam = { x: 0, y: kf(t, [[47.9, -20], [55.4, 0]]), z: kf(t, [[47.9, 1.3], [tAu, 1.05], [tAn, .95], [55.4, .82]]), r: kf(t, [[47.9, 0], [tAu, .04], [55.4, -.03]]) };
  const split = eio(pr(t, tAn - .2, tAs + .3));
  space(c, t, cam, { dim: .55 });
  const world = (dx, friendIdx, tint) => {
    camApply(c, t, { ...cam, x: cam.x - dx }, () => {
      platform(c, 0, 360, 520, 70, { glow: .3 });
      desk(c, 0, 190, 420);
      hero(c, -110, 330, .85, { t, ...JUNO, look: .9, eyes: 'open', mouth: 'flat', brow: 'worry' });
      // the friend flickers between possible people
      const shuffle = t > tAu - .3 && t < tAn ? Math.floor(t * 12) : friendIdx;
      const f = shuffle === -1 ? MO : PEOPLE[((shuffle % 6) + 6) % 6];
      hero(c, 110, 330, .85, { t, ...f, flip: true, look: .9, eyes: 'open', mouth: 'smile' });
      thread(c, -70, 120, 70, 120, t, { w: 4, sag: 30, a: .7 * (1 - Math.abs(Math.sin(t * 9)) * .5) });
      if (tint) { c.fillStyle = tint; c.fillRect(-1200, -900, 2400, 1800); }
    });
  };
  if (split <= 0) world(0, -1);
  else { // three possible lives
    const sw = W / 3;
    [[-1, 2, 'rgba(90,140,255,.10)'], [0, -1, null], [1, 4, 'rgba(255,90,140,.10)']].forEach(([k, fi, tint]) => {
      c.save(); c.setTransform(SC, 0, 0, SC, 0, 0); const x0 = W / 2 + k * sw * split - sw / 2 - (1 - split) * sw; const w_ = lerp(W, sw - 14, split);
      c.beginPath(); c.rect(W / 2 + k * (sw * split) - w_ / 2, 0, w_, H); c.clip(); c.setTransform(SC, 0, 0, SC, 0, 0);
      c.translate(k * sw * split, 0); world(0, fi, tint); c.restore();
      if (k !== 1) { c.save(); c.setTransform(SC, 0, 0, SC, 0, 0); c.fillStyle = `rgba(10,6,24,${split})`; c.fillRect(W / 2 + (k + .5) * sw * split - 7, 0, 14, H); c.restore(); }
    });
  }
  // unsettling vignette pulse
  c.save(); c.setTransform(SC, 0, 0, SC, 0, 0); c.fillStyle = `rgba(30,0,20,${.12 + .08 * Math.sin(t * 4)})`; c.fillRect(0, 0, W, H); c.restore();
}

// ================= 8: the reveal: chance seats you, moments make the friend =================
const MOMENTS = ['sandwich', 'laugh', 'umbrella', 'five', 'phone', 'heart', 'ball', 'music'];
function momentIcon(c, k, x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); circ(c, 0, 0, 40); fillWith(c, '#2a2152'); c.strokeStyle = P.gold; c.lineWidth = 4; c.stroke();
  if (k === 'sandwich') { c.beginPath(); c.moveTo(-22, 12); c.lineTo(22, 12); c.lineTo(0, -18); c.closePath(); fillWith(c, '#f2cf8f'); c.fillStyle = P.mint; c.fillRect(-14, 4, 28, 5); }
  if (k === 'laugh') { circ(c, 0, 0, 22); fillWith(c, P.gold); c.beginPath(); c.arc(0, 2, 12, 0, Math.PI); fillWith(c, P.ink); }
  if (k === 'umbrella') { c.beginPath(); c.arc(0, 0, 24, Math.PI, 0); fillWith(c, P.coral); c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 20); c.arc(-6, 20, 6, 0, Math.PI); c.stroke(); }
  if (k === 'five') { flat(c, cc => ell(cc, 0, 4, 16, 18), P.skin, P.skinS, 2, 2); c.fillStyle = P.skin; for (let i = 0; i < 4; i++) { rr(c, -14 + i * 8, -22, 6, 18, 3); c.fill(); } }
  if (k === 'phone') { rr(c, -12, -22, 24, 44, 6); fillWith(c, '#1e1838'); rr(c, -8, -16, 16, 30, 3); fillWith(c, '#bfe9ff'); }
  if (k === 'heart') { c.beginPath(); c.moveTo(0, 18); c.bezierCurveTo(-28, 0, -20, -24, 0, -10); c.bezierCurveTo(20, -24, 28, 0, 0, 18); fillWith(c, P.coral); }
  if (k === 'ball') { circ(c, 0, 0, 20); fillWith(c, '#fff6ea'); c.strokeStyle = P.ink; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 20, .5, 2.6); c.stroke(); }
  if (k === 'music') { c.fillStyle = P.gold; circ(c, -8, 12, 7); c.fill(); circ(c, 12, 8, 7); c.fill(); c.fillRect(-2, -16, 4, 28); c.fillRect(18, -20, 4, 28); c.fillRect(-2, -18, 24, 6); }
  c.restore(); }
function sReveal(c, t) {
  const tN = T('Nein'), tV = T('Verrückteres'), tZ = T('Zufall', 3), tSi = T('sitzt', 1), tD = T('daraus'), tH = T('hundert'), tDa = T('danach');
  const cam = { x: kf(t, [[54.9, 0], [tD, 0], [64.9, 0]]), y: kf(t, [[54.9, -20], [tD, -40], [64.9, -60]]), z: kf(t, [[54.9, 1.25], [tV, 1.05], [tD, 1.0], [tH, .88], [64.9, .84]]) };
  space(c, t, cam, { warm: kf(t, [[54.9, .2], [tH, .8]]) });
  const n = Math.floor(clamp(eio(pr(t, tD, tDa + .4)) * 100, 0, 100));
  camApply(c, t, cam, () => {
    // shards of the three lives fall away on "Nein"
    if (t < tN + .9) for (let i = 0; i < 14; i++) { const q = pr(t, tN, tN + .9); c.save(); c.globalAlpha = 1 - q; c.translate((hash(i) - .5) * 1600, (hash(i + 4) - .5) * 800 + q * q * 900); c.rotate(q * (hash(i + 9) - .5) * 6); c.beginPath(); c.moveTo(-60, -40); c.lineTo(70, -20); c.lineTo(10, 60); c.closePath(); fillWith(c, '#3a2f74'); c.restore(); }
    platform(c, 0, 360, 820, 90, { glow: .6, warm: .5 });
    // chance: a die only sets the two chairs
    const kd = pop(t, tZ - .3, .4) * (1 - pr(t, tD - .2, tD + .2));
    if (kd > 0) { const p = pr(t, tZ - .3, tZ + .3); die(c, 0, -260 + (1 - eo(p)) * -200, 1.3 * kd, (1 - eo(p)) * 8, p < 1 ? 1 + (Math.floor(t * 14) % 6) : 2); text(c, 'ZUFALL', 0, -110, 36, P.lav, { weight: 900, ls: 4, alpha: kd * pr(t, tZ, tZ + .2) }); }
    const chairs = eo(pr(t, tZ + .1, tSi + .2));
    [-230, 230].forEach((x, i) => { c.save(); c.globalAlpha = chairs; rr(c, x - 70, 230, 140, 26, 10); fillWith(c, '#5a4fb0'); c.fillStyle = '#3a2f74'; c.fillRect(x - 60, 256, 12, 90); c.fillRect(x + 48, 256, 12, 90); rr(c, x - 70 + (i ? 120 : 0), 80, 20, 170, 8); fillWith(c, '#5a4fb0'); c.restore(); });
    const sit = pr(t, tSi - .2, tSi + .2);
    hero(c, lerp(-700, -230, eo(sit)), 300, .82, { t, ...JUNO, look: .9, eyes: n > 40 ? 'happy' : 'open', mouth: n > 20 ? 'grin' : 'smile', brow: 'up', blush: .5 + n / 200, legs: sit < 1 ? 'walk' : 'stand', walk: t * 10 });
    hero(c, lerp(700, 230, eo(sit)), 300, .82, { t, ...MO, flip: true, look: .9, eyes: n > 40 ? 'happy' : 'open', mouth: n > 20 ? 'grin' : 'smile', brow: 'up', blush: .5 + n / 200, legs: sit < 1 ? 'walk' : 'stand', walk: t * 10 + 1 });
    // a hundred moments braid the thread into a rope
    thread(c, -190, 70, 190, 70, t, { w: 3 + n * .16, sag: 30, a: sit, rope: n > 10, spark: true });
    for (let i = 0; i < n; i++) { const a = -Math.PI * .92 + (i / 100) * Math.PI * .84, r = 470 + (i % 3) * 64; const k = pop(t, tD + (i / 100) * (tDa + .4 - tD), .25);
      momentIcon(c, MOMENTS[i % 8], Math.cos(a) * r * 1.35, -60 + Math.sin(a) * r * .82, .55 * k); }
  });
  c.save(); c.setTransform(SC, 0, 0, SC, 0, 0); const kc = pop(t, tD - .05, .35);
  if (kc > 0) { c.translate(W / 2, 128); c.scale(kc, kc); card(c, 0, 0, 440, 96, { r: 48 }); text(c, n + ' MOMENTE', 0, 3, 44, P.gold, { weight: 900, ls: 2 }); } c.restore();
}

// ================= 9: right now, next to you =================
function sNow(c, t) {
  const tG = T('genau'), tJe = T('jemand'), tK = T('kennst');
  const cam = { x: kf(t, [[64.3, 0], [tJe, 60], [73, 90]]), y: kf(t, [[64.3, -40], [73, -10]]), z: kf(t, [[64.3, .9], [tJe, 1.15], [73, 1.32]]) };
  space(c, t, cam, { warm: .45 });
  camApply(c, t, cam, () => {
    // a tram ride through space: window frames passing, a bench
    for (let i = -3; i <= 3; i++) { const x = ((i * 520 - t * 160) % 3640 + 3640) % 3640 - 1820; c.strokeStyle = 'rgba(200,190,255,.25)'; c.lineWidth = 16; rr(c, x - 220, -420, 440, 380, 40); c.stroke(); }
    rr(c, -1300, 80, 2600, 40, 14); fillWith(c, '#5a4fb0'); rr(c, -1300, 120, 2600, 260, 0); fillWith(c, '#2e2760'); c.fillStyle = '#d9c9ff'; c.fillRect(-1300, 70, 2600, 8);
    const sway = Math.sin(t * 1.7) * 4;
    hero(c, -170, 330 + sway, .9, { t, ...JUNO, look: kf(t, [[64.3, -.4], [tJe, .3], [tK, 1]]), eyes: 'open', mouth: t > tK ? 'smile' : 'flat', brow: 'neutral', phone: t < tJe, phoneGlow: true, armR: t < tJe ? { to: [56, -250] } : { a1: .25, a2: .3 } });
    hero(c, 190, 330 + sway, .9, { t, outfit: 'stranger', curls: true, hairCol: '#2a1a14', flip: true, look: kf(t, [[64.3, -.5], [tJe + .6, -.4], [tK + .2, .9]]), eyes: 'open', mouth: t > tK + .3 ? 'smile' : 'flat', brow: 'neutral', blush: .5 });
    // the faint first thread: a possibility
    thread(c, -120, 130, 140, 130, t, { w: 2, sag: 30, a: pr(t, tJe, tK) * (.4 + .3 * Math.sin(t * 5)), p: eo(pr(t, tJe, tK + .3)), spark: t > tK });
  });
  // the closing question, word-synced
  c.save(); c.setTransform(SC, 0, 0, SC, 0, 0);
  const L1 = ['WIE', 'HAST', 'DU', 'DEINEN'], L2 = ['BESTEN', 'FREUND', 'KENNENGELERNT?'], times = WORDS.filter(w => w.p === 9).map(w => w.s);
  const drawLine = (words, y, size, base) => { c.font = `900 ${size}px "Inter Display", Inter, sans-serif`; const sp = size * .28; const ws = words.map(w => c.measureText(w).width); let x = W / 2 - (ws.reduce((a, b) => a + b, 0) + sp * (words.length - 1)) / 2;
    words.forEach((w, i) => { const k = pop(t, times[base + i] - .04, .35); if (k > 0) { c.save(); c.translate(x + ws[i] / 2, y + (1 - Math.min(1, k)) * 26); c.scale(k, k); text(c, w, 0, 8, size, 'rgba(20,8,20,.55)', { weight: 900 }); text(c, w, 0, 0, size, w === 'FREUND' ? P.gold : '#FFF6EA', { weight: 900 }); c.restore(); } x += ws[i] + sp; }); };
  drawLine(L1, 140, 84, 0); drawLine(L2, 248, 84, 4);
  const kp = pop(t, 71.4, .4);
  if (kp > 0) { c.translate(W / 2, 990 + Math.sin(t * 4) * 4); c.scale(kp, kp); card(c, 0, 0, 600, 86, { r: 43, fill: 'rgba(30,18,40,.85)', border: rgba(P.gold, .7) }); text(c, 'Erzähl es in den Kommentaren', -26, 2, 34, '#FFF6EA', { weight: 800 });
    c.strokeStyle = P.gold; c.lineWidth = 6; c.lineCap = 'round'; c.lineJoin = 'round'; const by = Math.sin(t * 6) * 4; c.beginPath(); c.moveTo(258, -14 + by); c.lineTo(258, 16 + by); c.moveTo(244, 4 + by); c.lineTo(258, 18 + by); c.lineTo(272, 4 + by); c.stroke(); }
  c.restore();
}
