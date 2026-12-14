// scenes.js — "Was würde passieren, wenn ab morgen kein Mensch mehr lügen könnte?" (30 s)
'use strict';
const hand_ = t => ({ x: noise1(t * .35) * 9, y: noise1(t * .3 + 7) * 6, r: noise1(t * .25 + 3) * .004 });
function camApply(c, t, cam, fn) { const h = hand_(t); withCam(c, cam.x + h.x, cam.y + h.y, cam.z, (cam.r || 0) + h.r, fn); }
OUTFITS.sofa = { hood: '#d96a8a', hoodS: '#a84464', pants: '#3a2f6a', pantsS: '#271f4d', glasses: false, stripes: '#ffc2d0' };
OUTFITS.teacher = { hood: '#6a5f8a', hoodS: '#4a4168', pants: '#2c2f40', pantsS: '#1c1e2b', glasses: true, collar: true };
const JUNO = { outfit: 'juno' }, MO = { outfit: 'mo', curls: true, hairCol: '#6b3a2a', hairColS: '#4f2a1e' };
const said = p => WORDS.filter(w => w.p === p);
// speech bubble whose words appear exactly as they are spoken
function bubble(c, x, y, p, t, o = {}) {
  const ws = said(p); if (!ws.length || t < ws[0].s - .1) return;
  const k = pop(t, ws[0].s - .1, .3), shown = ws.filter(w => w.s - .03 <= t).map(w => w.w.replace(/[„“]/g, '')).join(' ');
  const full = ws.map(w => w.w.replace(/[„“]/g, '')).join(' '), size = o.size || 40;
  c.save(); c.translate(x, y); c.scale(k, k); c.font = `800 ${size}px "Inter Display", Inter, sans-serif`;
  const tw = Math.min(o.maxW || 760, c.measureText(full).width) + 70, th = size * 1.9;
  c.shadowColor = 'rgba(5,2,20,.4)'; c.shadowBlur = 24; c.shadowOffsetY = 10;
  rr(c, -tw / 2, -th / 2, tw, th, th / 2); fillWith(c, o.fill || '#fffaf2'); c.shadowColor = 'transparent';
  const tx = o.tail ?? -1; c.beginPath(); c.moveTo(tx * tw * .25 - 20, th / 2 - 4); c.lineTo(tx * tw * .25 + 24 * tx, th / 2 + 38); c.lineTo(tx * tw * .25 + 20, th / 2 - 4); c.closePath(); fillWith(c, o.fill || '#fffaf2');
  c.fillStyle = o.col || P.ink; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(shown, -tw / 2 + 35, 2);
  c.restore();
}
function pill(c, x, y, w, label, col, k = 1, size = 32) { if (k <= 0) return; c.save(); c.translate(x, y); c.scale(k, k); card(c, 0, 0, w, size * 2.3, { r: size * 1.15 }); text(c, label, 0, 2, size, col, { weight: 900, ls: 3 }); c.restore(); }
function sofa(c, x, y, s, k) { if (k <= 0) return; c.save(); c.translate(x, y); c.scale(s * k, s * k);
  const body = cc => rr(cc, -230, -120, 460, 200, 40); flat(c, body, '#d96a8a', '#a84464', 8, 8);
  c.save(); body(c); c.clip(); c.fillStyle = '#ffc2d0'; for (let yy = -100; yy < 80; yy += 44) c.fillRect(-230, yy, 460, 16); c.restore();
  rr(c, -270, -60, 80, 160, 30); fillWith(c, '#c45a7a'); rr(c, 190, -60, 80, 160, 30); fillWith(c, '#c45a7a'); c.fillStyle = '#4a2a3a'; c.fillRect(-200, 80, 24, 40); c.fillRect(176, 80, 24, 40); c.restore(); }
function controller(c, x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); rr(c, -60, -28, 120, 56, 28); fillWith(c, '#2a2350'); circ(c, -30, 0, 10); fillWith(c, '#9a94b8'); [[30, -10, P.coral], [44, 4, P.mint], [16, 4, P.gold]].forEach(([a, b, col]) => { circ(c, a, b, 7); fillWith(c, col); }); c.restore(); }

