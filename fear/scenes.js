// scenes.js: the 13 shots. Each scene draws a full frame (background included) for global time t.
'use strict';
const hand_ = t => ({ x: noise1(t * .35) * 9, y: noise1(t * .3 + 7) * 6, r: noise1(t * .25 + 3) * .004 });
const CAMS = {}; // last camera per scene, for parallax/background
function camApply(c, t, cam, fn) { const h = hand_(t); withCam(c, cam.x + h.x, cam.y + h.y, cam.z, (cam.r || 0) + h.r, fn); }

// ---------------- heartbeat schedule (shared with the score) ----------------
const heartBpm = t => 72 + 98 * Math.pow(pr(t, T('Allein'), T('Seltsame') - .95), 1.5);
const HEART = (() => {
  const a = T('Allein'), b = T('Seltsame') - .75; const out = []; let t = 10.2;
  while (t < b) { out.push(t); t += 60 / heartBpm(t); }
  return out;
})();
window.HEART = HEART;
const heartEnv = t => { let v = 0; for (const b of HEART) { if (b > t) break; v = Math.max(v, hit(t, b, .22) + .6 * hit(t, b + .14, .18)); } return clamp(v); };

// ================= A: the door =================
const DOORZ = t => kf(t, [[0, 1.0], [3.2, 1.14], [4.7, 8.5, ei]]);
function sDoor(c, t) {
  const cam = { x: kf(t, [[0, -60], [3.0, 30], [4.15, 326]]), y: kf(t, [[0, 40], [3.0, 30], [4.15, 82]]), z: DOORZ(t), r: kf(t, [[0, -.02], [3.2, .01]]) };
  space(c, t, cam);
  const rat = hit(t, .02, .45) * .8 + hit(t, T('fürchten'), .35) + hit(t, T('erlebt'), .45) * 1.4;
  camApply(c, t, { ...cam, x: cam.x + Math.sin(t * 80) * rat * 4 }, () => {
    platform(c, 0, 300, 780, 82, { glow: .6 });
    // dust motes in the light
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 26; i++) { const px = 150 + hash(i) * 300 + Math.sin(t * .7 + i) * 14, py = 300 - ((hash(i + 3) * 500 + t * 22 * (.5 + hash(i + 8))) % 520); glowDot(c, px, py, 5 + hash(i + 2) * 5, '#ffd58a', .5 * (.4 + .6 * Math.sin(t * 2 + i) ** 2)); }
    c.restore();
    c.save(); c.translate(230, 300); c.rotate(Math.sin(t * 70) * rat * .012); c.translate(-230 + Math.sin(t * 95) * rat * 7, -300);
    door(c, 230, 300, 300, 560, { t, light: .55 + rat * .45 + .1 * Math.sin(t * 3) });
    c.restore();
    const sq = -hit(t, T('fürchten'), .3) * .5 - hit(t, T('erlebt'), .3) * .6;
    hero(c, -340, 300, .8, { t, look: .9, eyes: 'wide', brow: 'worry', mouth: t > T('haben') ? 'o' : 'wobble', tremble: .35 + rat * .8, squash: sq, sweat: pr(t, 1.6, 2.2),
      armL: { to: [-34, -232] }, armR: { to: [30, -240] }, blinkOff: true });
    emote(c, '!', -300, -150, 1, t, T('fürchten')); emote(c, '!', -260, -170, 1.2, t, T('erlebt'));
  });
}

// ================= B: alone in space =================
function sSpace(c, t) {
  const cam = { x: 0, y: -40, z: kf(t, [[4.0, 1.75], [7.9, .7, eo]]), r: kf(t, [[4, .08], [7.9, -.04]]) };
  space(c, t, { x: (t - 4) * 60, y: 0, z: cam.z });
  camApply(c, t, cam, () => {
    // distant ringed planet + drifting station
    const px = 640 + (t - 4) * 8, py = -330;
    glowDot(c, px, py, 170, '#8a6cff', .25);
    circ(c, px, py, 70); fillWith(c, '#7a5fd0'); c.save(); c.beginPath(); c.arc(px, py, 70, 0, TAU); c.clip(); circ(c, px + 26, py - 18, 70); fillWith(c, '#9a80ee'); c.restore();
    c.strokeStyle = 'rgba(220,200,255,.7)'; c.lineWidth = 6; ell(c, px, py, 120, 26, -.3); c.stroke();
    const sx = -620 - (t - 4) * 40, sy = 300 - (t - 4) * 10; rr(c, sx - 30, sy - 10, 60, 20, 6); fillWith(c, '#5a4a9a'); c.fillStyle = '#3a8fb0'; c.fillRect(sx - 80, sy - 6, 44, 12); c.fillRect(sx + 36, sy - 6, 44, 12);
    if (Math.sin(t * 6) > .3) glowDot(c, sx, sy - 14, 16, P.coral, .9);
    // hero tumbling, broken tether
    const rot = .35 * Math.sin(t * .8) + (t - 4) * .22;
    c.save(); c.translate(0, -60); c.rotate(rot);
    c.strokeStyle = '#d9cdf5'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 30);
    for (let i = 1; i <= 20; i++) { const u = i / 20; c.lineTo(-u * 420 + Math.sin(u * 7 + t * 1.6) * 40 * u, 30 + Math.sin(u * 5 - t * 1.2) * 70 * u + u * 60); }
    c.stroke();
    hero(c, 0, 200, .8, { t, legs: 'float', eyes: 'wide', brow: 'worry', mouth: 'o', look: Math.sin(t * 1.4), lookY: Math.cos(t * 1.1) * .5,
      armL: { a1: 1.7 + Math.sin(t * 1.3) * .25, a2: .4 }, armR: { a1: 2.0 + Math.sin(t * 1.1 + 1) * .25, a2: -.3 }, idle: 0 });
    c.restore();
  });
}

// ================= C: the stage, a thousand eyes =================
const tFail = () => T('gescheitert');
function sStage(c, t) {
  const tf = tFail();
  const cam = { x: 0, y: kf(t, [[7.5, 30], [10.0, 40], [10.45, 66, ei]]), z: kf(t, [[7.5, .93], [tf, 1.06], [10.0, 1.12], [10.45, 1.6, ei]]), r: kf(t, [[tf, 0], [tf + .5, -.045, eback]]) };
  space(c, t, cam, { dim: .65, noDiscs: true });
  const fl = t > tf + .45 ? (.55 + .45 * (Math.sin(t * 41) > -.2 ? 1 : .15)) : 1;
  camApply(c, t, cam, () => {
    // the thousand eyes in the dark
    const t0 = T('tausend');
    for (let i = 0; i < 140; i++) {
      const x = (hash(i * 3 + 1) * 2 - 1) * 1250, y = -470 + hash(i * 3 + 2) * 640;
      if (Math.abs(x) < 300 && y > -350) continue;
      const d = Math.hypot(x, y + 100) / 1300, open = clamp((t - t0 - d * .55) / .12) * (1 - (((t + hash(i) * 4) % 4.1) < .1 ? 1 : 0) * .9);
      eyePair(c, x, y, 7 + hash(i + 9) * 7, t, { open, look: -x / 1200, lookY: .6, lid: t > tf + .25 ? .45 : 0, lidCol: '#0d0a22' });
    }
    spotlight(c, 0, -620, 255, 120, 640, .9 * fl);
    platform(c, 0, 255, 440, 72, { glow: .9 * fl, glowCol: t > tf + .4 ? P.coral : P.lav });
    // hero with microphone
    const s = .85, fell = t > tf;
    const handWorld = [36 * s, 255 - 320 * s];
    let mic = null;
    if (fell) { const dt = t - tf - .1; if (dt > 0) { const T0 = Math.sqrt(2 * 250 / 2400); const u = Math.min(dt, T0); let mx = handWorld[0] + u * 200, my = handWorld[1] + .5 * 2400 * u * u; let ang = u * 9;
        if (dt > T0) { const b = dt - T0; my = 255 - 10 - Math.max(0, Math.sin(b * 12) * 30 * Math.exp(-b * 6)); mx += b * 40 * Math.exp(-b * 3); ang = T0 * 9 + b * 2 * Math.exp(-b * 3); }
        mic = [mx, Math.min(my, 245), ang]; } }
    hero(c, 0, 255, s, { t, look: .1, eyes: 'wide', brow: 'worry', mouth: fell ? 'wobble' : 'o', mouthOpen: .4 + .4 * Math.sin(t * 9), tremble: fell ? .55 : .25, sweat: fell ? 1 : 0, squash: -hit(t, tf, .35) * .6, blush: fell ? .9 : .45,
      armR: fell ? { to: [80, -230 + hit(t, tf, .4) * -60] } : { to: [40, -320] }, armL: { to: [-40, -230] } });
    const drawMic = (x, y, a) => { c.save(); c.translate(x, y); c.rotate(a); rr(c, -9, -6, 18, 60, 8); fillWith(c, '#2a2350'); circ(c, 0, -16, 17); fillWith(c, '#8c85b8'); c.restore(); };
    if (!fell || !mic) drawMic(handWorld[0] + 4, handWorld[1] - 14, .25); else drawMic(mic[0], mic[1], mic[2]);
    // foreground audience heads
    for (let row = 0; row < 3; row++) for (let i = 0; i < 16; i++) {
      const x = -1150 + i * 150 + (row % 2) * 75 + Math.sin(i * 3 + row) * 16, y = 470 + row * 78, r = 52 + row * 10;
      const bob = Math.sin(t * 2 + i + row) * 3;
      c.fillStyle = '#100b25'; circ(c, x, y + bob, r); c.fill(); rr(c, x - r * 1.2, y + bob + r * .6, r * 2.4, r * 2, r); c.fill();
      c.strokeStyle = rgba(P.lav, .35 * fl); c.lineWidth = 3; c.beginPath(); c.arc(x, y + bob, r, Math.PI * 1.15, Math.PI * 1.85); c.stroke();
    }
  });
}

