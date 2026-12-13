// MOTIVATION – „Der perfekte Moment ist eine Entscheidung.“  Times are voice time (see words.json).
function flame(x, y, s, a = 1, glow = 0, t = 0) {
  const w = 1 + .06 * Math.sin(t * 9);
  if (glow) glowOn(glow, a);
  fillPath(() => { ctx.moveTo(x, y + s * .5); ctx.bezierCurveTo(x - s * .55 * w, y + s * .45, x - s * .55, y - s * .1, x - s * .1, y - s * .7); ctx.bezierCurveTo(x - s * .05, y - s * .3, x + s * .25, y - s * .35, x + s * .2, y - s * .62 * w); ctx.bezierCurveTo(x + s * .6, y - s * .2, x + s * .5, y + s * .45, x, y + s * .5); }, a);
  if (glow) glowOff();
  fillPath(() => { ctx.moveTo(x, y + s * .42); ctx.bezierCurveTo(x - s * .2, y + s * .4, x - s * .22, y + s * .1, x, y - s * .1); ctx.bezierCurveTo(x + s * .22, y + s * .1, x + s * .2, y + s * .4, x, y + s * .42); }, 0);
  ctx.save(); ctx.globalCompositeOperation = 'destination-out'; fillPath(() => { ctx.moveTo(x, y + s * .42); ctx.bezierCurveTo(x - s * .2, y + s * .4, x - s * .22, y + s * .1, x, y - s * .1); ctx.bezierCurveTo(x + s * .22, y + s * .1, x + s * .2, y + s * .4, x, y + s * .42); }, a * .8); ctx.restore();
}
function startLine(y, a = 1) { line([[90, y], [W - 90, y]], 3, .45 * a); for (let i = 0; i < 9; i++) fillRR(330 + (i % 2) * 22, y - 160 + i * 18, 22, 18, 0, a * (.5 + .4 * ((i + 1) % 2))); line([[330, y], [330, y - 170]], 3, a * .6); }

// 1 · everyone waits for the perfect moment
scene(-0.4, 3.0, tv => {
  startLine(1100);
  person(250, 1100, 150, 1, 18);
  alarmClock(CX + 160, 700, 150, 1, (tv * 2.4) % 12, (tv * 140) % 60, 0);
  label('WARTEN …', 250, 1150, eo(tv, 0.5));
});
cap(0.0, 2.95, 'JEDER WARTET AUF DEN|PERFEKTEN MOMENT.');

// 2 · the day you finally feel ready
scene(3.0, 10.5, tv => {
  headline('BEREIT?', CX, 420, 110, eo(tv, 4.88, .4));
  const rows = [['AUSGESCHLAFEN', 6.42], ['VOLLER ENERGIE', 7.42], ['PERFEKTER PLAN', 8.66]];
  rows.forEach(([s, t0], i) => {
    const y = 700 + i * 190, k = eo(tv, 3.3 + i * .12, .4);
    strokeRR(150, y - 70, 780, 140, 22, 3, k * .9);
    txt(s, 200, y, 28, { w: 800, sp: .18, a: k, align: 'left' });
    strokeRR(790, y - 40, 80, 80, 14, 3, k);
    if (tv > t0) { glowOn(12, 1); check(830, y, 44, 1, easeOut(seg(tv, t0, t0 + .35)), 6); glowOff(); }
  });
  person(CX, 1400, 90, .4 * eo(tv, 3.3));
});
cap(3.0, 6.3, 'AUF DEN TAG, AN DEM DU DICH|ENDLICH BEREIT FÜHLST.');
[6.42, 7.42, 8.66].forEach(t => cue(t, 'tick', 2));
cue(4.88, 'pop');

// 3 · that day never comes
scene(10.5, 12.65, tv => {
  // calendar pages keep flipping, the day never arrives
  const n = Math.floor(seg(tv, 10.6, 12.6) * 14);
  const f = frac(seg(tv, 10.6, 12.6) * 14);
  calendar(CX, 720, 300, 'IRGENDWANN', 14 + n, .9);
  withT(CX, 720 - 168, 1, -.5 * easeIn(f), () => withT(0, 168 - f * 120, 1, 0, () => calendar(0, 0, 300, 'IRGENDWANN', 13 + n, 1 - f)));
  headline('DIESER TAG', CX, 1150, 92, eo(tv, 10.7, .35));
  headline('KOMMT NICHT.', CX, 1265, 92, eo(tv, 11.3, .35));
});
for (let i = 0; i < 14; i++) cue(10.6 + i * 2 / 14, 'tick', .6);
cue(11.33, 'thud');

