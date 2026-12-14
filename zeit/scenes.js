// scenes.js — "Warum hat sich ein Sommer als Kind wie eine Ewigkeit angefühlt?"
'use strict';
const hand_ = t => ({ x: noise1(t * .35) * 9, y: noise1(t * .3 + 7) * 6, r: noise1(t * .25 + 3) * .004 });
function camApply(c, t, cam, fn) { const h = hand_(t); withCam(c, cam.x + h.x, cam.y + h.y, cam.z, (cam.r || 0) + h.r, fn); }
const SUMMER = ['sun', 'wave', 'ice', 'ball', 'shell', 'kite', 'star'];
const SKY = ['#ffd9a0', '#ff9f7a'];
function sun(c, x, y, r, t) {
  c.save(); c.globalCompositeOperation = 'lighter'; glowDot(c, x, y, r * 3.2, '#ffb45a', .45); c.restore();
  c.save(); c.translate(x, y); c.rotate(t * .05); c.fillStyle = 'rgba(255,214,120,.18)';
  for (let i = 0; i < 12; i++) { c.rotate(TAU / 12); c.beginPath(); c.moveTo(-r * .18, 0); c.lineTo(0, -r * 2.4); c.lineTo(r * .18, 0); c.fill(); } c.restore();
  circ(c, x, y, r); fillWith(c, '#ffd36a'); circ(c, x - r * .18, y - r * .18, r * .72); fillWith(c, '#ffe39a');
}
function cloud(c, x, y, s, a = 1) { c.save(); c.globalAlpha *= a; c.fillStyle = '#ffe9dc'; [[0, 0, 60], [-60, 14, 42], [60, 12, 46], [-25, -28, 44], [28, -24, 40]].forEach(([dx, dy, r]) => { circ(c, x + dx * s, y + dy * s, r * s); c.fill(); }); c.restore(); }
function island(c, x, y, rx, warm, t) {
  platform(c, x, y, rx, rx * .11, { warm, glow: .4, glowCol: '#ffcf80' });
  for (let i = 0; i < 46; i++) { const gx = x - rx * .9 + i * rx * 1.8 / 46 + hash(i) * 10, gy = y - rx * .02 + Math.sin(i * 1.7) * rx * .045; grassBlade(c, gx, gy, 26 + hash(i + 3) * 30, Math.sin(t * 1.6 + i * .4) * 6, 6, mix('#4a8f5a', '#7fbf6a', hash(i + 9))); }
}
function bigClock(c, x, y, r, t, o = {}) {
  c.save(); c.globalAlpha *= o.alpha ?? 1;
  circ(c, x, y, r); c.fillStyle = o.fill || 'rgba(183,156,255,.08)'; c.fill(); c.strokeStyle = o.col || rgba(P.lav, .8); c.lineWidth = r * .04; c.stroke();
  for (let i = 0; i < 60; i++) { const a = i / 60 * TAU, l = i % 5 ? .05 : .12; c.lineWidth = i % 5 ? r * .01 : r * .025; c.beginPath(); c.moveTo(x + Math.cos(a) * r * (.92 - l), y + Math.sin(a) * r * (.92 - l)); c.lineTo(x + Math.cos(a) * r * .92, y + Math.sin(a) * r * .92); c.stroke(); }
  const hand = (a, l, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.sin(a) * r * l, y - Math.cos(a) * r * l); c.stroke(); };
  hand(o.h ?? 1.2, .5, r * .05, o.col || P.lav); hand(o.m ?? 4.4, .72, r * .035, o.col || P.lav); hand(o.s ?? 0, .82, r * .015, P.coral);
  circ(c, x, y, r * .05); fillWith(c, P.coral); c.restore();
}
function headPath(c) {
  c.beginPath(); c.moveTo(-150, 300); c.bezierCurveTo(-160, 200, -250, 150, -250, 0); c.bezierCurveTo(-250, -200, -100, -270, 30, -260); c.bezierCurveTo(170, -250, 230, -150, 225, -50);
  c.lineTo(235, -10); c.bezierCurveTo(250, 30, 285, 60, 270, 85); c.bezierCurveTo(262, 95, 240, 98, 238, 105); c.bezierCurveTo(250, 120, 245, 135, 236, 140);
  c.bezierCurveTo(248, 155, 240, 175, 225, 185); c.bezierCurveTo(210, 215, 170, 225, 120, 225); c.lineTo(90, 300); c.closePath();
}
function popsicle(c, x, y, s, bite = 0) { c.save(); c.translate(x, y); c.scale(s, s); rr(c, -6, 0, 12, 46, 5); fillWith(c, '#e8c590'); rr(c, -26, -90, 52, 96, 24); fillWith(c, P.coral); rr(c, -26, -90, 52, 34, 22); fillWith(c, '#ffb3c0'); rr(c, -18, -80, 10, 70, 5); fillWith(c, 'rgba(255,255,255,.35)'); c.restore(); }
function pill(c, x, y, w, label, col, k = 1, size = 32) { if (k <= 0) return; c.save(); c.translate(x, y); c.scale(k, k); card(c, 0, 0, w, size * 2.3, { r: size * 1.15 }); text(c, label, 0, 2, size, col, { weight: 900, ls: 3 }); c.restore(); }
function strip(c, x, y, n, sp, h, col = '#141029') { rr(c, x - 30, y - h / 2, n * sp + 60, h, 14); fillWith(c, col); c.fillStyle = 'rgba(255,255,255,.18)'; for (let i = 0; i < n * sp / 26 + 2; i++) { c.fillRect(x - 20 + i * 26, y - h / 2 + 8, 12, 9); c.fillRect(x - 20 + i * 26, y + h / 2 - 17, 12, 9); } }

