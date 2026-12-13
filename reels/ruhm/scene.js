// RUHM – „Werde unübersehbar.“  Times are voice time.
function stage(y, w, a = 1) { fillRR(CX - w / 2, y, w, 26, 6, a); line([[CX - w / 2 + 30, y + 26], [CX - w / 2 + 30, y + 120]], 4, a * .6); line([[CX + w / 2 - 30, y + 26], [CX + w / 2 - 30, y + 120]], 4, a * .6); }
function target(x, y, r, a = 1, hit = 0) {
  for (let i = 0; i < 3; i++) circ(x, y, r * (1 - i * .3), a, false, 5);
  circ(x, y, r * .15, a);
  if (hit > 0) { const ax = lerp(x + 320, x + 8, easeIn(hit)), ay = lerp(y - 200, y - 5, easeIn(hit)); line([[ax, ay], [ax + 120, ay - 75]], 5, a); line([[ax + 110, ay - 69], [ax + 130, ay - 95]], 4, a); line([[ax + 110, ay - 69], [ax + 140, ay - 60]], 4, a); }
}

// 1 · everyone wants fame, nobody wants to work unknown
scene(-0.4, 4.1, tv => {
  const k = eo(tv, 0.0, .5), lost = eo(tv, 2.04, .6);
  for (let i = 0; i < 7; i++) {
    const x = 160 + i * 127, sk = bo(tv, 0.58 + i * .06, .4);
    person(x, 820, 110, k * (1 - .6 * lost));
    star(x, 650 - 6 * Math.sin(tv * 3 + i), 26 * sk, (1 - .7 * lost) * sk, 16);
  }
  // the one who works in the dark
  const dk = eo(tv, 2.36, .5);
  person(CX - 50, 1280, 120, dk * .8);
  line([[CX - 10, 1200], [CX + 150, 1200]], 6, dk * .8); line([[CX + 130, 1200], [CX + 130, 1285]], 5, dk * .8);
  ctx.save(); ctx.translate(CX + 50, 1200); ctx.rotate(-.35); fillRR(0, -56, 74, 52, 5, dk * .8); ctx.restore();
  label('UNBEKANNT', CX, 1340, dk, 22);
});
cap(0.0, 1.9, 'ALLE WOLLEN BERÜHMT SEIN.');
cap(1.9, 4.1, 'NIEMAND WILL UNBEKANNT ARBEITEN.');
for (let i = 0; i < 7; i++) cue(0.58 + i * .06, 'tick', 1.2);
cue(2.04, 'whoosh2', .4);

// 2 · we only see the stage, the spotlight, millions of views, applause
scene(4.1, 9.9, tv => {
  const sk = eo(tv, 4.88, .5), lk = eo(tv, 5.86, .3);
  stage(1100, 700, sk);
  if (lk > 0) spotlight(CX, 420, 1100, 230, lk);
  person(CX, 1100, 190, sk, 20 + 40 * lk);
  const v = Math.round(easeOut(seg(tv, 7.04, 8.4)) * 1000000);
  if (tv > 6.9) { bigNum(v.toLocaleString('de-DE'), CX, 330, 72, eo(tv, 6.9), v >= 1000000 ? 30 : 0); label('AUFRUFE', CX, 400, eo(tv, 7.48), 22); }
  const ak = eo(tv, 8.74, .3);
  if (ak > 0) { hands(200, 1350, 60, ak, .5 + .5 * Math.sin(tv * 22)); hands(880, 1350, 60, ak, .5 + .5 * Math.sin(tv * 22 + 1)); }
});
cap(4.1, 6.8, 'WIR SEHEN NUR DIE BÜHNE.|DAS RAMPENLICHT.');
cue(5.86, 'thud', 1.2); cue(7.04, 'rise', 1.2); cue(8.74, 'clap', 1.4);

