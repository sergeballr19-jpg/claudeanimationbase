// score.js: music + sound design, synthesized with Web Audio, deterministic. Every cue reads the same
// word times (T) and heart schedule as the picture, so sound and image line up by construction.
'use strict';
window.SCORE = function (ac) {
  const SR = ac.sampleRate; let seed = 4242; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const nb = ac.createBuffer(2, SR * 3, SR); for (let ch = 0; ch < 2; ch++) { const d = nb.getChannelData(ch); for (let i = 0; i < d.length; i++) d[i] = rnd() * 2 - 1; }
  const master = ac.createGain(); master.gain.value = .9;
  const comp = ac.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 3; comp.attack.value = .01; comp.release.value = .25;
  master.connect(comp); comp.connect(ac.destination);
  master.gain.setValueAtTime(.9, 29.3); master.gain.linearRampToValueAtTime(0, 30);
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

  amb(0, 30, .014, 'lowpass', 450, .5, 0, .5, .5);
  const said = p => WORDS.filter(w => w.p === p);
  function stamp(t, v) { thump(t, v, 120, 50, .15); noise(t, t + .1, gainEnv(t, v * .4, .002, .08, filt('lowpass', 1500, .7, sfx))); }
  function boing(t, v) { const g = gainEnv(t, v, .005, .5, sfx); const o = osc('sine', 180, t, t + .6, g); o.frequency.setValueAtTime(180, t); o.frequency.exponentialRampToValueAtTime(520, t + .08); o.frequency.exponentialRampToValueAtTime(240, t + .45); const l = ac.createOscillator(); l.frequency.value = 18; const lg = ac.createGain(); lg.gain.value = 40; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + .6); }
  function scratch(t, v) { const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .02); g.gain.linearRampToValueAtTime(0, t + .35); const bp = filt('bandpass', 2000, 2, sfx); bp.frequency.setValueAtTime(3000, t); bp.frequency.exponentialRampToValueAtTime(400, t + .12); bp.frequency.exponentialRampToValueAtTime(2500, t + .3); g.connect(bp); noise(t, t + .4, g); }
  function gasp(t, v) { const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .08); g.gain.linearRampToValueAtTime(0, t + .3); g.connect(filt('bandpass', 1400, 1, sfx)); noise(t, t + .35, g); }
  function typeKeys(t0, t1, v) { steps(t0, t1, .075, t => click(t + rnd() * .02, v * (.5 + rnd() * .5), 3000 + rnd() * 1500)); }
  function cha(t, v) { bell(t, 81, v); bell(t + .09, 88, v * .8); }
  function ding(t, v) { bell(t, 93, v); }
  // 1 hook: sunrise over the planet, lie bubbles pop in a wave
  whoosh(0, 1.6, .15, false, -.3, .3); for (let i = 0; i < 7; i++) pop(.2 + i * .12, .06, 700 + i * 50, -.6 + i * .2);
  { const l = T('lügen', 1); whoosh(l - .2, 1.0, .35, true, 0, 0); for (let i = 0; i < 7; i++) pop(l + .1 + i * .08, .1, 1200 + i * 90, -.6 + i * .2); }
  // 2 the counter slams to zero
  pop(T('Schnitt') - .1, .25, 520); tick(T('zweimal'), .2); { const n = T('null'); stamp(n, .5); scratch(n - .05, .0); boing(n + .15, .05); for (let i = 0; i < 9; i++) pop(n + .05 + i * .03, .06, 420, -.8 + i * .2); }
  whoosh(7.5, .4, .55, true, -.8, .8);
  // 3 school: chalk tap, blurt, chalk snaps
  tick(7.9, .2, .5); tick(8.05, .2, .5); pop(said(2)[0].s - .1, .2, 600);
  { const a = T('„Nö'), g = T('gezockt'); gasp(a - .05, .25); click(g - .05, .5, 1800); click(g, .3, 1200); boing(g + .1, .06); for (let i = 0; i < 6; i++) pop(g + .25 + i * .05, .05, 1400 + i * 120, .3); }
  whoosh(10.95, .4, .55, true, .8, -.8);
  // 4 outfit: the sofa slides in, cushion poof
  pop(said(4)[0].s - .1, .2, 700); gasp(T('„Ehrlich') - .05, .25); { const s = T('Sofa'); whoosh(s - .1, .4, .35, true, -.8, 0); thump(s + .3, .45, 120, 50, .2); noise(s + .3, s + .7, gainEnv(s + .3, .12, .01, .3, filt('lowpass', 800, .7, sfx))); boing(s + .45, .07); }
  whoosh(14.65, .4, .55, true, -.8, .8);
  // 5 friends: typing, glitch, the truth is sent
  { const ws = said(6); typeKeys(ws[0].s - .1, ws[ws.length - 1].e, .06); const i = T('„Lieg'); glitch(i - .15, i + .1, .05); typeKeys(i, T('Bett') + .3, .07); pop(T('Bett') + .35, .25, 900); }
  steps(14.8, 17.9, 1, t => tick(t, .05, .7));
  // 6 twist: record scratch + freeze, checks pop, the heart, the price tag
  scratch(T('Und') - .05, .35);
  for (let i = 0; i < 7; i++) pop(T('glaubt') + i * .1, .1, 900 + i * 70, -.8 + i * .26);
  { const j = T('jedem'); const g = gainEnv(j, .05, .5, .3, sfx, 'lin'); osc('sine', 400, j, j + .9, g).frequency.linearRampToValueAtTime(900, j + .6); }
  whoosh(T('„Ich', 1) - .35, .45, .3, true, 0, .5); heartbeat(T('mag') + .1, .3); cha(T('unbezahlbar') - .05, .14);
  whoosh(25.85, .4, .5, true, .8, -.8);
  // 7 balance tips both ways
  { const b = T('besser'), s = T('schlimmer'); click(b, .3, 1300); thump(b + .1, .3, 150, 70, .15); click(s, .3, 1100); thump(s + .1, .35, 130, 60, .15); steps(s + .6, 29.6, .7, t => click(t, .08, 900)); }
  said(9).forEach((w, i) => pop(w.s - .02, .05, 760 + i * 50, -.4 + i * .1)); ding(T('Kommentare') - .08, .06);
};