// ================= D: the racing heart =================
function sHeart(c, t) {
  const hb = heartEnv(t);
  const cam = { x: kf(t, [[10.1, 0], [13.4, 20], [14.3, 48]]), y: kf(t, [[10.1, 120], [13.4, 200], [14.3, 330]]), z: kf(t, [[10.1, 1.0], [13.5, 1.1], [14.3, 1.65, ei]]) * (1 + hb * .03) };
  space(c, t, cam, { dim: .35 });
  // red pulse glow behind
  c.save(); c.setTransform(SC, 0, 0, SC, 0, 0); c.globalCompositeOperation = 'lighter'; glowDot(c, W / 2, H * .62, 900, '#ff3b5c', .12 + hb * .2); c.restore();
  // ECG trace in screen space
  c.save(); c.setTransform(SC, 0, 0, SC, 0, 0);
  const ey = 150, speed = 760, pts = [];
  for (let x = 0; x <= W; x += 6) {
    const ts = t - (W - x) / speed; let v = 0;
    for (const b of HEART) { const d = ts - b; if (d < -.1) break; if (d < .45) v += (d > 0 && d < .03 ? -d / .03 * 18 : 0) + (d >= .03 && d < .07 ? -18 - (d - .03) / .04 * 70 : 0) + (d >= .07 && d < .11 ? -88 + (d - .07) / .04 * 128 : 0) + (d >= .11 && d < .15 ? 40 - (d - .11) / .04 * 40 : 0) + (d > .22 && d < .38 ? -Math.sin((d - .22) / .16 * Math.PI) * 16 : 0); }
    pts.push([x, ey + v]);
  }
  c.lineJoin = 'round'; c.lineCap = 'round';
  c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y));
  c.strokeStyle = rgba(P.coral, .35); c.lineWidth = 14; c.filter = 'blur(6px)'; c.stroke(); c.filter = 'none';
  c.strokeStyle = P.coral; c.lineWidth = 5; c.stroke();
  glowDot(c, W, pts[pts.length - 1][1], 40, P.coral, .9);
  c.restore();
  camApply(c, t, cam, () => {
    hero(c, 0, 780, 2.0, { t, look: -.2, lookY: -.1, eyes: 'wide', brow: 'worry', mouth: t > T('rasen') ? 'o' : 'wobble', mouthOpen: hb * .6, tremble: .15 + pr(t, 11, 14) * .55, sweat: pr(t, 11.5, 12.2), blush: .7,
      armL: { to: [-50, -180] }, armR: { a1: .12, a2: .1 },
      heart: c => { const k = 1 + hb * .22; c.save(); c.translate(24, -222); circ(c, 0, 0, 62); fillWith(c, 'rgba(60,15,40,.55)'); c.strokeStyle = rgba(P.coral, .6); c.lineWidth = 3; c.stroke();
        c.globalCompositeOperation = 'lighter'; glowDot(c, 0, 0, 90 * k, P.coral, .5 + hb * .4); c.globalCompositeOperation = 'source-over';
        c.scale(k, k); c.beginPath(); c.moveTo(0, 30); c.bezierCurveTo(-46, 0, -34, -38, 0, -18); c.bezierCurveTo(34, -38, 46, 0, 0, 30); fillWith(c, P.coral); c.restore(); } });
  });
  // pulse card (screen space)
  c.save(); c.setTransform(SC, 0, 0, SC, 0, 0);
  const k = pop(t, 10.5, .4); if (k > 0) {
    c.translate(1640, 330); c.scale(k, k);
    card(c, 0, 0, 300, 160, {});
    text(c, 'PULS', -110, -44, 26, P.lav, { align: 'left', weight: 800, ls: 4 });
    const bpm = Math.round(heartBpm(Math.min(t, 14.1)));
    text(c, String(bpm), -110, 22, 76, '#fff', { align: 'left', weight: 900 });
    c.save(); c.translate(90, 16); const hk = 1 + hb * .3; c.scale(hk, hk); c.beginPath(); c.moveTo(0, 22); c.bezierCurveTo(-34, 0, -25, -28, 0, -13); c.bezierCurveTo(25, -28, 34, 0, 0, 22); fillWith(c, P.coral); c.restore();
  }
  c.restore();
}

