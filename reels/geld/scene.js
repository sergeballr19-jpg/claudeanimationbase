// GELD – „Freiheit beginnt mit dem ersten Euro, den du nicht ausgibst.“  Times are voice time.
const fmt = v => Math.round(v).toLocaleString('de-DE');
function fallingCoin(x0, y0, x1, y1, t, t0, dur, r = 34, a = 1) {
  const k = seg(t, t0, t0 + dur); if (k <= 0 || k >= 1) return;
  const e = easeIn(k); coin(lerp(x0, x1, k), lerp(y0, y1, e), r, a * (1 - seg(k, .85, 1)));
}

// 1 · rich by what you keep, not what you earn
scene(-0.4, 5.7, tv => {
  // left: earnings counter racing up, right: the jar that keeps
  const v = easeOut(seg(tv, 0.3, 2.6)) * 48000;
  const ek = eo(tv, 0.2), kk = eo(tv, 2.86, .5);
  label('VERDIENT', CX, 400, ek * (1 - .5 * kk), 24);
  bigNum(`${fmt(v)} €`, CX, 490, 96, ek * (1 - .55 * kk), kk > .5 ? 0 : 26);
  for (let i = 0; i < 9; i++) fallingCoin(CX - 260 + 65 * i, 560, CX - 300 + 75 * i + (i % 2 ? 140 : -140), 1500, tv, .4 + i * .22, 1.1, 26, .5 * ek);
  jar(CX, 1250, 300, 380, .18 * eo(tv, 4.3, .6), eo(tv, 2.9));
  label('BEHALTEN', CX, 1300, kk, 24);
  fallingCoin(CX, 620, CX, 1150, tv, 3.6, .7, 34);
  if (tv > 4.3) { const r = seg(tv, 4.3, 5.3); circ(CX, 1080, 150 + r * 160, (1 - r) * .6, false, 3); }
});
cap(0.0, 2.8, 'REICH WIRST DU NICHT|DURCH DAS, WAS DU VERDIENST.');
cap(2.8, 5.7, 'SONDERN DURCH DAS,|WAS DU BEHÄLTST.');
for (let i = 0; i < 9; i++) cue(.4 + i * .22 + 1.0, 'coin', .5);
cue(4.3, 'coin', 1.4); cue(4.3, 'shimmer', .5);

// 2 · most earn more every year and still have nothing left
scene(5.7, 10.3, tv => {
  const x0 = 170, x1 = 910, y0 = 1180, y1 = 520;
  const ak = eo(tv, 5.75, .5);
  line([[x0, y1 - 40], [x0, y0], [x1 + 30, y0]], 3, .5 * ak);
  for (let i = 0; i < 6; i++) label(`${2020 + i}`, x0 + 60 + i * 140, y0 + 40, .45 * ak, 16);
  const inc = []; for (let i = 0; i <= 40; i++) { const k = i / 40; inc.push([lerp(x0, x1, k), lerp(y0 - 140, y1, k) + Math.sin(k * 12) * 10]); }
  glowOn(14, 1); line(partial(inc, easeOut(seg(tv, 6.0, 7.6))), 6, 1); glowOff();
  if (tv > 7.0) label('EINKOMMEN', x1 - 60, y1 - 50, eo(tv, 7.0), 22);
  const sav = []; for (let i = 0; i <= 40; i++) { const k = i / 40; sav.push([lerp(x0, x1, k), y0 - 18 - Math.sin(k * 20) * 4]); }
  line(partial(sav, easeOut(seg(tv, 8.2, 9.2))), 5, .8);
  if (tv > 9.0) { label('ÜBRIG: 0 €', x1 - 80, y0 - 70, eo(tv, 9.16), 22); }
});
cap(5.7, 10.3, 'DIE MEISTEN VERDIENEN JEDES JAHR MEHR …|UND HABEN TROTZDEM NICHTS ÜBRIG.');
cue(9.16, 'thud');

