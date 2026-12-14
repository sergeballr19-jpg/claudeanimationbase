// scenes.js — "Du bekommst eine Taste, mit der du eine einzige Entscheidung deines Lebens rückgängig machen kannst." (30 s)
'use strict';
const hand_ = t => ({ x: noise1(t * .35) * 9, y: noise1(t * .3 + 7) * 6, r: noise1(t * .25 + 3) * .004 });
function camApply(c, t, cam, fn) { const h = hand_(t); withCam(c, cam.x + h.x, cam.y + h.y, cam.z, (cam.r || 0) + h.r, fn); }
const JUNO = { outfit: 'juno' }, MO = { outfit: 'mo', curls: true, hairCol: '#6b3a2a', hairColS: '#4f2a1e' }, ALEX = { outfit: 'stranger', curls: true, hairCol: '#2a1a14' };
OUTFITS.suit = { hood: '#2e3456', hoodS: '#1e2340', pants: '#1e2340', pantsS: '#141830', glasses: true, collar: true };
const said = p => WORDS.filter(w => w.p === p);
// the undo button on its pedestal
function undoButton(c, x, y, s, t, o = {}) {
  const press = o.press || 0, glow = o.glow ?? 1;
  c.save(); c.translate(x, y); c.scale(s, s);
  c.save(); c.globalCompositeOperation = 'lighter'; glowDot(c, 0, -60, 420, '#ff4a6a', .35 * glow * (.85 + .15 * Math.sin(t * 4))); c.restore();
  flat(c, cc => { cc.beginPath(); cc.moveTo(-170, 160); cc.lineTo(-120, 0); cc.lineTo(120, 0); cc.lineTo(170, 160); cc.closePath(); }, '#2e2760', '#1a1440', 8, 8);
  ell(c, 0, 0, 160, 46); fillWith(c, '#3d3478'); ell(c, 0, -6, 150, 40); fillWith(c, '#1e1838');
  const h = 70 * (1 - press * .7);
  c.beginPath(); c.moveTo(-120, -6); c.lineTo(-120, -6 - h); c.ellipse(0, -6 - h, 120, 36, 0, Math.PI, 0); c.lineTo(120, -6); c.ellipse(0, -6, 120, 36, 0, 0, Math.PI); c.closePath(); fillWith(c, '#c4203f');
  ell(c, 0, -6 - h, 120, 36); fillWith(c, '#ff4a6a'); ell(c, -30, -14 - h, 60, 14); fillWith(c, 'rgba(255,255,255,.35)');
  // undo arrow on the cap
  c.save(); c.translate(0, -6 - h); c.scale(1, .3); c.strokeStyle = '#fff6ea'; c.lineWidth = 12; c.lineCap = 'round'; c.beginPath(); c.arc(0, 0, 50, Math.PI * .9, Math.PI * 2.3); c.stroke();
  c.beginPath(); c.moveTo(-62, -14); c.lineTo(-50, 20); c.lineTo(-20, 0); c.closePath(); fillWith(c, '#fff6ea'); c.restore();
  c.restore();
}
// rewind overlay (tape rewinding): scanlines, offset slices, ⟲
function rewindFx(c, t, k) {
  if (k <= 0) return; c.save(); c.setTransform(SC, 0, 0, SC, 0, 0);
  c.fillStyle = `rgba(30,10,60,${.35 * k})`; c.fillRect(0, 0, W, H);
  c.fillStyle = `rgba(255,255,255,${.08 * k})`; for (let y = (t * 900) % 14; y < H; y += 14) c.fillRect(0, y, W, 3);
  c.globalAlpha = k; c.translate(W / 2, H / 2); c.rotate(-t * 9); c.strokeStyle = '#fff6ea'; c.lineWidth = 16; c.lineCap = 'round'; c.beginPath(); c.arc(0, 0, 90, .5, TAU - .3); c.stroke();
  c.rotate(-.3); c.beginPath(); c.moveTo(90, -30); c.lineTo(90, 30); c.lineTo(130, 0); c.closePath(); c.fillStyle = '#fff6ea'; c.fill();
  c.restore();
}
function dust(c, x, y, r, q, col, n = 40) { for (let i = 0; i < n; i++) { const a = hash(i) * TAU, d = r * hash(i + 3) + q * (120 + hash(i + 5) * 200); glowDot(c, x + Math.cos(a) * d + q * 160, y + Math.sin(a) * d - q * q * 160, 10 + hash(i + 7) * 8, col, (1 - q) * .8); } }
function laptop(c, x, y, s, t, o = {}) { c.save(); c.translate(x, y); c.scale(s, s); rr(c, -180, -230, 360, 230, 18); fillWith(c, '#9a94b8'); rr(c, -164, -216, 328, 202, 10); fillWith(c, '#efe8ff');
  rr(c, -140, -196, 280, 40, 8); fillWith(c, '#5a4fb0'); text(c, 'BEWERBUNG', -120, -175, 24, '#fff', { align: 'left', weight: 900, ls: 2 });
  for (let i = 0; i < 4; i++) { rr(c, -140, -140 + i * 26, 220 - i * 30, 12, 6); fillWith(c, '#d6ceef'); }
  const sent = o.sent || 0; rr(c, 40, -60, 110, 40, 20); fillWith(c, sent ? P.mint : P.coral); text(c, sent ? 'GESENDET' : 'SENDEN', 95, -39, 18, '#fff', { weight: 900 });
  if (!sent) { const cx = 70 + Math.sin(t * 2.2) * 26, cy = -20 + Math.cos(t * 1.7) * 10; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx, cy + 34); c.lineTo(cx + 10, cy + 26); c.lineTo(cx + 22, cy + 30); c.closePath(); fillWith(c, '#1e1838'); }
  rr(c, -220, 0, 440, 24, 10); fillWith(c, '#c7c1dc'); c.restore(); }