// 3 · what we don't see: the years before (iceberg: the camera sinks below the stage)
scene(9.9, 17.3, tv => {
  const cam = ease(seg(tv, 10.0, 11.8)) * 790;
  withT(0, -cam, 1, 0, () => {
    stage(900, 520, .6); person(CX, 900, 120, .6);
    const wl = 1080;
    for (let i = 0; i < 2; i++) line([[60, wl + i * 10], [W - 60, wl + i * 10]], 2, .3);
    // below the waterline: the big mass of years
    const mk = eo(tv, 11.3, .6);
    const mass = [[CX - 140, wl], [CX - 380, wl + 300], [CX - 420, wl + 700], [CX - 200, wl + 1020], [CX + 220, wl + 1000], [CX + 430, wl + 640], [CX + 330, wl + 250], [CX + 150, wl]];
    line(partial([...mass, mass[0]], mk), 4, .7);
    label('DIE JAHRE DAVOR', CX, wl + 120, eo(tv, 11.46), 30);
    // contents, appearing with the words
    const v = eo(tv, 12.88, .4);
    for (let i = 0; i < 4; i++) videoTile(CX - 240 + i * 160, wl + 300, 120, v * .9, 0);
    if (v > 0) label('KEINER GEKLICKT', CX, wl + 400, v, 18);
    const c = eo(tv, 15.0, .4);
    for (let i = 0; i < 6; i++) chair(CX - 250 + i * 100, wl + 600, 55, c * .8);
    if (c > 0) label('LEERE RÄUME', CX, wl + 650, c, 18);
    const e = eo(tv, 16.26, .4);
    for (let i = 0; i < 3; i++) envelope(CX - 170 + i * 170, wl + 830, 60, e, seg(tv, 16.4 + i * .12, 16.8 + i * .12));
  });
});
cap(9.9, 11.25, 'WAS WIR NICHT SEHEN:');
cue(10.0, 'whoosh2', .8); cue(12.88, 'pop2'); cue(15.0, 'pop2'); for (let i = 0; i < 3; i++) cue(16.4 + i * .12, 'scratch', .6);

// 4 · the evenings alone while everyone else celebrated
scene(17.3, 22.55, tv => {
  const k = eo(tv, 17.34, .5);
  moon(850, 430, 70, k);
  // window with the worker inside
  strokeRR(CX - 260, 640, 520, 520, 16, 5, k); line([[CX, 640], [CX, 1160]], 3, .4 * k); line([[CX - 260, 900], [CX + 260, 900]], 3, .4 * k);
  const g = ctx.createRadialGradient(CX, 1000, 10, CX, 1000, 300); g.addColorStop(0, `rgba(255,255,255,${.2 * k * SA})`); g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g; ctx.fillRect(CX - 255, 645, 510, 510);
  person(CX - 60, 1150, 150, k, 16);
  line([[CX - 10, 1050], [CX + 180, 1050]], 6, k);
  ctx.save(); ctx.translate(CX + 80, 1050); ctx.rotate(-.35); fillRR(0, -60, 80, 56, 5, k); ctx.restore();
  // far away: the party
  const pk = eo(tv, 20.12, .5);
  for (let i = 0; i < 3; i++) firework(180 + i * 360, 420 + (i % 2) * 60, 60, (tv - 20.3 - i * .35) % 1.6, .5 * pk, i);
  crowd(CX, 1420, 7, 110, 70, .3 * pk, 20.12, tv);
});
cap(17.3, 20.0, 'DIE ABENDE, AN DENEN DU|ALLEIN WEITERGEMACHT HAST,');
cap(20.0, 22.55, 'WÄHREND ALLE ANDEREN|GEFEIERT HABEN.');
cue(17.34, 'pop2', .6); cue(20.3, 'crackle'); cue(20.65, 'crackle'); cue(21.0, 'crackle');

// 5 · every overnight success took years
scene(22.55, 26.1, tv => {
  const k = eo(tv, 22.64, .4);
  moon(CX, 600, 110 * k, k);
  headline('ERFOLG ÜBER NACHT', CX, 860, 64, eo(tv, 22.88, .35), 1 - .6 * eo(tv, 24.4));
  strike(CX - 390, CX + 390, 860, 1, easeOut(seg(tv, 24.0, 24.4)));
  const y = Math.round(lerp(1, 10, easeOut(seg(tv, 24.3, 25.6))));
  const jk = eo(tv, 24.3, .3);
  if (jk > 0) { bigNum(String(y), CX, 1120, 200, jk, 30); headline('JAHRE.', CX, 1290, 80, eo(tv, 24.52, .35)); }
});
cue(24.0, 'scratch'); for (let i = 0; i < 9; i++) cue(24.3 + 1.3 * (1 - Math.pow(1 - (i + 1) / 9, 1 / 3)), 'tick', 1); cue(24.52, 'thud');