// ================= 1: the truth wave (hook) =================
function sHook(c, t) {
  const tM = T('morgen', 1), tL = T('lügen', 1);
  const cam = { x: 0, y: kf(t, [[0, 120], [3.8, 60]]), z: kf(t, [[0, 1.5], [tM, 1.15], [3.8, .95]]) };
  space(c, t, cam, { warm: .2 });
  camApply(c, t, cam, () => {
    // a little planet of houses, sun rising behind it ("ab morgen")
    const sun = eo(pr(t, 0, tM + .4)); circ(c, 300, 260 - sun * 420, 110); fillWith(c, P.gold); c.save(); c.globalCompositeOperation = 'lighter'; glowDot(c, 300, 260 - sun * 420, 360, '#ffb45a', .4 * sun); c.restore();
    circ(c, 0, 620, 520); fillWith(c, '#3a2f74'); circ(c, 0, 620, 500); fillWith(c, '#4a3d92');
    for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * .22, x = Math.cos(a) * 500, y = 620 + Math.sin(a) * 500; c.save(); c.translate(x, y); c.rotate(a + Math.PI / 2); rr(c, -34, -70, 68, 70, 6); fillWith(c, ['#ffb38a', '#b79cff', '#5ee6b5'][i % 3]); c.beginPath(); c.moveTo(-42, -66); c.lineTo(0, -108); c.lineTo(42, -66); c.closePath(); fillWith(c, '#2a2350'); c.fillStyle = sun > .5 ? '#ffe39a' : '#1e1838'; c.fillRect(-12, -50, 24, 22); c.restore(); }
    // lie bubbles over the houses; the wave pops them
    const wave = pr(t, tL - .2, tL + .8), wr = wave * 1300;
    if (wave > 0 && wave < 1) { c.save(); c.strokeStyle = rgba(P.mint, 1 - wave); c.lineWidth = 30 * (1 - wave) + 4; circ(c, 0, 620, 500 + wr * .6); c.stroke(); c.restore(); }
    for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * .3, r = 720 + (i % 2) * 70, x = Math.cos(a) * r, y = 620 + Math.sin(a) * r;
      const popd = wave * 1300 > r - 400 + i * 20; const k = pop(t, .2 + i * .12, .3) * (popd ? 1 - pr(t, tL - .2 + (r - 400) / 1300 * 1, tL + (r - 400) / 1300) : 1);
      if (k > 0) { c.save(); c.translate(x, y); c.scale(k, k); rr(c, -70, -36, 140, 72, 30); fillWith(c, '#fffaf2'); c.strokeStyle = P.coral; c.lineWidth = 6; c.beginPath(); c.moveTo(-34, 0); c.lineTo(-10, 0); c.stroke(); // a little nose that grows = a lie
        ell(c, -44, 0, 12, 12); fillWith(c, P.skin); rr(c, -36, -6, 40 + Math.sin(t * 5 + i) * 10, 12, 6); fillWith(c, P.skin); text(c, '…', 30, -4, 40, P.ink, { weight: 900 }); c.restore(); }
      if (popd && t < tL + 1.2) { const q = pr(t, tL - .2 + (r - 400) / 1300, tL + .5 + (r - 400) / 1300); if (q > 0 && q < 1) for (let j = 0; j < 8; j++) { const aa = j / 8 * TAU; circ(c, x + Math.cos(aa) * q * 90, y + Math.sin(aa) * q * 90, 8 * (1 - q)); fillWith(c, P.mint); } }
    }
  });
}