// life tree: nodes branching to the right
const TREE = (() => { const n = [{ x: -760, y: 0, p: -1, d: 0 }]; for (let d = 1; d <= 5; d++) { const prev = n.filter(o => o.d === d - 1); prev.forEach(pp => { const k = d < 3 ? 2 : 2; for (let j = 0; j < k; j++) n.push({ x: pp.x + 300, y: pp.y + (j - .5) * 480 / Math.pow(1.85, d - 1) + (hash(n.length) - .5) * 30, p: n.indexOf(pp), d }); }); } return n; })();

// ================= 1: the button (hook) =================
function sHook(c, t) {
  const tT = T('Taste', 1), tE = T('Entscheidung', 1), tR = T('rückgängig');
  const cam = { x: 0, y: kf(t, [[0, -40], [tT, -20], [5.5, 40]]), z: kf(t, [[0, 2.0], [tT, 1.45, eo], [tE, 1.15], [5.5, .9]]) };
  space(c, t, cam, { dim: .4 });
  camApply(c, t, cam, () => {
    // the life path appears behind as a thread of light
    const kp = eo(pr(t, tE - .2, tR + .4));
    if (kp > 0) { c.save(); c.globalAlpha = kp; c.strokeStyle = rgba(P.gold, .8); c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i <= 60 * kp; i++) { const u = i / 60, x = -1100 + u * 2200, y = -260 + Math.sin(u * 7) * 60; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
      for (let i = 0; i < 9; i++) { const u = (i + .5) / 9; if (u > kp) break; const x = -1100 + u * 2200, y = -260 + Math.sin(u * 7) * 60; circ(c, x, y, 14); fillWith(c, i === 4 ? P.coral : P.gold); } c.restore(); }
    const beat = hit(t, tT, .3) + hit(t, tT + .55, .25) * .6;
    undoButton(c, 0, 150, 1.25 * (1 + beat * .05), t, { glow: pop(t, .05, .5) });
    // hand hovering, trembling
    const hy = kf(t, [[0, -700], [tT, -250, eo], [tR, -175], [5.5, -210]]);
    c.save(); c.translate(40 + Math.sin(t * 17) * 3, hy); c.rotate(.15); c.lineCap = 'round';
    c.beginPath(); c.moveTo(0, -100); c.lineTo(80, -1100); c.strokeStyle = P.hood; c.lineWidth = 120; c.stroke(); rr(c, -70, -150, 140, 50, 18); fillWith(c, P.hoodS);
    flat(c, cc => ell(cc, 0, -20, 70, 84), P.skin, P.skinS, 6, 6); flat(c, cc => ell(cc, -10, 90, 22, 56, .05), P.skin, P.skinS, 3, 3); c.restore();
    if (t > tR) { c.save(); c.translate(-520, -40); c.globalAlpha = pr(t, tR, tR + .3); c.rotate(-t * 3); c.strokeStyle = '#fff6ea'; c.lineWidth = 10; c.lineCap = 'round'; c.beginPath(); c.arc(0, 0, 50, .5, TAU - .4); c.stroke(); c.restore(); }
  });
}