// 4 · motivation is not a start signal – it is a reward
scene(12.65, 17.4, tv => {
  headline('MOTIVATION', CX, 380, 96, eo(tv, 12.7, .35));
  const k1 = eo(tv, 13.3, .4), sk = easeOut(seg(tv, 14.4, 14.8));
  flag(CX - 60, 820, 230, k1 * (1 - .6 * sk));
  label('KEIN STARTSIGNAL', CX, 880, k1 * (1 - .5 * sk), 26);
  cross(CX + 10, 700, 130, 1, sk);
  const k2 = bo(tv, 16.37, .5);
  if (k2 > 0) withT(CX, 1180, k2, 0, () => { trophy(0, 60, 220, 1, 40); });
  label('SONDERN EINE BELOHNUNG', CX, 1350, eo(tv, 16.4), 26);
});
cue(12.7, 'pop'); cue(14.4, 'scratch'); cue(16.37, 'chime', .8); cue(16.37, 'pop2');

// 5 · it comes after the first step
scene(17.4, 20.85, tv => {
  const y = 860, k = eo(tv, 17.45, .5);
  line([[120, y], [lerp(120, 960, k), y]], 4, .6);
  // the step in the middle
  const sk = bo(tv, 18.53, .4);
  withT(CX, y - 70, sk, 0, () => { fillRR(-34, -60, 68, 120, 34, 1); fillRR(-16, 70, 32, 40, 16, 1); });
  label('ERSTER SCHRITT', CX, y + 90, sk);
  // before: nothing (crossed) – after: the spark
  const b = eo(tv, 18.05, .4);
  flame(260, y - 150, 120, .35 * b); label('VORHER', 260, y + 90, .6 * b);
  cross(260, y - 150, 70, .9, seg(tv, 18.3, 18.7), 5);
  const a = bo(tv, 19.83, .5);
  flame(820, y - 150, 150 * a, a, 40, tv); label('DANACH', 820, y + 90, a);
  headline('NICHT VORHER.', CX, 400, 76, eo(tv, 17.83, .35), 1 - .5 * eo(tv, 19.6));
  headline('DANACH.', CX, 510, 96, eo(tv, 19.83, .35));
});
cue(18.53, 'thud'); cue(18.3, 'scratch'); cue(19.83, 'pop'); cue(19.83, 'shimmer', .6);
cap(17.4, 19.55, 'SIE KOMMT NICHT VOR DEM|ERSTEN SCHRITT …');

// 6 · gym → motivation, not the other way round
scene(20.85, 26.45, tv => {
  const L = [CX, 620], R = [CX, 1130];
  const k = eo(tv, 20.95, .4);
  withT(L[0], L[1], k, 0, () => { flame(0, 0, 170, 1, 20 + 50 * eo(tv, 25.06, .6), tv); });
  label('MOTIVATION', L[0], L[1] + 130, k);
  withT(R[0], R[1], k, 0, () => dumbbell(0, 0, 220, 1, Math.sin(tv * 3) * .08));
  label('GYM', R[0], R[1] + 120, k);
  // wrong way: motivation → gym (crossed)
  const w1 = easeOut(seg(tv, 21.2, 21.9)), x1 = easeOut(seg(tv, 22.3, 22.7));
  arrow(L[0] - 200, L[1] + 120, R[0] - 200, R[1] - 120, 1 - .6 * x1, w1);
  cross(L[0] - 200, (L[1] + R[1]) / 2, 50, 1, x1, 5);
  // right way: gym → motivation
  const w2 = easeOut(seg(tv, 23.66, 24.6));
  glowOn(16, 1); arrow(R[0] + 200, R[1] - 120, L[0] + 200, L[1] + 120, 1, w2, 6); glowOff();
  headline('ERST HANDELN.', CX, 1420, 60, eo(tv, 25.06, .35));
});
cap(20.85, 23.6, 'DU GEHST NICHT INS GYM,|WEIL DU MOTIVIERT BIST.');
cap(23.6, 26.45, 'DU WIRST MOTIVIERT,|WEIL DU HINGEGANGEN BIST.');
cue(21.2, 'whoosh2', .6); cue(22.3, 'scratch'); cue(23.66, 'whoosh2', .7); cue(25.06, 'pop');

