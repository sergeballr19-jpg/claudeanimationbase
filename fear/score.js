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
  const NOMUSIC = new URLSearchParams(location.search).has('nomusic'); // sound design + voice only
  if (NOMUSIC) music.gain.value = 0;
  // music bed automation: ducks for the silent beats of the story
  const bed = music.gain;
  const duck = (t0, t1, lvl, a = .3, r = .5) => { if (NOMUSIC) return; bed.setValueAtTime(.6, t0 - a); bed.linearRampToValueAtTime(lvl, t0); bed.setValueAtTime(lvl, t1); bed.linearRampToValueAtTime(.6, t1 + r); };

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

  // ---------- chords ----------
  const BEAT = 60 / 90, BAR = BEAT * 4;
  const Dm = [50, 53, 57, 62], Bb = [46, 50, 53, 58], Gm = [43, 46, 50, 55], A = [45, 49, 52, 57], C = [48, 52, 55, 60], F = [41, 48, 53, 57, 60], Dm9 = [50, 53, 57, 64];
  function prog(t0, t1, chords, o = {}) {
    let i = 0;
    for (let t = t0; t < t1 - .2; t += BAR, i++) {
      const ch = chords[i % chords.length], e = Math.min(t + BAR, t1);
      pad(t, e, ch, o.pad ?? .045, o.cut ?? 900);
      if (o.bass) bass(t, BAR * .95, ch[0] - 12, o.bass);
      if (o.arp) { const pat = [0, 2, 3, 2, 1, 2, 3, 2]; for (let k = 0; k < 8; k++) { const tt = t + k * BEAT / 2; if (tt >= e) break; const n = ch[pat[k] % ch.length] + 12 + (k === 4 ? 12 : 0); (o.bellArp ? (NOMUSIC || bell(tt, n + 12, o.arp * .8, wet)) : pluck(tt, n, o.arp, music, (k % 2 ? .3 : -.3))); } }
      if (o.kick) for (let k = 0; k < 4; k += 2) thump(t + k * BEAT, o.kick, 95, 40, .3, music);
      if (o.hats) for (let k = 0; k < 8; k++) hat(t + k * BEAT / 2 + BEAT / 4, o.hats * (k % 2 ? 1 : .6));
      if (o.hats16) for (let k = 0; k < 16; k++) { const tt = t + k * BEAT / 4; if (tt < e) hat(tt, o.hats16 * (.4 + .6 * pr(tt, t0, t1)) * (k % 4 === 2 ? 1 : .5)); }
      if (o.toms) [[0, 1, 0], [1.5, .7, 1], [2, .8, 0], [3, .9, 2], [3.5, .5, 1]].forEach(([b, vv, w]) => thump(t + b * BEAT, o.toms * vv, [150, 200, 120][w] * 1.4, [150, 200, 120][w], .35, music));
    }
  }

  // ===== A: door (0–4.4)
  boom(.03, .9); pad(0, 4.3, [38, 45, 50], .06, 500); osc('sine', 36.7, 0, 4.4, gainEnv(0, .35, .8, 3.6, music, 'lin'));
  for (const w of ['fürchten', 'erlebt']) { const t = T(w); thump(t, .9, 130, 50, .25); noise(t, t + .3, gainEnv(t, .4, .002, .2, filt('lowpass', 700, 1, sfx))); click(t + .02, .3, 900); }
  riser(3.3, 4.15, .35); whoosh(3.95, .6, .5); boom(4.45, .55); bell(4.5, 74, .25);
  // ===== B/C/D: alone, stage, heart (4.4–14.6)
  prog(4.45, 10.1, [Dm, Bb, Gm, A], { pad: .05, arp: .07, bass: .14 });
  whoosh(4.9, 2.4, .12, false, .4, -.4); // slow drift of space
  whoosh(7.45, .42, .7, true, -.8, .8); // whip
  { const t0 = T('tausend'); for (let i = 0; i < 26; i++) pop(t0 + i * .022 + rnd() * .03, .05 + rnd() * .05, 900 + rnd() * 900, rnd() * 2 - 1); }
  { const tf = T('gescheitert'), land = tf + .1 + Math.sqrt(2 * 250 / 2400); thump(land, .8, 160, 60, .2); click(land, .4, 1300); click(land + .12, .2, 1600); feedback(land + .05, 10.4, .16); duck(tf + .2, 10.3, .25, .2, .4); }
  whoosh(10.0, .5, .6, true, 0, 0);
  pad(10.1, 14.3, [38, 45], .05, 400); osc('sine', 36.7, 10.1, 14.4, gainEnv(10.1, .25, 1.5, 2.6, music, 'lin'));
  HEART.forEach((b, i) => heartbeat(b, .55 + .45 * pr(b, 10.5, 14))); riser(12.9, 14.25, .25);
  // ===== E/F: mind, body (14.6–24.97)
  boom(14.25, .6); shimmer(14.3, .14, 74);
  prog(14.45, 23.75, [Dm, Bb, Gm, A], { pad: .045, arp: .065, bass: .14, kick: .22, hats: .05 });
  pop(T('Seltsame'), .3, 600); bell(T('Gehirn'), 81, .18); whir(T('Gehirn'), T('Vorstellung') + 1.1, .05);
  pop(T('Erinnerung'), .45, 520, -.3); pop(T('Vorstellung'), .45, 620, .4); pop(T('Vorstellung') + .35, .25, 900); bell(T('Vorstellung') + 1.05, 86, .25); bell(T('Vorstellung') + 1.08, 81, .18);
  whoosh(19.45, .5, .55, true, .8, -.8); pop(19.75, .35, 500, -.4); pop(19.95, .35, 640, .4);
  { const ta = T('ausgemalter'), te = T('erlebter'); const g1 = gainEnv(ta, .07, .9, .4, sfx, 'lin'); osc('sine', 300, ta, ta + 1.5, g1).frequency.linearRampToValueAtTime(700, ta + 1); const g2 = gainEnv(te, .08, .6, .3, sfx, 'lin'); osc('sine', 320, te, te + 1.1, g2).frequency.linearRampToValueAtTime(760, te + .6); thump(te + .6, .4, 120, 60, .2); }
  rewindSnd(23.75, 24.95, .12); duck(23.75, 24.9, .05, .15, .4);
  // ===== G/H: savanna, lineage (24.97–35.57)
  boom(25.0, .45);
  prog(25.0, 35.0, [Dm, C, Bb, A], { pad: .045, arp: .05, bass: .13, toms: .3 });
  steps(25.0, 31.3, .11, t => { if (rnd() < .35) click(t + rnd() * .05, .05 + rnd() * .07, 1200 + rnd() * 2500); }); // fire crackle
  bell(T('genial'), 86, .18); bell(T('genial') + .08, 90, .14);
  rustle(T('Rascheln') - .1, T('fürchtete') + .9, .55); rustle(T('ohne'), T('überlebte') + .2, .25);
  { const t = T('fürchtete'); thump(t, .6, 140, 60, .2); [62, 63, 68].forEach(m => pluck(t, m, .1)); }
  glitch(T('ohne'), T('ohne') + .08, .05); whir(T('ohne'), T('überlebte') + .3, .03);
  whoosh(T('überlebte'), .45, .5, true, 0, .9); bell(T('überlebte') + .15, 81, .2); bell(T('überlebte') + .2, 86, .2);
  whoosh(31.7, .42, .65, true, -.8, .8);
  for (let i = 0; i < 6; i++) pop(T('Ängstlichen') + i * .1, .18, 750 + i * 60, -.8 + i * .32);
  whoosh(34.9, .8, .55, true, 0, 0); bell(35.6, 88, .15);
  // ===== I/J: simulation, futures (35.57–46.7)
  prog(35.6, 40.6, [Dm, Bb, Dm, Bb], { pad: .045, bass: .15, hats16: .07, arp: .04 });
  glitch(T('keine', 1), T('keine', 1) + .55, .06);
  { const tb = T('Blicke'); for (let i = 0; i < 22; i++) pop(tb - .05 + hash(i + 7) * .35, .12, 800 + hash(i) * 700, Math.cos(i / 22 * TAU + .2)); }
  buzz(T('Absagen'), .22); pop(T('Absagen') + .25, .3, 420);
  { const ts = T('Peinliche'); duck(ts - .05, 41.6, .02, .1, .2); cricket(ts + .2, .05); cricket(ts + .75, .045); cricket(ts + 1.0, .04); }
  boom(41.8, .5); whoosh(41.6, .3, .5, true, 0, 0);
  prog(41.85, 45.1, [Dm, Bb], { pad: .05, bass: .16, hats16: .1 });
  steps(41.9, 43.25, .045, t => pop(t, .04 + rnd() * .03, 1100 + rnd() * 1300, rnd() * 2 - 1));
  riser(41.95, 43.3, .25);
  { const tk = T('keine', 2); [74, 72, 70, 69, 67, 65].forEach((m, i) => pluck(tk + i * .17, m, .07)); }
  shatter(T('passiert'), .5); boom(T('passiert'), .55); duck(T('passiert') + .3, 46.8, .0, .3, .1);
  osc('sine', 36.7, 45.0, 46.9, gainEnv(45.0, .18, .6, 1.2, sfx, 'lin'));
  // ===== K/L: truth, page (46.7–58.85)
  { const tw = T('Und', 2); thump(tw, .8, 90, 45, .25); click(tw, .5, 1500); boom(tw + .02, .5); }
  pad(47.0, 53.4, Dm9.map(m => m - 12), .05, 600); osc('sine', 36.7, 47.0, 53.5, gainEnv(47.0, .25, 1, 6, music, 'lin'));
  if (!NOMUSIC) [[47.9, 74], [49.2, 69], [50.4, 77], [52.0, 76], [52.6, 72]].forEach(([t, m]) => bell(t, m, .16));
  { const tg = T('Geschichte', 1); whir(T('Du', 3) - .05, T('leer'), .06); riser(T('Du', 3), tg - .02, .2); shimmer(tg, .12, 69); thump(tg, .45, 80, 40, .4); }
  { const tl = T('leer'); click(tl, .7, 2000); click(tl + .05, .3, 1200); osc('sine', mtof(86), tl + .1, tl + 1.6, gainEnv(tl + .1, .035, .3, 1.2, wet, 'lin')); whoosh(tl + .4, 1.3, .35, true, 0, 0); }
  pad(55.0, 58.7, [50, 57, 62], .035, 700);
  scribble(T('Angst', 1) - .05, T('Handschrift') - .1, .4);
  pop(T('Handschrift'), .25, 500, -.2); pop(T('Handschrift') + .06, .25, 560, .2); scribble(T('Handschrift') + .1, T('Handschrift') + .4, .25);
  if (!NOMUSIC) { bell(57.0, 74, .1); bell(57.7, 69, .08); } whoosh(57.75, .6, .25, true, .5, -.2);
  // ===== M: rewrite + the open door (58.85–73)
  { const tW = T('Wenn'), tS = T('schreibst'), tWa = T('warum'), tU = T('überlebst');
    prog(58.9, 64.2, [F, C, Dm, Bb], { pad: .05, cut: 1500, arp: .06, bellArp: true, bass: .12 });
    rub(tW + .05, tS + .55, .4, 14); whoosh(tS + .6, .4, .25, true, -.2, .5);
    scribble(tWa, tU - .15, .4); thump(tWa + 1.5, .2, 110, 60, .15);
    creak(tU + .1, .7, .1); shimmer(tU + .05, .16, 77); riser(tU + .2, 64.65, .25); }
  whoosh(64.4, .7, .5, true, 0, 0); boom(64.72, .4);
  prog(64.75, 69.1, [F, C, Bb, F], { pad: .055, cut: 1800, arp: .05, bellArp: true, bass: .12, kick: .12 });
  pad(69.1, 72.8, [41, 48, 53, 57, 60, 67], .06, 1600); bass(69.1, 3.5, 29, .14); shimmer(69.12, .14, 77);
  for (let i = 0; i < 10; i++) pop(69.15 + i * .07, .05, 900 + i * 60, -.6 + i * .13);
  bell(70.0, 84, .16); bell(70.05, 88, .12);
};