// ================= 2: 1–2 lies a day → zero =================
function sStat(c, t) {
  const tS = T('Schnitt'), tZ = T('zweimal'), tN = T('null');
  const cam = { x: 0, y: 0, z: kf(t, [[3.9, 1.2], [tZ, 1.0], [tN, 1.0], [tN + .12, 1.12, eo], [7.9, 1.05]]), r: kf(t, [[tN, 0], [tN + .1, .03], [tN + .3, 0]]) };
  space(c, t, cam);
  camApply(c, t, cam, () => {
    const k = pop(t, tS - .1, .35); if (k <= 0) return;
    c.save(); c.scale(k, k); card(c, 0, -60, 860, 420, {});
    text(c, 'LÜGEN PRO TAG', 0, -200, 34, P.lav, { weight: 900, ls: 6 });
    const zero = t > tN;
    const val = zero ? '0' : (t > tZ ? '1–2' : '1');
    c.save(); c.translate(0, -40); const ks = zero ? pop(t, tN, .3) : 1; c.scale(ks, ks); text(c, val, 0, 0, 220, zero ? P.mint : P.coral, { weight: 900 }); c.restore();
    if (zero) { c.save(); c.translate(260, 60); c.rotate(-.18); const kk = pop(t, tN + .05, .25); c.scale(kk * 1.6 - (kk - 1) * .6, kk * 1.6 - (kk - 1) * .6); c.strokeStyle = P.mint; c.lineWidth = 8; rr(c, -150, -44, 300, 88, 14); c.stroke(); text(c, t > T('cap') - .05 ? 'NO CAP' : 'AB MORGEN', 0, 3, 42, P.mint, { weight: 900, ls: 3 }); c.restore(); }
    c.restore();
    // tiny crowd with noses that grow, then snap back
    for (let i = 0; i < 9; i++) hero(c, -720 + i * 180, 470, .36, { t, seed: i, outfit: ['juno', 'mo', 'stranger', 'sixties', 'kid'][i % 5], curls: i % 2 === 1, look: Math.sin(i) * .5, eyes: t > tN ? 'wide' : 'open', mouth: t > tN ? 'o' : 'smile', blinkOff: false,
      prop: (cc) => { const L = t > tN ? 0 : 20 + Math.max(0, Math.sin(t * 3 + i)) * 40; if (L > 2) { rr(cc, 10, -370, L, 18, 9); fillWith(cc, P.skin); } } });
  });
}

// ================= 3: school =================
function sSchool(c, t) {
  const tQ = T('„Hausaufgaben'), tA = T('„Nö'), tG = T('gezockt');
  const cam = { x: kf(t, [[7.6, 220], [tA - .2, 220], [tA + .1, -120, eio], [11.6, -150]]), y: -20, z: kf(t, [[7.6, 1.1], [tA, 1.15], [tG, 1.25], [11.6, 1.3]]) };
  space(c, t, cam, { warm: .2 });
  camApply(c, t, cam, () => {
    // chalkboard
    rr(c, -200, -430, 900, 360, 18); fillWith(c, '#6a4630'); rr(c, -180, -410, 860, 320, 10); fillWith(c, '#2f4a46');
    text(c, '2 + 2 = 4', 0, -320, 54, 'rgba(255,255,255,.75)', { weight: 600, font: 'Inter, sans-serif' }); text(c, 'Hausaufgaben: S. 42', 260, -200, 40, 'rgba(255,255,255,.6)', { weight: 600, font: 'Inter, sans-serif' });
    platform(c, 100, 420, 1100, 90, { glow: .3 });
    const shock = t > tG - .1, chalk = shock ? eo(pr(t, tG - .1, tG + .4)) : 0;
    hero(c, 420, 400, .95, { t, outfit: 'teacher', hairCol: '#b9b2c9', hairColS: '#8f88a6', flip: true, look: .9, eyes: shock ? 'wide' : 'open', brow: shock ? 'up' : 'angry', mouth: shock ? 'o' : 'flat', mouthOpen: 1, squash: -hit(t, tG, .3) * .4,
      armR: { a1: 2.5 + Math.sin(t * 3) * .1, a2: .1 }, armL: { a1: .2, a2: .2 }, prop: (cc, aL, aR) => { cc.save(); cc.translate(aR[4], aR[5] - 10); cc.rotate(-.4); rr(cc, -6, -30, 12, 30 - chalk * 10, 4); fillWith(cc, '#fff'); if (chalk > 0) { rr(cc, -6 + chalk * 40, -10 + chalk * 120, 12, 14, 4); fillWith(cc, '#fff'); } cc.restore(); } });
    desk(c, -330, 280, 340);
    const blurt = t > tA;
    hero(c, -330, 400, .9, { t, kid: true, outfit: 'kid', look: .9, eyes: blurt ? 'wide' : 'open', brow: blurt ? 'worry' : 'neutral', mouth: blurt ? (t < tG + .4 ? 'o' : 'wobble') : 'smile', mouthOpen: .6, sweat: shock ? 1 : 0, blush: blurt ? 1 : .5,
      armR: t > tG + .3 ? { to: [10, -355] } : { a1: .2, a2: .2 }, armL: { a1: .2, a2: .2 } });
    desk(c, -330, 290, 340);
    bubble(c, 330, -40, 2, t, { tail: 1, size: 40 });
    bubble(c, -260, -230, 3, t, { tail: -1, size: 40 });
    if (t > tG) controller(c, -620, -40 - pr(t, tG, tG + .3) * 40, pop(t, tG, .3) * 1.3);
  });
}
function desk(c, x, y, w) { flat(c, cc => rr(cc, x - w / 2, y - 26, w, 34, 10), '#c98f5a', '#8a5a34', 0, 8); c.fillStyle = '#6a4630'; c.fillRect(x - w / 2 + 20, y + 8, 14, 110); c.fillRect(x + w / 2 - 34, y + 8, 14, 110); rr(c, x - w / 2 + 8, y + 8, w - 16, 64, 8); fillWith(c, '#a8744a'); }