// ================= E: the head is a cinema =================
function headPath(c) {
  c.beginPath(); c.moveTo(-150, 300); c.bezierCurveTo(-160, 200, -250, 150, -250, 0); c.bezierCurveTo(-250, -200, -100, -270, 30, -260); c.bezierCurveTo(170, -250, 230, -150, 225, -50);
  c.lineTo(235, -10); c.bezierCurveTo(250, 30, 285, 60, 270, 85); c.bezierCurveTo(262, 95, 240, 98, 238, 105); c.bezierCurveTo(250, 120, 245, 135, 236, 140);
  c.bezierCurveTo(248, 155, 240, 175, 225, 185); c.bezierCurveTo(210, 215, 170, 225, 120, 225); c.lineTo(90, 300); c.closePath();
}
function miniCard(c, x, y, k, title, col, dashed, t) {
  if (k <= 0) return;
  c.save(); c.translate(x, y); c.scale(k, k);
  card(c, 0, 0, 300, 340, { fill: '#2a2152' });
  rr(c, -130, -150, 260, 56, 18); fillWith(c, col);
  text(c, title, 0, -121, 30, P.ink, { weight: 900, ls: 2 });
  rr(c, -130, -78, 260, 210, 18); fillWith(c, '#171236');
  c.save(); rr(c, -130, -78, 260, 210, 18); c.clip(); monster(c, 0, 26, 64, t, { dashed, col: dashed ? P.mint : undefined, seed: .3 }); c.restore();
  c.restore();
}
function sMind(c, t) {
  const cam = { x: kf(t, [[14.2, -160], [19.9, 40]]), y: kf(t, [[14.2, 10], [19.9, -20]]), z: kf(t, [[14.2, 1.14], [16.4, 1.02], [19.9, .97]]) };
  space(c, t, cam);
  const tg = T('Gehirn'), t1 = T('Erinnerung'), t2 = T('Vorstellung'), tm = t2 + .62;
  camApply(c, t, cam, () => {
    c.save(); c.translate(-600, 70);
    const lit = pr(t, tg, tg + .4);
    c.save(); headPath(c); c.fillStyle = rgba(P.lav, .13 + lit * .06); c.fill(); c.clip();
    c.globalCompositeOperation = 'lighter'; glowDot(c, -10, -40, 330, '#9b7bff', .2 + lit * .35); c.restore();
    headPath(c); c.strokeStyle = rgba(P.lav, .9); c.lineWidth = 6; c.stroke();
    c.save(); c.filter = 'blur(12px)'; c.strokeStyle = rgba(P.lav, .4); c.lineWidth = 22; c.stroke(); c.restore();
    const lens = projector(c, -40, -20, 1.05, t, { on: lit, spin: t * (2 + lit * 6) });
    c.restore();
    // beam out through the eye toward the cards
    const k1 = pop(t, t1), k2 = pop(t, t2);
    const mergeP = eio(pr(t, tm, tm + .45));
    beam(c, -600 + lens[0], 70 + lens[1], 365, -110, 30, 700, lit * .8);
    const x1 = lerp(170, 365, mergeP), x2 = lerp(560, 365, mergeP);
    miniCard(c, x1, -110, k1, 'ERINNERUNG', P.gold, false, t);
    miniCard(c, x2, -110, k2 * (1 - pr(t, tm + .35, tm + .5) * .0), 'VORSTELLUNG', P.mint, mergeP < .98, t);
    // "=" between them, then a glow when they become one
    const ke = pop(t, t2 + .35, .25) * (1 - pr(t, tm, tm + .2)); if (ke > 0) { c.save(); c.translate(365, -110); c.scale(ke, ke); rr(c, -34, -26, 68, 16, 8); fillWith(c, '#fff'); rr(c, -34, 10, 68, 16, 8); fillWith(c, '#fff'); c.restore(); }
    if (mergeP > .9) { c.save(); c.globalCompositeOperation = 'lighter'; glowDot(c, 365, -110, 320, '#fff3c4', .35 * hit(t, tm + .45, .6)); c.restore(); }
    emote(c, '?', -460, -280, 1.4, t, T('Seltsame'));
  });
}

// ================= F: the body believes it =================
function sBody(c, t) {
  const cam = { x: kf(t, [[19.5, 20], [24.6, 60]]), y: 0, z: kf(t, [[19.5, 1.0], [24.6, 1.07]]) };
  space(c, t, cam);
  const ta = T('ausgemalter'), te = T('erlebter');
  camApply(c, t, cam, () => {
    // thought cloud with the nightmare
    const kc = pop(t, 19.75, .45);
    if (kc > 0) {
      c.save(); c.globalAlpha = Math.min(1, kc);
      [[-430, -40, 14], [-380, -100, 22], [-310, -150, 30]].forEach(([x, y, r], i) => { const k = pop(t, 19.7 + i * .06); circ(c, x, y, r * k); fillWith(c, '#e9e0ff'); });
      c.save(); c.translate(-60, -270); c.scale(kc, kc);
      const blobs = [[0, 0, 190], [-170, 30, 120], [170, 30, 120], [-90, -90, 120], [90, -90, 130], [0, 90, 130]];
      blobs.forEach(([x, y, r]) => { circ(c, x + 6, y + 8, r); fillWith(c, '#b7a6e6'); });
      blobs.forEach(([x, y, r]) => { circ(c, x, y, r); fillWith(c, '#efe8ff'); });
      monster(c, 0, 10, 105 * (1 + hit(t, ta + .6, .5) * .15), t, { mouth: .5 + .5 * Math.sin(t * 7), col: '#2a1a4a' });
      c.restore(); c.restore();
    }
    hero(c, -470, 430, 1.02, { t, look: .7, lookY: -.7, eyes: 'wide', brow: 'worry', mouth: 'wobble', tremble: .2 + pr(t, te, te + .4) * .5, sweat: pr(t, te, te + .3), blush: .6,
      armL: { to: [-40, -228] }, armR: { to: [36, -236] } });
    // panel
    const kp = pop(t, 19.95, .45);
    if (kp > 0) {
      c.save(); c.translate(560, 40); c.scale(kp, kp);
      card(c, 0, 0, 700, 420, {});
      text(c, 'KÖRPERREAKTION', -300, -150, 30, P.lav, { align: 'left', weight: 800, ls: 5 });
      const p1 = eo(pr(t, ta, ta + 1.0)) * .94, p2 = eo(pr(t, te, te + .6));
      text(c, 'AUSGEMALTER ALBTRAUM', -300, -62, 28, '#fff', { align: 'left', weight: 800, ls: 1 });
      text(c, Math.round(p1 * 100) + ' %', 300, -62, 34, P.lav, { align: 'right', weight: 900 });
      bar(c, -300, -12, 600, 26, p1, P.lav);
      text(c, 'ERLEBTE GEFAHR', -300, 72, 28, '#fff', { align: 'left', weight: 800, ls: 1, alpha: .4 + .6 * pr(t, te - .4, te) });
      text(c, Math.round(p2 * 100) + ' %', 300, 72, 34, P.coral, { align: 'right', weight: 900, alpha: .4 + .6 * pr(t, te - .4, te) });
      bar(c, -300, 122, 600, 26, p2, P.coral);
      c.restore();
    }
  });
}

