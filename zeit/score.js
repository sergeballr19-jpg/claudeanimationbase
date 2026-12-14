// score.js: music + sound design, synthesized with Web Audio, deterministic. Every cue reads the same
// word times (T) and heart schedule as the picture, so sound and image line up by construction.
'use strict';
window.SCORE = function (ac) {
  const SR = ac.sampleRate; let seed = 4242; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const nb = ac.createBuffer(2, SR * 3, SR); for (let ch = 0; ch < 2; ch++) { const d = nb.getChannelData(ch); for (let i = 0; i < d.length; i++) d[i] = rnd() * 2 - 1; }
  const master = ac.createGain(); master.gain.value = .9;
  const comp = ac.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 3; comp.attack.value = .01; comp.release.value = .25;
  master.connect(comp); comp.connect(ac.destination);
  master.gain.setValueAtTime(.9, 72.2); master.gain.linearRampToValueAtTime(0, 73);
  // reverb
  const rev = ac.createConvolver(); { const L = SR * 3.4, ir = ac.createBuffer(2, L, SR); for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < L; i++) d[i] = (rnd() * 2 - 1) * Math.pow(1 - i / L, 3.2); } rev.buffer = ir; }
  const revOut = ac.createGain(); revOut.gain.value = .55; rev.connect(revOut); revOut.connect(master);
  const bus = (g, send) => { const x = ac.createGain(); x.gain.value = g; x.connect(master); if (send) { const s = ac.createGain(); s.gain.value = send; x.connect(s); s.connect(rev); } return x; };
  const music = bus(.6, .45), sfx = bus(.85, .18), wet = bus(.5, 1.2);
  
  // music bed automation: ducks for the silent beats of the story
  const bed = music.gain;
  const duck = (t0, t1, lvl, a = .3, r = .5) => { bed.setValueAtTime(.6, t0 - a); bed.linearRampToValueAtTime(lvl, t0); bed.setValueAtTime(lvl, t1); bed.linearRampToValueAtTime(.6, t1 + r); };

  // ---------- generators ----------
  function gainEnv(t0, peak, a, d, dest, curve = 'exp') {
    const g = ac.createGain(); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(peak, t0 + a);
    if (curve === 'exp') g.gain.setTargetAtTime(0, t0 + a, d / 4); else g.gain.linearRampToValueAtTime(0, t0 + a + d);
    g.connect(dest); return g;
  }
  function osc(type, f, t0, t1, dest, detune = 0) { const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t0); o.detune.value = detune; o.connect(dest); o.start(t0); o.stop(t1); return o; }
  function noise(t0, t1, dest) { const s = ac.createBufferSource(); s.buffer = nb; s.loop = true; s.connect(dest); s.start(t0, rnd() * 2); s.stop(t1); return s; }
  function filt(type, f, q, dest) { const b = ac.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; if (dest) b.connect(dest); return b; }
  function pan(p, dest) { const s = ac.createStereoPanner(); s.pan.value = p; s.connect(dest); return s; }
  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);

  function pad(t0, t1, notes, v, cut = 900, dest = music) {
    const lp = filt('lowpass', cut, .7, dest); lp.frequency.setValueAtTime(cut * .7, t0); lp.frequency.linearRampToValueAtTime(cut * 1.3, t1);
    const g = ac.createGain(); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(v, t0 + Math.min(1.2, (t1 - t0) * .4)); g.gain.setValueAtTime(v, Math.max(t0 + .1, t1 - .6)); g.gain.linearRampToValueAtTime(0, t1 + .9); g.connect(lp);
    for (const m of notes) { osc('sawtooth', mtof(m), t0, t1 + 1, g, -8); osc('sawtooth', mtof(m), t0, t1 + 1, g, 8); osc('sine', mtof(m - 12), t0, t1 + 1, g); }
  }
  function pluck(t, m, v, dest = music, p = 0) { const g = gainEnv(t, v, .004, .55, filt('lowpass', 2600, .5, pan(p, dest))); osc('triangle', mtof(m), t, t + .9, g); osc('sine', mtof(m + 12), t, t + .5, gainEnv(t, v * .25, .004, .3, dest)); }
  function bell(t, m, v, dest = wet) { const f = mtof(m); osc('sine', f, t, t + 3, gainEnv(t, v, .005, 2.4, dest)); osc('sine', f * 2.01, t, t + 2, gainEnv(t, v * .35, .005, 1.2, dest)); osc('sine', f * 3.98, t, t + 1, gainEnv(t, v * .12, .005, .6, dest)); }
  function bass(t, d, m, v) { const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .02); g.gain.setTargetAtTime(v * .6, t + .05, .2); g.gain.setTargetAtTime(0, t + d - .05, .05); const lp = filt('lowpass', 420, .8, music); g.connect(lp); osc('sine', mtof(m), t, t + d + .3, g); osc('triangle', mtof(m), t, t + d + .3, g); }
  function thump(t, v, f0 = 110, f1 = 40, d = .35, dest = sfx) { const g = gainEnv(t, v, .003, d, dest); const o = osc('sine', f0, t, t + d + .4, g); o.frequency.exponentialRampToValueAtTime(f1, t + d * .6); }
  function hat(t, v, dest = music) { noise(t, t + .08, gainEnv(t, v, .001, .05, filt('highpass', 7500, .7, dest))); }
  function click(t, v, f = 2600) { noise(t, t + .04, gainEnv(t, v, .001, .02, filt('bandpass', f, 4, sfx))); osc('sine', f * .7, t, t + .03, gainEnv(t, v * .3, .001, .015, sfx)); }
  function pop(t, v, f = 700, p = 0) { const g = gainEnv(t, v, .003, .12, pan(p, sfx)); const o = osc('sine', f * 1.6, t, t + .2, g); o.frequency.exponentialRampToValueAtTime(f, t + .07); }
  function whoosh(t, d, v, up = true, p0 = -.6, p1 = .6) {
    const bp = filt('bandpass', up ? 300 : 3500, 1.1, null); const pn = ac.createStereoPanner(); bp.disconnect(); bp.connect(pn); pn.connect(sfx);
    bp.frequency.setValueAtTime(up ? 250 : 4000, t); bp.frequency.exponentialRampToValueAtTime(up ? 4200 : 300, t + d);
    pn.pan.setValueAtTime(p0, t); pn.pan.linearRampToValueAtTime(p1, t + d);
    const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + d * .6); g.gain.linearRampToValueAtTime(0, t + d); g.connect(bp); noise(t, t + d + .05, g);
  }
  function riser(t0, t1, v) { const hp = filt('highpass', 200, .7, sfx); hp.frequency.setValueAtTime(200, t0); hp.frequency.exponentialRampToValueAtTime(6000, t1);
    const g = ac.createGain(); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(v, t1); g.gain.linearRampToValueAtTime(0, t1 + .03); g.connect(hp); noise(t0, t1 + .05, g);
    const g2 = ac.createGain(); g2.gain.setValueAtTime(0, t0); g2.gain.linearRampToValueAtTime(v * .25, t1); g2.gain.linearRampToValueAtTime(0, t1 + .03); g2.connect(filt('lowpass', 2500, .5, sfx)); const o = osc('sawtooth', 110, t0, t1 + .05, g2); o.frequency.exponentialRampToValueAtTime(880, t1); }
  function boom(t, v) { thump(t, v, 75, 26, 1.4); noise(t, t + 1.2, gainEnv(t, v * .5, .005, 1.0, filt('lowpass', 260, .7, sfx))); noise(t, t + .6, gainEnv(t, v * .25, .002, .5, filt('lowpass', 1800, .5, wet))); }
  function heartbeat(t, v) { thump(t, v, 70, 36, .2); thump(t + .14, v * .65, 62, 34, .18); }
  function cricket(t, v) { for (let i = 0; i < 3; i++) { const t0 = t + i * .075; osc('sine', 4400, t0, t0 + .05, gainEnv(t0, v, .005, .04, pan(-.4, sfx), 'lin')); } }
  function shatter(t, v) { for (let i = 0; i < 14; i++) { const t0 = t + rnd() * .22; noise(t0, t0 + .12, gainEnv(t0, v * (.4 + rnd() * .6), .001, .08, filt('bandpass', 2500 + rnd() * 6000, 6, pan(rnd() * 2 - 1, sfx)))); osc('sine', 2500 + rnd() * 3500, t0, t0 + .5, gainEnv(t0, v * .12, .001, .35, wet)); } }
  function steps(t0, t1, every, fn) { for (let t = t0; t < t1; t += every) fn(t); }
  function scribble(t0, t1, v) { const bp = filt('bandpass', 2300, 1.6, sfx); const g = ac.createGain(); g.gain.setValueAtTime(0, t0); steps(t0, t1, .028, t => g.gain.linearRampToValueAtTime(v * (.2 + rnd() * .8), t)); g.gain.linearRampToValueAtTime(0, t1 + .03); g.connect(bp); noise(t0, t1 + .1, g); }
  function rub(t0, t1, v, n) { const lp = filt('bandpass', 900, .8, sfx); const g = ac.createGain(); g.gain.setValueAtTime(0, t0); steps(t0, t1, .02, t => g.gain.linearRampToValueAtTime(v * Math.pow(Math.abs(Math.sin((t - t0) / (t1 - t0) * Math.PI * n)), .6), t)); g.gain.linearRampToValueAtTime(0, t1 + .05); g.connect(lp); noise(t0, t1 + .1, g); }
  function rustle(t0, t1, v) { const bp = filt('bandpass', 3200, .7, pan(-.5, sfx)); const g = ac.createGain(); g.gain.setValueAtTime(0, t0); steps(t0, t1, .035, t => g.gain.linearRampToValueAtTime(v * (.15 + rnd() * .85) * Math.sin(Math.PI * (t - t0) / (t1 - t0)), t)); g.gain.linearRampToValueAtTime(0, t1); g.connect(bp); noise(t0, t1 + .1, g); }
  function feedback(t0, t1, v) { const g = ac.createGain(); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(v, t1 - .05); g.gain.linearRampToValueAtTime(0, t1); g.connect(sfx);
    const o = osc('sine', 2350, t0, t1, g); const l = ac.createOscillator(); l.frequency.value = 6; const lg = ac.createGain(); lg.gain.value = 18; l.connect(lg); lg.connect(o.frequency); l.start(t0); l.stop(t1); osc('sine', 3525, t0, t1, g).detune.value = 10; }
  function rewindSnd(t0, t1, v) { const g = ac.createGain(); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(v, t0 + .15); g.gain.setValueAtTime(v, t1 - .2); g.gain.linearRampToValueAtTime(0, t1); const lp = filt('lowpass', 2800, 1, sfx); g.connect(lp);
    const o = osc('sawtooth', 120, t0, t1, g); o.frequency.exponentialRampToValueAtTime(1400, t1 - .1); const am = ac.createOscillator(); am.frequency.value = 28; const ag = ac.createGain(); ag.gain.value = v * .8; am.connect(ag); ag.connect(g.gain); am.start(t0); am.stop(t1);
    steps(t0, t1, .09, t => click(t, .12, 1800 + rnd() * 1500)); }
  function glitch(t0, t1, v) { const g = ac.createGain(); g.gain.setValueAtTime(v, t0); g.gain.setValueAtTime(0, t1); g.connect(filt('lowpass', 3500, 1, sfx)); const o = osc('square', 200, t0, t1, g); steps(t0, t1, .025, t => o.frequency.setValueAtTime(100 + rnd() * 1400, t)); }
  function whir(t0, t1, v) { const g = ac.createGain(); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(v, t0 + .3); g.gain.setValueAtTime(v, t1 - .05); g.gain.linearRampToValueAtTime(0, t1); const bp = filt('bandpass', 950, 3, pan(-.5, sfx)); g.connect(bp); noise(t0, t1, g);
    const l = ac.createOscillator(); l.frequency.value = 18; const lg = ac.createGain(); lg.gain.value = v * .7; l.connect(lg); lg.connect(g.gain); l.start(t0); l.stop(t1); }
  function buzz(t, v) { for (let i = 0; i < 2; i++) { const t0 = t + i * .16; osc('square', 150, t0, t0 + .11, gainEnv(t0, v, .005, .1, filt('lowpass', 700, 1, sfx), 'lin')); } }
  function creak(t, d, v) { const g = gainEnv(t, v, .1, d, filt('bandpass', 700, 6, sfx), 'lin'); const o = osc('sawtooth', 70, t, t + d + .2, g); steps(t, t + d, .05, x => o.frequency.setValueAtTime(60 + rnd() * 40 + (x - t) * 30, x)); }
  function shimmer(t, v, root = 77) { [0, 7, 12, 16, 19, 24].forEach((iv, i) => bell(t + i * .06, root + iv, v * (1 - i * .1))); }

  music.gain.value = 0; // this film has no music: only voice and sound design

  // ---------- ambiences & foley ----------
  function amb(t0, t1, v, type, f, q, p = 0, fadeIn = .4, fadeOut = .4) { const g = ac.createGain(); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(v, t0 + fadeIn); g.gain.setValueAtTime(v, t1 - fadeOut); g.gain.linearRampToValueAtTime(0, t1); g.connect(filt(type, f, q, pan(p, sfx))); noise(t0, t1, g); return g; }
  function cicadas(t0, t1, v) { const g = amb(t0, t1, v, 'bandpass', 5200, 4, .3, .8, .5); const l = ac.createOscillator(); l.frequency.value = 34; const lg = ac.createGain(); lg.gain.value = v * .8; l.connect(lg); lg.connect(g.gain); l.start(t0); l.stop(t1); }
  function bird(t, v, p) { for (let i = 0; i < 2 + (rnd() * 3 | 0); i++) { const t0 = t + i * (.09 + rnd() * .05), f = 2600 + rnd() * 1800; const o = osc('sine', f, t0, t0 + .09, gainEnv(t0, v, .005, .07, pan(p, wet), 'lin')); o.frequency.exponentialRampToValueAtTime(f * (1.2 + rnd() * .4), t0 + .07); } }
  function waves(t0, t1, v, p = .3) { const g = ac.createGain(); g.gain.setValueAtTime(0, t0); for (let t = t0; t < t1; t += .05) g.gain.linearRampToValueAtTime(v * (.35 + .65 * Math.pow(Math.sin((t - t0) * .9) * .5 + .5, 2)) * pr(t, t0, t0 + .6) * (1 - pr(t, t1 - .6, t1)), t); g.connect(filt('lowpass', 900, .5, pan(p, sfx))); noise(t0, t1, g); }
  function tick(t, v, hi = 1) { click(t, v, 3200 * hi); osc('sine', 1300 * hi, t, t + .03, gainEnv(t, v * .4, .001, .02, sfx)); }
  function flip(t, v) { const bp = filt('bandpass', 1600, .9, pan(.4, sfx)); const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .03); g.gain.linearRampToValueAtTime(0, t + .14); g.connect(bp); bp.frequency.setValueAtTime(900, t); bp.frequency.linearRampToValueAtTime(3200, t + .12); noise(t, t + .16, g); }
  function shutter(t, v) { click(t, v, 2200); click(t + .055, v * .8, 1500); noise(t, t + .09, gainEnv(t, v * .3, .002, .06, filt('highpass', 3000, .7, sfx))); osc('sine', 3600, t + .1, t + .5, gainEnv(t + .1, v * .06, .01, .3, wet, 'lin')); }
  function splash(t, v) { noise(t, t + 1.4, gainEnv(t, v, .005, 1.1, filt('lowpass', 2400, .5, pan(.3, sfx)))); noise(t, t + .5, gainEnv(t, v * .5, .002, .25, filt('highpass', 2500, .5, sfx))); for (let i = 0; i < 10; i++) pop(t + .1 + rnd() * .8, .06 + rnd() * .06, 500 + rnd() * 900, rnd() - .5); }
  function step(t, v, p = 0) { thump(t, v, 140, 70, .08); noise(t, t + .06, gainEnv(t, v * .3, .002, .04, filt('bandpass', 900, 1, pan(p, sfx)))); }
  function sparkle(t, v) { [0, 4, 7, 12].forEach((iv, i) => osc('sine', mtof(88 + iv), t + i * .035, t + i * .035 + .4, gainEnv(t + i * .035, v, .003, .3, wet))); }

  // room tone so no frame is ever dead silent
  amb(0, 73, .012, 'lowpass', 500, .5, 0, 1, 1);
  // 1 hook: endless summer, slow-motion drop
  cicadas(0, 5.2, .09); [0.6, 1.9, 3.1, 4.3].forEach((t, i) => bird(t, .05, -.5 + i * .3));
  whoosh(0.05, 3.3, .18, false, .3, -.3); // slow pull-back air
  { const tE = T('Ewigkeit'); tick(tE, .22, .8); tick(tE + 1.1, .18, .8); }
  thump(4.55, .35, 300, 120, .1); splash(4.56, .25); whoosh(4.7, .55, .4, true, 0, 0);
  // 2 calendar fills, then the year rushes to December
  cicadas(4.9, 9.3, .06); for (let i = 0; i < 42; i++) pop(T('Sechs') - .1 + i * .055, .05, 700 + (i % 7) * 70, -.6 + (i % 7) * .2);
  whoosh(T('Endlose') - .1, 1.6, .2, false, .4, -.4); whoosh(9.05, .42, .6, true, -.8, .8);
  { const a = T('heute') + .15, b = T('Dezember'); for (let i = 0; i < 7; i++) flip(a + (b - a) * Math.pow(i / 6, 1 / .55), .3); thump(b, .45, 110, 50, .2); amb(b, 12.5, .05, 'lowpass', 700, .5, -.2, .3, .3); amb(b, 12.5, .025, 'bandpass', 2500, .5, .3, .5, .3); }
  // 3 the maths
  whoosh(12.0, .45, .55, true, .8, -.8); pop(T('Mathematik') - .1, .3, 560); pop(T('Für') - .05, .35, 480); bell(T('Jahr'), 84, .14);
  { const t = T('fünfzig'); whoosh(t - .1, .5, .35, false, 0, 0); pop(t + .05, .25, 400); for (let i = 0; i < 18; i++) tick(t + .1 + i * .045, .05, 1.4); bell(T('Fünfzigstel') + .1, 79, .12); }
  pop(T('Klingt'), .3, 700); bell(T('Klingt') + .03, 86, .1); whoosh(22.15, .42, .6, true, -.8, .8);
  // 4 vacation paradox
  for (let i = 0; i < 14; i++) pop(T('zwei') + i * .036, .06, 900 + i * 40, -.5); for (let i = 0; i < 30; i++) tick(T('drei') + i * .018, .03, 1.2);
  { const a = T('länger'), b = T('Alltag') + .1; const g1 = gainEnv(a, .06, .6, .3, sfx, 'lin'); osc('sine', 330, a, a + 1, g1).frequency.linearRampToValueAtTime(880, a + .7); const g2 = gainEnv(b, .05, .5, .2, sfx, 'lin'); osc('sine', 300, b, b + .8, g2).frequency.linearRampToValueAtTime(420, b + .5); pop(T('Alltag') + .45, .3, 380); }
  // 5 memory, not a clock
  whoosh(28.1, .55, .4, true, 0, 0); bell(T('Gedächtnis'), 81, .1);
  { const a = T('Gehirn', 1), b = T('nicht', 2); for (let t = a; t < b; t += .5) tick(t, .2); thump(b, .4, 200, 80, .15); shatter(b + .02, .3); }
  for (let i = 0; i < 9; i++) { whoosh(T('Rückblick') + i * .14, .3, .08, true, -.6, .4); pop(T('Rückblick') + i * .14 + .4, .12, 600 + i * 50, -.2 + i * .07); }
  // 6 childhood: the sea, the jump, the dense strip of firsts
  whoosh(36.4, .6, .3, true, 0, 0); sparkle(36.7, .05);
  cicadas(36.7, 46.0, .045); waves(36.7, 46.0, .22); [37.3, 38.6, 42.5].forEach(t => bird(t, .04, .5));
  for (let i = 0; i < 4; i++) pop(T('neu') + .1 + i * .15, .1, 1200 + i * 150, -.5 + i * .3);
  shutter(T('neu') + .2, .3); shutter(T('Meer') + .25, .35); { const tS = T('Sprung'), tW = T('Wasser'); shutter(tS - .3, .3); step(tS - .05, .3); whoosh(tS, .9, .3, true, -.3, .5); splash(tW + .05, .55); shutter(tW + .05, .35); }
  for (let i = 0; i < 26; i++) shutter(T('Jede') - .3 + i * .1, .12 + .06 * (i % 3 === 0));
  whoosh(45.7, .42, .6, true, -.8, .8);
  // 7 adulthood: the loop, the same days, compressed into one image
  amb(45.9, 56.6, .03, 'bandpass', 180, 1, 0, .5, .5); // city hum
  for (let t = 46.0; t < 56.3; t += .5 / 1) step(t, .14, Math.sin(t) * .4);
  for (let i = 0; i < 8; i++) { const t = 45.8 + .2 + i * 1.55 / 1.6; if (t < T('fasst')) { pop(t, .08, 420); } }
  for (let d = 0; d < 7; d++) pop(46.0 + d * 1.55, .1, 500);
  { const a = T('fasst'), b = T('zusammen') + .5; whoosh(a - .1, b - a + .1, .3, false, .6, -.6); for (let i = 0; i < 7; i++) click(a + i * (b - a) / 7, .2, 1400); thump(b, .35, 160, 60, .15); bell(T('Ganze'), 77, .1); }
  // 8 reveal: one clock, same tempo; footprints
  whoosh(56.25, .5, .35, true, 0, 0);
  for (let t = 56.3; t < 61.4; t += 1) tick(t, .3);
  { const a = T('hinterlässt'); for (let i = 0; i < 26; i++) step(a - .2 + i * .02, .05, -.6 + i * .04); for (let i = 0; i < 8; i++) step(a + i * .04, .12, .3); whoosh(T('Spuren') + .1, 1.0, .12, false, .2, .6); }
  // 9 first times: summer again, the shutter, the bloom of new memories
  whoosh(61.3, .6, .35, true, 0, 0); sparkle(61.6, .05); cicadas(61.6, 72.6, .05); [62.4, 64.0, 66.9, 69.5, 71.2].forEach((t, i) => bird(t, .045, -.4 + i * .2));
  { const tN = T('nicht', 4); whoosh(tN, .3, .3, true, -.6, .6); click(tN + .02, .2, 900); }
  { const f = T('Malen') - .25; shutter(f, .55); osc('sine', 2400, f + .05, f + .9, gainEnv(f + .05, .03, .1, .6, wet, 'lin')); for (let i = 0; i < 7; i++) { whoosh(f + .1 + i * .12, .4, .07, true, -.5, .5); pop(f + .7 + i * .12, .1, 700 + i * 90, -.6 + i * .2); } sparkle(f + 1.6, .05); }
  WORDS.filter(w => w.p === 9).forEach((w, i) => pop(w.s - .02, .05, 800 + i * 40, -.4 + i * .1));
  pop(70.6, .15, 520); bell(70.62, 84, .07);
};