// ================= 1: the endless summer (hook) =================
function sHook(c, t) {
  const tD = 4.55; // the drop lands
  const cam = { x: kf(t, [[0, 128], [3.4, 40], [5.3, 10]]), y: kf(t, [[0, 110], [3.4, -40], [5.3, -30]]), z: kf(t, [[0, 2.7], [3.4, 1.06, eio], [5.3, .98]]) };
  space(c, t, cam, { warm: 1 });
  const tE = T('Ewigkeit');
  camApply(c, t, cam, () => {
    bigClock(c, -420, -260, 330, t, { alpha: .9 * pr(t, tE - .4, tE + .3), s: (t - tE) * .02, m: 4.4, h: 1.2, col: 'rgba(255,230,200,.55)', fill: 'rgba(255,220,180,.05)' });
    sun(c, -420, -260, 130, t);
    cloud(c, 520 + t * 6, -330, 1.1); cloud(c, -900 + t * 4, -60, .8, .8);
    icon(c, 'kite', 640 + Math.sin(t * .8) * 30, -120 + Math.cos(t * 1.1) * 20, 1.4, t);
    c.strokeStyle = 'rgba(255,240,220,.4)'; c.lineWidth = 2; c.beginPath(); c.moveTo(640 + Math.sin(t * .8) * 30, -60 + Math.cos(t * 1.1) * 20); c.quadraticCurveTo(560, 120, 480, 330); c.stroke();
    island(c, 0, 330, 820, 1, t);
    // the kid and the slow-motion drop
    const k = 0.9, hx = 60, hy = 330;
    hero(c, hx, hy, k, { t, kid: true, outfit: 'kid', eyes: t < tD + .1 ? 'open' : 'happy', lookY: t < tD ? .2 + .5 * pr(t, .3, tD) : 0, look: .5, mouth: t < tD ? 'o' : 'grin', mouthOpen: .3, brow: 'up', blush: .7, sprout: .1,
      armR: { to: [74, -236] }, armL: { a1: .25, a2: .2 },
      prop: (cc, aL, aR) => { popsicle(cc, aR[4] + 4, aR[5] - 14, .9); } });
    // drop: falls from the popsicle tip in slow motion (local hand ≈ (74,-174) after the kid offset)
    const dx = hx + 80 * k, dy0 = hy + (-236 + 62 - 64) * k, dy1 = hy - 6, p = pr(t, .25, tD);
    if (t < tD) { const yy = lerp(dy0, dy1, p * p); c.beginPath(); c.moveTo(dx, yy - 22); c.quadraticCurveTo(dx + 15, yy, dx, yy + 10); c.quadraticCurveTo(dx - 15, yy, dx, yy - 22); fillWith(c, P.coral); circ(c, dx - 4, yy - 2, 4); fillWith(c, '#ffd0d8'); }
    else { const q = pr(t, tD, tD + .6); for (let i = 0; i < 9; i++) { const a = -Math.PI * (.1 + i * .1); circ(c, dx + Math.cos(a) * q * 90, dy1 + Math.sin(a) * q * 70 + q * q * 60, 7 * (1 - q)); fillWith(c, P.coral); } c.save(); c.translate(dx, dy1); c.scale(1, .3); c.strokeStyle = rgba(P.coral, 1 - q); c.lineWidth = 6; circ(c, 0, 0, q * 120); c.stroke(); c.restore(); }
    // floating motes, nearly frozen: time is stretched
    c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 30; i++) glowDot(c, -700 + hash(i) * 1400, -300 + hash(i + 5) * 600 + Math.sin(t * .3 + i) * 8, 5 + hash(i + 7) * 6, '#ffe0a0', .55); c.restore();
  });
}