// ================= G: 100.000 years ago =================
function sSavanna(c, t) {
  const cam = { x: kf(t, [[24.7, 40], [28.4, -120], [30.8, -60], [32.1, 220]]), y: kf(t, [[24.7, -30], [32.1, 0]]), z: kf(t, [[24.7, 1.1], [32.1, .98]]) };
  space(c, t, cam, { dim: .25, noDiscs: true });
  const tr = T('Rascheln'), tfe = T('fürchtete'), to = T('ohne'), tu = T('überlebte');
  const rust = pr(t, tr - .1, tr + .2) * (1 - pr(t, tfe + .6, tfe + 1.4)) + .5 * pr(t, to, to + .3) * (1 - pr(t, tu, tu + .5));
  camApply(c, t, cam, () => {
    // moon
    glowDot(c, 560, -280, 380, '#ffe7b0', .22); circ(c, 560, -280, 140); fillWith(c, '#f8ecd0');
    [[520, -310, 28], [600, -240, 20], [590, -330, 14], [510, -230, 16]].forEach(([x, y, r]) => { circ(c, x, y, r); fillWith(c, '#e6d6b2'); });
    // hills
    c.beginPath(); c.moveTo(-1500, 200); for (let x = -1500; x <= 1500; x += 50) c.lineTo(x, 150 - Math.sin(x * .004) * 50 - Math.sin(x * .011) * 20); c.lineTo(1500, 800); c.lineTo(-1500, 800); c.closePath(); fillWith(c, '#2a1f5c');
    // acacia
    c.fillStyle = '#150f33'; c.beginPath(); c.moveTo(810, 300); c.lineTo(830, 120); c.lineTo(770, 40); c.lineTo(790, 36); c.lineTo(840, 100); c.lineTo(880, 30); c.lineTo(895, 36); c.lineTo(850, 130); c.lineTo(845, 300); c.fill();
    ell(c, 820, 20, 200, 44); c.fill(); ell(c, 900, 6, 120, 30); c.fill();
    // ground
    c.beginPath(); c.moveTo(-1500, 290); for (let x = -1500; x <= 1500; x += 60) c.lineTo(x, 286 + Math.sin(x * .007) * 8); c.lineTo(1500, 900); c.lineTo(-1500, 900); c.closePath(); fillWith(c, '#1c1544');
    // back grass
    for (let i = 0; i < 120; i++) { const x = -1400 + i * 24 + hash(i) * 14, h = 70 + hash(i + 4) * 80; const inZone = x < -150 && x > -950;
      const bend = Math.sin(t * 1.4 + x * .01) * 10 + (inZone ? Math.sin(t * 26 + i) * 26 * rust : 0); grassBlade(c, x, 300, h, bend, 9, '#24395a'); }
    // fire light on the ground
    const fx = 260, fy = 330, ff = .85 + .15 * noise1(t * 9);
    c.save(); c.globalCompositeOperation = 'lighter'; c.translate(fx, fy); c.scale(1, .3); glowDot(c, 0, 0, 420 * ff, '#ff9a3c', .45); c.restore();
    c.save(); c.globalCompositeOperation = 'lighter'; glowDot(c, fx, fy - 80, 260 * ff, '#ffb050', .25); c.restore();
    // the imagined lion, projected from the ancestor's head
    const la = pr(t, to, to + .5) * (1 - pr(t, tu + .1, tu + .4));
    const jump = Math.max(0, Math.sin(pr(t, tfe, tfe + .45) * Math.PI)) * 60;
    const run = t > tu ? (t - tu) : 0;
    const ax = 60 + run * run * 900 + run * 500, ay = 340 - jump;
    if (la > 0) { c.save(); c.globalAlpha = la * .5; c.setLineDash([6, 14]); c.lineDashOffset = -t * 60; c.strokeStyle = P.sky; c.lineWidth = 4; c.beginPath(); c.moveTo(ax - 30, ay - 330); c.lineTo(-520, 120); c.moveTo(ax - 30, ay - 330); c.lineTo(-380, 300); c.stroke(); c.setLineDash([]); c.restore(); }
    lion(c, -480, 210, .95, t, la);
    // logs + flames
    c.fillStyle = '#4a2a1a'; c.save(); c.translate(fx, fy); c.rotate(.25); rr(c, -60, -10, 120, 22, 10); c.fill(); c.rotate(-.5); rr(c, -60, -10, 120, 22, 10); c.fill(); c.restore();
    for (const [col, sc, sp] of [[P.coral, 1, 0], [P.gold, .72, 1.3], ['#fff2c8', .42, 2.1]]) {
      const hh = 150 * sc * (1 + .15 * noise1(t * 7 + sp)), ww = 70 * sc;
      c.beginPath(); c.moveTo(fx - ww, fy - 4); c.bezierCurveTo(fx - ww * 1.1, fy - hh * .5, fx + noise1(t * 5 + sp) * 20, fy - hh * .8, fx + noise1(t * 6 + sp) * 14, fy - hh);
      c.bezierCurveTo(fx + ww * .4, fy - hh * .6, fx + ww * 1.1, fy - hh * .4, fx + ww, fy - 4); c.closePath(); fillWith(c, col);
    }
    // the ancestor
    const startled = t > tfe;
    if (ax < 1400) hero(c, ax, ay, .85, { t, outfit: 'stone', look: t > tr ? -1 : .7, eyes: startled ? 'wide' : t > T('genial') - .1 && t < tr ? 'happy' : 'open', brow: startled ? 'worry' : 'up',
      mouth: startled ? 'o' : 'smile', tremble: startled && !run ? .45 : 0, squash: -hit(t, tfe, .3) * .7 + (run ? -.15 : 0), legs: run ? 'walk' : 'stand', walk: t * 24, rot: run ? .14 : 0,
      armL: run ? { a1: 1.0 + Math.sin(t * 24) * .6, a2: .6 } : startled ? { to: [-40, -240] } : { a1: .3, a2: .2 }, armR: run ? { a1: 1.0 - Math.sin(t * 24) * .6, a2: .6 } : startled ? { to: [40, -240] } : { a1: .5, a2: .9 } });
    if (run > 0 && run < .6) { c.strokeStyle = rgba('#ffffff', .5 * (1 - run / .6)); c.lineWidth = 6; c.lineCap = 'round'; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(ax - 140 - i * 30, ay - 120 - i * 60); c.lineTo(ax - 320 - i * 30, ay - 120 - i * 60); c.stroke(); } }
    emote(c, 'spark', 60, -120, 1.2, t, T('genial'));
    if (t < tu) emote(c, '!', 70, -150, 1.3, t, tfe);
    // checkmark: survived
    const kc = pop(t, tu + .15, .4);
    if (kc > 0) { c.save(); c.translate(-120, -140); c.scale(kc, kc); circ(c, 0, 0, 80); fillWith(c, P.mint); c.strokeStyle = P.ink; c.lineWidth = 18; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(-34, 2); c.lineTo(-8, 28); c.lineTo(38, -26); c.stroke(); c.restore(); }
    // foreground grass
    for (let i = 0; i < 70; i++) { const x = -1500 + i * 44 + hash(i + 50) * 20, h = 120 + hash(i + 51) * 140; const inZone = x < -150 && x > -950;
      const bend = Math.sin(t * 1.2 + x * .008) * 14 + (inZone ? Math.sin(t * 22 + i * 2) * 36 * rust : 0); grassBlade(c, x, 560, h, bend, 16, '#120e2c'); }
  });
  // "100.000 years ago" pill
  c.save(); c.setTransform(SC, 0, 0, SC, 0, 0);
  const kp = pop(t, T('hunderttausend') - .1, .4) * (1 - pr(t, 30.5, 30.9));
  if (kp > 0) { c.translate(330, 120); c.scale(kp, kp); card(c, 0, 0, 470, 84, { r: 42 }); text(c, 'VOR 100.000 JAHREN', 0, 2, 34, P.gold, { weight: 900, ls: 3 }); }
  c.restore();
}

// ================= H: descendants of the fearful =================
const LINE = [['stone', '−100.000'], ['egypt', '−3.000'], ['medieval', '1200'], ['victorian', '1850'], ['sixties', '1960'], ['juno', 'HEUTE']];
function sLineage(c, t) {
  const cam = { x: kf(t, [[31.9, -1150], [34.25, 960, eio], [35.65, 1043, eio]]), y: kf(t, [[31.9, 20], [34.25, 60], [35.65, 104, eio]]), z: kf(t, [[31.9, .84], [34.4, 1.0], [35.65, 7.5, ei]]) };
  space(c, t, cam);
  const ta = T('Ängstlichen');
  camApply(c, t, cam, () => {
    // timeline path
    c.strokeStyle = rgba(P.lav, .6); c.lineWidth = 6; c.beginPath(); c.moveTo(-1700, 330); c.lineTo(1500, 330); c.stroke();
    c.save(); c.filter = 'blur(10px)'; c.strokeStyle = rgba(P.lav, .35); c.lineWidth = 20; c.stroke(); c.restore();
    const scroll = (t * 140) % 120;
    for (let x = -1700; x < 1500; x += 120) { circ(c, x - scroll, 330, 6); fillWith(c, P.lav); }
    LINE.forEach(([of, label], i) => {
      const x = -1250 + i * 450, last = i === 5, stopT = 34.2;
      const walking = !last || t < stopT;
      const st = hit(t, ta + i * .1, .35);
      hero(c, x, 330, .8, { t, seed: i, outfit: of, legs: walking ? 'walk' : 'stand', walk: t * 7 + i, look: walking ? -1 : .3, lookY: walking ? 0 : .6, headRot: walking ? -.08 : 0,
        eyes: 'wide', brow: 'worry', mouth: walking ? (st > .1 ? 'o' : 'wobble') : 'flat', squash: -st * .5, tremble: .15,
        armL: walking ? { a1: .3 + Math.sin(t * 7 + i) * .35, a2: .3 } : { a1: .15, a2: .1 }, armR: walking ? { a1: .3 - Math.sin(t * 7 + i) * .35, a2: .3 } : { to: [56, -250] }, phone: last && !walking, phoneGlow: true });
      if (last && !walking) { c.save(); c.globalCompositeOperation = 'lighter'; glowDot(c, 1040, 108, 90, '#bfe9ff', .5 * pr(t, stopT, stopT + .3)); c.restore(); }
      text(c, label, x, 400, 34, last ? P.gold : P.lav, { weight: 900, ls: 2 });
      emote(c, '!', x + 40, 330 - 430, .9, t, ta + i * .1);
    });
  });
}