// 3 · more salary, bigger car, pricier phone
scene(10.3, 14.2, tv => {
  const items = [[10.43, 'MEHR GEHALT', a => coinStack(0, 50, 5, 70, a), .8], [11.33, 'GRÖSSERES AUTO', a => car(0, 10, 120, a), 1.0], [12.59, 'TEURERES HANDY', a => phone(0, 0, 160, a, 3), 1.2]];
  items.forEach(([t0, s, ic, sc], i) => {
    const k = bo(tv, t0, .45), y = 470 + i * 340;
    const dim = tv > (items[i + 1] ? items[i + 1][0] : 99) ? .45 : 1;
    if (k > 0) withT(CX - 160, y, k * sc, 0, () => ic(dim));
    if (k > 0) txt(s, CX + 40, y, 32, { w: 900, sp: .16, a: k * dim, align: 'left', glow: dim > .9 ? 14 : 0 });
  });
});
[10.43, 11.33, 12.59].forEach(t => cue(t, 'pop'));

// 4 · money comes in … and goes out just as fast
scene(14.2, 18.3, tv => {
  const bx = CX, by = 830;
  const k = eo(tv, 14.25, .4);
  strokeRR(bx - 170, by - 120, 340, 240, 30, 5, k); label('KONTO', bx, by + 165, k, 24);
  const inK = seg(tv, 14.83, 18.3), outK = seg(tv, 16.5, 18.3);
  for (let i = 0; i < 10; i++) {
    const p = frac(tv * .9 + i / 10);
    if (tv > 14.83 + i * .1) { const x = lerp(-60, bx - 40, p), y = by - Math.sin(p * Math.PI) * 220; coin(x, y, 30, .9 * clamp(inK * 4) * (1 - seg(p, .85, 1))); }
    if (tv > 16.0 + i * .1) { const x = lerp(bx + 40, W + 60, p), y = by - Math.sin(p * Math.PI) * 220; coin(x, y, 30, .9 * clamp(outK * 4) * (1 - seg(p, .9, 1)) * seg(p, 0, .1)); }
  }
  headline('REIN.', 260, 1200, 64, eo(tv, 14.83, .35));
  headline('RAUS.', 820, 1200, 64, eo(tv, 16.99, .35));
});
cap(14.2, 18.3, 'DAS GELD KOMMT REIN …|UND GEHT GENAUSO SCHNELL WIEDER RAUS.');
for (let i = 0; i < 12; i++) cue(15.0 + i * .28, 'coin', .35);
cue(14.83, 'whoosh2', .6); cue(16.99, 'whoosh2', .6);

// 5 · "what can I afford?" vs "what works for me?"
scene(18.3, 26.3, tv => {
  headline('WER VERMÖGEN AUFBAUT,', CX, 380, 50, eo(tv, 18.42, .35));
  headline('DENKT ANDERS.', CX, 460, 78, eo(tv, 19.92, .35));
  const q1 = eo(tv, 21.28, .4), x1 = easeOut(seg(tv, 23.2, 23.6));
  if (q1 > 0) withT(CX, 700, 1, 0, () => { strokeRR(-440, -70, 880, 140, 24, 3, q1 * (1 - .6 * x1)); txt('WAS KANN ICH MIR LEISTEN?', 0, 2, 30, { w: 800, sp: .14, a: q1 * (1 - .6 * x1) }); });
  strike(CX - 420, CX + 420, 700, 1, x1, 6);
  const q2 = eo(tv, 24.16, .4);
  if (q2 > 0) withT(CX, 880, 1, 0, () => { glowOn(30, q2); fillRR(-440, -70, 880, 140, 24, q2, `rgba(245,245,245,${clamp(q2 * SA)})`); glowOff(); txt('WAS ARBEITET FÜR MICH?', 0, 2, 32, { w: 900, sp: .14, color: `rgba(10,10,10,${clamp(q2 * SA)})` }); });
  // the machine that makes money
  const gk = eo(tv, 24.6, .5);
  if (gk > 0) { gear(CX - 70, 1180, 90, gk, tv * 1.4); gear(CX + 70, 1240, 60, gk, -tv * 2.1 + .3); for (let i = 0; i < 3; i++) { const p = frac(tv * .8 + i / 3); coin(CX + 200 + p * 40, 1160 + p * 220, 26, gk * (1 - p)); } }
});
cue(18.42, 'pop2'); cue(19.92, 'pop'); cue(21.28, 'pop2'); cue(23.2, 'scratch'); cue(24.16, 'pop'); cue(25.26, 'coin', .8);