// ================= 2: six weeks, then suddenly December =================
function sCalendar(c, t) {
  const t6 = T('Sechs'), tE = T('Endlose');
  const cam = { x: kf(t, [[5.0, 0], [9.4, 120]]), y: kf(t, [[5.0, -60], [tE, -20], [9.4, 260, eio]]), z: kf(t, [[5.0, 1.12], [tE, 1.0], [9.4, .86]]), r: kf(t, [[5, .02], [9.4, -.02]]) };
  space(c, t, cam, { warm: 1 });
  camApply(c, t, cam, () => {
    const W0 = 7 * 128 + 40, x0 = -W0 / 2;
    const rows = Math.round(kf(t, [[5, 6], [tE, 6], [9.0, 12]]));
    card(c, 0, -380 + (rows * 104 + 150) / 2, W0, rows * 104 + 150, { fill: '#fbf3e6', border: false, r: 30 });
    text(c, 'SOMMERFERIEN', 0, -320, 52, P.coralD, { weight: 900, ls: 6 });
    for (let i = 0; i < rows * 7; i++) {
      const r = Math.floor(i / 7), col = i % 7, x = x0 + 20 + 64 + col * 128, y = -230 + r * 104;
      const k = pop(t, t6 - .1 + Math.min(i, 41) * .055 + (i >= 42 ? (i - 42) * .02 + .2 : 0), .3); if (k <= 0) continue;
      c.save(); c.translate(x, y); c.scale(k, k); rr(c, -56, -44, 112, 88, 16); fillWith(c, ['#ffe3b8', '#ffd2c4', '#d9f2e4', '#ffe8a8'][(i * 7 + r) % 4]);
      text(c, String(i + 1), -38, -26, 20, 'rgba(90,50,40,.55)', { weight: 800 }); icon(c, SUMMER[(i * 3) % 7], 6, 6, .8, t + i); c.restore();
    }
    hero(c, x0 - 120, 120, .78, { t, kid: true, outfit: 'kid', eyes: 'happy', mouth: 'grin', brow: 'up', armL: { a1: 2.6 + Math.sin(t * 6) * .2, a2: .2 }, armR: { a1: .3, a2: .2 }, look: .7 });
  });
}
const MONTHS = ['JUNI', 'JULI', 'AUGUST', 'SEPTEMBER', 'OKTOBER', 'NOVEMBER', 'DEZEMBER'];
function sDecember(c, t) {
  const tH = T('heute'), tD = T('Dezember');
  const cam = { x: kf(t, [[9.1, 120], [tD, 80], [12.4, 60]]), y: kf(t, [[9.1, 0], [12.4, -20]]), z: kf(t, [[9.1, .96], [tD, 1.06], [tD + .25, 1.16, eo], [12.4, 1.2]]) };
  space(c, t, cam, { warm: 0, dim: .1 });
  camApply(c, t, cam, () => {
    platform(c, 0, 330, 700, 70, { glow: .4 });
    // wall calendar with flipping pages, faster and faster
    const p = clamp(Math.pow(pr(t, tH + .15, tD), .55) * (MONTHS.length - 1) + (t >= tD ? 1 : 0), 0, MONTHS.length - 1);
    const cur = Math.floor(p), fl = p - cur;
    const cx = 320, cy = -60;
    c.save(); c.translate(cx, cy);
    card(c, 0, 0, 420, 480, { fill: '#2a2152' }); rr(c, -190, -220, 380, 440, 20); fillWith(c, '#f7f1ff');
    const pageBody = (m) => { rr(c, -190, -220, 380, 110, 20); fillWith(c, m === 6 ? '#7fb8ff' : '#ffb35a'); c.fillRect(-190, -140, 380, 30);
      text(c, MONTHS[m], 0, -165, 50, '#fff', { weight: 900, ls: 3 }); for (let i = 0; i < 28; i++) { rr(c, -170 + (i % 7) * 48, -90 + Math.floor(i / 7) * 70, 40, 56, 8); fillWith(c, '#e9e2f7'); } if (m === 6) icon(c, 'snow', 120, 150, 1.1); };
    pageBody(Math.min(cur + 1, 6));
    if (cur < 6) { c.save(); c.scale(1, Math.cos(fl * Math.PI / 2) * (1 - fl * .1)); c.translate(0, -fl * 60); pageBody(cur); c.restore(); }
    c.restore();
    for (let i = 0; i < 4; i++) { circ(c, cx - 130 + i * 86, cy - 236, 12); fillWith(c, '#9a94b8'); }
    const shock = t > tD;
    hero(c, -340, 330, .95, { t, eyes: shock ? 'wide' : 'open', look: .9, mouth: shock ? 'o' : 'flat', mouthOpen: .6, brow: shock ? 'up' : 'neutral', squash: -hit(t, tD, .3) * .6, sweat: shock ? 1 : 0,
      armR: { to: [60, -250] }, armL: shock ? { to: [-30, -330] } : { a1: .2, a2: .2 }, prop: (cc, aL, aR) => icon(cc, 'coffee', aR[4] + 6, aR[5] - 26, .9) });
  });
  // snow
  if (t > tD) { c.save(); c.setTransform(SC, 0, 0, SC, 0, 0); const a = pr(t, tD, tD + .4); for (let i = 0; i < 90; i++) { const x = (hash(i) * W + Math.sin(t + i) * 30) % W, y = ((hash(i + 3) * H + (t - tD) * (80 + hash(i + 8) * 120)) % (H + 20)) - 10; c.globalAlpha = a * (.5 + .5 * hash(i + 2)); circ(c, x, y, 2 + hash(i + 5) * 5); fillWith(c, '#f2f6ff'); } c.restore(); }
}