// ================= I: today the head simulates people =================
function sSim(c, t) {
  const cam = { x: 0, y: kf(t, [[35.4, 60], [37.5, 0], [41.8, -10]]), z: kf(t, [[35.4, 1.35], [37.4, 1.05], [39.1, .95], [41.8, 1.08]]) };
  const tl = T('keine', 1), tb = T('Blicke'), ta = T('Absagen'), ts = T('Peinliche');
  const still = pr(t, ts - .1, ts + .3);
  space(c, t, cam, { dim: still * .5 });
  camApply(c, t, cam, () => {
    // projected lion glitching away
    const la = pr(t, 35.5, 35.9) * (1 - pr(t, tl + .45, tl + .7));
    if (la > 0) {
      beam(c, 0, -60, 0, -330, 20, 520, la * .4, '#9fe0ff');
      if (t < tl) lion(c, 60, -300, .8, t, la);
      else { // glitch: slices displaced
        const g = pr(t, tl, tl + .7);
        for (let i = 0; i < 10; i++) { c.save(); c.beginPath(); c.rect(-400, -460 + i * 34, 900, 34); c.clip(); c.translate((hash(i + Math.floor(t * 30)) - .5) * 160 * g, 0); lion(c, 60, -300, .8, t, la * (1 - g * .5), i % 3 ? P.sky : P.coral); c.restore(); }
      }
    }
    // the eyes of other people
    for (let i = 0; i < 22; i++) {
      const a = i / 22 * TAU + .2, rx = 640 + hash(i) * 180, ry = 330 + hash(i + 30) * 80;
      const x = Math.cos(a) * rx, y = -80 + Math.sin(a) * ry + (still ? 0 : Math.sin(t * 1.6 + i) * 8);
      const k = pop(t, tb - .05 + hash(i + 7) * .35, .3); if (k <= 0) continue;
      const s = (26 + hash(i + 3) * 20) * k;
      c.save(); c.translate(x, y);
      ell(c, 0, 0, s * 2.1, s * 1.15); fillWith(c, '#1e1640');
      eyePair(c, 0, 0, s * .8, t, { open: (((t + hash(i) * 5) % 3.3) < .1 && !still) ? .1 : 1, look: -Math.cos(a) * .9, lookY: -Math.sin(a) * .6, lid: .3 + still * .2, lidCol: '#1e1640' });
      c.restore();
    }
    // rejection chat card
    const kr = eo(pr(t, ta - .1, ta + .25));
    if (kr > 0) {
      c.save(); c.translate(lerp(1200, 560, kr), -190); c.rotate((1 - kr) * .2 + .03);
      card(c, 0, 0, 460, 190, { fill: '#f7f2ff', border: false });
      circ(c, -170, -42, 30); fillWith(c, P.lav); circ(c, -170, -50, 11); fillWith(c, '#efe6ff'); ell(c, -170, -26, 18, 10); fillWith(c, '#efe6ff');
      text(c, 'Mila', -126, -44, 26, '#3a2f5e', { align: 'left', weight: 800 });
      rr(c, -200, 6, 400, 64, 26); fillWith(c, '#e4dcf5');
      text(c, 'Sorry, ich kann doch nicht.', -180, 39, 26, '#2a2147', { align: 'left', weight: 600, font: 'Inter, sans-serif' });
      const kx = pop(t, ta + .25, .3); if (kx > 0) { c.save(); c.translate(200, -86); c.scale(kx, kx); circ(c, 0, 0, 30); fillWith(c, P.coral); c.strokeStyle = '#fff'; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(-10, -10); c.lineTo(10, 10); c.moveTo(10, -10); c.lineTo(-10, 10); c.stroke(); c.restore(); }
      c.restore();
    }
    // awkward silence: a typing bubble that never resolves, a tumbleweed
    if (still > 0) {
      c.save(); c.globalAlpha = still; c.translate(-470, -250); rr(c, -100, -46, 200, 92, 46); fillWith(c, '#f7f2ff');
      for (let i = 0; i < 3; i++) { circ(c, -44 + i * 44, 0, 13 + 4 * Math.max(0, Math.sin(t * 6 - i * .8))); fillWith(c, '#8c80b8'); } c.restore();
      const tw = pr(t, ts, ts + 1.3), wx = lerp(-1100, 300, tw), wy = 390 - Math.abs(Math.sin(tw * 9)) * 50;
      c.save(); c.translate(wx, wy); c.rotate(tw * 14); c.strokeStyle = '#8a6a4a'; c.lineWidth = 5; for (let i = 0; i < 7; i++) { c.beginPath(); c.arc(0, 0, 40 - i * 4, i, i + 4); c.stroke(); } c.restore();
    }
    platform(c, 0, 390, 420, 62, { glow: .5 });
    hero(c, 0, 390, .9, { t, look: t > tb ? Math.sin(t * 2.3) * .9 : 0, lookY: t < tl ? -.8 : 0, eyes: still ? 'half' : t > tb ? 'wide' : 'open', brow: 'worry', mouth: still ? 'flat' : t > ta ? 'sad' : 'o',
      blush: .4 + still * .6, tremble: t > tb && !still ? .3 : 0, sweat: still, armL: { to: [-40, -232] }, armR: { to: [36, -238] } });
  });
  if (still > 0) { c.save(); c.setTransform(SC, 0, 0, SC, 0, 0); c.fillStyle = `rgba(8,5,20,${.25 * still})`; c.fillRect(0, 0, W, H); c.restore(); }
}

