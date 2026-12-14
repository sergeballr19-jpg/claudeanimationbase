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
  function murmur(t0, t1, v) { amb(t0, t1, v, 'bandpass', 420, 1.2, -.2, .4, .4); amb(t0, t1, v * .6, 'bandpass', 900, 2, .3, .4, .4); }
  function knock(t, v, p = 0) { thump(t, v, 180, 90, .06); click(t, v * .6, 700); }
  function stamp(t, v) { thump(t, v, 120, 50, .15); noise(t, t + .1, gainEnv(t, v * .4, .002, .08, filt('lowpass', 1500, .7, sfx))); }
  function threadPing(t, v, f = 1568) { osc('sine', f, t, t + 1.2, gainEnv(t, v, .004, .9, wet)); osc('sine', f * 2.01, t, t + .6, gainEnv(t, v * .3, .004, .4, wet)); noise(t, t + .05, gainEnv(t, v * .5, .001, .03, filt('highpass', 5000, .7, sfx))); }
  function rollDice(t0, t1, v) { steps(t0, t1, .06, t => click(t + rnd() * .03, v * (.4 + rnd() * .6), 900 + rnd() * 1600)); thump(t1, v, 160, 80, .1); click(t1, v, 1200); }
  // 1 hook: classroom, the hand, the thread
  murmur(0, 6.6, .05); whoosh(0.0, 1.3, .3, false, .6, -.1); { const land = 1.35; thump(land, .35, 140, 70, .1); knock(land + .05, .25); }
  threadPing(T('Freund', 1) - .05, .06); threadPing(T('Freund', 2), .09, 2093); whoosh(T('nebeneinandergesetzt') - .3, .5, .25, true, 0, 0); knock(T('nebeneinandergesetzt') + .1, .35); whoosh(4.9, 1.3, .15, false, 0, .6);
  whoosh(6.35, .45, .6, true, -.8, .8);
  // 2 dice + the network of people
  rollDice(T('Zufall', 1) - .7, T('Zufall', 1), .3); rollDice(T('auch') - .7, T('auch'), .3);
  for (let i = 0; i < 46; i++) pop(T('Forschung') - .1 + i * .012, .04, 700 + (i % 9) * 80, (i % 5) / 2 - 1);
  { const a = T('Zufall', 2) - .2; for (let i = 0; i < 18; i++) threadPing(a + i * .17, .02, 1200 + (i % 6) * 180); whoosh(a, 2.4, .12, false, -.3, .3); }
  // 3 dorm
  whoosh(13.25, .5, .35, true, 0, 0); pop(T('Fünfzigern') - .1, .25, 560);
  for (let i = 0; i < 10; i++) pop(T('Studentenwohnheim') - .2 + i * .05, .06, 650 + i * 30, -.6 + (i % 5) * .3);
  for (let i = 0; i < 10; i++) pop(T('Freundschaften') - .1 + i * .03, .05, 900 + i * 40);
  { const k = T('kaum'); click(k, .2, 900); whoosh(k, .4, .2, true, -.4, .4); }
  for (let i = 0; i < 5; i++) knock(T('Türen') - .05 + i * .06, .2, -.6 + i * .3);
  for (let i = 0; i < 8; i++) threadPing(T('Wer', 1) + (i % 4) * .15 + (i > 3 ? .3 : 0) + .3, .045, 1397 + (i % 4) * 160);
  whoosh(23.85, .42, .6, true, -.8, .8);
  // 4 police academy
  stamp(T('Polizeischule'), .35); for (let i = 0; i < 16; i++) tick(T('Alphabet') - .1 + i * .03, .06, 1.3);
  { const w = T('Wer', 2); for (let i = 0; i < 7; i++) { step(w + i * .14, .12, -.6 + i * .2); whoosh(w + i * .14, .3, .05, true, -.5, .5); } }
  { const s = T('saß'); for (let i = 0; i < 7; i++) knock(s + i * .05, .15, -.6 + i * .2); }
  for (let i = 0; i < 6; i++) threadPing(T('wurde', 2) - .2 + i * .08 + .3, .05, 1568 + i * 120);
  whoosh(31.15, .5, .35, true, 0, 0);
  // 5 Leipzig: lottery
  murmur(31.4, 39.0, .035); pop(T('Leipzig') - .1, .25, 600);
  { const z = T('zufällige'); const g = ac.createGain(); g.gain.setValueAtTime(0, z - .3); g.gain.linearRampToValueAtTime(.25, z); g.gain.linearRampToValueAtTime(0, z + 1.3); g.connect(filt('bandpass', 1400, 1.5, sfx)); noise(z - .3, z + 1.4, g); for (let i = 0; i < 18; i++) pop(z + i * .07 + .35, .06, 900 + (i % 6) * 80, -.6 + (i % 6) * .25); }
  flip(T('Jahr') - .2, .35); pop(T('Jahr') - .05, .2, 520);
  for (let i = 0; i < 12; i++) threadPing(T('Sitznachbarn') + (i % 6) * .05 + Math.floor(i / 6) * .1 + .2, .03, 1300 + (i % 6) * 140);
  whoosh(38.8, .45, .55, true, .8, -.8);
  // 6 repetition: passing footsteps, encounters, nod, talk, trust
  { const a = T('Wiederholung') - .1, b = T('Nicken') - .2; for (let t = a; t < b; t += .19) { step(t, .1, Math.sin(t * 3) * .5); } for (let t = a; t < b; t += .385) { whoosh(t, .3, .06, true, -.6, .6); pop(t + .2, .035, 1100 + rnd() * 300); } }
  pop(T('Nicken') + .1, .2, 420); pop(T('Nicken') + .4, .15, 420);
  for (let i = 0; i < 4; i++) pop(T('Gespräch', 1) - .2 + i * .18, .12, 800 + i * 90, i % 2 ? .4 : -.4);
  heartbeat(T('Vertrauen') - .05, .35); threadPing(T('Vertrauen') + .1, .07, 1760);
  // 7 tension: shuffling identities, the world splits
  amb(47.9, 55.2, .04, 'lowpass', 160, 1, 0, .6, .3);
  { const a = T('austauschbar') - .3, b = T('anderer'); steps(a, b, 1 / 12, t => click(t, .1, 1100 + rnd() * 600)); glitch(a, a + .12, .04); }
  { const a = T('anderer') - .2; whoosh(a, .8, .3, false, 0, -.8); thump(a + .6, .3, 90, 40, .3); glitch(T('anderes'), T('anderes') + .1, .05); whoosh(T('anderes') + .3, .8, .2, false, .8, 0); }
  // 8 reveal
  shatter(T('Nein') - .02, .45); boom(T('Nein'), .3);
  rollDice(T('Zufall', 3) - .3, T('Zufall', 3) + .3, .25); { const s = T('sitzt', 1); step(s - .4, .15, -.5); step(s - .3, .15, .5); knock(s + .15, .2); }
  { const a = T('daraus'), b = T('danach') + .4; for (let i = 0; i < 40; i++) pop(a + (i / 40) * (b - a), .035 + .02 * (i / 40), 700 + (i % 8) * 70, -.7 + (i % 8) * .2); threadPing(b, .08, 1760); threadPing(b + .05, .06, 2637); }
  whoosh(64.25, .6, .35, true, 0, 0);
  // 9 tram: hum, rails, a bell, the faint thread
  amb(64.4, 72.6, .06, 'lowpass', 140, 1, 0, .5, .6); amb(64.4, 72.6, .02, 'bandpass', 1800, 3, .2, .5, .6);
  for (let t = 64.6; t < 72.5; t += 1.15) { click(t, .08, 400); click(t + .14, .07, 420); }
  { const b = 65.1; osc('sine', 1318, b, b + 1, gainEnv(b, .05, .005, .8, wet)); osc('sine', 1046, b + .25, b + 1.3, gainEnv(b + .25, .05, .005, .8, wet)); }
  threadPing(T('kennst') + .1, .04, 1976);
  WORDS.filter(w => w.p === 9).forEach((w, i) => pop(w.s - .02, .05, 800 + i * 50, -.4 + i * .12));
  pop(71.4, .15, 520);
};
