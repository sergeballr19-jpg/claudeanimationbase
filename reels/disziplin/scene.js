// DISZIPLIN – „Du entscheidest. Jeden Morgen aufs Neue.“  Times are voice time.
function wave(y, amp, t, a = 1, x0 = 140, x1 = 940) {
  const pts = [];
  for (let x = x0; x <= x1; x += 6) { const n = Math.sin(x * .09 + t * 30) * .5 + Math.sin(x * .23 - t * 47) * .3 + (hash(Math.floor(x / 6) + Math.floor(t * 24) * 7) - .5) * .6; pts.push([x, y + n * amp]); }
  line(pts, 4, a);
}

// 1 · motivation gets you to the start, discipline to the finish
scene(-0.4, 5.8, tv => {
  const y = 1050, tk = eo(tv, -0.2, .8);
  line([[100, y], [lerp(100, 980, tk), y]], 3, .5);
  flag(180, y, 200, eo(tv, 0.1), tv * 4); label('MOTIVATION', 220, y + 50, eo(tv, 0.2), 20); label('START', 220, y - 240, eo(tv, 1.52), 18);
  const fk = eo(tv, 2.42, .45);
  flag(880, y, 200 * fk, fk, tv * 4 + 1); label('DISZIPLIN', 880, y + 50, fk, 20); label('ZIEL', 920, y - 240, eo(tv, 4.02), 18);
  // the runner: quick start, then the long steady way to the finish
  const p = easeOut(seg(tv, 1.2, 2.2)) * .3 + ease(seg(tv, 2.6, 4.6)) * .62;
  person(lerp(240, 820, p), y, 120, 1, 26);
  headline('START.', CX, 420, 80, eo(tv, 1.52, .35), 1 - .5 * eo(tv, 2.42));
  headline('ZIEL.', CX, 540, 110, eo(tv, 4.02, .35));
});
cap(0.0, 2.3, 'MOTIVATION BRINGT DICH ZUM START.');
cap(2.3, 5.8, 'DISZIPLIN BRINGT DICH INS ZIEL.');
cue(1.52, 'pop2'); cue(4.02, 'pop'); cue(4.0, 'chime', .6);

// 2 · motivation is loud
scene(5.8, 12.6, tv => {
  headline('MOTIVATION IST', CX, 360, 54, eo(tv, 5.94, .35));
  headline('LAUT.', CX, 470, 140, eo(tv, 6.76, .3), 1, { glow: 40 });
  wave(720, 80 + 30 * Math.sin(tv * 7), tv, eo(tv, 6.76, .3));
  const it = [[8.04, 'MUSIK', a => { note(-20, 20, 90, a); note(50, 0, 70, a); }], [8.90, 'VORSÄTZE', a => firework(0, 0, 80, (tv - 8.9) % 1.4, a, 1)], [10.84, 'GROSSE PLÄNE', a => { strokeRR(-55, -75, 110, 150, 12, 5, a); for (let i = 0; i < 4; i++) line([[-35, -45 + i * 30], [35, -45 + i * 30]], 4, a * .7); }]];
  it.forEach(([t0, s, ic], i) => tile(CX + (i - 1) * 300, 1100, bo(tv, t0, .45), s, ic, 1, 220));
});
cap(7.5, 12.6, 'SIE KOMMT MIT MUSIK, MIT NEUJAHRS-|VORSÄTZEN, MIT GROSSEN PLÄNEN.');
cue(6.76, 'boom', .8); cue(6.76, 'crackle', 1.2); [8.04, 8.90, 10.84].forEach(t => cue(t, 'pop')); cue(8.9, 'crackle');

// 3 · discipline is quiet: 6 am, training in the rain, one page when tired
scene(12.6, 21.9, tv => {
  headline('DISZIPLIN IST', CX, 360, 54, eo(tv, 12.74, .35));
  headline('LEISE.', CX, 460, 96, eo(tv, 13.62, .35), .8, { glow: 8 });
  line([[140, 600], [lerp(140, 940, eo(tv, 13.62, .8)), 600]], 3, .5);
  const vis = (a, b) => eo(tv, a, .4) * (1 - eo(tv, b, .35));
  const v1 = vis(14.72, 16.3), v2 = vis(16.3, 18.1), v3 = vis(18.1, 99);
  if (v1 > 0) { alarmClock(CX, 950, 170, v1, 6, 0, tv > 15.5 && tv < 16.3 ? 1 : 0); label('06:00', CX, 1220, v1, 28); }
  if (v2 > 0) { rain(200, 700, 680, 640, tv, .45 * v2); dumbbell(CX, 1000, 200, v2, Math.sin(tv * 5) * .1); label('TRAINING IM REGEN', CX, 1220, v2, 24); }
  if (v3 > 0) { moon(CX + 230, 760, 60, v3 * .8); book(CX, 1000, 200, v3, seg(tv, 18.6, 19.4)); label(tv > 19.6 ? 'OBWOHL DU MÜDE BIST' : 'EINE SEITE', CX, 1220, v3, 24); }
});
cap(14.7, 16.3, 'DER WECKER UM SECHS.');
cap(16.3, 18.1, 'DAS TRAINING, WENN ES REGNET.');
cap(18.1, 21.9, 'DIE EINE SEITE, DIE DU LIEST,|OBWOHL DU MÜDE BIST.');
cue(15.5, 'alarm', 1.2); cue(16.44, 'whoosh2', .5); cue(18.6, 'scratch', .4); cue(13.62, 'pop2', .5);