// ================= 2: the application =================
function sJob(c, t) {
  const tB = T('Bewerbung'), tD = T('Drück', 1), tJ = T('Job');
  const press = hit(t, tD, .35), rw = pr(t, tD, tD + .15) * (1 - pr(t, tD + .55, tD + .8));
  const after = t > tD + .65;
  const cam = { x: kf(t, [[5.0, -40], [tD, 40], [tD + .7, 0], [9.9, 60]]), y: 0, z: kf(t, [[5.0, 1.3], [tD - .1, 1.12], [tD + .7, 1.2], [9.9, 1.05]]) };
  space(c, t, cam, { warm: after ? .4 : 0 });
  camApply(c, t, cam, () => {
    platform(c, 0, 400, 900, 90, { glow: .4 });
    if (!after) {
      rr(c, -40, 210, 640, 30, 10); fillWith(c, '#8a5a34'); c.fillStyle = '#6a4630'; c.fillRect(0, 240, 16, 160); c.fillRect(540, 240, 16, 160);
      laptop(c, 270, 210, .9, t);
      hero(c, -270, 400, .95, { t, ...JUNO, look: .9, lookY: .2, eyes: 'open', brow: 'worry', mouth: 'flat', armR: { to: [100, -200] }, armL: { a1: .25, a2: .2 } });
    } else {
      // got the job: office, badge, confetti
      rr(c, 60, 200, 560, 34, 10); fillWith(c, '#3a3460'); laptop(c, 340, 200, .7, t, { sent: true });
      hero(c, -200, 400, .95, { t, ...JUNO, outfit: 'suit', look: .6, eyes: 'happy', mouth: 'grin', brow: 'up', armL: { a1: 2.5, a2: .2 }, armR: { a1: .3, a2: .2 } });
      const kb = pop(t, tJ - .05, .35); if (kb > 0) { c.save(); c.translate(-200, -230); c.scale(kb, kb); card(c, 0, 0, 300, 90, { r: 45, fill: P.mint, border: false }); text(c, 'NEUER JOB', 0, 3, 36, P.ink, { weight: 900, ls: 3 }); c.restore(); }
      for (let i = 0; i < 30; i++) { const q = pr(t, tJ + hash(i) * .2, tJ + 1.6); if (q <= 0 || q >= 1) continue; c.save(); c.translate(-200 + (hash(i + 1) - .5) * 700, -300 + q * 700); c.rotate(q * 9 + i); c.fillStyle = [P.gold, P.coral, P.mint, P.lav][i % 4]; c.fillRect(-8, -4, 16, 8); c.restore(); }
    }
    // the press: a small button bottom right
    if (t > tD - .5 && t < tD + .7) undoButton(c, 640, 330, .5, t, { press, glow: 1 });
  });
  rewindFx(c, t, rw);
}