// ================= 4: relationship: the outfit =================
function sOutfit(c, t) {
  const tQ = T('„Slay'), tD = T('„Ehrlich'), tS = T('Sofa');
  const cam = { x: kf(t, [[11.3, -120], [tD - .2, -120], [tD + .1, 120, eio], [tS + .2, 60], [15.0, 40]]), y: -20, z: kf(t, [[11.3, 1.2], [tD, 1.15], [tS, 1.0], [15.0, .95]]) };
  space(c, t, cam, { warm: .4 });
  camApply(c, t, cam, () => {
    platform(c, 0, 420, 900, 90, { glow: .4, glowCol: P.coral });
    // the sofa slides in next to Mo: same pattern
    sofa(c, -620, 360, .9, eo(pr(t, tS, tS + .35)));
    hero(c, -260, 400, .95, { t, ...MO, outfit: 'sofa', look: .9, eyes: t > tS + .3 ? 'wide' : 'happy', mouth: t > tS + .3 ? 'o' : 'grin', brow: 'up', blush: .7, armL: { a1: 2.3, a2: .3 }, armR: { a1: 2.6, a2: -.2 }, squash: -hit(t, tS + .3, .3) * .3 });
    const oops = t > tD;
    hero(c, 260, 400, .95, { t, ...JUNO, flip: true, look: .9, eyes: oops ? 'wide' : 'open', mouth: oops ? 'o' : 'smile', mouthOpen: .8, brow: oops ? 'worry' : 'neutral', blush: oops ? 1 : .4,
      armR: t > tS + .1 ? { to: [-10, -330] } : { a1: .2, a2: .2 }, armL: { a1: .2, a2: .2 } });
    bubble(c, -260, -170, 4, t, { tail: -1 });
    bubble(c, 300, -80, 5, t, { tail: 1 });
    if (t > tS + .3) { emote(c, '!', -230, -10, 1.2, t, tS + .3); }
  });
}