// ================= 3: the proportional theory =================
function sMath(c, t) {
  const tM = T('Mathematik'), tF = T('Für'), tY = T('Jahr'), tFi = T('fünfzig'), tFz = T('Fünfzigstel'), tK = T('Klingt');
  const cam = { x: kf(t, [[12.1, -80], [tF, 0], [21.1, 60]]), y: kf(t, [[12.1, -40], [21.1, 0]]), z: kf(t, [[12.1, 1.15], [tF, 1.0], [tFi, 1.04], [21.1, 1.1]]) };
  space(c, t, cam, { warm: .35 });
  const morph = eio(pr(t, tFi - .1, tFz + .2));
  camApply(c, t, cam, () => {
    // equation card
    const ke = pop(t, tM - .1, .4);
    if (ke > 0) { c.save(); c.translate(0, -380); c.scale(ke, ke); card(c, 0, 0, 640, 110, { r: 55 }); text(c, '1 JAHR  ÷  DEIN ALTER', 0, 3, 46, P.gold, { weight: 900, ls: 3 }); c.restore(); }
    // the life pie
    const kp = pop(t, tF - .05, .45), px = 330, py = 60, R = 250;
    if (kp > 0) {
      c.save(); c.translate(px, py); c.scale(kp, kp);
      circ(c, 0, 0, R + 18); fillWith(c, '#221a46'); circ(c, 0, 0, R); fillWith(c, '#3a2f74');
      const N = Math.round(lerp(5, 50, morph)), frac = 1 / lerp(5, 50, morph);
      const hl = pr(t, tY - .05, tY + .3);
      c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, R, -Math.PI / 2, -Math.PI / 2 + TAU * frac); c.closePath(); c.fillStyle = mix('#3a2f74', P.gold, hl); c.fill();
      c.strokeStyle = '#221a46'; c.lineWidth = lerp(8, 3, morph); for (let i = 0; i < N; i++) { const a = -Math.PI / 2 + i / N * TAU; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * R, Math.sin(a) * R); c.stroke(); }
      circ(c, 0, 0, R * .42); fillWith(c, '#221a46');
      const pct = morph < .5 ? '20 %' : '2 %';
      c.save(); const kk = morph > .3 && morph < .7 ? 1 - Math.sin((morph - .3) / .4 * Math.PI) * .6 : 1; c.scale(kk, kk); text(c, pct, 0, 4, 78, morph < .5 ? P.gold : P.coral, { weight: 900, alpha: pr(t, tY, tY + .3) }); c.restore();
      c.restore();
      const fr = morph < .5 ? '1 / 5' : '1 / 50';
      text(c, 'EIN JAHR = ' + fr + ' DES LEBENS', px, py - R - 66, 34, '#fff', { weight: 900, ls: 2, alpha: pr(t, T('Fünftel') - .1, T('Fünftel') + .2) });
    }
    // the person ages from 5 to 50
    const kid = morph < .5, puff = Math.sin(pr(t, tFi - .1, tFi + .45) * Math.PI);
    hero(c, -430, 330, kid ? .9 : .92, { t, kid, outfit: kid ? 'kid' : 'juno', eyes: kid ? 'happy' : 'open', mouth: kid ? 'grin' : 'flat', brow: kid ? 'up' : 'neutral', look: .8, armL: { a1: .2, a2: .2 }, armR: kid ? { a1: 2.5, a2: .3 } : { a1: .25, a2: .2 } });
    if (puff > 0) { c.save(); c.globalAlpha = puff; [[-60, -140, 90], [40, -200, 110], [-10, -70, 100], [60, -90, 80]].forEach(([dx, dy, r]) => { circ(c, -430 + dx, 330 + dy, r * (.6 + puff * .5)); fillWith(c, '#efe8ff'); }); c.restore(); }
    pill(c, -430, kid ? -110 : -180, 260, kid ? '5 JAHRE' : '50 JAHRE', kid ? P.gold : P.lav, pop(t, tF, .3), 30);
    // "sounds logical"
    const kc = pop(t, tK, .35); if (kc > 0) { c.save(); c.translate(px + 230, py - 230); c.scale(kc, kc); circ(c, 0, 0, 56); fillWith(c, P.mint); c.strokeStyle = P.ink; c.lineWidth = 14; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(-24, 2); c.lineTo(-6, 20); c.lineTo(26, -18); c.stroke(); c.restore(); }
  });
}

// ================= 4: the vacation paradox =================
function sParadox(c, t) {
  const tZ = T('zwei'), tL = T('länger'), tD = T('drei'), tA = T('Alltag');
  const cam = { x: kf(t, [[22.3, 40], [28.6, -20]]), y: kf(t, [[22.3, -30], [28.6, 10]]), z: kf(t, [[22.3, 1.12], [tD, 1.0], [28.6, 1.05]]) };
  space(c, t, cam, { warm: .15 });
  camApply(c, t, cam, () => {
    const row = (y, label, col, n, cols, ic, t0, felt, tf, gray) => {
      const k = pop(t, Math.min(t0 - .05, 22.55 + (gray ? .25 : 0)), .35); if (k <= 0) return;
      c.save(); c.globalAlpha = Math.min(1, k);
      text(c, label, -700, y - 120, 36, col, { align: 'left', weight: 900, ls: 3 });
      for (let i = 0; i < n; i++) { const kk = pop(t, t0 + i * (.5 / n), .25); if (kk <= 0) continue; const sz = gray ? 28 : 74, sp = gray ? 33 : 84;
        const x = -700 + (i % cols) * sp + sz / 2, yy = y - 40 + Math.floor(i / cols) * sp;
        c.save(); c.translate(x, yy); c.scale(kk, kk); rr(c, -sz / 2, -sz / 2, sz, sz, sz * .2); fillWith(c, gray ? '#5a5476' : ['#ffe3b8', '#ffd2c4', '#d9f2e4'][i % 3]); if (!gray) icon(c, ic[i % ic.length], 0, 0, .62, t); c.restore(); }
      // felt duration
      const fp = eo(pr(t, tf, tf + .7)) * felt;
      text(c, 'GEFÜHLT', 230, y - 120, 26, P.lav, { align: 'left', weight: 800, ls: 4, alpha: pr(t, tf - .1, tf + .1) });
      bar(c, 230, y - 50, 400, 46, fp, col);
      c.restore();
    };
    row(-150, '2 WOCHEN URLAUB', P.gold, 14, 7, SUMMER, tZ, .95, tL, false);
    row(260, '3 MONATE ALLTAG', '#a59fc4', 90, 25, [], tD, .28, tA + .1, true);
    hero(c, 780, 420, .62, { t, look: -.8, lookY: -.4, eyes: 'open', brow: 'worry', mouth: 'flat', armR: { to: [50, -390] }, armL: { a1: .2, a2: .2 } });
    emote(c, '?', 800, 90, 1.3, t, 22.6); emote(c, '?', 870, 60, 1.6, t, tA + .45);
  });
}