// ================= 3: …but you miss the city of your best friends =================
function sLoss(c, t) {
  const tA = T('Aber'), tS = T('Stadt'), tF = T('Freunde'), tFi = T('findest');
  const cam = { x: kf(t, [[9.4, 0], [13.5, 30]]), y: kf(t, [[9.4, -20], [13.5, -40]]), z: kf(t, [[9.4, 1.0], [tS, 1.08], [13.5, 1.25]]) };
  const fade = pr(t, tFi - .1, tFi + 1.0);
  space(c, t, cam, { warm: .5 * (1 - fade), dim: fade * .4 });
  camApply(c, t, cam, () => {
    // the other life: a city skyline and a photo of friends laughing
    const ks = pop(t, tA - .1, .45) * (1 - fade);
    if (ks > 0) { c.save(); c.globalAlpha = ks; for (let i = 0; i < 11; i++) { const h = 160 + hash(i) * 260, x = -900 + i * 170; rr(c, x, 300 - h, 140, h, 8); fillWith(c, '#2e2760'); for (let w = 0; w < 8; w++) { if (hash(i * 9 + w) > .45) { c.fillStyle = '#ffd27a'; c.fillRect(x + 20 + (w % 3) * 38, 320 - h + Math.floor(w / 3) * 50, 20, 26); } } } c.restore(); }
    const kp = pop(t, tS - .1, .5);
    if (kp > 0) {
      c.save(); c.translate(0, -40); c.rotate(-.04); c.scale(kp, kp); c.globalAlpha = 1 - pr(fade, .3, 1);
      c.shadowColor = 'rgba(5,2,20,.5)'; c.shadowBlur = 40; rr(c, -360, -270, 720, 520, 16); fillWith(c, '#fbf6ec'); c.shadowColor = 'transparent';
      c.save(); rr(c, -320, -230, 640, 390, 8); c.clip(); const g = c.createLinearGradient(0, -230, 0, 160); g.addColorStop(0, '#ffb38a'); g.addColorStop(1, '#7a4f9c'); c.fillStyle = g; c.fillRect(-320, -230, 640, 390);
      // the friends, laughing (desaturating as the photo fades)
      [[-170, MO], [0, JUNO], [170, ALEX]].forEach(([x, who], i) => hero(c, x, 260, .62, { t, ...who, flip: i === 2, eyes: 'happy', mouth: 'grin', brow: 'up', blush: .8, armL: { a1: 1.2, a2: .6 }, armR: { a1: 1.2, a2: .6 }, headRot: Math.sin(t * 6 + i) * .05 }));
      c.fillStyle = `rgba(80,70,110,${fade})`; c.fillRect(-320, -230, 640, 390); c.restore();
      text(c, 'Die besten Freunde', 0, 205, 34, '#5a4c7a', { weight: 700, font: 'Inter, sans-serif' });
      c.restore();
      if (fade > 0) { c.save(); c.globalCompositeOperation = 'lighter'; dust(c, 0, -40, 320, fade, '#ffd27a', 60); c.restore(); }
    }
  });
}

// ================= 4: the relationship: back together =================
function sLove(c, t) {
  const tBz = T('Beziehung'), tD = T('Drück', 2), tZ = T('zusammen');
  const press = hit(t, tD, .35), rw = pr(t, tD, tD + .15) * (1 - pr(t, tD + .55, tD + .8)), back = t > tD + .65;
  const cam = { x: 0, y: kf(t, [[13.0, 0], [17.8, -20]]), z: kf(t, [[13.0, 1.25], [tD - .1, 1.1], [tD + .7, 1.25], [17.8, 1.35]]) };
  space(c, t, cam, { dim: back ? 0 : .35, warm: back ? .5 : 0 });
  camApply(c, t, cam, () => {
    platform(c, 0, 400, 800, 90, { glow: .4, glowCol: back ? P.coral : P.lav });
    // bench
    rr(c, -330, 230, 660, 30, 10); fillWith(c, '#5a4fb0'); c.fillStyle = '#3a2f74'; c.fillRect(-300, 260, 18, 140); c.fillRect(282, 260, 18, 140);
    if (!back) {
      // rain + apart
      c.strokeStyle = 'rgba(180,200,255,.35)'; c.lineWidth = 3; for (let i = 0; i < 70; i++) { const x = ((hash(i) * 2400 - 1200) + t * 40) % 1200, y = ((hash(i + 4) * 1300 + t * 900) % 1300) - 650; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 8, y + 34); c.stroke(); }
      hero(c, -260, 400, .9, { t, ...JUNO, look: -.9, eyes: 'open', mouth: 'sad', brow: 'worry', armL: { a1: .2, a2: .2 }, armR: { a1: .2, a2: .2 } });
      hero(c, 260, 400, .9, { t, ...ALEX, flip: true, look: -.9, eyes: 'half', mouth: 'sad', brow: 'worry' });
      // a cracked heart between them
      c.save(); c.translate(0, -120); c.scale(1.2, 1.2); [[-1, -.12], [1, .12]].forEach(([sd, r]) => { c.save(); c.translate(sd * 10, 0); c.rotate(r); c.beginPath(); if (sd < 0) { c.moveTo(0, 30); c.bezierCurveTo(-50, -2, -34, -42, 0, -18); c.lineTo(-8, 0); c.lineTo(4, 12); } else { c.moveTo(0, 30); c.bezierCurveTo(50, -2, 34, -42, 0, -18); c.lineTo(-8, 0); c.lineTo(4, 12); } c.closePath(); fillWith(c, '#8c80b8'); c.restore(); }); c.restore();
    } else {
      hero(c, -90, 400, .9, { t, ...JUNO, look: .9, eyes: 'happy', mouth: 'grin', brow: 'up', blush: .9, armR: { to: [60, -200] } });
      hero(c, 90, 400, .9, { t, ...ALEX, flip: true, look: .9, eyes: 'happy', mouth: 'grin', brow: 'up', blush: .9, armR: { to: [60, -200] } });
      const kh = pop(t, tZ - .1, .4); if (kh > 0) { c.save(); c.translate(0, -150); c.scale(kh * 1.3, kh * 1.3); c.beginPath(); c.moveTo(0, 30); c.bezierCurveTo(-50, -2, -34, -42, 0, -18); c.bezierCurveTo(34, -42, 50, -2, 0, 30); fillWith(c, P.coral); c.restore(); }
    }
    if (t > tD - .5 && t < tD + .7) undoButton(c, 560, 330, .5, t, { press, glow: 1 });
  });
  rewindFx(c, t, rw);
}