// ================= 5: friends: the chat that cannot lie =================
function sFriends(c, t) {
  const tB = T('„Bin'), tI = T('„Lieg'), tBe = T('Bett');
  const cam = { x: kf(t, [[14.8, 0], [17.9, 0]]), y: 0, z: kf(t, [[14.8, 1.15], [tI, 1.0], [17.9, 1.05]]) };
  space(c, t, cam);
  camApply(c, t, cam, () => {
    // left: the friend waiting at the café with a clock; right: Juno in bed
    platform(c, -520, 380, 380, 70, { glow: .3 }); platform(c, 520, 380, 380, 70, { glow: .3 });
    hero(c, -520, 360, .8, { t, ...MO, look: .4, eyes: t > tBe ? 'half' : 'open', mouth: t > tBe ? 'flat' : 'smile', brow: t > tBe ? 'angry' : 'neutral', armR: { to: [40, -240] }, prop: (cc, aL, aR) => icon_cup(cc, aR[4], aR[5] - 20) });
    circ(c, -780, -260, 70); fillWith(c, '#f7f1ff'); c.strokeStyle = P.ink; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(-780, -260); c.lineTo(-780 + Math.sin(t * 3) * 45, -260 - Math.cos(t * 3) * 45); c.stroke();
    rr(c, 330, 280, 380, 110, 26); fillWith(c, '#5a4fb0'); rr(c, 340, 230, 120, 60, 28); fillWith(c, '#efe8ff');
    c.save(); c.translate(470, 300); c.rotate(-Math.PI / 2); hero(c, 0, 0, .6, { t, ...JUNO, eyes: 'half', mouth: 'smile', blinkOff: true, armR: { to: [60, -300] }, phone: true, phoneGlow: true }); c.restore();
    flat(c, cc => rr(cc, 420, 250, 300, 100, 30), '#ffb38a', '#d97a5a', 5, 5);
    // the chat in the middle
    card(c, 0, -60, 560, 420, { fill: '#f7f2ff', border: false, r: 40 });
    rr(c, -280, -270, 560, 80, 40); fillWith(c, '#3fc9a0'); text(c, 'Juno', 0, -230, 32, '#fff', { weight: 900 });
    const typed = said(6).filter(w => w.s - .03 <= t).map(w => w.w.replace(/[„“]/g, '')).join(' ');
    const truth = said(7).filter(w => w.s - .03 <= t).map(w => w.w.replace(/[„“]/g, '')).join(' ');
    const glitch = t > tI - .15 && t < tI + .1;
    if (typed && !truth) { c.save(); c.translate(glitch ? (hash(Math.floor(t * 40)) - .5) * 24 : 0, 0); rr(c, -230, -60, 460, 110, 36); fillWith(c, P.hood); text(c, typed, 0, -4, 40, P.ink, { weight: 800 }); c.restore(); }
    if (truth) { const k = pop(t, T('„Lieg') - .03, .3); c.save(); c.translate(0, -4); c.scale(k, k); rr(c, -230, -56, 460, 110, 36); fillWith(c, P.coral); text(c, truth, 0, 0, 40, '#fff', { weight: 900 }); c.restore(); }
    text(c, typed && !truth ? 'Mo tippt …' : truth ? 'gesendet ✓' : '', 0, 110, 26, '#8c80b8', { weight: 700 });
  });
}
function icon_cup(c, x, y) { rr(c, x - 22, y - 20, 40, 44, 8); fillWith(c, '#e9e2f5'); c.strokeStyle = '#e9e2f5'; c.lineWidth = 7; c.beginPath(); c.arc(x + 22, y, 11, -1.3, 1.3); c.stroke(); }