// 4 · nobody sees it, nobody claps – that's why it works
scene(21.9, 26.6, tv => {
  // empty stands
  for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) chair(160 + i * 95 + (r % 2) * 40, 540 + r * 110, 50, .25 * eo(tv, 22.0, .6));
  const lk = eo(tv, 22.0, .5);
  spotlight(CX, 880, 1290, 220, lk, .7);
  person(CX - 60, 1280, 150, lk, 18); dumbbell(CX + 90, 1170, 110, lk, Math.sin(tv * 4) * .3 - .4);
  const e = eo(tv, 22.14, .4);
  const gone = 1 - eo(tv, 24.6, .3);
  if (e > 0) { eye(200, 420 + 0, 60, gone * e * (1 - .5 * eo(tv, 23.38)), seg(tv, 22.5, 22.9)); }
  const h = eo(tv, 23.38, .4);
  if (h > 0) { hands(880, 420, 70, gone * h * (1 - .5 * eo(tv, 24.18)), .2); cross(880, 420, 60, gone * h, seg(tv, 23.7, 24.1), 5); }
  headline('GENAU DESHALB', CX, 380, 60, eo(tv, 24.84, .35));
  headline('FUNKTIONIERT ES.', CX, 470, 60, eo(tv, 25.82, .35));
});
cap(21.9, 24.7, 'NIEMAND SIEHT ES.|NIEMAND KLATSCHT.');
cue(22.5, 'scratch'); cue(23.7, 'scratch'); cue(24.84, 'pop2'); cue(25.82, 'pop');

// 5 · every day is proof: I keep my promises
scene(26.6, 35.0, tv => {
  const gx = CX - 3 * 104, gy = 520, fill = seg(tv, 26.9, 31.0);
  const done = Math.floor(fill * 35 + 1e-6);
  for (let d = 0; d < 35; d++) {
    const r = Math.floor(d / 7), c = d % 7, x = gx + c * 104, y = gy + r * 96;
    const k = eo(tv, 26.65 + d * .01, .3), on = d < done;
    strokeRR(x - 36, y - 36, 72, 72, 10, 3, (on ? .95 : .35) * k);
    if (on) { glowOn(10, 1); check(x, y, 34, 1, easeOut(seg(fill * 35, d, d + 1.6))); glowOff(); }
  }
  label('JEDER TAG EIN BEWEIS', CX, 1060, eo(tv, 29.92), 24);
  const pk = eo(tv, 32.24, .4);
  headline('ICH HALTE,', CX, 1200, 70, pk);
  headline('WAS ICH MIR VERSPRECHE.', CX, 1290, 48, eo(tv, 33.36, .35), 1, { glow: 30 });
});
cap(26.6, 32.1, 'JEDER TAG, AN DEM DU ES TROTZDEM|MACHST, IST EIN BEWEIS AN DICH SELBST.');
for (let d = 0; d < 35; d++) cue(26.9 + (d + .3) / 35 * 4.1, 'tick', .8);
cue(32.24, 'pop'); cue(33.36, 'chime', .6);

// 6 · 1 % better every day
scene(35.0, 43.5, tv => {
  headline('1 % BESSER.', CX, 380, 100, eo(tv, 35.16, .35));
  label('JEDEN TAG', CX, 470, eo(tv, 36.52), 26);
  const x0 = 160, x1 = 920, y0 = 1220, top = 620;
  const ak = eo(tv, 35.2, .5);
  line([[x0, top - 30], [x0, y0], [x1 + 20, y0]], 3, .5 * ak);
  const P = []; for (let i = 0; i <= 90; i++) { const d = i / 90 * 365; P.push([lerp(x0, x1, i / 90), y0 - (Math.pow(1.01, d) - 1) / (Math.pow(1.01, 365) - 1) * (y0 - top)]); }
  const dk = ease(seg(tv, 36.6, 41.0));
  glowOn(16, 1); line(partial(P, dk), 6, 1); glowOff();
  const day = Math.round(dk * 365), val = Math.pow(1.01, day);
  txt(`TAG ${day}`, x0 + 20, top - 10, 24, { w: 800, sp: .16, a: ak, align: 'left' });
  bigNum(`×${val.toFixed(2).replace('.', ',')}`, 430, 760, 70, ak, dk > .99 ? 30 : 0);
  if (tv > 38.24 && tv < 40.0) label('KLINGT NACH NICHTS …', CX, 1300, eo(tv, 38.24) * (1 - eo(tv, 39.7)), 24);
  const mk = eo(tv, 40.66, .5);
  person(x0 + 60, y0, 70, .5 * ak); person(x1 - 20, top + 160, 170 * mk, mk, 40);
  headline('EIN ANDERER MENSCH.', CX, 1340, 56, eo(tv, 41.6, .35));
});
cue(35.16, 'pop'); cue(36.6, 'rise', 2); cue(40.66, 'boom', .7); cue(41.6, 'pop2');