// 6 · 100 € a month … compound interest
scene(26.3, 36.6, tv => {
  const x0 = 150, x1 = 930, y0 = 1250, top = 560;
  const ak = eo(tv, 26.41, .4);
  withT(CX, 410, 1, 0, () => { coin(-210, 0, 44, ak, 20); txt('100 € / MONAT', 40, 2, 44, { w: 900, sp: .1, a: ak }); });
  line([[x0, top - 30], [x0, y0], [x1 + 20, y0]], 3, .5 * ak);
  const P = []; for (let i = 0; i <= 80; i++) { const k = i / 80; P.push([lerp(x0, x1, k), y0 - (y0 - top) * (Math.pow(1.045, k * 60) - 1) / (Math.pow(1.045, 60) - 1) - k * 60]); }
  const draw = easeIn(seg(tv, 29.11, 34.0)) * .55 + .45 * easeOut(seg(tv, 31.0, 34.6)) * seg(tv, 29.11, 34.0);
  const dk = clamp(seg(tv, 29.11, 34.6));
  glowOn(18, 1); line(partial(P, dk), 6, 1); glowOff();
  // bars: what you paid in (flat-ish) under the curve
  for (let i = 0; i < 12; i++) { const k = (i + .5) / 12; if (k > dk) break; const x = lerp(x0, x1, k), h = (y0 - top) * .25 * k; fillRR(x - 18, y0 - h, 36, h, 4, .22); }
  for (let i = 0; i < 6; i++) label(`${(i + 1) * 5} J.`, x0 + (i + 1) * 130, y0 + 38, .45 * ak, 16);
  headline('ZINSESZINS', CX, 520, 70, eo(tv, 31.95, .35) * (1 - eo(tv, 33.9, .3)));
  const ek = eo(tv, 33.99, .5);
  if (ek > 0) { const [ex, ey] = P[80]; circ(ex, ey, 18, ek); if (tv > 33.99) { const r = seg(tv, 33.99, 35.0); circ(ex, ey, 18 + r * 120, (1 - r) * .7, false, 3); } }
  headline('VERÄNDERT DEIN LEBEN.', CX, 520, 54, eo(tv, 34.6, .35));
});
cap(26.3, 29.0, 'KLINGT NACH WENIG.');
cap(29.0, 33.9, 'ABER MONAT FÜR MONAT,|JAHR FÜR JAHR …');
cue(26.41, 'coin'); cue(29.11, 'rise', 1.5); cue(31.95, 'pop2'); cue(33.99, 'chime', .8); cue(33.99, 'boom', .6);

// 7 · best time was 10 years ago, second best is today
scene(36.6, 42.6, tv => {
  const y = 860, k = eo(tv, 36.7, .6);
  line([[120, y], [lerp(120, 960, k), y]], 4, .5);
  for (let i = 0; i <= 10; i++) line([[160 + i * 76, y - 14], [160 + i * 76, y + 14]], 3, .5 * k);
  const a1 = bo(tv, 38.45, .45), dim1 = 1 - .55 * eo(tv, 40.18);
  if (a1 > 0) { withT(160, y, a1, 0, () => { circ(0, 0, 22, dim1); }); label('VOR 10 JAHREN', 220, y + 70, a1 * dim1, 22); label('DER BESTE ZEITPUNKT', 220, y - 80, a1 * dim1, 18); }
  const a2 = bo(tv, 41.44, .45);
  if (a2 > 0) { withT(920, y, a2, 0, () => { glowOn(40, 1); circ(0, 0, 30, 1); glowOff(); }); if (tv > 41.44) { const r = seg(tv, 41.44, 42.4); circ(920, y, 30 + r * 140, (1 - r) * .7, false, 3); } }
  headline('HEUTE.', 820, 1060, 96, eo(tv, 41.44, .35));
  label('DER ZWEITBESTE', 820, y - 80, eo(tv, 40.28), 18);
});
cap(36.6, 42.6, 'DER BESTE ZEITPUNKT ANZUFANGEN|WAR VOR ZEHN JAHREN.');
cue(38.45, 'pop2'); cue(41.44, 'pop'); cue(41.44, 'boom', .5);