// 6 · fame is a side effect of being too good to ignore
scene(26.1, 32.1, tv => {
  headline('RUHM IST EIN', CX, 370, 56, eo(tv, 26.2, .35));
  headline('NEBENEFFEKT.', CX, 460, 88, eo(tv, 27.06, .35));
  // skill meter rises; when it tops out, the light switches on by itself
  const bx = 250, y0 = 1350, y1 = 680, f = easeOut(seg(tv, 28.2, 30.9));
  const mk = eo(tv, 28.0, .4);
  strokeRR(bx - 40, y1, 80, y0 - y1, 40, 4, mk);
  glowOn(16, mk); fillRR(bx - 30, lerp(y0 - 10, y1 + 10, f), 60, Math.max(0, (y0 - y1 - 20) * f), 30, mk); glowOff();
  label('KÖNNEN', bx, y0 + 50, mk, 22);
  const lk = eo(tv, 30.88, .25);
  if (lk > 0) spotlight(700, 640, 1300, 200, lk);
  person(700, 1300, 170, mk * (.4 + .6 * lk), 50 * lk);
  if (lk > 0) star(700, 560, 40 * bo(tv, 30.9, .5), 1, 40);
});
cap(28.1, 32.1, 'ER KOMMT, WENN DU SO GUT WIRST, DASS|MAN DICH NICHT MEHR IGNORIEREN KANN.');
cue(26.2, 'pop2'); cue(27.06, 'pop'); cue(28.2, 'rise', 2); cue(30.88, 'thud', 1.3); cue(30.9, 'shimmer', .6);

// 7 · stop chasing attention – chase skill
scene(32.1, 35.85, tv => {
  const a = eo(tv, 32.2, .4), x1 = seg(tv, 33.9, 34.3);
  eye(CX, 640, 120, a * (1 - .5 * x1), x1);
  label('AUFMERKSAMKEIT', CX, 790, a * (1 - .5 * x1), 24);
  const b = eo(tv, 34.82, .4);
  target(CX, 1130, 160, b, seg(tv, 35.0, 35.4));
  headline('JAG KÖNNEN.', CX, 1400, 80, eo(tv, 35.18, .35));
});
cap(32.1, 34.7, 'HÖR AUF,|AUFMERKSAMKEIT ZU JAGEN.');
cue(33.9, 'scratch'); cue(35.38, 'thud', 1.2); cue(35.18, 'pop');

// 8 · make the 100th video, even if the first had 12 views
scene(35.85, 39.9, tv => {
  const n = Math.floor(easeOut(seg(tv, 36.0, 37.4)) * 100);
  for (let i = 0; i < 100; i++) {
    const r = Math.floor(i / 10), c = i % 10, x = CX - 405 + c * 90, y = 480 + r * 74;
    if (i < n) videoTile(x, y, 70, i === 0 ? 1 : i === 99 ? 1 : .45);
  }
  if (n >= 99) { const k = bo(tv, 37.4, .4); withT(CX + 405, 480 + 9 * 74, 1 + .3 * k, 0, () => { glowOn(30, 1); strokeRR(-35, -22, 70, 44, 8, 4, 1); glowOff(); }); }
  const tk = eo(tv, 38.40, .4);
  if (tk > 0) { withT(CX - 405, 480, 1, 0, () => { glowOn(20, tk); strokeRR(-38, -25, 76, 50, 10, 4, tk); glowOff(); }); label('12 AUFRUFE', CX - 300, 420, tk, 18); }
  bigNum(`#${Math.max(1, n)}`, CX, 1340, 120, eo(tv, 36.0), n >= 100 ? 30 : 0);
});
cap(35.85, 39.9, 'MACH DAS HUNDERTSTE VIDEO, AUCH WENN|DAS ERSTE NUR ZWÖLF AUFRUFE HATTE.');
for (let i = 0; i < 20; i++) cue(36.0 + 1.4 * (1 - Math.pow(1 - (i + 1) / 20, 1 / 3)), 'tick', .7); cue(37.4, 'pop'); cue(38.4, 'pop2');