// ================= J: a thousand futures =================
const TREE = (() => {
  const nodes = []; const R = [0, 300, 560, 860, 1180];
  function add(level, parent, ang, idx) {
    const n = { level, parent, ang, x: Math.cos(ang) * R[level], y: -70 + Math.sin(ang) * R[level] * .72, tg: 41.9 + (level - 1) * .3 + hash(idx * 7 + level) * .18, id: nodes.length };
    nodes.push(n);
    if (level < 4) { const k = level === 1 ? 3 : level === 2 ? 3 : 2, spread = [0, .42, .17, .07][level]; for (let j = 0; j < k; j++) add(level + 1, n, ang + (j - (k - 1) / 2) * spread, idx * 3 + j + 1); }
  }
  for (let i = 0; i < 6; i++) add(1, null, i / 6 * TAU + .25, i + 1);
  return nodes;
})();
function sFutures(c, t) {
  const tk = T('keine', 2), tp = T('passiert');
  const cam = { x: 0, y: -60, z: kf(t, [[41.75, 1.45], [43.3, .6, eo], [44.9, .54], [46.7, 1.6, eio]]) };
  space(c, t, cam, { dim: pr(t, 45.2, 46.3) * .9 });
  camApply(c, t, cam, () => {
    for (const n of TREE) {
      const g = eo(pr(t, n.tg, n.tg + .25)); if (g <= 0) continue;
      const fall = t > tp ? t - tp - hash(n.id) * .25 : 0; const fy = fall > 0 ? 1600 * fall * fall : 0;
      const fade = 1 - pr(fall, 0, .9);
      const gray = pr(t, tk + (4 - n.level) * .3 + hash(n.id + 3) * .3, tk + (4 - n.level) * .3 + hash(n.id + 3) * .3 + .15);
      const px = n.parent ? n.parent.x : 0, py = n.parent ? n.parent.y : -70;
      c.globalAlpha = fade;
      c.strokeStyle = gray > .5 ? 'rgba(160,150,190,.35)' : rgba(P.coral, .55); c.lineWidth = 6 - n.level; c.beginPath(); c.moveTo(px, py + (fall > 0 ? fy * .5 : 0)); c.lineTo(lerp(px, n.x, g), lerp(py, n.y, g) + fy); c.stroke();
      if (g > .95) {
        const k = pop(t, n.tg + .2, .25), s = [0, 1.25, 1, .78, .5][n.level];
        c.save(); c.translate(n.x, n.y + fy); c.rotate(fall * (hash(n.id) - .5) * 6); c.scale(k * s, k * s);
        rr(c, -60, -40, 120, 80, 16); fillWith(c, gray > .5 ? '#3a3552' : '#2a1d4a'); c.strokeStyle = gray > .5 ? '#5a5476' : P.coral; c.lineWidth = 5; c.stroke();
        const ic = n.id % 4, col = gray > .5 ? '#77718f' : P.coral; c.strokeStyle = col; c.fillStyle = col; c.lineWidth = 7; c.lineCap = 'round';
        if (ic === 0) { c.beginPath(); c.moveTo(-16, -16); c.lineTo(16, 16); c.moveTo(16, -16); c.lineTo(-16, 16); c.stroke(); }
        if (ic === 1) { rr(c, -5, -24, 10, 30, 5); c.fill(); circ(c, 0, 18, 6); c.fill(); }
        if (ic === 2) { circ(c, -10, -6, 5); c.fill(); circ(c, 10, -6, 5); c.fill(); c.beginPath(); c.arc(0, 20, 13, 1.15 * Math.PI, 1.85 * Math.PI); c.stroke(); }
        if (ic === 3) { c.beginPath(); c.moveTo(0, 20); c.bezierCurveTo(-30, 0, -20, -26, 0, -10); c.bezierCurveTo(20, -26, 30, 0, 0, 20); c.fill(); c.strokeStyle = '#2a1d4a'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, -10); c.lineTo(-5, 2); c.lineTo(4, 8); c.stroke(); }
        c.restore();
      }
      c.globalAlpha = 1;
    }
    hero(c, 0, 150, .55, { t, look: Math.sin(t * 3) * .8, eyes: t > tp + .3 ? 'open' : 'wide', brow: t > tp + .3 ? 'up' : 'worry', mouth: t > tp + .3 ? 'flat' : 'o', tremble: t < tk ? .3 : 0, armL: { to: [-40, -232] }, armR: { to: [36, -238] } });
  });
  // counter (screen space)
  c.save(); c.setTransform(SC, 0, 0, SC, 0, 0);
  const kc = pop(t, 41.9, .35) * (1 - pr(t, 45.4, 45.9));
  if (kc > 0) {
    c.translate(W / 2, 120); c.scale(kc, kc);
    const two = pop(t, tk, .35);
    card(c, 0, two * 55, 640, 120 + two * 110, {});
    text(c, 'SIMULIERTE ZUKÜNFTE', -280, -18, 26, P.lav, { align: 'left', weight: 800, ls: 3 });
    const n = Math.round(eo(pr(t, 41.9, 43.2)) * 1000);
    text(c, n.toLocaleString('de-DE'), 280, -18, 54, P.coral, { align: 'right', weight: 900 });
    if (two > 0) { c.globalAlpha = Math.min(1, two); text(c, 'DAVON PASSIERT', -280, 92, 26, P.lav, { align: 'left', weight: 800, ls: 3 });
      const kz = pop(t, tp, .4); c.save(); c.translate(240, 92); c.scale(.4 + kz * .6, .4 + kz * .6); text(c, t > tp ? '0' : '…', 0, 0, 80, P.mint, { weight: 900 }); c.restore(); }
  }
  c.restore();
}

// ================= K: the truth (projection reveal → empty screen) =================
function sTruth(c, t) {
  const tw = T('Und', 2), tg = T('Geschichte', 1), tl = T('leer'), tr0 = T('Du', 3);
  const rev = eio(pr(t, tr0 - .1, tg + 1.3));
  const cam = { x: kf(t, [[46.4, 120], [tr0, 160], [tg + 1.3, 180], [tl + .5, 200], [55.2, 520, ei]]), y: kf(t, [[46.4, -10], [tg + 1.3, -20], [tl + .5, -30], [55.2, -40, ei]]),
    z: kf(t, [[46.4, 1.3], [tr0, 1.22], [tg + 1.3, .62], [tl + .5, .64], [55.2, 1.7, ei]]) };
  space(c, t, cam, { dim: .85 - rev * .35 });
  const on = t < tl ? 1 : 0, off = pr(t, tl, tl + .35);
  camApply(c, t, cam, () => {
    // the screen surface
    const scrA = rev * .14 * (1 - off) + off;
    if (scrA > 0) {
      c.save(); c.globalAlpha = Math.min(1, rev + off);
      rr(c, -150, -470, 1340, 860, 10); c.fillStyle = `rgba(246,236,218,${scrA})`; c.fill();
      c.strokeStyle = rgba('#d8ccff', .5 * (1 - off)); c.lineWidth = 8; c.stroke();
      c.restore();
    }
    // the projector and its beam
    const lens = [-820 + 104 * 1.4, 300 + 7 * 1.4 - 60];
    beam(c, lens[0], lens[1], 520, -40, 40, 860, rev * on * (.85 + .15 * Math.sin(t * 30)), '#fff0c8');
    projector(c, -820, 240, 1.4, t, { on: on * (rev > .05 ? 1 : 0), spin: t * 5 * on });
    c.fillStyle = '#2d2264'; rr(c, -836, 330, 32, 120, 10); c.fill(); rr(c, -900, 440, 160, 20, 10); c.fill();
    // the monster: real-looking at first, then just light on a screen, then gone
    const ma = 1 - off;
    if (ma > 0) {
      const r = kf(t, [[46.4, 250], [tr0 + 1.7, 330]]);
      monster(c, 520, -60, r, t, { alpha: ma, blink: ((t % 2.7) < .12), mouth: .4 + .3 * Math.sin(t * 3), look: -1 });
      if (off > 0) { c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 40; i++) { const a = hash(i) * TAU, d = r * hash(i + 1) + off * 300; glowDot(c, 520 + Math.cos(a) * d, -60 + Math.sin(a) * d, 12, '#c8b8ff', (1 - off) * .8); } c.restore(); }
    }
    // spotlight + hero
    const sp = pr(t, tw, tw + .06) * (1 - pr(t, tg + .6, tg + 1.3) * .6);
    spotlight(c, -380, -700, 332, 140, 460, sp * (Math.sin(t * 50) > -.9 ? 1 : .5));
    platform(c, -380, 332, 300, 52, { glow: .5 });
    const turned = t > tg + .3;
    hero(c, -380, 332, .9, { t, look: turned ? -1 : .9, lookY: turned ? .1 : -.4, eyes: t > tl ? 'open' : 'wide', brow: turned && t < tl ? 'up' : 'worry', mouth: t > tl ? 'flat' : turned ? 'o' : 'wobble',
      tremble: turned ? 0 : .35, armL: { to: [-40, -232] }, armR: { to: [36, -238] } });
    emote(c, '?', -330, -140, 1.2, t, tg + .45);
  });
}

// ================= L: the page — your handwriting =================
const mBuf = document.createElement('canvas'), mBx = mBuf.getContext('2d');
const MPTS = spikyPoints(-70, -30, 230, 11, .24, .2).map(([x, y], i) => [x + (hash(i) - .5) * 18, y + (hash(i + 40) - .5) * 18]);
const DOORP = (() => { const pts = [], x = -40, y = 230, w = 270, h = 440; pts.push([x - w / 2, y]); for (let i = 0; i <= 8; i++) pts.push([x - w / 2, y - i / 8 * (h - w / 2)]);
  for (let i = 1; i <= 24; i++) { const a = Math.PI + i / 24 * Math.PI; pts.push([x + Math.cos(a) * w / 2, y - h + w / 2 + Math.sin(a) * w / 2]); }
  for (let i = 1; i <= 8; i++) pts.push([x + w / 2, y - h + w / 2 + i / 8 * (h - w / 2)]); return pts; })();