// ================= 5: memory counts, not the clock =================
function sMemory(c, t) {
  const tG = T('Gedächtnis'), tGe = T('Gehirn', 1), tN = T('nicht', 2), tR = T('Rückblick'), tE = T('Erinnerungen');
  const cam = { x: kf(t, [[28.3, -260], [tR, -120], [36.8, 120]]), y: kf(t, [[28.3, 0], [36.8, -30]]), z: kf(t, [[28.3, 1.2], [tGe, 1.05], [36.8, .9]]) };
  space(c, t, cam, { warm: .2 });
  camApply(c, t, cam, () => {
    c.save(); c.translate(-520, 80);
    const lit = pr(t, tG, tG + .4);
    c.save(); headPath(c); c.fillStyle = rgba(P.lav, .12 + lit * .07); c.fill(); c.clip(); c.globalCompositeOperation = 'lighter'; glowDot(c, -10, -40, 330, '#9b7bff', .15 + lit * .35); c.restore();
    headPath(c); c.strokeStyle = rgba(P.lav, .9); c.lineWidth = 6; c.stroke(); c.save(); c.filter = 'blur(12px)'; c.strokeStyle = rgba(P.lav, .4); c.lineWidth = 22; c.stroke(); c.restore();
    // clock inside the head, then it breaks
    const kc = pop(t, tGe - .1, .35), br = pr(t, tN, tN + .5);
    if (kc > 0 && br < 1) {
      if (br === 0) bigClock(c, -20, -40, 130 * kc, t, { s: t * 6.28 / 1, m: t * .1, h: 1 });
      else for (let i = 0; i < 6; i++) { c.save(); c.beginPath(); c.moveTo(-20, -40); c.arc(-20, -40, 140, i / 6 * TAU, (i + 1) / 6 * TAU); c.closePath(); c.clip(); const a = (i + .5) / 6 * TAU; c.translate(Math.cos(a) * br * 160, Math.sin(a) * br * 160 + br * br * 120); c.globalAlpha = 1 - br; bigClock(c, -20, -40, 130, t, { s: 2, m: 4, h: 1 }); c.restore(); }
      if (t > tN - .05 && br < .4) { c.strokeStyle = P.coral; c.lineWidth = 16; c.lineCap = 'round'; const q = eo(pr(t, tN - .05, tN + .15)); c.beginPath(); c.moveTo(-130, -150); c.lineTo(-130 + 220 * q, -150 + 220 * q); c.stroke(); }
    }
    c.restore();
    // memories leave the head and line up: more memories = more felt time
    const n = Math.floor(clamp((t - tR) / .14, 0, 9));
    for (let i = 0; i < 9; i++) {
      const tt = tR + i * .14; const p = eo(pr(t, tt, tt + .45)); if (p <= 0) continue;
      const sx = -520 + 20, sy = 40, ex = -60 + i * 128, ey = -60 + Math.sin(i * 1.3) * 16;
      polaroid(c, lerp(sx, ex, p), lerp(sy, ey, p) - Math.sin(p * Math.PI) * 120, lerp(.3, .8, p), (hash(i) - .5) * .3, SUMMER[i % 7], t, { sky: SKY });
    }
    const kb = pr(t, tR + .2, tR + .25);
    if (kb > 0) { const w = n * 128; c.strokeStyle = P.gold; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(-120, 120); c.lineTo(-120, 140); c.lineTo(-120 + w, 140); c.lineTo(-120 + w, 120); c.stroke();
      text(c, 'GEFÜHLTE ZEIT', -120 + w / 2, 190, 30, P.gold, { weight: 900, ls: 3, alpha: pr(t, tE, tE + .3) }); }
    const kn = pop(t, tE - .1, .3); if (kn > 0) { c.save(); c.translate(1020, -280); c.scale(kn, kn); card(c, 0, 0, 380, 120, {}); text(c, 'ERINNERUNGEN', 0, -24, 24, P.lav, { weight: 800, ls: 3 }); text(c, String(n), 0, 22, 54, '#fff', { weight: 900 }); c.restore(); }
  });
}