// 9 · play for five as if it were five thousand
scene(39.9, 42.9, tv => {
  const m = eo(tv, 41.8, .9);
  stage(560, 420, 1); person(CX, 560, 120, 1, 30 + 30 * m);
  for (let i = 0; i < 5; i++) person(CX - 240 + i * 120, 1000, 90, eo(tv, 40.46 + i * .05, .3));
  // the crowd fills up around them
  for (let i = 0; i < 260; i++) {
    const r = Math.floor(i / 26), c = i % 26, x = 70 + c * 37 + (r % 2) * 18, y = 860 + r * 58;
    const show = m * clamp((m * 260 - i * .9) / 20);
    if (show > 0 && !(y > 900 && y < 1020 && Math.abs(x - CX) < 330)) circ(x, y, 9, .35 * show);
  }
  headline('5', CX, 1370, 120, eo(tv, 40.46, .35), 1 - clamp(m * 4));
  headline('5.000', CX, 1370, 120, clamp((m - .25) / .75), 1, { glow: 30 });
});
cap(39.9, 42.9, 'SPIEL VOR FÜNF LEUTEN,|ALS WÄREN ES FÜNFTAUSEND.');
cue(40.46, 'pop2'); cue(41.8, 'clap', 1.2); cue(41.8, 'rise', .8);

// 10 · practise when nobody's watching
scene(42.9, 46.85, tv => {
  const k = eo(tv, 42.98, .4);
  person(CX - 120, 1200, 160, k, 18);
  dumbbell(CX + 60, 1080 - 60 * Math.abs(Math.sin(tv * 3)), 130, k, -.3);
  eye(CX, 640, 80, eo(tv, 43.54, .4), seg(tv, 43.9, 44.3));
  const f = easeOut(seg(tv, 44.8, 46.2));
  strokeRR(CX - 300, 1300, 600, 34, 17, 3, .5 * k); glowOn(14, k); fillRR(CX - 296, 1304, Math.max(26, 592 * f), 26, 13, k); glowOff();
  headline('BESSER.', CX, 420, 96, eo(tv, 46.06, .35));
});
cap(42.9, 46.0, 'ÜBE, WENN KEINER ZUSCHAUT …|DENN GENAU DANN WIRST DU BESSER.');
cue(43.9, 'scratch'); cue(46.06, 'pop');

// 11 · the applause isn't for the moment – it's for the years before
scene(46.85, 52.1, tv => {
  const ak = eo(tv, 47.4, .3);
  hands(CX, 520, 90, ak * (1 - .5 * eo(tv, 49.4)), .5 + .5 * Math.sin(tv * 22));
  label('APPLAUS', CX, 640, ak, 24);
  const mk = eo(tv, 49.38, .4), mx = seg(tv, 50.0, 50.4);
  chip(CX, 860, 'DER MOMENT', mk, 1 - .5 * mx, 0, 420, 100); strike(CX - 230, CX + 230, 860, 1, mx);
  // the years before light up one by one
  const yk = eo(tv, 50.86, .4);
  for (let i = 0; i < 10; i++) { const on = seg(tv, 51.0 + i * .1, 51.2 + i * .1); const x = CX - 405 + i * 90; strokeRR(x - 34, 1120, 68, 68, 10, 3, yk * .5); if (on > 0) { glowOn(14, on); fillRR(x - 26, 1128, 52, 52, 8, on); glowOff(); } }
  headline('DEN JAHREN DAVOR.', CX, 1310, 64, eo(tv, 51.36, .35));
});
cap(46.85, 49.3, 'UND WENN DER APPLAUS KOMMT,|VERGISS NIE:');
cue(47.4, 'clap', 1.2); cue(50.0, 'scratch'); for (let i = 0; i < 10; i++) cue(51.0 + i * .1, 'tick', 1);

// 12 · when the light finally falls on you – be ready. Become impossible to overlook.
scene(52.1, 70, tv => {
  const lk = eo(tv, 54.22, .25);
  stage(1150, 640, 1);
  if (lk > 0) spotlight(CX, 520, 1150, 240, lk);
  person(CX, 1150, 200, .45 + .55 * lk, 60 * lk);
  if (tv > 54.22) { const r = seg(tv, 54.22, 55.3); circ(CX, 1000, 120 + r * 300, (1 - r) * .5, false, 3); }
  headline('BEREIT.', CX, 380, 96, eo(tv, 55.36, .35), 1 - eo(tv, 56.3, .3));
  headline('WERDE', CX, 330, 80, eo(tv, 56.54, .35));
  headline('UNÜBERSEHBAR.', CX, 440, 96, eo(tv, 56.88, .35), 1, { glow: 40 });
});
cap(52.1, 54.9, 'DENN WENN DAS LICHT IRGENDWANN|AUF DICH FÄLLT …');
cue(54.22, 'thud', 1.4); cue(54.25, 'boom', .7); cue(55.36, 'pop'); cue(56.88, 'shimmer', .9); cue(56.88, 'pop');