// 8 · pay yourself first
scene(42.6, 49.75, tv => {
  headline('ZAHL DICH ZUERST', CX, 360, 70, eo(tv, 42.74, .35));
  headline('SELBST.', CX, 460, 96, eo(tv, 43.76, .35));
  const q = [[43.76, 'DU', 1], [45.14, 'MIETE', 0], [46.36, 'EINKAUF', 0], [48.14, 'LUST', 0]];
  q.forEach(([t0, s, me], i) => {
    const k = bo(tv, t0, .45), y = 700 + i * 170;
    txt(`${i + 1}.`, 240, y, 34, { w: 900, sp: 0, a: k * (me ? 1 : .5) });
    chip(CX + 40, y, s, k, me ? 1 : .55, me, 520, 120);
    if (me && k > 0) coin(CX + 340, y, 34, k, 20);
  });
});
[43.76].forEach(t => cue(t, 'coin', 1.2)); [45.14, 46.36, 48.14].forEach(t => cue(t, 'pop2'));

// 9 · money isn't happiness – but freedom
scene(49.75, 54.35, tv => {
  const k1 = eo(tv, 49.89, .4), k2 = eo(tv, 51.59, .4);
  withT(CX, 600, 1, 0, () => {
    txt('GELD', -230, 0, 64, { w: 900, sp: .12, a: k1 * (1 - .5 * k2) });
    txt('≠', 0, 0, 80, { w: 900, sp: 0, a: k1 * (1 - .5 * k2) });
    heart(220, 0, 60 * eo(tv, 50.73, .4), 1 - .5 * k2);
    txt('GLÜCK', 220, 100, 22, { w: 700, sp: .3, a: eo(tv, 50.73) * (1 - .5 * k2) });
  });
  withT(CX, 1000, 1, 0, () => {
    txt('GELD', -230, 0, 64, { w: 900, sp: .12, a: k2 });
    txt('=', 0, 0, 80, { w: 900, sp: 0, a: k2 });
    // cage opens, bird flies out
    const ok = eo(tv, 52.61, .6);
    const ca = k2 * (1 - .7 * ok);
    for (let i = 0; i < 5; i++) line([[160 + i * 30, -70], [160 + i * 30, 70]], 3, ca);
    strokePath(() => ctx.arc(220, -70, 60, Math.PI, 0), ca, 3); line([[150, 70], [290, 70]], 4, ca);
    const bx = 220 + ok * 160, by = -ok * 220;
    bird(bx, by, 34, k2, tv * 12);
    txt('FREIHEIT', 220, 130, 26, { w: 800, sp: .3, a: eo(tv, 52.61), glow: 16 });
  });
});
cue(49.89, 'pop2'); cue(50.73, 'pop2'); cue(51.59, 'pop2'); cue(52.61, 'whoosh2', .7); cue(52.61, 'shimmer', .6);

// 10 · the first euro you don't spend (rhymes with the jar of the opening)
scene(54.35, 70, tv => {
  jar(CX, 1250, 300, 380, .18 + .1 * eo(tv, 57.4, .6), 1);
  fallingCoin(CX, 520, CX, 1150, tv, 56.6, .8, 40);
  const ck = eo(tv, 55.97, .4) * (1 - seg(tv, 56.55, 56.65));
  if (ck > 0) coin(CX, 520, 40 * ck, ck, 30);
  if (tv > 57.4) { const r = seg(tv, 57.4, 58.6); circ(CX, 1080, 150 + r * 200, (1 - r) * .6, false, 3); }
  headline('FREIHEIT BEGINNT', CX, 360, 62, eo(tv, 54.47, .35));
  headline('MIT DEM ERSTEN EURO,', CX, 460, 50, eo(tv, 55.39, .35));
  headline('DEN DU NICHT AUSGIBST.', CX, 560, 50, eo(tv, 56.91, .35), 1, { glow: 30 });
});
cue(55.97, 'pop2'); cue(57.4, 'coin', 1.5); cue(57.4, 'boom', .7); cue(57.5, 'shimmer', .7);