// ================= 5: …but you never meet the person after =================
function sNever(c, t) {
  const tM = T('Menschen'), tN = T('nie', 2);
  const cam = { x: kf(t, [[17.3, 0], [20.4, 260]]), y: -20, z: kf(t, [[17.3, 1.1], [tM, 1.2], [20.4, 1.5]]) };
  space(c, t, cam, { warm: .3, dim: pr(t, tN, tN + .5) * .4 });
  const gone = pr(t, tN - .3, tN + .7);
  camApply(c, t, cam, () => {
    platform(c, -260, 400, 520, 70, { glow: .3 });
    hero(c, -330, 400, .82, { t, ...JUNO, look: .9, eyes: 'open', mouth: 'smile', armL: { a1: .2, a2: .2 }, armR: { a1: .2, a2: .2 } });
    hero(c, -190, 400, .82, { t, ...ALEX, flip: true, look: -.3, eyes: 'open', mouth: 'smile' });
    // the person after: warm silhouette in the distance, waving, then dust
    c.save(); c.globalAlpha = (1 - gone) * pop(t, tM - .3, .5); c.translate(420, 380);
    c.save(); c.globalCompositeOperation = 'lighter'; glowDot(c, 0, -240, 360, '#ffcf80', .45); c.restore();
    hero(c, 0, 0, .8, { t, outfit: 'sixties', hairCol: '#c98a3a', hairColS: '#a06a28', flip: true, look: -.9, eyes: 'happy', mouth: 'grin', brow: 'up', blush: .8, armR: { a1: 2.6 + Math.sin(t * 8) * .25, a2: .2 } });
    c.restore();
    if (gone > 0) { c.save(); c.globalCompositeOperation = 'lighter'; dust(c, 420, 200, 220, gone, '#ffcf80', 70); c.restore(); }
  });
}

// ================= 6: every decision hangs on all the others =================
function sTree(c, t) {
  const tJ = T('Jede'), tH = T('hängt'), tA = T('anderen'), tS = T('Sache'), tDi = T('dich');
  const cam = { x: kf(t, [[19.6, -500], [tH, 0], [26.3, 0]]), y: kf(t, [[19.6, 0], [26.3, -40]]), z: kf(t, [[19.6, 1.3], [tH, .9], [tS, .95], [tDi, .8, eio], [26.3, .78]]) };
  space(c, t, cam, { warm: .2 });
  // pulling one node moves every branch
  const tug = Math.sin(pr(t, tA - .3, tA + 1.6) * Math.PI) * 70, form = eio(pr(t, tDi - .4, tDi + .6));
  camApply(c, t, cam, () => {
    // Juno-shaped outline the tree becomes
    if (form > 0) { c.save(); c.globalAlpha = form * .55; hero(c, 0, 470, 2.05, { t, ...JUNO, look: 0, eyes: 'open', mouth: 'smile', brow: 'up', blush: .6 }); c.restore(); c.save(); c.globalCompositeOperation = 'lighter'; glowDot(c, 0, -150, 700, '#ffcf80', .25 * form); c.restore(); }
    const grow = pr(t, tJ - .2, tH + .6);
    const pos = n => { const tx = lerp(n.x, n.x * .45, form), ty = lerp(n.y, n.y * .55 - 120, form); const pull = n.d >= 1 ? tug * Math.sin(n.d * .9 + n.y * .01) : 0; return [tx, ty + pull]; };
    TREE.forEach((n, i) => { if (n.p < 0) return; const g = pr(grow, n.d / 6, (n.d + 1) / 6); if (g <= 0) return; const [x1, y1] = pos(TREE[n.p]), [x2, y2] = pos(n);
      c.strokeStyle = rgba(P.gold, .75); c.lineWidth = 6 - n.d * .7; c.lineCap = 'round'; c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo((x1 + x2) / 2, y1, lerp(x1, x2, g), lerp(y1, y2, g)); c.stroke(); });
    TREE.forEach((n, i) => { const g = pr(grow, n.d / 6, (n.d + 1) / 6); if (g < 1 && n.d > 0) return; const [x, y] = pos(n); const hl = i === 3 && t > tS - .4 && t < tDi - .3;
      circ(c, x, y, (hl ? 22 : 12 - n.d) * (1 + (hl ? .2 * Math.sin(t * 8) : 0))); fillWith(c, hl ? P.coral : P.gold); if (hl) { c.save(); c.globalCompositeOperation = 'lighter'; glowDot(c, x, y, 90, P.coral, .6); c.restore(); } });
    if (tug > 5) { const [x, y] = pos(TREE[3]); c.strokeStyle = rgba('#fff6ea', .6); c.lineWidth = 4; c.setLineDash([10, 10]); c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 260); c.stroke(); c.setLineDash([]); }
  });
}

