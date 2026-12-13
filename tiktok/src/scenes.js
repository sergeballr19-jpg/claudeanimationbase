// scenes.js: the storyboard. Every beat is anchored to a spoken word (timeline.json), so a new
// voice take re-times the whole film automatically.
const norm = s => s.toLowerCase().replace(/[^a-zäöüß]/g, '');
const L = id => TL.lines.find(l => l.id === id);
const Wd = (id, w, n = 0) => { const hits = L(id).words.filter(x => norm(x.w) === norm(w)); if (!hits[n]) throw new Error(`no word ${w} in ${id}`); return hits[n].s; };
const allWords = who => TL.lines.filter(l => l.who === who).flatMap(l => l.words);
const NW = () => allWords('narr'), DW = () => allWords('du');
const SIE = { body: C.sie, dark: C.sieDark, rim: C.sieRim, hi: C.sieHi };
const KID = { body: C.du, dark: C.duDark, rim: C.duRim, hi: C.duHi };
const ADULT = { body: '#3a2a66', dark: '#251a45', rim: '#6c5bd4', hi: '#4c3a85' };
const blinkAt = (t, seed = 0) => { const p = (t + seed * 1.37) % 3.7; return p < .12 ? Math.sin(p / .12 * Math.PI) : 0; };
function cam(ctx, z = 1, px = 0, py = 0, rot = 0) { ctx.translate(W / 2, H / 2); ctx.rotate(rot); ctx.scale(z, z); ctx.translate(-W / 2 + px, -H / 2 + py); }
function shake(t, amt) { return [wob(t * 30, 1, amt), wob(t * 30, 2, amt)]; }