// 7 · one step, then another … momentum
scene(26.45, 34.05, tv => {
  // footsteps along an upward path, accelerating
  const P = i => [140 + i * 68, 1220 - i * 34 + (i % 2 ? 22 : -22)];
  const n1 = tv > 26.8 ? 1 : 0, n2 = tv > 27.9 ? 2 : n1;
  const n = Math.max(n2, Math.floor(2 + Math.pow(seg(tv, 28.4, 32.6), 1.6) * 11));
  for (let i = 0; i < n; i++) {
    const [x, y] = P(i), k = eo(tv, i < 2 ? (i ? 27.9 : 26.8) : 28.4 + 4.2 * Math.pow((i - 1) / 11, 1 / 1.6), .25);
    withT(x, y, k, -.45, () => { fillRR(-15, -26, 30, 44, 15, 1); fillRR(-8, 22, 16, 18, 8, 1); });
  }
  const mk = eo(tv, 32.78, .4);
  if (mk > 0) {
    // momentum: a glowing ball with speed lines
    const bx = lerp(340, 880, easeOut(seg(tv, 32.7, 34.0)));
    for (let i = 0; i < 5; i++) line([[bx - 90 - 160 * hash(i), 560 + i * 24 - 48], [bx - 70, 560 + i * 24 - 48]], 4, .6 * mk);
    glowOn(40, mk); circ(bx, 560, 60, mk); glowOff();
  }
  headline('MOMENTUM.', CX, 400, 104, mk);
});
cap(26.45, 28.1, 'EIN SCHRITT. DANN NOCH EINER.');
cap(28.1, 32.6, 'UND PLÖTZLICH HAST DU ETWAS, DAS|STÄRKER IST ALS JEDES GEFÜHL:');
cue(26.8, 'thud', .7); cue(27.9, 'thud', .7);
for (let i = 2; i < 13; i++) cue(28.4 + 4.2 * Math.pow((i - 1) / 11, 1 / 1.6), 'tick', .9);
cue(32.78, 'boom', .7); cue(32.7, 'whoosh2');

// 8 · most quit right before it gets easier
scene(34.05, 37.4, tv => {
  const pts = []; for (let i = 0; i <= 60; i++) { const x = 120 + i * 14; pts.push([x, 1150 - 420 * Math.exp(-Math.pow((x - 600) / 230, 2))]); }
  const dk = eo(tv, 34.1, .8);
  line(partial(pts, dk), 5, 1);
  // climbers: most stop just before the peak
  for (let i = 0; i < 6; i++) {
    const quit = i > 0, p = seg(tv, 34.2 + i * .05, 36.6);
    const stop = .62 + .06 * hash(i);
    const f = quit ? Math.min(p * 1.15, stop) : easeOut(p);
    const idx = Math.floor(f * 60), [x, y] = pts[Math.min(60, idx)];
    const fall = quit ? seg(tv, 35.0 + i * .08, 35.6 + i * .08) : 0;
    person(x, y + fall * 40, 54, (quit ? .5 * (1 - .5 * fall) : 1), quit ? 0 : 24);
  }
  const lk = eo(tv, 34.88, .4);
  if (lk > 0) { line([[560, 640], [560, 520]], 2, .5 * lk); label('HIER GEBEN DIE MEISTEN AUF', 560, 480, lk, 20); }
  headline('LEICHTER.', 830, 1300, 60, eo(tv, 36.32, .35));
});
cap(34.05, 37.4, 'DIE MEISTEN GEBEN AUF,|KURZ BEVOR ES LEICHTER WIRD.');
cue(34.88, 'scratch', .8); cue(36.32, 'pop');