// ================= 7: what would you use it for? =================
function sEnd(c, t) {
  const cam = { x: 0, y: kf(t, [[25.8, -40], [30, 0]]), z: kf(t, [[25.8, 1.25], [30, 1.05]]) };
  space(c, t, cam, { dim: .3 });
  camApply(c, t, cam, () => {
    undoButton(c, 0, 250, 1.1, t, { glow: 1 });
    c.save(); c.translate(kf(t, [[25.8, 900], [27.2, 230, eo], [30, 210]]) + Math.sin(t * 13) * 2, 60); c.rotate(1.25); c.lineCap = 'round';
    c.beginPath(); c.moveTo(0, -100); c.lineTo(80, -1100); c.strokeStyle = P.hood; c.lineWidth = 120; c.stroke(); rr(c, -70, -150, 140, 50, 18); fillWith(c, P.hoodS);
    flat(c, cc => ell(cc, 0, -20, 70, 84), P.skin, P.skinS, 6, 6); flat(c, cc => ell(cc, -10, 90, 22, 56, .05), P.skin, P.skinS, 3, 3); c.restore();
  });
  c.save(); c.setTransform(SC, 0, 0, SC, 0, 0);
  const L1 = ['WOFÜR', 'WÜRDEST', 'DU'], L2 = ['DIE', 'TASTE', 'BENUTZEN?'], times = said(12).map(w => w.s);
  const drawLine = (words, y, size, base) => { c.font = `900 ${size}px "Inter Display", Inter, sans-serif`; const sp = size * .28; const ws = words.map(w => c.measureText(w).width); let x = W / 2 - (ws.reduce((a, b) => a + b, 0) + sp * (words.length - 1)) / 2;
    words.forEach((w, i) => { const k = pop(t, times[base + i] - .04, .35); if (k > 0) { c.save(); c.translate(x + ws[i] / 2, y + (1 - Math.min(1, k)) * 26); c.scale(k, k); text(c, w, 0, 8, size, 'rgba(20,8,40,.55)', { weight: 900 }); text(c, w, 0, 0, size, w === 'TASTE' ? '#ff6a84' : '#FFF6EA', { weight: 900 }); c.restore(); } x += ws[i] + sp; }); };
  drawLine(L1, 130, 92, 0); drawLine(L2, 245, 92, 3);
  const kp = pop(t, T("Schreib's") - .1, .4);
  if (kp > 0) { c.translate(W / 2, 990 + Math.sin(t * 4) * 4); c.scale(kp, kp); card(c, 0, 0, 620, 86, { r: 43, fill: 'rgba(30,18,40,.88)', border: rgba(P.coral, .8) }); text(c, 'Schreib\'s in die Kommentare', -26, 2, 34, '#FFF6EA', { weight: 800 });
    c.strokeStyle = P.coral; c.lineWidth = 6; c.lineCap = 'round'; c.lineJoin = 'round'; const by = Math.sin(t * 6) * 4; c.beginPath(); c.moveTo(262, -14 + by); c.lineTo(262, 16 + by); c.moveTo(248, 4 + by); c.lineTo(262, 18 + by); c.lineTo(276, 4 + by); c.stroke(); }
  c.restore();
}