// ================= 6: the twist: everyone is believed =================
function sTwist(c, t) {
  const tD = T('Und'), tG = T('glaubt'), tJ = T('jedem'), tI = T('„Ich', 1), tU = T('unbezahlbar');
  const cam = { x: kf(t, [[17.9, 0], [tI - .4, 0], [tI, 80, eio], [26.2, 100]]), y: kf(t, [[17.9, 0], [tI, -20], [26.2, -40]]), z: kf(t, [[17.9, 1.3], [tD + .1, 1.3], [tG, .95], [tI - .3, .95], [tI, 1.2, eio], [26.2, 1.35]]), r: kf(t, [[17.9, .05], [tD + .3, 0]]) };
  const freeze = t < tD + .6;
  space(c, freeze ? tD : t, cam, { dim: freeze ? .5 : 0, warm: pr(t, tI, tU) * .7 });
  camApply(c, t, cam, () => {
    platform(c, 0, 420, 900, 90, { glow: .5, warm: pr(t, tI, tU) });
    // a crowd whose words are all believed: green checks pop over every head
    if (t < tI - .1) {
      for (let i = 0; i < 7; i++) { const x = -720 + i * 240; hero(c, x, 400, .62, { t, seed: i, outfit: ['juno', 'mo', 'stranger', 'sixties', 'teacher', 'kid', 'sofa'][i], curls: i % 2 === 1, look: Math.sin(i) * .6, eyes: 'open', mouth: 'smile', blinkOff: false });
        const k = pop(t, tG + i * .1, .3); if (k > 0) { c.save(); c.translate(x, 70); c.scale(k, k); circ(c, 0, 0, 34); fillWith(c, P.mint); c.strokeStyle = P.ink; c.lineWidth = 9; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(-14, 0); c.lineTo(-4, 11); c.lineTo(15, -11); c.stroke(); c.restore(); } }
      const kt = pop(t, tJ - .1, .35); if (kt > 0) { c.save(); c.translate(0, -300); c.scale(kt, kt); card(c, 0, 0, 560, 120, {}); text(c, 'VERTRAUEN', -230, -24, 26, P.lav, { align: 'left', weight: 800, ls: 4 }); bar(c, -230, 22, 460, 26, eo(pr(t, tJ, tJ + .6)), P.mint); c.restore(); }
    } else {
      hero(c, -200, 400, .95, { t, ...JUNO, look: .9, eyes: 'happy', mouth: 'grin', brow: 'up', blush: 1 });
      hero(c, 200, 400, .95, { t, ...MO, flip: true, look: .9, eyes: t > tU ? 'happy' : 'wide', mouth: t > tU ? 'grin' : 'o', brow: 'up', blush: .5 + pr(t, tI + .4, tU) * .5 });
      // "Ich mag dich" bubble, then a price tag: priceless
      const ws = said(8).filter(w => w.s >= tI - .05 && w.s < tI + .8), shown = ws.filter(w => w.s - .03 <= t).map(w => w.w.replace(/[„“]/g, '')).join(' ');
      const kb = pop(t, tI - .1, .3); if (kb > 0) { c.save(); c.translate(-180, -150); c.scale(kb, kb); rr(c, -170, -48, 340, 96, 48); fillWith(c, '#fffaf2'); text(c, shown, 0, 2, 46, P.coral, { weight: 900 }); c.restore(); }
      const kh = pop(t, T('mag') + .1, .4); if (kh > 0) { c.save(); c.translate(0, -330); c.scale(kh * 1.4, kh * 1.4); c.rotate(Math.sin(t * 2) * .05); c.beginPath(); c.moveTo(0, 30); c.bezierCurveTo(-50, -2, -34, -42, 0, -18); c.bezierCurveTo(34, -42, 50, -2, 0, 30); fillWith(c, P.coral); c.restore(); }
      const kp = pop(t, tU - .05, .4); if (kp > 0) { c.save(); c.translate(260, -330); c.rotate(.15 + Math.sin(t * 3) * .04); c.scale(kp, kp); c.strokeStyle = '#efe8ff'; c.lineWidth = 3; c.beginPath(); c.moveTo(-200, -60); c.lineTo(-120, 0); c.stroke();
        c.beginPath(); c.moveTo(-120, -40); c.lineTo(120, -40); c.lineTo(160, 0); c.lineTo(120, 40); c.lineTo(-120, 40); c.closePath(); fillWith(c, P.gold); circ(c, -96, 0, 9); fillWith(c, '#2a2350'); text(c, 'UNBEZAHLBAR', 20, 2, 26, P.ink, { weight: 900, ls: 1 }); c.restore(); }
    }
  });
  // record-scratch freeze frame on "Doch dann"
  if (freeze && t > tD - .05) { c.save(); c.setTransform(SC, 0, 0, SC, 0, 0); c.fillStyle = 'rgba(20,10,40,.35)'; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 6; rr(c, 40, 40, W - 80, H - 80, 20); c.stroke(); c.restore(); }
}