// 7 · not self-torture – remembering what you really want
scene(43.5, 51.1, tv => {
  const k1 = eo(tv, 43.62, .4), x1 = seg(tv, 45.0, 45.4), d1 = 1 - .55 * eo(tv, 46.5);
  headline('DISZIPLIN HEISST NICHT,', CX, 380, 46, k1, d1);
  headline('DICH ZU QUÄLEN.', CX, 460, 70, eo(tv, 45.16, .35), d1);
  // a chain link, crossed
  if (k1 > 0) withT(CX, 660, 1, 0, () => { for (let i = 0; i < 3; i++) strokeRR(-150 + i * 90, -30, 120, 60, 30, 5, k1 * d1); });
  cross(CX, 660, 90, d1, x1, 6);
  const k2 = eo(tv, 46.69, .4);
  headline('SONDERN DICH ZU ERINNERN,', CX, 880, 42, k2);
  headline('WAS DU WIRKLICH WILLST.', CX, 960, 56, eo(tv, 48.91, .35));
  // compass needle swings and locks onto a star
  const ck = eo(tv, 47.0, .5);
  if (ck > 0) withT(CX, 1250, 1, 0, () => {
    circ(0, 0, 130, ck, false, 5);
    const ang = lerp(1.8, 0, easeOut(seg(tv, 47.5, 49.56))) + Math.sin(tv * 6) * .25 * (1 - seg(tv, 47.5, 49.8));
    withT(0, 0, 1, ang, () => { fillPath(() => { ctx.moveTo(0, -110); ctx.lineTo(18, 0); ctx.lineTo(-18, 0); ctx.closePath(); }, ck); fillPath(() => { ctx.moveTo(0, 90); ctx.lineTo(14, 0); ctx.lineTo(-14, 0); ctx.closePath(); }, ck * .4); });
    star(0, -200, 40 * eo(tv, 49.56, .4), 1, 40);
  });
});
cue(43.62, 'pop2'); cue(45.0, 'scratch'); cue(46.69, 'pop2'); cue(49.56, 'chime', .7);

// 8 · comfortable today – or easier forever? (split top / bottom)
scene(51.1, 55.35, tv => {
  const dk = eo(tv, 51.2, .5);
  line([[lerp(CX, 90, dk), 756], [lerp(CX, W - 90, dk), 756]], 3, .6 * dk);
  const a1 = eo(tv, 51.84, .4) * (1 - .5 * eo(tv, 52.5));
  sofa(CX, 560, 140, a1); headline('HEUTE BEQUEM', CX, 330, 56, a1);
  const a2 = eo(tv, 53.02, .4);
  mountain(CX, 1330, 330, a2, easeOut(seg(tv, 53.0, 54.0)));
  const fk = eo(tv, 53.59, .4);
  flag(CX + 82, 1000, 110 * fk, fk, tv * 4); person(CX + 50, 1002, 70, fk, 30);
  headline('FÜR IMMER LEICHTER', CX, 860, 56, fk);
});
cap(51.1, 55.3, 'WILLST DU ES HEUTE BEQUEM …|ODER FÜR IMMER LEICHTER?');
cue(51.84, 'pop2'); cue(53.59, 'pop'); cue(53.0, 'whoosh2', .5);

// 9 · you decide – every morning anew (sunrise)
scene(55.35, 70, tv => {
  const hz = 1120, rise = easeOut(seg(tv, 55.4, 58.8));
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, hz); ctx.clip();
  sun(CX, lerp(hz + 140, hz - 230, rise), 120, 1, tv * .2);
  ctx.restore();
  line([[90, hz], [W - 90, hz]], 4, 1);
  for (let i = 0; i < 5; i++) line([[CX - 300 + i * 40, hz + 60 + i * 30], [CX + 300 - i * 40, hz + 60 + i * 30]], 3, .25 - i * .04);
  person(CX - 280, hz, 120, eo(tv, 55.5), 20);
  headline('DU ENTSCHEIDEST.', CX, 380, 82, eo(tv, 55.57, .35));
  headline('JEDEN MORGEN AUFS NEUE.', CX, 480, 46, eo(tv, 56.69, .35), .9);
});
cue(55.57, 'pop'); cue(55.5, 'rise', 1.4); cue(56.69, 'shimmer', .8);