function polyLen(pts) { let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return L; }
function polyPart(c, pts, p, wob, t) { // stroke the first p of a polyline; returns the tip
  const L = polyLen(pts) * p; let acc = 0; c.beginPath(); const bs = Math.floor(t * 15);
  const J = (i) => [(hash(i * 3 + bs) - .5) * wob, (hash(i * 5 + bs + 1) - .5) * wob];
  c.moveTo(pts[0][0] + J(0)[0], pts[0][1] + J(0)[1]); let tip = pts[0];
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    if (acc + d >= L) { const u = (L - acc) / d; tip = [lerp(pts[i - 1][0], pts[i][0], u), lerp(pts[i - 1][1], pts[i][1], u)]; c.lineTo(tip[0], tip[1]); return tip; }
    acc += d; c.lineTo(pts[i][0] + J(i)[0], pts[i][1] + J(i)[1]); tip = pts[i]; }
  return tip;
}
const ERASE = (() => { const p = []; for (let i = 0; i <= 120; i++) { const u = i / 120; p.push([-360 + u * 600, -30 + Math.sin(u * Math.PI * 14) * 300]); } return p; })();
function penHand(c, tip, flipA, lift, t) {
  // big hand from the bottom right holding a pencil; tip = contact point
  const dir = [Math.cos(-.93), Math.sin(-.93)]; // pencil body direction from the tip, up-right
  const grip = [tip[0] + dir[0] * 120 + lift * 40, tip[1] + dir[1] * 120 - lift * 60];
  // sleeve
  c.lineCap = 'round';
  c.save(); c.translate(8, 8); c.beginPath(); c.moveTo(grip[0] + 90, grip[1] + 40); c.lineTo(grip[0] + 800, grip[1] + 620); c.strokeStyle = P.hoodS; c.lineWidth = 124; c.stroke(); c.restore();
  c.beginPath(); c.moveTo(grip[0] + 90, grip[1] + 40); c.lineTo(grip[0] + 800, grip[1] + 620); c.strokeStyle = P.hood; c.lineWidth = 124; c.stroke();
  c.beginPath(); c.moveTo(grip[0] + 60, grip[1] + 90); c.lineTo(grip[0] + 140, grip[1] - 10); c.strokeStyle = P.hoodS; c.lineWidth = 26; c.stroke();
  // pencil
  c.save(); c.translate(grip[0], grip[1]); c.rotate(-.93 + Math.PI + flipA * Math.PI);
  // local: +x points to the contact end
  rr(c, -150, -15, 270, 30, 6); fillWith(c, P.gold); c.fillStyle = P.goldD; c.fillRect(-150, 5, 270, 10);
  c.beginPath(); c.moveTo(120, -15); c.lineTo(160, 0); c.lineTo(120, 15); c.closePath(); fillWith(c, '#f1d2a6'); c.beginPath(); c.moveTo(146, -5); c.lineTo(160, 0); c.lineTo(146, 5); c.closePath(); fillWith(c, P.ink);
  rr(c, -178, -15, 30, 30, 6); fillWith(c, '#c9c3d8'); rr(c, -206, -15, 34, 30, 10); fillWith(c, '#ff8fa3');
  c.restore();
  // hand
  flat(c, c => { ell(c, grip[0] + 46, grip[1] + 6, 78, 62, -.5); }, P.skin, P.skinS, 6, 6);
  flat(c, c => { ell(c, grip[0] + 4, grip[1] + 26, 40, 22, -.9); }, P.skin, P.skinS, 3, 3); // thumb
  c.strokeStyle = P.skinS; c.lineWidth = 5; c.beginPath(); c.arc(grip[0] + 60, grip[1] - 20, 30, 2.2, 3.4); c.stroke();
}
function sPage(c, t) {
  const tA = T('Angst', 1), tH = T('Handschrift'), tW = T('Wenn'), tS = T('schreibst'), tWa = T('warum'), tU = T('überlebst');
  const cam = { x: kf(t, [[55.15, 0], [65, -30]]), y: kf(t, [[55.15, 0], [63.4, 0], [64.95, 0]]), z: kf(t, [[55.15, 1.0], [63.4, 1.08], [64.95, 1.35, ei]]) };
  // paper
  c.save(); c.setTransform(SC, 0, 0, SC, 0, 0); c.fillStyle = P.paper; c.fillRect(0, 0, W, H); c.restore();
  const warm = pr(t, tU, tU + .8);
  camApply(c, t, cam, () => {
    c.strokeStyle = 'rgba(120,150,200,.18)'; c.lineWidth = 3; for (let y = -600; y < 700; y += 64) { c.beginPath(); c.moveTo(-1200, y); c.lineTo(1200, y); c.stroke(); }
    c.strokeStyle = 'rgba(230,110,120,.25)'; c.beginPath(); c.moveTo(-760, -700); c.lineTo(-760, 700); c.stroke();
    // the monster drawing (buffered so it can be erased)
    const d0 = tA - .05, d1 = tH - .1, eyesT = tH;
    if (mBuf.width !== c.canvas.width || mBuf.height !== c.canvas.height) { mBuf.width = c.canvas.width; mBuf.height = c.canvas.height; } const m = mBx; m.setTransform(1, 0, 0, 1, 0, 0); m.clearRect(0, 0, mBuf.width, mBuf.height); m.setTransform(c.getTransform());
    m.strokeStyle = P.ink; m.lineWidth = 11; m.lineCap = 'round'; m.lineJoin = 'round';
    let tip = null;
    const pd = pr(t, d0, d1);
    if (pd > 0) { tip = polyPart(m, MPTS, eo5(pd) * .6 + pd * .4, 6, t); m.stroke(); }
    if (t > eyesT) { const k = pop(t, eyesT, .25); const bl = (t % 2.3) < .12 ? .2 : 1;
      m.fillStyle = P.ink; for (const sd of [-1, 1]) { m.save(); m.translate(-70 + sd * 70, -60); m.scale(k, k * bl); m.beginPath(); m.ellipse(0, 0, 26, 18, sd * .35, 0, TAU); m.fill(); m.restore(); }
      const pm = pr(t, eyesT + .1, eyesT + .4); if (pm > 0) { m.beginPath(); for (let i = 0; i <= 6 * pm; i++) { const x = -150 + i * 27, y = 40 + (i % 2 ? 26 : 0) + Math.sin(t * 6) * 3; i ? m.lineTo(x, y) : m.moveTo(x, y); } m.stroke(); } }
    // erase along a zigzag
    const pe = pr(t, tW + .05, tS + .55);
    let eTip = null;
    if (pe > 0) { m.save(); m.globalCompositeOperation = 'destination-out'; m.lineWidth = 120; const n = Math.floor(pe * (ERASE.length - 1)); m.beginPath(); m.moveTo(ERASE[0][0], ERASE[0][1]); for (let i = 1; i <= n; i++) m.lineTo(ERASE[i][0], ERASE[i][1]); m.stroke(); m.restore(); eTip = ERASE[n]; }
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(mBuf, 0, 0); c.restore();
    // crumbs
    if (pe > 0 && pe < 1) for (let i = 0; i < 14; i++) { const a = hash(i + Math.floor(t * 20)) * TAU; circ(c, eTip[0] + Math.cos(a) * (30 + i * 6), eTip[1] + 40 + Math.sin(a) * 20 + i * 4, 4 + hash(i) * 4); fillWith(c, '#e3b9c0'); }
    // the new door
    const pdoor = pr(t, tWa, tU - .15);
    let dTip = null;
    if (pdoor > 0) {
      const open = eio(pr(t, tU + .1, tU + .8));
      if (t > tU - .1) { // filled door, light behind
        c.save(); const x = -40, y = 230, w = 270, h = 440;
        const dp = () => { c.beginPath(); c.moveTo(x - w / 2, y); c.lineTo(x - w / 2, y - h + w / 2); c.arc(x, y - h + w / 2, w / 2, Math.PI, 0); c.lineTo(x + w / 2, y); c.closePath(); };
        dp(); const lg = c.createLinearGradient(0, y - h, 0, y); lg.addColorStop(0, '#fff6d8'); lg.addColorStop(1, '#ffc46a'); c.fillStyle = lg; c.globalAlpha = pr(t, tU - .1, tU + .2); c.fill(); c.clip();
        const pw = w * Math.cos(open * Math.PI * .46); c.globalAlpha = 1; c.fillStyle = '#6a52c4'; c.fillRect(x - w / 2, y - h - 5, pw, h + 10);
        circ(c, x - w / 2 + pw * .82, y - h * .45, 16); fillWith(c, P.gold); c.restore();
        c.save(); c.globalCompositeOperation = 'source-over'; c.globalAlpha = open * .9; glowDot(c, x, y - h / 2, 600 + open * 400, '#ffd27a', .7); c.restore();
      }
      c.strokeStyle = P.ink; c.lineWidth = 11; c.lineCap = 'round'; c.lineJoin = 'round';
      dTip = polyPart(c, DOORP, eo(pdoor), 5, t); c.stroke();
      if (pdoor >= 1) { c.beginPath(); c.moveTo(-260, 230); c.lineTo(180, 230); c.stroke(); }
    }
    // the hand: draws, hovers, flips, erases, flips back, draws, leaves
    const flip = eio(pr(t, 57.75, 58.35)) * (1 - eio(pr(t, tS + .6, tS + 1.0)));
    let contact, lift = 0;
    const rest = [330, 160];
    if (t < d0) contact = lerp2([900, 700], MPTS[0], eo(pr(t, 55.0, d0)));
    else if (t < eyesT + .45) contact = tip || MPTS[0];
    else if (t < tW + .05) { contact = lerp2([-10, 40], rest, eio(pr(t, eyesT + .45, eyesT + 1.1))); contact = lerp2(contact, ERASE[0], eio(pr(t, tW - .35, tW + .05))); lift = .6 * (1 - pr(t, tW - .2, tW + .05)); }
    else if (t < tS + .55) contact = eTip || ERASE[0];
    else if (t < tWa) { contact = lerp2(ERASE[ERASE.length - 1], DOORP[0], eio(pr(t, tS + .55, tWa))); lift = .5 * Math.sin(pr(t, tS + .55, tWa) * Math.PI); }
    else if (t < tU - .15) contact = dTip || DOORP[0];
    else { contact = lerp2(DOORP[DOORP.length - 1], [1100, 900], ei(pr(t, tU - .15, tU + .4))); }
    if (contact[0] < 1500) penHand(c, contact, flip, lift + (t > 56.7 && t < tW ? .4 + .1 * Math.sin(t * 3) : 0), t);
  });
  if (warm > 0) { c.save(); c.setTransform(SC, 0, 0, SC, 0, 0); c.globalCompositeOperation = 'source-over'; c.fillStyle = `rgba(255,214,140,${warm * .12})`; c.fillRect(0, 0, W, H); c.restore(); }
}
const lerp2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];