const SCENES = [
// 1 ─ HOOK: you push away the one reaching for you. The island cracks, she drifts off.
{ id: 'hook', start: () => 0, capY: 560, hook: true, draw(ctx, t) {
  const tw = Wd('N0', 'weg'), k = E.inOut(seg(t, tw - .15, tw + 1.6));
  cam(ctx, 1.02 + t * .012, 0, -t * 6);
  cosmos(ctx, t, { drift: t * 8 });
  planet(ctx, 150, 330, 95, t);
  smallRocks(ctx, t, [[930, 300, 170, 3], [120, 980, 140, 5], [960, 1050, 120, 8]]);
  const ix = 540, iy = 1430, cx = ix + 40;
  // right half drifts away
  const dx = k * 300, dy = k * 150, rot = k * .12;
  const crack = (side) => { ctx.beginPath(); const pts = [[cx, iy - 120], [cx - 25, iy + 10], [cx + 20, iy + 90], [cx - 10, iy + 600]];
    if (side < 0) { ctx.moveTo(-200, iy - 900); ctx.lineTo(cx, iy - 900); pts.forEach(p => ctx.lineTo(...p)); ctx.lineTo(-200, iy + 600); }
    else { ctx.moveTo(W + 400, iy - 900); ctx.lineTo(cx, iy - 900); pts.forEach(p => ctx.lineTo(...p)); ctx.lineTo(W + 400, iy + 600); } ctx.closePath(); };
  // left part + du
  ctx.save(); crack(-1); ctx.clip(); island(ctx, ix, iy, 880, 11); ctx.restore();
  const push = E.out(seg(t, tw - .5, tw)) * (1 - E.inOut(seg(t, tw + .4, tw + 1.4)));
  const cross = E.inOut(seg(t, tw + 1.0, tw + 1.6));
  let pose = mixPose(POSE.idle, POSE.pushR, push); pose = mixPose(pose, POSE.cross, cross);
  figure(ctx, 370, iy + 10, .6, { t, pose, look: cross > .5 ? [-1, .2] : [1, 0], blink: blinkAt(t), brow: cross * -.4, frown: cross > .5 });
  // right part + her
  ctx.save(); ctx.translate(dx, dy); ctx.translate(cx, iy); ctx.rotate(rot); ctx.translate(-cx, -iy);
  ctx.save(); crack(1); ctx.clip(); island(ctx, ix, iy, 880, 11); ctx.restore();
  const sad = seg(t, tw + .2, tw + .8);
  figure(ctx, 700, iy + 10, .54, { t, seed: 2, flip: true, hair: true, col: SIE, pose: mixPose(POSE.idle, POSE.reachR, E.out(seg(t, .1, .9))), look: [1, sad * .3], smile: sad < .3, frown: sad >= .3, brow: sad * .8, blink: blinkAt(t, 1) });
  ctx.restore();
  // crack sparks
  if (t > tw - .1 && t < tw + .6) for (let i = 0; i < 10; i++) { const a = hash(i) * TAU, d = seg(t, tw - .1, tw + .6) * 160 * (.5 + hash(i + 3)); sparkle(ctx, cx + Math.cos(a) * d, iy + Math.sin(a) * d * .5, 14, 1 - seg(t, tw, tw + .6), C.gold); }
} },
// 2 ─ "Mach ich doch gar nicht." The universe raises an eyebrow.
{ id: 'deny', start: () => L('D0').start - .12, capY: 900, draw(ctx, t) {
  const t0 = L('D0').start - .12, k = E.back(seg(t, t0, t0 + .55));
  cam(ctx, 1.04 + (t - t0) * .03);
  cosmos(ctx, t, { drift: t * 8 });
  being(ctx, 540, lerp(-900, -20, k), 640, t, { mood: 'skeptic', look: [0, 1], eyeY: .5 });
  island(ctx, 540, 1700, 900, 4);
  figure(ctx, 540, 1720, .92, { t, pose: POSE.cross, look: [-1, -.1], brow: -.5, mouth: mouthFor(t, DW()), blink: blinkAt(t, 2), tilt: -.08 });
} },
// 3 ─ the phone: "Ich vermisse dich ♥" … "ok."
{ id: 'phone', start: () => L('N1').start - .1, capY: 300, draw(ctx, t) {
  const t0 = L('N1').start - .1;
  const tIn = Wd('N1', 'vermisse') - .35, tOk = Wd('N1', 'ok'), tType = Wd('N1', 'antwortest') - .2;
  cam(ctx, 1 + (t - t0) * .012, 0, 0, -.02 + (t - t0) * .004);
  cosmos(ctx, t, { nebula: .7 });
  const px = 540, py = 1120, pw = 740, ph = 1240;
  glow(ctx, px, py, 900, '#5a3cff', .35);
  phoneFrame(ctx, px, py, pw, ph);
  ctx.save(); ctx.beginPath(); ctx.roundRect(px - pw / 2, py - ph / 2, pw, ph, 52); ctx.clip();
  // header
  const top = py - ph / 2;
  ctx.fillStyle = 'rgba(255,255,255,.06)'; ctx.fillRect(px - pw / 2, top, pw, 190);
  circle(ctx, px - pw / 2 + 110, top + 120, 46, C.sie); circle(ctx, px - pw / 2 + 92, top + 78, 18, C.sieDark);
  circle(ctx, px - pw / 2 + 98, top + 118, 6, '#fff'); circle(ctx, px - pw / 2 + 122, top + 118, 6, '#fff');
  text(ctx, 'Mia', px - pw / 2 + 180, top + 104, 46, '#fff', { align: 'left', weight: 800 });
  text(ctx, 'online', px - pw / 2 + 180, top + 148, 28, C.mint, { align: 'left', weight: 600, family: 'Inter' });
  text(ctx, '23:47', px + pw / 2 - 50, top + 120, 30, 'rgba(255,255,255,.5)', { align: 'right', weight: 600, family: 'Inter' });
  // earlier history: the pattern was there before
  text(ctx, 'Heute 21:12', px, top + 240, 26, 'rgba(255,255,255,.35)', { weight: 600, family: 'Inter' });
  ctx.globalAlpha = .55; bubble(ctx, px - pw / 2 + 50, top + 280, 440, 120, '#efe9ff', false); ctx.globalAlpha = 1;
  text(ctx, 'Wie war dein Tag?', px - pw / 2 + 90, top + 340, 42, 'rgba(13,8,36,.75)', { align: 'left', weight: 700, family: 'Inter' });
  ctx.globalAlpha = .55; bubble(ctx, px + pw / 2 - 50 - 150, top + 430, 150, 110, C.du, true); ctx.globalAlpha = 1;
  text(ctx, 'gut', px + pw / 2 - 125, top + 485, 44, 'rgba(255,255,255,.85)', { weight: 800, family: 'Inter' });
  text(ctx, '23:46', px, top + 600, 26, 'rgba(255,255,255,.35)', { weight: 600, family: 'Inter' });
  // incoming
  const a = E.back(seg(t, tIn, tIn + .35));
  if (a > 0) { ctx.save(); const bx = px - pw / 2 + 50, by = top + 640; ctx.translate(bx, by + 80); ctx.scale(a, a); ctx.translate(-bx, -by - 80);
    bubble(ctx, bx, by, 560, 160, '#efe9ff', false);
    text(ctx, 'Ich vermisse dich', bx + 40, by + 80, 48, C.ink, { align: 'left', weight: 700, family: 'Inter' });
    const crack = seg(t, tOk + .25, tOk + .7);
    ctx.save(); ctx.translate(bx + 500, by + 82);
    if (crack > 0) { ctx.save(); ctx.translate(-crack * 10, crack * 6); ctx.rotate(-crack * .3); ctx.beginPath(); ctx.rect(-40, -40, 40, 80); ctx.clip(); heart(ctx, 0, 0, 30, crack > .3 ? '#8a8399' : C.red); ctx.restore();
      ctx.save(); ctx.translate(crack * 10, crack * 10); ctx.rotate(crack * .3); ctx.beginPath(); ctx.rect(0, -40, 40, 80); ctx.clip(); heart(ctx, 0, 0, 30, crack > .3 ? '#8a8399' : C.red); ctx.restore(); }
    else heart(ctx, 0, 0, 30 * (1 + .12 * Math.sin(t * 9)), C.red);
    ctx.restore(); ctx.restore(); }
  // typing dots then "ok."
  const bx2 = px + pw / 2 - 50 - 200, by2 = top + 880;
  if (t > tType && t < tOk) { ctx.fillStyle = C.du; rr(ctx, bx2 + 40, by2, 160, 100, 50); ctx.fill(); for (let i = 0; i < 3; i++) circle(ctx, bx2 + 85 + i * 35, by2 + 50 - Math.max(0, Math.sin(t * 10 - i)) * 10, 10, '#fff'); }
  const b = E.back(seg(t, tOk - .05, tOk + .3));
  if (b > 0) { ctx.save(); ctx.translate(bx2 + 200, by2 + 120); ctx.scale(b, b); ctx.translate(-bx2 - 200, -by2 - 120);
    bubble(ctx, bx2 + 20, by2, 180, 130, C.du, true); text(ctx, 'ok.', bx2 + 110, by2 + 65, 56, '#fff', { weight: 800, family: 'Inter' });
    ctx.restore();
    if (t > tOk + .5) text(ctx, 'Gesendet', bx2 + 200, by2 + 160, 26, 'rgba(255,255,255,' + seg(t, tOk + .5, tOk + .8) * .5 + ')', { align: 'right', weight: 600, family: 'Inter' }); }
  ctx.restore();
  // thumbs
  const th = Math.sin(t * 14) * (t > tType && t < tOk ? 10 : 0);
  for (const sx of [-1, 1]) { ctx.save(); ctx.translate(px + sx * 330, py + ph / 2 + 40 + (sx > 0 ? th : -th)); ctx.rotate(sx * -.5);
    ctx.fillStyle = C.duRim; rr(ctx, -60, -150, 120, 330, 60); ctx.fill(); ctx.fillStyle = C.du; rr(ctx, -66, -146, 112, 326, 56); ctx.fill(); ctx.restore(); }
} },
// 4 ─ "Ich war halt müde!" Fake yawn. The universe isn't buying it.
{ id: 'tired', start: () => L('D1').start - .1, capY: 640, draw(ctx, t) {
  const t0 = L('D1').start - .1;
  cam(ctx, 1.08 - (t - t0) * .02);
  cosmos(ctx, t);
  being(ctx, 1180, 620, 520, t, { mood: 'skeptic', look: [-1, .3] });
  island(ctx, 470, 1560, 820, 21);
  const yawn = E.inOut(seg(t, t0 + .1, t0 + .6));
  const f = figure(ctx, 470, 1570, .78, { t, pose: mixPose(POSE.phone, POSE.yawn, yawn), look: [.3, .4], blink: .55, brow: .2, mouth: Math.max(mouthFor(t, DW()), yawn * .6) });
  ctx.save(); ctx.translate(f.handR[0] + 10, f.handR[1] - 30); ctx.rotate(.3); ctx.fillStyle = '#1c1636'; rr(ctx, -34, -60, 68, 120, 14); ctx.fill(); ctx.fillStyle = '#7f6bff'; rr(ctx, -26, -50, 52, 100, 10); ctx.fill(); glow(ctx, 0, 0, 120, '#7f6bff', .6); ctx.restore();
  ['Z', 'z', 'Z'].forEach((z, i) => { const k = ((t - t0) * .8 + i * .33) % 1; text(ctx, z, 680 + i * 40 + k * 60, 1150 - k * 220, 60 + i * 10, `rgba(200,190,255,${Math.sin(k * Math.PI)})`); });
} },
// 5 ─ the couch. She leans in; you pick a fight about the dishes.
{ id: 'couch', start: () => L('N2').start - .1, capY: 520, draw(ctx, t) {
  const tk = Wd('N2', 'kuschelt') - .1, ts = Wd('N2', 'Streit') - .15, ta = Wd('N2', 'Abwasch') - .1;
  const sh = t > ts && t < ts + .5 ? shake(t, 14 * (1 - seg(t, ts, ts + .5))) : [0, 0];
  cam(ctx, 1.05 + (t - L('N2').start) * .01, sh[0], sh[1]);
  // room
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1a1240'); g.addColorStop(1, '#2d1a5c'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#24164c'; ctx.fillRect(0, 1560, W, 400);
  // window with night sky
  ctx.save(); rr(ctx, 600, 760, 380, 460, 20); ctx.clip(); cosmos(ctx, t, { nebula: .8 }); circle(ctx, 860, 880, 50, '#ffe9a8'); glow(ctx, 860, 880, 160, '#ffe9a8', .5); ctx.restore();
  ctx.lineWidth = 16; ctx.strokeStyle = '#5c3fa6'; rr(ctx, 600, 760, 380, 460, 20); ctx.stroke(); ctx.beginPath(); ctx.moveTo(790, 760); ctx.lineTo(790, 1220); ctx.moveTo(600, 990); ctx.lineTo(980, 990); ctx.stroke();
  // lamp
  ctx.fillStyle = '#4b2f8a'; ctx.fillRect(140, 980, 12, 600); ctx.beginPath(); ctx.moveTo(80, 980); ctx.lineTo(210, 980); ctx.lineTo(180, 880); ctx.lineTo(110, 880); ctx.closePath(); ctx.fillStyle = C.gold; ctx.fill();
  glow(ctx, 146, 1000, 420, '#ffb347', t > ts ? .35 : .6);
  // couch
  ctx.fillStyle = '#7a2a6e'; rr(ctx, 170, 1290, 740, 230, 60); ctx.fill();
  ctx.fillStyle = '#9b3a8c'; rr(ctx, 210, 1400, 660, 150, 40); ctx.fill();
  ctx.fillStyle = '#7a2a6e'; rr(ctx, 130, 1360, 110, 220, 50); ctx.fill(); rr(ctx, 840, 1360, 110, 220, 50); ctx.fill();
  ctx.fillStyle = '#4a1840'; ctx.fillRect(220, 1580, 30, 40); ctx.fillRect(830, 1580, 30, 40);
  const lean = E.inOut(seg(t, tk, tk + .6)) * (1 - E.out(seg(t, ts, ts + .3)));
  const recoil = E.out(seg(t, ts, ts + .4));
  const up = E.back(seg(t, ts, ts + .35));
  // her
  figure(ctx, 640 - lean * 60 + recoil * 40, 1470, .5, { t, seed: 3, flip: true, hair: true, col: SIE, pose: mixPose(POSE.sit, { ...POSE.sit, armR: [.5, -1.4] }, recoil),
    tilt: lean * .35 - recoil * .1, blink: lean > .6 && recoil < .5 ? 1 : blinkAt(t, 3), smile: lean > .3 && recoil < .3, brow: recoil * .8, frown: recoil > .3, look: [1, 0] });
  // you: sitting stiff → jump up angry
  const youPose = up > .02 ? mixPose(POSE.sit, POSE.shrug, Math.min(1, up)) : POSE.sit;
  figure(ctx, 400 - up * 70, 1470 + up * 110 - Math.sin(Math.min(1, up) * Math.PI) * 120, .52, { t, pose: youPose, look: up > .1 ? [1, 0] : [-.6 + lean * .4, 0],
    brow: up > .1 ? -.9 : lean * .6, mouth: up > .1 ? mouthFor(t, NW()) * .5 + .3 : 0, frown: up < .1 && lean > .4 });
  if (lean > .5 && up < .1) { ctx.fillStyle = '#8fe3ff'; ctx.beginPath(); ctx.ellipse(470, 1100 + (t * 60 % 40), 10, 16, 0, 0, TAU); ctx.fill(); }
  // floating heart → pops
  const hk = seg(t, tk + .3, tk + 1.5);
  if (hk > 0 && t < ts) heart(ctx, 520, 1180 - hk * 120, 44 * E.back(seg(t, tk + .3, tk + .7)), C.pink);
  if (t >= ts && t < ts + .6) { const p = seg(t, ts, ts + .6); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; heart(ctx, 520 + Math.cos(a) * p * 140, 1060 + Math.sin(a) * p * 140, 14 * (1 - p), C.pink); } }
  // shout bubble with plate + sponge
  const sb = E.back(seg(t, ta - .25, ta + .1));
  if (sb > 0) { ctx.save(); ctx.translate(430, 1060); ctx.scale(sb * .85, sb * .85); ctx.rotate(-.05 + wob(t * 4, 5, .03));
    ctx.beginPath(); for (let i = 0; i < 22; i++) { const a = i / 22 * TAU, r = i % 2 ? 150 : 200; ctx.lineTo(Math.cos(a) * r * 1.25, Math.sin(a) * r * .85); } ctx.closePath();
    ctx.fillStyle = C.red; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = '#fff'; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(-40, 10, 90, 40, 0, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill(); ctx.beginPath(); ctx.ellipse(-40, 10, 55, 22, 0, 0, TAU); ctx.fillStyle = '#e8e0f5'; ctx.fill();
    ctx.fillStyle = C.gold; rr(ctx, 50, -40, 90, 60, 14); ctx.fill(); ctx.fillStyle = '#3fbf6f'; rr(ctx, 50, -40, 90, 20, 8); ctx.fill();
    [[-90, -60], [0, -70], [100, 40]].forEach(([x, y], i) => circle(ctx, x + wob(t, i, 6), y - (t * 40 % 30), 10 + i * 3, 'rgba(255,255,255,.7)'));
    ctx.restore(); }
} },
// 6 ─ "Okay … aber warum mach ich das?"
{ id: 'why', start: () => L('D2').start - .1, capY: 900, draw(ctx, t) {
  const t0 = L('D2').start - .1, k = E.out(seg(t, t0, t0 + 1.4));
  cam(ctx, 1.12 - k * .08, 0, 0);
  cosmos(ctx, t, { drift: t * 5 });
  being(ctx, 540, lerp(-800, -60, k), 680, t, { mood: 'soft', look: [0, 1], eyeY: .5 });
  smallRocks(ctx, t, [[140, 1150, 150, 2], [960, 1250, 130, 6]]);
  island(ctx, 540, 1600, 700, 33);
  figure(ctx, 540, 1610, .74, { t, pose: POSE.headHands, look: [0, -1], brow: .9, mouth: mouthFor(t, DW()), blink: blinkAt(t, 4) });
} },
// 7 ─ "Weil dein Gehirn Nähe mit Gefahr verwechselt."
{ id: 'brain', start: () => L('N3').start - .15, capY: 380, draw(ctx, t) {
  const tn = Wd('N3', 'Nähe'), tg = Wd('N3', 'Gefahr');
  const danger = seg(t, tg - .05, tg + .15);
  const sh = danger > 0 && t < tg + .5 ? shake(t, 10 * (1 - seg(t, tg, tg + .5))) : [0, 0];
  cam(ctx, 1 + (t - tn) * .015, sh[0], sh[1]);
  cosmos(ctx, t, { tint: danger ? `rgba(255,30,60,${.12 + .1 * Math.sin(t * 20)})` : null });
  const bx = 540, by = 1060, bob = Math.sin(t * 2) * 10;
  glow(ctx, bx, by, 700, danger ? '#ff2244' : '#ff6fb0', .45);
  // brain: lobes
  const lobes = [[-210, -60, 160], [-80, -170, 170], [90, -170, 170], [220, -60, 160], [180, 100, 150], [-180, 100, 150], [0, 40, 200], [0, -60, 180]];
  ctx.save(); ctx.translate(bx, by + bob);
  lobes.forEach(([x, y, r]) => circle(ctx, x, y + 8, r + 10, danger ? '#a0102c' : '#b6337a'));
  lobes.forEach(([x, y, r]) => circle(ctx, x, y, r, danger ? '#ff4a5a' : '#ff86b8'));
  ctx.strokeStyle = danger ? '#a0102c' : '#c94b8f'; ctx.lineWidth = 12; ctx.lineCap = 'round';
  [[[-280, -40], [-200, -110], [-130, -40], [-60, -120]], [[40, -230], [80, -130], [160, -190], [230, -110]], [[-250, 120], [-160, 60], [-80, 150]], [[60, 150], [150, 70], [250, 130]], [[0, -280], [0, 260]]]
    .forEach(pts => { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.quadraticCurveTo(p[0] - 20, p[1] + 30, p[0], p[1]) : ctx.moveTo(...p)); ctx.stroke(); });
  // heart inside
  const hk = E.back(seg(t, tn - .2, tn + .2));
  if (hk > 0 && !danger) { glow(ctx, 0, -20, 260, '#ffd1e6', .8); heart(ctx, 0, -30, 110 * hk * (1 + .06 * Math.sin(t * 8)), C.red); }
  if (danger) { // warning triangle slams over the heart
    const s = 1 + 1.2 * (1 - E.out(danger));
    ctx.save(); ctx.scale(s, s); ctx.globalAlpha = danger;
    ctx.beginPath(); ctx.moveTo(0, -200); ctx.lineTo(190, 130); ctx.lineTo(-190, 130); ctx.closePath(); ctx.fillStyle = C.gold; ctx.fill(); ctx.lineWidth = 22; ctx.lineJoin = 'round'; ctx.strokeStyle = C.ink; ctx.stroke();
    text(ctx, '!', 0, 10, 230, C.ink); ctx.restore(); }
  ctx.restore();
  // equation row: ♥ = ⚠
  const er = E.back(seg(t, tg - .1, tg + .3));
  if (er > 0) { ctx.save(); ctx.translate(540, 1620); ctx.scale(er, er);
    rr(ctx, -330, -100, 660, 200, 100); ctx.fillStyle = 'rgba(13,8,36,.8)'; ctx.fill();
    heart(ctx, -180, -10, 60, C.red); text(ctx, '=', 0, 0, 120, '#fff');
    ctx.beginPath(); ctx.moveTo(180, -70); ctx.lineTo(260, 60); ctx.lineTo(100, 60); ctx.closePath(); ctx.fillStyle = C.gold; ctx.fill(); text(ctx, '!', 180, 18, 90, C.ink); ctx.restore(); }
} },
// 8 ─ memory porthole: a child learns that closeness isn't reliable, and builds an alarm.
{ id: 'child', start: () => L('N4').start - .1, capY: 380, draw(ctx, t) {
  const t0 = L('N4').start - .1, tn = Wd('N4', 'nicht'), tb = Wd('N4', 'baut'), ta = Wd('N4', 'Alarmanlage');
  const open = E.back(seg(t, t0, t0 + .5));
  cam(ctx, 1 + (t - t0) * .01);
  cosmos(ctx, t, { drift: t * 4 });
  const cx = 540, cy = 1140, R = 470 * open;
  glow(ctx, cx, cy, 700, '#ffb347', .4);
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.clip();
  const g = ctx.createLinearGradient(0, cy - R, 0, cy + R); g.addColorStop(0, '#5a2a3c'); g.addColorStop(1, '#c46a3a'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // doorway light
  const leave = E.inOut(seg(t, tn - .2, tn + 1.2));
  ctx.fillStyle = `rgba(255,220,150,${.55 * (1 - leave)})`; ctx.fillRect(800, 760, 160 * (1 - leave) + 10, 560);
  ctx.fillStyle = '#3a1a2c'; ctx.fillRect(0, 1320, W, 400);
  // adult turns and walks out the door
  figure(ctx, 760 + leave * 260, 1330, .95, { t, seed: 5, col: ADULT, flip: leave < .15, pose: leave > .1 ? POSE.step : POSE.idle, look: [leave > .15 ? 1 : -1, .4], blink: blinkAt(t, 5) });
  // the child
  const reach = 1 - E.inOut(seg(t, tn + .4, tn + 1.2));
  const drop = E.back(seg(t, tb - .15, tb + .35)), on = t > ta + .1 ? (t - ta) : 0;
  figure(ctx, 400, 1340, .44, { t, seed: 6, pose: mixPose(POSE.idle, POSE.armsUp, reach), look: [1, -.8 * reach], brow: (1 - reach) * .8, frown: reach < .5, blink: blinkAt(t, 6),
    siren: drop > 0 ? 0 : undefined });
  if (drop > 0) { const hy = 1340 - .44 * 578; siren(ctx, 400, lerp(hy - 500, hy - .44 * 112, drop), .7, on ? Math.sin(on * 18) > 0 ? on : 0 : 0); }
  // sepia memory veil
  ctx.fillStyle = 'rgba(255,170,90,.12)'; ctx.fillRect(0, 0, W, H);
  ctx.restore();
  ctx.lineWidth = 18; ctx.strokeStyle = C.gold; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.stroke();
  ctx.lineWidth = 4; ctx.strokeStyle = '#fff3c4'; ctx.beginPath(); ctx.arc(cx, cy, R + 22, 0, TAU); ctx.stroke();
} },
// 9 ─ "Und die schlägt genau dann an, wenn es schön wird." The hug sets off the alarm.
{ id: 'alarm', start: () => L('N5').start - .1, capY: 470, draw(ctx, t) {
  const t0 = L('N5').start - .1, ton = Wd('N5', 'an');
  const on = t > ton ? t - ton : 0;
  const sh = on ? shake(t, 9) : [0, 0];
  cam(ctx, 1.04 + (t - t0) * .02, sh[0], sh[1]);
  cosmos(ctx, t, { tint: on ? `rgba(255,20,50,${.1 + .12 * (Math.sin(t * 16) > 0)})` : null });
  island(ctx, 540, 1540, 860, 44, { glowCol: on ? null : '#ff7eb6' });
  const hug = E.inOut(seg(t, t0, t0 + .5));
  figure(ctx, 620 - hug * 30, 1550, .62, { t, seed: 7, flip: true, hair: true, col: SIE, pose: mixPose(POSE.idle, POSE.hugR, hug), blink: on ? blinkAt(t, 3) : 1, smile: !on, brow: on ? .7 : 0, look: [1, 0] });
  figure(ctx, 450 + hug * 30, 1550, .66, { t, pose: mixPose(POSE.idle, POSE.hugR, hug), look: on ? [0, -1] : [1, 0], blink: on ? 0 : 1, smile: !on, brow: on ? .9 : 0, mouth: on ? .5 : 0,
    siren: on ? on : 0 });
  const hk = t - t0;
  for (let i = 0; i < 5; i++) { const k = ((hk * .5 + i / 5) % 1); if (!on || k < .3) heart(ctx, 540 + Math.sin(i * 2.3 + k * 4) * 90, 1080 - k * 360, 26 * Math.sin(k * Math.PI) * (on ? 1 - seg(on, 0, .3) : 1), C.pink); }
} },
// 10 ─ "Bindungsforscher nennen das Deaktivierung" (file card) → you step back, a wall grows.
{ id: 'deact', start: () => L('N6').start - .1, capY: 400, draw(ctx, t) {
  const t0 = L('N6').start - .1, td = Wd('N6', 'Deaktivierung'), tDu = Wd('N6', 'Du') - .15, tv = Wd('N6', 'verlassen');
  if (t < tDu) { // the case file
    const k = E.back(seg(t, t0, t0 + .5)), st = seg(t, td - .05, td + .12);
    const sh = st > 0 && t < td + .4 ? shake(t, 12 * (1 - seg(t, td, td + .4))) : [0, 0];
    cam(ctx, 1 + (t - t0) * .02, sh[0], sh[1]);
    cosmos(ctx, t);
    planet(ctx, 900, 380, 80, t, '#e0569a', '#ffb0d0');
    ctx.save(); ctx.translate(540 + (1 - k) * 700, 1150); ctx.rotate(-.05 + (1 - k) * .4);
    ctx.fillStyle = '#123c4a'; rr(ctx, -400, -460, 800, 920, 40); ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.gold; ctx.stroke();
    ctx.strokeStyle = 'rgba(124,242,200,.12)'; ctx.lineWidth = 2; for (let y = -400; y < 440; y += 36) { ctx.beginPath(); ctx.moveTo(-370, y); ctx.lineTo(370, y); ctx.stroke(); }
    circle(ctx, -270, -330, 80, C.gold); circle(ctx, -270, -330, 70, C.du); circle(ctx, -292, -340, 10, '#fff'); circle(ctx, -252, -340, 10, '#fff');
    text(ctx, 'AKTE · DU', -160, -360, 56, C.gold, { align: 'left' });
    text(ctx, 'BINDUNGSMUSTER', -160, -300, 30, '#c9b8ff', { align: 'left', weight: 700 });
    const rows = [['NÄHE', .92, C.pink], ['VERTRAUEN', .35, C.mint], ['ALARM', .98, C.red]];
    rows.forEach(([lab, v, col], i) => { const y = -160 + i * 110, fill = E.out(seg(t, t0 + .4 + i * .2, t0 + 1.1 + i * .2));
      text(ctx, lab, -340, y, 32, '#fff', { align: 'left', weight: 800 }); ctx.fillStyle = 'rgba(0,0,0,.3)'; rr(ctx, -340, y + 26, 680, 30, 15); ctx.fill();
      ctx.fillStyle = col; rr(ctx, -340, y + 26, Math.max(30, 680 * v * fill), 30, 15); ctx.fill(); });
    text(ctx, 'STRATEGIE:', -340, 200, 36, '#fff', { align: 'left', weight: 800 });
    if (st > 0) { const s = 1 + 1.5 * (1 - E.out(st)); ctx.save(); ctx.translate(0, 320); ctx.rotate(-.08); ctx.scale(s, s); ctx.globalAlpha = st;
      ctx.lineWidth = 12; ctx.strokeStyle = C.red; rr(ctx, -340, -70, 680, 140, 20); ctx.stroke(); text(ctx, 'DEAKTIVIERUNG', 0, 4, 76, C.red); ctx.restore(); }
    ctx.restore();
    return;
  }
  // the wall
  cam(ctx, 1.06 - (t - tDu) * .015);
  cosmos(ctx, t, { drift: t * 5 });
  island(ctx, 540, 1560, 1000, 55);
  const back = E.inOut(seg(t, tDu, tDu + 1.4));
  figure(ctx, 760, 1570, .58, { t, seed: 8, flip: true, hair: true, col: SIE, pose: POSE.reachR, look: [1, 0], brow: .7, frown: true, blink: blinkAt(t, 8) });
  figure(ctx, 400 - back * 140, 1570, .6, { t, pose: back > 0 && back < 1 ? POSE.step : POSE.cross, look: [1, 0], brow: .4, frown: true, siren: 0 });
  const rowsN = 9, built = seg(t, tDu + .2, tv + .3) * rowsN;
  for (let r = 0; r < rowsN; r++) { const k = clamp(built - r); if (k <= 0) break; const y = 1530 - r * 62 - (1 - E.back(k)) * 80;
    ctx.globalAlpha = k; for (let c = 0; c < 2; c++) brick(ctx, 525 + (r % 2 ? -40 : 0) + c * 80 - 40, y, 76, 56, (r + c) % 2); ctx.globalAlpha = 1; }
} },
// 11 ─ "Ich schütze mich also … indem ich alles kaputt mache?" Two halves of a heart.
{ id: 'halves', start: () => L('D3').start - .15, capY: 640, draw(ctx, t) {
  const t0 = L('D3').start - .15;
  cam(ctx, 1.1 + (t - t0) * .02, -20);
  cosmos(ctx, t, { nebula: .6 });
  for (let r = 0; r < 18; r++) for (let c = 0; c < 4; c++) brick(ctx, 760 + c * 130 - (r % 2) * 65, 1820 - r * 82, 124, 76, (r + c) % 2);
  glow(ctx, 740, 1200, 300, '#000', .2);
  island(ctx, 420, 1840, 900, 66);
  const f = figure(ctx, 420, 1850, .92, { t, pose: { ...POSE.hold, armL: [-.2, 2.3], armR: [.2, -2.3] }, look: [.4, 1], brow: .9, mouth: mouthFor(t, DW()), blink: blinkAt(t, 9) });
  const hx = f.head[0] + 10, hy = f.head[1] + 300 + Math.sin(t * 2) * 6, gap = 46 + Math.sin(t * 2) * 8;
  glow(ctx, hx, hy, 260, '#ff3355', .5);
  ctx.save(); ctx.translate(hx - gap, hy); ctx.rotate(-.25); ctx.beginPath(); ctx.rect(-160, -160, 160, 320); ctx.clip(); heart(ctx, 0, 0, 120, C.red); ctx.restore();
  ctx.save(); ctx.translate(hx + gap, hy); ctx.rotate(.25); ctx.beginPath(); ctx.rect(0, -160, 160, 320); ctx.clip(); heart(ctx, 0, 0, 120, C.red); ctx.restore();
} },
// 12 ─ "Genau." → the more someone matters, the louder the alarm (gauge + growing siren).
{ id: 'meter', start: () => L('N7').start - .1, capY: 470, draw(ctx, t) {
  const t0 = L('N7').start - .1, tf = Wd('N7', 'Fiese') - .1, tj = Wd('N7', 'je'), ta = Wd('N7', 'Alarm');
  if (t < tf) { cam(ctx, 1.05); cosmos(ctx, t); const nod = Math.sin(seg(t, t0, t0 + .6) * TAU) * 30;
    being(ctx, 540, 900 + nod, 560, t, { mood: 'neutral', look: [0, .3], talk: mouthFor(t, NW()) }); return; }
  const v = E.inOut(seg(t, tj - .2, ta + .1));
  const sh = shake(t, v * v * 16);
  cam(ctx, 1 + v * .06, sh[0], sh[1]);
  cosmos(ctx, t, { tint: v > .5 ? `rgba(255,20,50,${(v - .5) * .5 * (Math.sin(t * 18) > 0 ? 1 : .4)})` : null });
  // gauge
  const gx = 250, gy0 = 1500, gh = 760;
  ctx.fillStyle = 'rgba(13,8,36,.8)'; rr(ctx, gx - 70, gy0 - gh - 30, 140, gh + 60, 70); ctx.fill();
  const fg = ctx.createLinearGradient(0, gy0, 0, gy0 - gh); fg.addColorStop(0, C.mint); fg.addColorStop(.6, C.pink); fg.addColorStop(1, C.red);
  ctx.fillStyle = fg; rr(ctx, gx - 46, gy0 - gh * v, 92, gh * v + 4, 46); ctx.fill();
  heart(ctx, gx, gy0 - gh - 110, 56 * (1 + v * .3 * Math.abs(Math.sin(t * 6))), C.red);
  text(ctx, 'WIE WICHTIG', gx, gy0 + 90, 34, '#fff'); text(ctx, 'IST SIE DIR?', gx, gy0 + 134, 34, '#fff');
  // siren grows with the gauge
  const ss = .9 + v * 2.6;
  siren(ctx, 700, 1250, ss, v > .15 ? (t - tj) : 0);
  // you, covering your ears
  island(ctx, 700, 1640, 420, 77, { depth: .35 });
  figure(ctx, 700, 1650, .34, { t, pose: POSE.headHands, look: [0, 0], blink: .8, brow: .9, mouth: .3 });
} },
// 13 ─ "Und wie stell ich das ab?" The off-switch comes off in your hand.
{ id: 'switch', start: () => L('D4').start - .1, capY: 520, draw(ctx, t) {
  const t0 = L('D4').start - .1, tp = Wd('D4', 'stell'), tb = Wd('D4', 'ab') + .05;
  cam(ctx, 1.04 + (t - t0) * .03);
  cosmos(ctx, t, { tint: 'rgba(255,20,50,.08)' });
  ctx.fillStyle = '#2b2350'; rr(ctx, 240, 760, 600, 760, 50); ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = '#6c5bd4'; ctx.stroke();
  [[290, 810], [790, 810], [290, 1470], [790, 1470]].forEach(([x, y]) => circle(ctx, x, y, 14, '#6c5bd4'));
  text(ctx, 'ALARM', 540, 880, 64, C.red);
  text(ctx, 'AN', 540, 980, 40, C.mint); text(ctx, 'AUS', 540, 1400, 40, '#9a90c0');
  ctx.fillStyle = '#120c2c'; rr(ctx, 500, 1040, 80, 300, 40); ctx.fill();
  const pull = E.inOut(seg(t, tp - .15, tb)), off = seg(t, tb, tb + .5);
  const ang = lerp(-.5, .5, pull);
  const pivX = 540, pivY = 1190;
  // arm from below
  const hx = pivX + Math.sin(ang) * 230 + off * 160, hy = pivY - Math.cos(ang) * 230 * (pull < 1 ? 1 : 1) + off * 380;
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(ang + off * 2);
  ctx.fillStyle = '#c9c4dc'; rr(ctx, -16, 0, 32, 240, 16); ctx.fill(); circle(ctx, 0, 0, 44, C.red); ctx.restore();
  if (off > 0 && off < 1) for (let i = 0; i < 8; i++) { const a = hash(i + 9) * TAU, d = off * 120; sparkle(ctx, pivX + Math.cos(a) * d, pivY + Math.sin(a) * d, 18, 1 - off, C.gold); }
  ctx.lineCap = 'round'; ctx.lineWidth = 80; ctx.strokeStyle = C.duRim; ctx.beginPath(); ctx.moveTo(hx + 300, H + 100); ctx.lineTo(hx + 40, hy + 20); ctx.stroke();
  ctx.lineWidth = 66; ctx.strokeStyle = C.du; ctx.beginPath(); ctx.moveTo(hx + 290, H + 100); ctx.lineTo(hx + 30, hy + 24); ctx.stroke();
  circle(ctx, hx + 20, hy + 20, 50, C.du);
  if (t > tb + .2) siren(ctx, 540, 700, 1.0, t - tb);
} },
// 14 ─ "Gar nicht. Aber du kannst ihn aussprechen. Sag einfach: …" Words become a bridge.
{ id: 'bridge', start: () => L('N8').start - .12, capY: 420, quoteFrom: ['N8', 'Ich'], draw(ctx, t) {
  const t0 = L('N8').start - .12, ta = Wd('N8', 'Aber') - .15, tq = Wd('N8', 'Ich'), tEnd = L('N8').end;
  if (t < ta) { cam(ctx, 1.05); cosmos(ctx, t); being(ctx, 540 + Math.sin((t - t0) * 9) * 26 * (1 - seg(t, t0 + .7, ta)), 900, 560, t, { mood: 'soft', talk: mouthFor(t, NW()) }); return; }
  cam(ctx, 1.02 + (t - ta) * .006, 0, 0);
  cosmos(ctx, t, { drift: t * 5 });
  planet(ctx, 880, 360, 70, t);
  island(ctx, 270, 1560, 460, 88); island(ctx, 840, 1500, 400, 99);
  const q = seg(t, tq - .1, tEnd - .2);
  // light bridge
  if (q > 0) { ctx.save(); ctx.lineCap = 'round'; const x0 = 470, y0 = 1560, x1 = 650, y1 = 1500;
    const steps = 40, n = Math.floor(steps * q);
    ctx.beginPath(); for (let i = 0; i <= n; i++) { const k = i / steps; const x = lerp(x0, x1, k), y = lerp(y0, y1, k) - Math.sin(k * Math.PI) * 120; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    ctx.lineWidth = 30; ctx.strokeStyle = 'rgba(255,210,63,.35)'; ctx.stroke(); ctx.lineWidth = 12; ctx.strokeStyle = C.gold; ctx.stroke();
    const k = n / steps; glow(ctx, lerp(x0, x1, k), lerp(y0, y1, k) - Math.sin(k * Math.PI) * 120, 120, '#ffd23f', .9); ctx.restore(); }
  const turn = seg(t, tEnd - .6, tEnd);
  figure(ctx, 840, 1510, .5, { t, seed: 9, flip: turn < .5, hair: true, col: SIE, pose: POSE.idle, look: turn < .5 ? [1, .2] : [-1, 0], brow: .6 * (1 - turn), frown: turn < .5, smile: turn >= .5, blink: blinkAt(t, 9) });
  const speak = t > tq - .2;
  figure(ctx, 280, 1570, .54, { t, pose: speak ? mixPose(POSE.idle, POSE.reachR, .5) : POSE.idle, look: [1, -.1], brow: .5, mouth: speak ? mouthFor(t, NW()) * .6 : 0 });
  // quote bubble, filled word by word
  const qa = E.back(seg(t, tq - .35, tq));
  if (qa > 0) { const words = L('N8').words; const i0 = words.findIndex(w => w.s >= tq - .01);
    const shown = words.slice(i0).map(w => ({ ...w, w: w.w.replace(/[„“]/g, '') }));
    ctx.save(); ctx.translate(540, 880); ctx.scale(qa, qa);
    bubble(ctx, -420, -300, 840, 560, '#fff8ec', false);
    ctx.font = `800 64px 'Inter Display'`; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
    let x = -360, y = -200; const lh = 92;
    for (const w of shown) { const ww = ctx.measureText(w.w + ' ').width; if (x + ww > 380) { x = -360; y += lh; }
      const vis = seg(t, w.s - .05, w.s + .08); if (vis > 0) { ctx.globalAlpha = vis; ctx.fillStyle = t < w.e + .05 && t > w.s - .05 ? C.du : C.ink; ctx.fillText(w.w, x, y + (1 - vis) * 20); ctx.globalAlpha = 1; } x += ww; }
    ctx.restore(); }
} },
// 15 ─ "Dieser eine Satz ist mutiger als jede Mauer, die du je gebaut hast." The wall falls.
{ id: 'wallfalls', start: () => L('N9').start - .12, capY: 420, draw(ctx, t) {
  const t0 = L('N9').start - .12, ts = Wd('N9', 'Satz'), tm = Wd('N9', 'Mauer'), tg = Wd('N9', 'gebaut');
  const warm = E.inOut(seg(t, ts, tg + .5));
  cam(ctx, 1.08 - (t - t0) * .015);
  cosmos(ctx, t, { drift: t * 5 });
  ctx.fillStyle = `rgba(255,170,80,${warm * .22})`; ctx.fillRect(0, 0, W, H);
  island(ctx, 540, 1560, 1000, 55, { glowCol: warm > .3 ? '#ffd23f' : null });
  // wall: bricks fall from the top down
  const rowsN = 9, fall = seg(t, ts - .1, tm + .5) * (rowsN + 2);
  glow(ctx, 540, 1250, 500 * warm + 50, '#ffe9a8', warm);
  for (let r = rowsN - 1; r >= 0; r--) for (let c = 0; c < 2; c++) {
    const idx = rowsN - 1 - r, k = clamp(fall - idx - c * .3); let x = 525 + (r % 2 ? -40 : 0) + c * 80 - 40, y = 1530 - r * 62;
    if (k > 0) { const dirc = c ? 1 : -1; x += dirc * k * 260; y += k * k * 700; ctx.save(); ctx.translate(x + 38, y + 28); ctx.rotate(dirc * k * 2.5); ctx.globalAlpha = 1 - k; brick(ctx, -38, -28, 76, 56, (r + c) % 2); ctx.restore(); }
    else brick(ctx, x, y, 76, 56, (r + c) % 2);
  }
  const meet = E.inOut(seg(t, tm, tg + .2));
  const f1 = figure(ctx, 400 + meet * 60, 1570, .6, { t, pose: mixPose(POSE.idle, POSE.reachR, meet), look: [1, 0], smile: meet > .5, brow: .3 * (1 - meet), blink: blinkAt(t, 1) });
  figure(ctx, 700 - meet * 60, 1570, .56, { t, seed: 3, flip: true, hair: true, col: SIE, pose: mixPose(POSE.idle, POSE.reachR, meet), look: [1, 0], smile: meet > .5, blink: blinkAt(t, 2) });
  if (t > tg) { const p = seg(t, tg, tg + 1.2); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; sparkle(ctx, 550 + Math.cos(a) * p * 220, 1180 + Math.sin(a) * p * 220, 22 * (1 - p), 1, i % 2 ? C.gold : '#fff'); } glow(ctx, 550, 1180, 260, '#ffd23f', 1 - p * .5); }
} },
// 16 ─ "Und die Person, an die du gerade denkst … die wartet noch." She waits with a lantern.
{ id: 'waits', start: () => L('N10').start - .15, capY: 430, end: true, draw(ctx, t) {
  const t0 = L('N10').start - .15, tw = Wd('N10', 'wartet');
  const z = lerp(1.35, 1.0, E.inOut(seg(t, t0, tw + .4)));
  cam(ctx, z, 0, lerp(-120, 0, E.inOut(seg(t, t0, tw))));
  cosmos(ctx, t, { drift: t * 5 });
  planet(ctx, 170, 500, 80, t);
  smallRocks(ctx, t, [[150, 1150, 160, 3], [980, 860, 110, 6]]);
  island(ctx, 640, 1450, 520, 99, { glowCol: '#ffd23f' });
  const f = figure(ctx, 640, 1460, .54, { t, seed: 4, flip: true, hair: true, col: SIE, pose: { ...POSE.idle, armR: [1.0, -1.2] }, look: [.8, -.3], smile: true, blink: blinkAt(t, 3) });
  // lantern
  const lx = f.handR[0] - 10, ly = f.handR[1] + 30 + Math.sin(t * 2) * 4;
  glow(ctx, lx, ly + 60, 320 + Math.sin(t * 5) * 20, '#ffcf5a', .9);
  ctx.strokeStyle = '#3a2a66'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx, ly + 22); ctx.stroke();
  ctx.fillStyle = '#3a2a66'; rr(ctx, lx - 34, ly + 20, 68, 16, 6); ctx.fill(); rr(ctx, lx - 34, ly + 110, 68, 16, 6); ctx.fill();
  ctx.fillStyle = '#ffe28a'; rr(ctx, lx - 28, ly + 36, 56, 74, 12); ctx.fill(); circle(ctx, lx, ly + 72, 14, '#fff');
  // soft call to action
  const ca = seg(t, L('N10').end + .3, L('N10').end + .9);
  if (ca > 0) { ctx.save(); ctx.globalAlpha = ca; ctx.translate(0, (1 - ca) * 20);
    rr(ctx, 160, 520, 760, 110, 55); ctx.fillStyle = 'rgba(13,8,36,.75)'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.gold; ctx.stroke();
    text(ctx, 'Schick ihr/ihm dieses Video.', 540, 576, 42, C.cream, { weight: 800 }); ctx.restore(); }
} },
];