// 9 · day 1 heavy, day 10 routine, day 30 part of you
scene(37.4, 45.2, tv => {
  const rows = [[37.47, 'TAG 1', 'SCHWER'], [39.89, 'TAG 10', 'ROUTINE'], [41.97, 'TAG 30', 'TEIL VON DIR']];
  rows.forEach(([t0, d, s], i) => {
    const y = 480 + i * 330, k = eo(tv, t0, .45), act = i === 2 ? eo(tv, 43.81, .5) : 0;
    if (k <= 0) return;
    withT(CX, y + (1 - k) * 40, 1, 0, () => {
      strokeRR(-450, -130, 900, 260, 28, 3, k * .9);
      txt(d, -400, -40, 30, { w: 900, sp: .2, a: k, align: 'left' });
      txt(s, -400, 30, 42, { w: 900, sp: .12, a: k, align: 'left', glow: i === 2 ? 20 : 0 });
      if (i === 0) withT(270, 10, 1, 0, () => { fillPath(() => { ctx.moveTo(-70, 70); ctx.lineTo(70, 70); ctx.lineTo(48, -30); ctx.lineTo(-48, -30); ctx.closePath(); }, k); circ(0, -55, 26, k, false, 6); });
      if (i === 1) withT(270, 0, 1, tv * 2, () => { strokePath(() => ctx.arc(0, 0, 70, .3, Math.PI - .3), k, 6); strokePath(() => ctx.arc(0, 0, 70, Math.PI + .3, TAU - .3), k, 6); arrow(-60, 40, -67, 20, k, 1, 6); arrow(60, -40, 67, -20, k, 1, 6); });
      if (i === 2) person(270, 95, 170, k, 20 + 50 * act);
    });
  });
});
cue(37.47, 'thud'); cue(39.89, 'pop'); cue(41.97, 'pop'); cue(43.81, 'shimmer', .5);

// 10 · you just have to start: 5 minutes, one page, one sentence
scene(45.2, 52.1, tv => {
  const pk = seg(tv, 47.65, 47.9), press = pk > 0 && pk < 1 ? Math.sin(pk * Math.PI) : 0, on = eo(tv, 47.75, .5);
  withT(CX, 760, 1 - .08 * press, 0, () => {
    if (on > 0) { circ(0, 0, 190 + on * 140, (1 - on) * .7, false, 4); }
    glowOn(20 + 50 * on, 1); circ(0, 0, 190, 1, false, 7); glowOff();
    fillRR(-110, -110, 220, 220, 110, .1 + .85 * on, on > 0 ? null : undefined);
    txt('START', 0, 4, 44, { w: 900, sp: .18, color: on > .5 ? `rgba(10,10,10,${clamp(SA)})` : col(1) });
  });
  const items = [['5 MINUTEN', 48.70], ['1 SEITE', 49.80], ['1 SATZ', 50.96]];
  items.forEach(([s, t0], i) => chip(CX + (i - 1) * 310, 1250, s, bo(tv, t0, .4), 1, 0, 270, 100));
  headline('NUR ANFANGEN.', CX, 420, 80, eo(tv, 47.29, .35));
});
cap(45.2, 47.1, 'DU MUSST DICH NICHT|BEREIT FÜHLEN.');
cue(47.7, 'click'); cue(47.75, 'boom', .5); [48.70, 49.80, 50.96].forEach(t => cue(t, 'pop2'));

// 11 · the perfect moment is a decision – now (rhymes with the opening)
scene(52.1, 70, tv => {
  const fade = 1 - eo(tv, 55.0, .5);
  if (fade > 0) { calendar(CX, 640, 260, 'PERFEKT', '?', fade); cross(CX, 640, 150, fade, seg(tv, 53.5, 53.95)); label('KEIN DATUM', CX, 860, fade * eo(tv, 53.7), 26); }
  const dk = eo(tv, 55.16, .4) * (1 - eo(tv, 56.6, .3));
  headline('EINE ENTSCHEIDUNG.', CX, 700, 70, dk);
  // the opening start line again – now the figure runs
  startLine(1100);
  const run = easeIn(seg(tv, 56.86, 58.2));
  const px = lerp(250, 1250, run);
  if (run > 0) for (let i = 0; i < 4; i++) line([[px - 90 - 120 * hash(i), 1040 + i * 18 - 30], [px - 70, 1040 + i * 18 - 30]], 3, .6);
  person(px, 1100, 150, 1, 20 + 40 * eo(tv, 56.86));
  headline('JETZT.', CX, 620, 190, eo(tv, 56.86, .3), 1, { glow: 40 });
});
cap(52.1, 53.9, 'DER PERFEKTE MOMENT|IST KEIN DATUM.');
cue(53.5, 'scratch'); cue(55.16, 'pop'); cue(56.86, 'boom', 1.1); cue(56.86, 'whoosh2');