// ================= M: the open door (rhymes with A) =================
function sEnd(c, t) {
  const cam = { x: kf(t, [[64.7, 200], [73, 10]]), y: kf(t, [[64.7, 60], [73, -10]]), z: kf(t, [[64.7, 1.3], [69.5, 1.08], [73, 1.02]]) };
  const warm = kf(t, [[64.7, .75], [68, 1]]);
  space(c, t, cam, { warm });
  const tw0 = 66.0, tw1 = 69.2;
  camApply(c, t, cam, () => {
    platform(c, 0, 300, 780, 82, { warm, glow: .8, glowCol: '#ffcf80' });
    // light carpet
    c.save(); c.globalCompositeOperation = 'lighter'; const lg = c.createLinearGradient(0, 300, 0, 400); lg.addColorStop(0, 'rgba(255,210,120,.5)'); lg.addColorStop(1, 'rgba(255,210,120,0)');
    c.fillStyle = lg; c.beginPath(); c.moveTo(100, 300); c.lineTo(360, 300); c.lineTo(520, 390); c.lineTo(-120, 390); c.closePath(); c.fill(); c.restore();
    // rays
    c.save(); c.globalCompositeOperation = 'lighter'; c.translate(230, 60);
    for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * .3 + Math.sin(t * .4 + i) * .05; c.rotate(0); const g = c.createLinearGradient(0, 0, Math.cos(a) * 900, Math.sin(a) * 900); g.addColorStop(0, 'rgba(255,220,150,.16)'); g.addColorStop(1, 'rgba(255,220,150,0)');
      c.fillStyle = g; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a - .07) * 900, Math.sin(a - .07) * 900); c.lineTo(Math.cos(a + .07) * 900, Math.sin(a + .07) * 900); c.closePath(); c.fill(); }
    c.restore();
    door(c, 230, 300, 300, 560, { t, open: 1, light: 1, warm });
    // golden motes
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 40; i++) { const px = -500 + hash(i) * 1300 + Math.sin(t * .5 + i) * 20, py = 400 - ((hash(i + 3) * 900 + t * 30 * (.4 + hash(i + 8))) % 900); glowDot(c, px, py, 4 + hash(i + 2) * 6, '#ffd58a', .6 * (.4 + .6 * Math.sin(t * 2 + i) ** 2)); }
    c.restore();
    const wp = eio(pr(t, tw0, tw1)), walking = t > tw0 && t < tw1;
    const hx = lerp(-340, 120, wp);
    const turn = pr(t, tw1 + .2, tw1 + .6);
    hero(c, hx, 300, .8, { t, look: lerp(.8, -.2, turn), lookY: lerp(-.2, .2, turn), eyes: 'open', brow: 'up', mouth: turn > .5 ? 'grin' : 'smile', legs: walking ? 'walk' : 'stand', walk: (t - tw0) * 8,
      armL: walking ? { a1: .25 + Math.sin((t - tw0) * 8) * .3, a2: .3 } : { a1: .2, a2: .15 }, armR: walking ? { a1: .25 - Math.sin((t - tw0) * 8) * .3, a2: .3 } : turn > .5 ? { a1: 2.5 + Math.sin(t * 8) * .15, a2: .3 } : { a1: .2, a2: .15 }, blush: .6 });
  });
  // closing question + comment prompt (screen space)
  c.save(); c.setTransform(SC, 0, 0, SC, 0, 0);
  const L1 = ['WELCHE', 'ANGST', 'TRÄGST', 'DU,'], L2 = ['DIE', 'DU', 'NOCH', 'NIE', 'ERLEBT', 'HAST?'];
  const t0 = 69.15;
  const drawLine = (words, y, size, base) => {
    c.font = `900 ${size}px "Inter Display", Inter, sans-serif`; const sp = size * .28;
    const ws = words.map(w => c.measureText(w).width); const tot = ws.reduce((a, b) => a + b, 0) + sp * (words.length - 1); let x = W / 2 - tot / 2;
    words.forEach((w, i) => { const k = pop(t, t0 + (base + i) * .07, .4); if (k > 0) { c.save(); c.translate(x + ws[i] / 2, y + (1 - Math.min(1, k)) * 30); c.scale(k, k);
      text(c, w, 0, 8, size, 'rgba(20,8,20,.55)', { weight: 900 }); text(c, w, 0, 0, size, w === 'ANGST' ? P.coral : w === 'NIE' ? P.gold : '#FFF6EA', { weight: 900 }); c.restore(); } x += ws[i] + sp; });
  };
  drawLine(L1, 150, 80, 0); drawLine(L2, 252, 80, 4);
  const kp = pop(t, 70.0, .45);
  if (kp > 0) { c.translate(W / 2, 985 + Math.sin(t * 4) * 4); c.scale(kp, kp); card(c, 0, 0, 620, 86, { r: 43, fill: 'rgba(30,18,40,.85)', border: rgba(P.gold, .7) });
    text(c, 'Schreib sie in die Kommentare', -26, 2, 34, '#FFF6EA', { weight: 800 });
    c.strokeStyle = P.gold; c.lineWidth = 6; c.lineCap = 'round'; c.lineJoin = 'round'; const by = Math.sin(t * 6) * 4; c.beginPath(); c.moveTo(262, -14 + by); c.lineTo(262, 16 + by); c.moveTo(248, 4 + by); c.lineTo(262, 18 + by); c.lineTo(276, 4 + by); c.stroke(); }
  c.restore();
}