// ================= 6: childhood: everything is new =================
function sChild(c, t) {
  const tN = T('neu'), tM = T('Meer'), tS = T('Sprung'), tW = T('Wasser'), tJ = T('Jede'), tDi = T('Dicht'), tB = T('Bild', 1);
  const cam = { x: kf(t, [[36.6, -150], [tM - .2, -120], [tM + .4, 120, eio], [tW + .4, 260], [tJ + .3, 180], [45.9, 160]]), y: kf(t, [[36.6, 20], [tW + .4, 40], [tJ + .5, -160, eio], [45.9, -180]]),
    z: kf(t, [[36.6, 1.15], [tM + .4, 1.0], [tW + .4, 1.05], [tJ + .6, .62, eio], [45.9, .58]]) };
  space(c, t, cam, { warm: 1 });
  const shots = [[tM + .25, 'wave'], [tW + .05, 'splash'], [tN + .2, 'shell'], [tS - .3, 'star']];
  camApply(c, t, cam, () => {
    sun(c, 620, -330, 110, t);
    // sea
    c.save(); c.beginPath(); c.moveTo(80, 300); for (let x = 80; x <= 1900; x += 30) c.lineTo(x, 300 + Math.sin(x * .02 + t * 2) * 8); c.lineTo(1900, 700); c.lineTo(80, 700); c.closePath(); fillWith(c, '#2f7fb8');
    for (let j = 0; j < 4; j++) { c.strokeStyle = rgba('#bfe9ff', .55 - j * .1); c.lineWidth = 5; c.beginPath(); for (let x = 100; x <= 1900; x += 20) { const y = 320 + j * 40 + Math.sin(x * .015 - t * 2.2 + j) * 9; x === 100 ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke(); } c.restore();
    // sand island + rock
    platform(c, -260, 330, 520, 64, { warm: 1, glow: .3, glowCol: '#ffcf80' }); ell(c, -260, 320, 470, 46); fillWith(c, '#f2cf8f');
    c.beginPath(); c.moveTo(-10, 330); c.lineTo(30, 190); c.lineTo(150, 170); c.lineTo(200, 330); c.closePath(); fillWith(c, '#8a6f9a'); c.beginPath(); c.moveTo(30, 190); c.lineTo(150, 170); c.lineTo(160, 200); c.lineTo(40, 215); c.closePath(); fillWith(c, '#a58ab5');
    icon(c, 'shell', -520, 300, .9, t); icon(c, 'ball', -380, 286, .8, t);
    // "new" sparkles
    [[-520, 230], [-380, 220], [520, 220], [160, 120]].forEach(([x, y], i) => { const k = pop(t, tN + .1 + i * .15, .3) * (1 - pr(t, tM + 1.2, tM + 1.6)); if (k > 0) { c.save(); c.translate(x, y); c.scale(k, k); c.rotate(t * 2); icon(c, 'star', 0, 0, .7); c.restore(); } });
    // the kid: looks, gasps at the sea, climbs and jumps
    const jp = pr(t, tS - .05, tW + .05), jumping = jp > 0 && jp < 1, inWater = t >= tW + .05;
    let kx = kf(t, [[36.6, -300], [tM - .3, -300], [tS - .4, 90, eio]]), ky = kf(t, [[36.6, 320], [tS - .45, 320], [tS - .25, 180, eo]]);
    if (jumping) { kx = lerp(110, 470, jp); ky = lerp(180, 360, jp) - Math.sin(jp * Math.PI) * 260; }
    if (inWater) { kx = 470; ky = 360 + Math.sin((t - tW) * 3) * 6; }
    if (inWater) { c.save(); c.beginPath(); c.rect(kx - 300, -1000, 600, ky - 120 - (-1000)); c.clip(); }
    hero(c, kx, ky, .78, { t, kid: true, outfit: 'kid', look: t < tM - .1 ? Math.sin(t * 2.5) : .9, eyes: t > tM - .1 ? (inWater ? 'happy' : 'wide') : 'open', mouth: t > tM - .1 ? (inWater ? 'grin' : 'o') : 'smile', mouthOpen: .8, brow: 'up', blush: .8,
      legs: jumping ? 'float' : (t > tM + .2 && t < tS - .4 ? 'walk' : 'stand'), walk: t * 12, rot: jumping ? (jp - .5) * .6 : 0, armL: jumping || inWater ? { a1: 2.7, a2: .2 } : { a1: .3, a2: .2 }, armR: jumping || inWater ? { a1: 2.7, a2: -.2 } : { a1: .3, a2: .2 }, squash: -hit(t, tS - .05, .3) * .6 });
    if (inWater) c.restore();
    if (t > tW - .02) { const q = pr(t, tW + .05, tW + .9); for (let i = 0; i < 16; i++) { const a = -Math.PI * (.08 + i * .055); circ(c, 470 + Math.cos(a) * q * 260, 330 + Math.sin(a) * q * 300 + q * q * 260, 12 * (1 - q)); fillWith(c, '#bfe9ff'); } }
    // the film strip of memories (dense)
    const sy = -330, kS = pr(t, tJ - .2, tJ + .3);
    if (kS > 0) {
      c.save(); c.globalAlpha = kS; const dens = lerp(200, 150, eio(pr(t, tDi - .1, tDi + .4))); strip(c, -1500, sy, 26, dens, 250);
      const n = Math.floor(clamp((t - tJ + .3) / .1, 0, 26));
      for (let i = 0; i < n; i++) polaroid(c, -1500 + dens / 2 + i * dens, sy, 1.15, 0, SUMMER[(i * 5) % 7], t, { sky: SKY, flash: Math.max(0, 1 - (t - (tJ - .3 + i * .1)) * 4) });
      c.restore();
    }
  });
  // camera shutter flashes for the snapshots
  c.save(); c.setTransform(SC, 0, 0, SC, 0, 0);
  for (const [ts, k] of shots) { const f = hit(t, ts, .25); if (f > 0) { c.fillStyle = `rgba(255,255,255,${f * .55})`; c.fillRect(0, 0, W, H); }
    const p = eo(pr(t, ts, ts + .6)); if (p > 0 && t < tJ + .2) polaroid(c, lerp(W / 2, 140 + shots.findIndex(s => s[0] === ts) * 130, p), lerp(H / 2, 120, p), lerp(1.4, .62, p), lerp(.2, -.1, p), k, t, { sky: SKY, develop: pr(t, ts + .1, ts + .6) }); }
  c.restore();
}

// ================= 7: adulthood: the same loop =================
const ROUTINE = ['coffee', 'bus', 'laptop', 'bus', 'bed'];
const DAYS = ['MO', 'DI', 'MI', 'DO', 'FR', 'MO', 'DI', 'MI'];
function sAdult(c, t) {
  const tWe = T('Weg'), tAb = T('Abläufe'), tFa = T('fasst'), tZu = T('zusammen'), tGa = T('Ganze'), tBi = T('Bild', 3), t0 = 45.8;
  const cam = { x: kf(t, [[45.8, 0], [tGa, 0], [tGa + .6, -230, eio], [56.6, -280]]), y: kf(t, [[45.8, 60], [tFa, -40], [tGa + .4, -260, eio], [56.6, -300]]), z: kf(t, [[45.8, 1.12], [tWe, .95], [tFa, .9], [tGa + .4, 1.25, eio], [56.6, 1.45]]) };
  space(c, t, cam, { warm: 0, dim: .15 });
  const lap = 1.55, ang = (t - t0) / lap * TAU + Math.PI / 2, day = Math.floor((t - t0) / lap);
  camApply(c, t, cam, () => {
    // loop track
    platform(c, 0, 330, 720, 150, { glow: 0 });
    c.save(); c.setLineDash([22, 16]); c.lineDashOffset = -t * 80; c.strokeStyle = rgba(P.lav, .35 + .45 * pr(t, tWe - .1, tWe + .2)); c.lineWidth = 8; ell(c, 0, 320, 560, 110); c.stroke(); c.restore();
    // stations
    const st = [[-Math.PI * .85, 'coffee'], [-Math.PI * .35, 'bus'], [Math.PI * .05, 'laptop'], [Math.PI * .5, 'bus'], [Math.PI * .95, 'bed']];
    const draws = [];
    st.forEach(([a, k]) => { const x = Math.cos(a) * 560, y = 320 + Math.sin(a) * 110; const near = Math.cos(((ang - a) % TAU + TAU) % TAU) > .93; draws.push([y, () => { c.fillStyle = '#4a4470'; c.fillRect(x - 5, y - 130, 10, 130); card(c, x, y - 160, 110, 90, { fill: near ? '#5a5490' : '#3a3460' }); icon(c, k, x, y - 160, .9, t); }]); });
    const hx = Math.cos(ang) * 560, hy = 320 + Math.sin(ang) * 110, dep = .82 + .14 * Math.sin(ang), dirx = -Math.sin(ang);
    draws.push([hy, () => hero(c, hx, hy, .72 * dep, { t, flip: dirx < 0, legs: 'walk', walk: t * 9, look: .6, eyes: 'half', mouth: 'flat', brow: 'neutral', blush: .2, armL: { a1: .25 + Math.sin(t * 9) * .25, a2: .3 }, armR: { a1: .25 - Math.sin(t * 9) * .25, a2: .3 } })]);
    draws.sort((a, b) => a[0] - b[0]).forEach(d => d[1]());
    pill(c, 0, -60, 180, DAYS[Math.min(day, 7)], '#cfc9e6', pop(t, t0 + .2, .3), 40);
    // identical memories, then compressed into one
    const sy = -380, n = Math.min(8, Math.floor((t - t0) / lap * 1.6) + 1), comp = eio(pr(t, tFa - .1, tZu + .5)), g = pr(t, tAb, tAb + .3);
    strip(c, -560, sy, 8, 140, 200);
    for (let i = n - 1; i >= 0; i--) { const x0 = -560 + 70 + i * 140, x = lerp(x0, -560 + 70, comp); polaroid(c, x, sy + (comp > 0 ? -i * 3 * comp : 0), .85, (hash(i) - .5) * .12 * comp, 'bus', t, { gray: g > .5, alpha: i === 0 ? 1 : 1 - pr(comp, .85, 1) }); }
    if (comp > .9) { const ks = pop(t, tGa - .1, .3); if (ks > 0) { c.save(); c.globalAlpha = Math.min(1, ks); text(c, '5 TAGE  →  1 BILD', 40, sy, 40, P.lav, { weight: 900, ls: 3 }); c.restore(); } }
  });
}

// ================= 8: the reveal: same clock, fewer traces =================
function sReveal(c, t) {
  const tZ = T('Zeit', 2), tS = T('schneller'), tH = T('hinterlässt'), tSp = T('Spuren'), t0 = 56.3;
  const cam = { x: 0, y: kf(t, [[t0, -140], [tH - .3, -100], [tH + .4, 170, eio], [61.9, 200]]), z: kf(t, [[t0, 1.25], [tS, 1.08], [tH - .3, 1.05], [tH + .4, .9, eio], [61.9, .86]]) };
  space(c, t, cam, { warm: .4 });
  camApply(c, t, cam, () => {
    // one clock, ticking at exactly the same pace for both
    const sec = Math.floor((t - t0) * 1) + Math.min(1, ((t - t0) % 1) / .08);
    bigClock(c, 0, -160, 230, t, { s: sec / 60 * TAU, m: 1.1, h: 4.2 });
    const ka = pop(t, tS - .1, .3); if (ka > 0) { c.save(); c.translate(0, 140); c.scale(ka, ka); card(c, 0, 0, 640, 90, { r: 45 }); text(c, '1 SEKUNDE  =  1 SEKUNDE', 0, 3, 38, P.mint, { weight: 900, ls: 2 }); c.restore(); }
    // two trails of footprints on the sand
    ell(c, 0, 470, 1300, 170); fillWith(c, '#3a2f6a'); ell(c, 0, 455, 1260, 150); fillWith(c, '#d8b98a');
    const kT = pr(t, tH - .3, tH + .3);
    if (kT > 0) {
      for (let i = 0; i < 26; i++) { const x = -1100 + i * 50, y = 400 + (i % 2 ? -12 : 12), k = pop(t, tH - .2 + i * .02, .2); if (k <= 0) continue; c.save(); c.translate(x, y); c.scale(k, k); ell(c, 0, 0, 13, 7); fillWith(c, '#ff9f7a'); c.restore(); }
      for (let i = 0; i < 8; i++) { const x = -1100 + i * 170, y = 515 + (i % 2 ? -16 : 16), a = (1 - pr(t, tSp - .2 + i * .1, tSp + .4 + i * .1)) * pr(t, tH + i * .04, tH + .1 + i * .04); c.globalAlpha = a; ell(c, x, y, 26, 11); fillWith(c, '#8a7aa8'); c.globalAlpha = 1; }
      text(c, 'KINDHEIT', -1100, 345, 26, P.gold, { align: 'left', weight: 900, ls: 3, alpha: kT }); text(c, 'HEUTE', -1100, 580, 26, '#b9b2d6', { align: 'left', weight: 900, ls: 3, alpha: kT });
    }
  });
}

// ================= 9: first times (rhymes with the hook) =================
function sEnd(c, t) {
  const tJ = T('Jahren'), tN = T('nicht', 4), tS = T('Sondern'), tE = T('Malen'), tW = T('Wann');
  const cam = { x: kf(t, [[61.5, 60], [tS, 20], [tW, -20], [73, -40]]), y: kf(t, [[61.5, -40], [tW, -60], [73, -80]]), z: kf(t, [[61.5, 1.2], [tS, 1.02], [tE + .4, .92], [73, .9]]) };
  space(c, t, cam, { warm: kf(t, [[61.5, .6], [tE, 1]]) });
  const flashT = tE - .25;
  camApply(c, t, cam, () => {
    sun(c, -420, -260, 130, t); cloud(c, 560 + t * 6, -350, 1.0);
    island(c, 0, 330, 820, 1, t);
    // years ruler, crossed out
    const kr = pop(t, T('langes') - .1, .35) * (1 - pr(t, tS + .2, tS + .6));
    if (kr > 0) { c.save(); c.translate(420, -120); c.scale(kr, kr); rr(c, -320, -40, 640, 80, 14); fillWith(c, '#ffe3b8');
      for (let i = 0; i <= 40; i++) { c.fillStyle = '#8a5a3a'; c.fillRect(-300 + i * 15, -40, 3, i % 5 ? 18 : 30); } ['10', '20', '30', '40', '50', '60', '70', '80'].forEach((s, i) => text(c, s, -225 + i * 75, 18, 22, '#8a5a3a', { weight: 900 }));
      if (t > tN) { const q = eo(pr(t, tN, tN + .25)); c.strokeStyle = P.coral; c.lineWidth = 16; c.lineCap = 'round'; c.beginPath(); c.moveTo(-330, -50); c.lineTo(-330 + 660 * q, 50 * q * 2 - 50); c.stroke(); }
      c.restore(); }
    // the adult takes a picture: a first time
    hero(c, -300, 330, .9, { t, eyes: t > flashT ? 'happy' : 'open', look: .8, lookY: -.3, mouth: t > flashT ? 'grin' : 'smile', brow: 'up', blush: .6,
      armR: { to: [70, -320] }, armL: { to: [10, -318] }, prop: (cc, aL, aR) => { cc.save(); cc.translate(aR[4] - 30, aR[5] - 20); rr(cc, -44, -32, 88, 64, 12); fillWith(cc, '#f1ecf8'); circ(cc, 6, 0, 20); fillWith(cc, '#2a2350'); circ(cc, 6, 0, 11); fillWith(cc, '#5a7ad8'); rr(cc, -38, -26, 18, 10, 4); fillWith(cc, P.coral); cc.restore(); } });
    // first-time polaroids bloom into a halo
    const firsts = ['sun', 'kite', 'wave', 'star', 'shell', 'ball', 'ice'];
    firsts.forEach((k, i) => { const p = eo(pr(t, flashT + .1 + i * .12, flashT + .8 + i * .12)); if (p <= 0) return; const a = -Math.PI * .95 + i * Math.PI * .3 / 1.05;
      const x = lerp(-250, 80 + Math.cos(a) * 520, p), y = lerp(-80, -60 + Math.sin(a) * 300, p); polaroid(c, x, y, lerp(.3, .8, p), Math.sin(i * 2.1) * .2 + Math.sin(t + i) * .03, k, t, { sky: SKY, develop: pr(t, flashT + .4 + i * .12, flashT + 1.2 + i * .12) }); });
  });
  c.save(); c.setTransform(SC, 0, 0, SC, 0, 0);
  const f = hit(t, flashT, .3); if (f > 0) { c.fillStyle = `rgba(255,250,235,${f * .8})`; c.fillRect(0, 0, W, H); }
  // the closing question, word-synced to the narration
  const L1 = ['WANN', 'HAST', 'DU', 'ZULETZT'], L2 = ['ETWAS', 'ZUM', 'ERSTEN', 'MAL', 'GETAN?'];
  const times = WORDS.filter(w => w.p === 9).map(w => w.s);
  const drawLine = (words, y, size, base) => {
    c.font = `900 ${size}px "Inter Display", Inter, sans-serif`; const sp = size * .28; const ws = words.map(w => c.measureText(w).width); const tot = ws.reduce((a, b) => a + b, 0) + sp * (words.length - 1); let x = W / 2 - tot / 2;
    words.forEach((w, i) => { const k = pop(t, times[base + i] - .04, .35); if (k > 0) { c.save(); c.translate(x + ws[i] / 2, y + (1 - Math.min(1, k)) * 26); c.scale(k, k); text(c, w, 0, 8, size, 'rgba(20,8,20,.55)', { weight: 900 }); text(c, w, 0, 0, size, w === 'ERSTEN' || w === 'MAL' ? P.gold : '#FFF6EA', { weight: 900 }); c.restore(); } x += ws[i] + sp; });
  };
  drawLine(L1, 140, 84, 0); drawLine(L2, 248, 84, 4);
  const kp = pop(t, 70.6, .45);
  if (kp > 0) { c.translate(W / 2, 990 + Math.sin(t * 4) * 4); c.scale(kp, kp); card(c, 0, 0, 600, 86, { r: 43, fill: 'rgba(30,18,40,.85)', border: rgba(P.gold, .7) }); text(c, 'Schreib es in die Kommentare', -26, 2, 34, '#FFF6EA', { weight: 800 });
    c.strokeStyle = P.gold; c.lineWidth = 6; c.lineCap = 'round'; c.lineJoin = 'round'; const by = Math.sin(t * 6) * 4; c.beginPath(); c.moveTo(252, -14 + by); c.lineTo(252, 16 + by); c.moveTo(238, 4 + by); c.lineTo(252, 18 + by); c.lineTo(266, 4 + by); c.stroke(); }
  c.restore();
}