// ================= 7: better or worse? =================
function sEnd(c, t) {
  const tB = T('besser'), tS = T('schlimmer');
  const cam = { x: 0, y: kf(t, [[25.9, 40], [30, 0]]), z: kf(t, [[25.9, 1.2], [30, 1.0]]) };
  space(c, t, cam, { warm: .3 });
  const tilt = (t < tB ? 0 : t < tS ? -.22 * eo(pr(t, tB, tB + .3)) : lerp(-.22, .22, eo(pr(t, tS, tS + .3)))) * (t > tS + .6 ? Math.cos((t - tS - .6) * 2.2) : 1);
  camApply(c, t, cam, () => {
    // a balance: BESSER vs SCHLIMMER
    c.fillStyle = '#9a94b8'; c.fillRect(-10, 0, 20, 360); rr(c, -120, 350, 240, 30, 12); fillWith(c, '#9a94b8');
    c.save(); c.translate(0, 0); c.rotate(tilt); rr(c, -440, -10, 880, 20, 10); fillWith(c, '#c7c1dc'); c.restore();
    [[-1, 'BESSER', P.mint], [1, 'SCHLIMMER', P.coral]].forEach(([sd, lbl, col]) => { const ax = Math.cos(tilt) * 430 * sd, ay = Math.sin(tilt) * 430 * sd;
      c.strokeStyle = '#c7c1dc'; c.lineWidth = 4; c.beginPath(); c.moveTo(ax, ay); c.lineTo(ax - 120, ay + 180); c.moveTo(ax, ay); c.lineTo(ax + 120, ay + 180); c.stroke();
      c.beginPath(); c.ellipse(ax, ay + 185, 150, 36, 0, 0, Math.PI); fillWith(c, col);
      const k = pop(t, sd < 0 ? tB - .05 : tS - .05, .35); if (k > 0) { c.save(); c.translate(ax, ay + 110); c.scale(k, k); rr(c, -130, -36, 260, 72, 36); fillWith(c, '#1e1638'); text(c, lbl, 0, 2, 34, col, { weight: 900, ls: 2 }); c.restore(); } });
    circ(c, 0, 0, 22); fillWith(c, P.gold);
  });
  c.save(); c.setTransform(SC, 0, 0, SC, 0, 0);
  const L1 = ['WÄRE', 'DIE', 'WELT', 'DADURCH'], L2 = ['BESSER', 'ODER', 'SCHLIMMER?'], times = said(9).map(w => w.s);
  const drawLine = (words, y, size, base) => { c.font = `900 ${size}px "Inter Display", Inter, sans-serif`; const sp = size * .28; const ws = words.map(w => c.measureText(w).width); let x = W / 2 - (ws.reduce((a, b) => a + b, 0) + sp * (words.length - 1)) / 2;
    words.forEach((w, i) => { const k = pop(t, times[base + i] - .04, .35); if (k > 0) { c.save(); c.translate(x + ws[i] / 2, y + (1 - Math.min(1, k)) * 26); c.scale(k, k); text(c, w, 0, 8, size, 'rgba(20,8,40,.55)', { weight: 900 }); text(c, w, 0, 0, size, w === 'BESSER' ? P.mint : w.startsWith('SCHLIMMER') ? P.coral : '#FFF6EA', { weight: 900 }); c.restore(); } x += ws[i] + sp; }); };
  drawLine(L1, 130, 88, 0); drawLine(L2, 240, 88, 4);
  const kp = pop(t, T('Kommentare') - .1, .4);
  if (kp > 0) { c.translate(W / 2, 990 + Math.sin(t * 4) * 4); c.scale(kp, kp); card(c, 0, 0, 620, 86, { r: 43, fill: 'rgba(30,18,40,.88)', border: rgba(P.gold, .8) }); text(c, 'Ab in die Kommentare', -26, 2, 34, '#FFF6EA', { weight: 800 });
    c.strokeStyle = P.gold; c.lineWidth = 6; c.lineCap = 'round'; c.lineJoin = 'round'; const by = Math.sin(t * 6) * 4; c.beginPath(); c.moveTo(262, -14 + by); c.lineTo(262, 16 + by); c.moveTo(248, 4 + by); c.lineTo(262, 18 + by); c.lineTo(276, 4 + by); c.stroke(); }
  c.restore();
}
