// scenes.js: the shot list for Depersonalisation. Each shot starts on a spoken word (ta(line, word)), so cuts land on the voice.
const ta = (l, i) => WS(l, i), te = (l, i) => WE(l, i);
const M = t => talkAmp('M', t), N = t => talkAmp('N', t);
function desatRect(a, x, y, w, h) { if (a <= 0) return; X.save(); X.globalCompositeOperation = 'saturation'; X.globalAlpha = clamp(a); X.fillStyle = '#808080'; X.fillRect(x, y, w, h); X.restore(); }
function lightBeams(t, a = 1) {
  X.save(); X.globalAlpha = .07 * a; X.fillStyle = '#e8ecff'; X.translate(W * .35, 0); X.rotate(-.42);
  const sh = Math.sin(t * .3) * 40; X.fillRect(-120 + sh, -400, 150, 2200); X.fillRect(90 + sh, -400, 60, 2200); X.restore();
}
const lastWord = l => LINES[l].words.length - 1;
const ROCKS_B = [[-880, -400, 70, 1], [860, -380, 60, 2], [380, -480, 40, 5], [-420, -470, 34, 6]];
const HOOK = [1.55, 1.45]; // Mira holds her hand up and stares at it

const SCENES = [
  // 1. Totale: Mira at her desk on a rainy night. "Moment mal,"
  { t0: 0, capY: -390, sfx: 'rain', draw(t, lt) {
    const cam = camOf(lt + 9, { x: lerp(-40, -20, eio(lt / 2)), y: 30, z: lerp(1.02, 1.08, eio(lt / 2)) });
    withCam(cam, () => zimmer(t, { mood: lt < .5 ? 'calm' : 'scared', look: [.8, -.2], talk: M(t), armL: 'table', armR: lt < .6 ? 'table' : HOOK }));
  } },
  // 2. Halbnah: she stares at her own raised hand, the room starts to drain. "warum fühlt sich mein Körper an,"
  { t0: ta(0, 2) - .08, capY: -390, draw(t, lt) {
    const u = eio(prog(t, ta(0, 3), ta(0, 8)));
    const cam = camOf(lt, { x: lerp(-170, -140, eio(lt / 2.5)), y: lerp(10, -10, eio(lt / 2.5)), z: lerp(1.45, 1.6, eio(lt / 2.5)) });
    withCam(cam, () => zimmer(t, { mood: 'worried', look: [1, -.5], talk: M(t), armL: 'table', armR: HOOK, mirror: u * .6, lag: .4, u: u * .2 }));
    desat(u * .55); glassSheet(u * .35, t);
  } },
  // 3. Nah: the mirror. The reflection moves a beat late. "als wär's nicht meiner?"
  { t0: ta(0, 8) - .08, capY: 330, draw(t, lt) {
    const cam = camOf(lt, { x: 530, y: lerp(-140, -170, lt / 1.5), z: lerp(2.3, 2.6, eio(lt / 1.5)) });
    withCam(cam, () => zimmer(t, { mood: 'scared', look: [1, -.5], armL: 'table', armR: HOOK, mirror: 1, lag: .9, u: .2 }));
    desat(.6); glassSheet(.4, t);
  } },
  // 4. Pull back: the room is a small set on a rock; her watching self sits on another rock. "Weil du dir gerade selbst zuschaust."
  { t0: ta(1, 0) - .1, capY: -400, sfx: 'whoosh', draw(t, lt) {
    const k = eio(lt / 1.6);
    const cam = camOf(lt, { x: lerp(-420, 0, k), y: lerp(-40, 40, k), z: lerp(2.6, .95, k) });
    drawBG(cam);
    withCam(cam, () => {
      rocksField(t, cam, ROCKS_B);
      diorama(-420, 60, .36, t, { desat: .5 });
      rock(560, 400, 280, t, 4);
      watcher(560, 330, .75, { t, mood: 'calm', look: [-1, .2], armL: 'down', armR: 'down' }, .6);
      X.save(); X.setLineDash([12, 16]); X.strokeStyle = 'rgba(124,240,198,.6)'; X.lineWidth = 5; X.beginPath(); X.moveTo(530, -100); X.lineTo(-100, 20); X.stroke(); X.restore();
      hoodieGlass(120, -90, .55, { t, mood: 'happy', talk: N(t), look: [-.6, .5], armL: 'point', armR: 'open' });
    });
    bokeh(t, 20);
  } },
  // 5. "Wer bist du?" Mira close, a glass hand floats near her.
  { t0: ta(2, 0) - .1, capY: -60, draw(t, lt) {
    const cam = camOf(lt, { x: 0, y: 0, z: lerp(1, 1.08, lt / 1.4) });
    drawBG(cam);
    withCam(cam, () => {
      glow(-420, -200, 520, 'rgba(160,190,255,.3)');
      hoodieGlass(780, 40, 1.35, { t, mood: 'happy', look: [-1, .2], armL: [180, -40, -.2], armR: 'rest' });
      mira(-420, 760, 1.55, { t, mood: 'scared', look: [1, -.3], talk: M(t), armL: 'down', armR: 'front' });
    });
    bokeh(t, 14);
  } },
  // 6. Name reveal. "Ich bin die Depersonalisation."
  { t0: ta(3, 0) - .1, capY: 240, sfx: 'reveal', draw(t, lt) {
    const cam = camOf(lt, { x: 0, y: -40, z: lerp(.96, 1.06, eio(lt / 2.3)) });
    drawBG(cam);
    withCam(cam, () => {
      rocksField(t, cam, ROCKS_A);
      const burst = prog(t, ta(3, 3), ta(3, 3) + 1.1);
      for (let i = 0; i < 3; i++) { X.strokeStyle = `rgba(200,183,255,${(1 - burst) * .7 + .15})`; X.lineWidth = 10; circ(0, -60, 240 + eo(burst) * 380 + i * 70); X.stroke(); }
      const up = back(prog(t, ta(3, 0) - .1, ta(3, 0) + .5), 1.4);
      hoodieGlass(0, lerp(700, -10, up), 1.0, { t, mood: 'happy', talk: N(t), armL: 'open', armR: 'wave' });
      for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + t * .4, r = 470 + Math.sin(t * 2 + i) * 30; star4(Math.cos(a) * r, -60 + Math.sin(a) * r * .5, 10, i % 2 ? P.gold : P.lav, .55 * clamp(burst * 3 + .2)); }
    });
    bokeh(t, 24);
  } },
  // 7. Close-up: her hand opens and moves. "Deine Hände bewegen sich."
  { t0: ta(4, 0) - .1, capY: -390, draw(t, lt) {
    const cam = camOf(lt, { x: 0, y: 0, z: lerp(1, 1.05, lt / 2) });
    drawBG(cam, 'rgba(30,40,90,.35)'); lightBeams(t);
    withCam(cam, () => { hand(-20, lerp(700, 300, eo(lt / .6)), 1.6, Math.sin(t * 2.4) * .14); });
    bokeh(t, 14, .7);
  } },
  // 8. The glass copy of the hand trails behind. "Aber sie fühlen sich fremd an."
  { t0: ta(4, 4) - .1, capY: -390, draw(t, lt) {
    const cam = camOf(lt, { x: 0, y: 0, z: lerp(1.02, 1.1, lt / 2) });
    drawBG(cam, 'rgba(30,40,90,.35)'); lightBeams(t);
    withCam(cam, () => {
      const wav = Math.sin(t * 2.4) * .14, lag = Math.sin((t - .5) * 2.4) * .14, sep = eo(lt / .8);
      ghostHand(-20 + sep * 170, 300 - sep * 50, 1.6, lag + sep * .2, .9, t);
      hand(-20, 300, 1.6, wav);
      for (let i = 0; i < 18; i++) { const a = hash(i + 7) * TAU, r = 280 + hash(i + 2) * 420; star4(Math.cos(a) * r, -100 + Math.sin(a) * r * .6, 5 + hash(i) * 7, i % 3 ? P.lav : '#fff', .35 + .4 * Math.abs(Math.sin(t * 2 + i))); }
    });
    bokeh(t, 14, .7);
  } },
  // 9. Mira on strings like a puppet. "Verlier ich gerade die Kontrolle?"
  { t0: ta(5, 0) - .1, capY: 330, sfx: 'creak', draw(t, lt) {
    const cam = camOf(lt, { x: 0, y: -60, z: lerp(1.05, .98, eio(lt / 2)), r: Math.sin(lt * 2) * .015 });
    drawBG(cam, 'rgba(60,10,60,.2)');
    withCam(cam, () => {
      rocksField(t, cam, ROCKS_B);
      rock(0, 400, 320, t, 7);
      const jerk = Math.sin(t * 5) * .25;
      const h = mira(0, 400, .95, { t, mood: 'scared', look: [Math.sin(t * 3) * .6, -1], talk: M(t), armL: [2.2 + jerk, -.4], armR: [2.0 - jerk, -.6], tilt: Math.sin(t * 4) * .06 });
      marionette(Math.sin(t * 2.3) * 30, -520, [h.L, h.R, [0, -210], [0, -40]], t);
    });
    bokeh(t, 16);
  } },
  // 10. "Nein." The hoodie, close and kind; the strings fall away.
  { t0: ta(6, 0) - .1, capY: 300, draw(t, lt) {
    const cam = camOf(lt, { x: 0, y: -80, z: lerp(1.35, 1.45, lt / 1.2) });
    drawBG(cam);
    withCam(cam, () => {
      rocksField(t, cam, ROCKS_A);
      for (let i = 0; i < 4; i++) { const f = eo(lt / 1.2); X.strokeStyle = `rgba(255,240,220,${.7 * (1 - f)})`; X.lineWidth = 3; X.beginPath(); X.moveTo(-300 + i * 200, -700 + f * 400); X.lineTo(-300 + i * 200 + Math.sin(i + t) * 40, -200 + f * 900); X.stroke(); }
      hoodieGlass(0, -40, 1.0, { t, mood: 'kind', talk: N(t), tilt: Math.sin(lt * 9) * .06 * (1 - prog(lt, 0, .8)), armL: 'explain', armR: 'explain' });
    });
    bokeh(t, 20);
  } },
  // 11. Two tags: what it feels like vs. what is true. "Es fühlt sich nur so an."
  { t0: ta(6, 1) - .1, capY: -420, draw(t, lt) {
    const cam = camOf(lt, { x: 0, y: 20, z: 1.0 });
    drawBG(cam);
    withCam(cam, () => {
      rock(0, 470, 320, t, 8);
      watcher(-70, 400, 1.0, { t: t - .3, mood: 'calm', look: [1, 0], armL: 'down', armR: 'down' }, .35);
      mira(0, 470, 1.0, { t, mood: 'worried', look: [-.6, -.6], armL: 'hip', armR: 'down' });
      X.save(); X.scale(1.45, 1.45); tag(-420, -120, 400, 'GEFÜHL', 'fühlt sich fremd an', P.lav, t, .12, back(prog(t, ta(6, 2), ta(6, 2) + .4)));
      tag(420, -120, 400, 'FAKT', 'du bist hier', P.mint, t, 0, back(prog(t, ta(6, 4), ta(6, 4) + .4))); X.restore();
    });
    bokeh(t, 16);
  } },
  // 12. A light goes on above her head. "Und das merkst du sogar."
  { t0: ta(6, 7) - .1, capY: 360, sfx: 'click', draw(t, lt) {
    const cam = camOf(lt, { x: 0, y: -30, z: lerp(1.1, 1.18, lt / 1.6) });
    drawBG(cam);
    withCam(cam, () => {
      rocksField(t, cam, ROCKS_B);
      const on = eo(prog(t, ta(6, 9) - .05, ta(6, 9) + .25));
      glow(0, -400, 600, 'rgba(255,215,120,.25)', on);
      bulb(0, -470, .85, on, t);
      mira(0, 480, 1.0, { t, mood: on > .5 ? 'smile' : 'worried', look: [0, -1], armL: 'down', armR: on > .5 ? 'point' : 'down' });
    });
    bokeh(t, 16);
  } },
  // 13. Inside her head: gears. "Warum passiert das?"
  { t0: ta(7, 0) - .1, capY: -400, draw(t, lt) {
    const cam = camOf(lt, { x: 0, y: -40, z: lerp(.95, 1.05, eio(lt / 1.5)) });
    drawBG(cam);
    withCam(cam, () => {
      X.save(); X.translate(80, 40); headPath(1.25); X.fillStyle = 'rgba(124,240,198,.1)'; X.fill(); X.strokeStyle = P.mint; X.lineWidth = 8; X.stroke(); X.clip();
      gear(-40, -120, 120, 10, t * .8, P.gold, '#d89a3a'); gear(150, -10, 80, 8, -t * 1.2 + .2, P.coral, '#cf4659'); gear(-120, 120, 70, 8, -t * 1.2, P.lav, '#9b88e6');
      X.restore();
      mira(-620, 520, .8, { t, mood: 'worried', look: [1, -.7], talk: M(t), armL: 'shrug', armR: 'shrug' });
    });
    bokeh(t, 14);
  } },
  // 14. Three triggers pop in on their words. "Oft bei Stress, Angst oder zu wenig Schlaf."
  { t0: ta(8, 0) - .1, capY: 330, sfx: 'pops', get at() { return te(8, 7) + .2; }, draw(t, lt) {
    const cam = camOf(lt, { x: 0, y: -60, z: lerp(1, 1.06, lt / 3) });
    drawBG(cam);
    withCam(cam, () => {
      kettle(-560, -100, 1, t, back(prog(t, ta(8, 2) - .05, ta(8, 2) + .3)));
      alarmBell(0, -110, 1, t, back(prog(t, ta(8, 3) - .05, ta(8, 3) + .3)));
      tiredEye(560, -120, .95, t, back(prog(t, ta(8, 7) - .05, ta(8, 7) + .3)));
    });
    bokeh(t, 16);
  } },
  // 15. Her head is a small cinema: she watches her life on a screen, her seat rolls back. "Dein Kopf geht auf Abstand."
  { t0: ta(8, 8) - .1, capY: -410, draw(t, lt) {
    const cam = camOf(lt, { x: 0, y: 20, z: 1.0 });
    drawBG(cam);
    const away = eio(prog(t, ta(8, 10), ta(8, 12) + .4));
    withCam(cam, () => {
      X.save(); X.translate(0, 60); headPath(1.45); X.fillStyle = '#120d26'; X.fill(); X.strokeStyle = P.mint; X.lineWidth = 9; X.stroke(); X.clip();
      glow(-60, -140, 500, 'rgba(180,200,255,.25)');
      framed(-40, -170, .33, () => zimmer(t, { mood: 'worried', look: [.8, -.4], armR: HOOK }));
      X.strokeStyle = 'rgba(255,255,255,.18)'; X.lineWidth = 8; X.beginPath(); X.moveTo(-200, 290); X.lineTo(420, 290); X.stroke();
      const sx = lerp(60, 330, away);
      X.save(); X.globalAlpha = .9; seat(sx, 280, .7); X.restore();
      mira(sx, 270, .55, { t, mood: 'calm', look: [-1, -.4], armL: 'table', armR: 'table', seated: true });
      X.restore();
    });
    bokeh(t, 14);
  } },
  // 16. Totale: a tower of lit windows; in many, a person with a faint double. "Viele kennen das."
  { t0: ta(9, 0) - .1, capY: -420, draw(t, lt) {
    const cam = camOf(lt, { x: 0, y: lerp(-40, 40, eio(lt / 2)), z: lerp(.78, .86, lt / 2) });
    drawBG(cam);
    withCam(cam, () => { rocksField(t, cam, ROCKS_B); rock(0, 560, 760, t, 2); tower(0, 520, t, 1); });
    bokeh(t, 20);
  } },
  // 17. Speech bubbles that stay shut. "Kaum einer redet drüber."
  { t0: ta(9, 3) - .1, capY: 340, draw(t, lt) {
    const cam = camOf(lt, { x: 0, y: -60, z: 1.0 });
    drawBG(cam);
    withCam(cam, () => {
      const P2 = [[-600, -200, 1], [-200, -320, 1], [220, -180, 0], [600, -300, 1], [-380, 60, 1], [420, 80, 1]];
      P2.forEach(([x, y, l], i) => lockBubble(x, y + Math.sin(t * 1.5 + i) * 10, .95, t, back(prog(t, ta(9, 3) + i * .12, ta(9, 3) + i * .12 + .35)), l));
      for (let i = 0; i < 5; i++) person(-640 + i * 320, 470, 1.25, i + 2, t, 'flat');
    });
    bokeh(t, 14);
  } },
  // 18. She films herself: camera, spotlight, glass eyes watching. "Je mehr du dich beobachtest,"
  { t0: ta(10, 0) - .1, capY: -410, sfx: 'shutter', draw(t, lt) {
    const cam = camOf(lt, { x: 0, y: -20, z: lerp(1, 1.08, lt / 2) });
    drawBG(cam);
    withCam(cam, () => {
      X.save(); X.globalAlpha = .18; X.fillStyle = '#fff1c4'; X.beginPath(); X.moveTo(380, -560); X.lineTo(-560, 480); X.lineTo(-60, 480); X.lineTo(440, -560); X.fill(); X.restore();
      rock(-300, 450, 300, t, 3);
      mira(-300, 450, .85, { t, mood: 'focus', look: [1, -.3], armL: 'down', armR: 'hold' });
      camTripod(420, 380, 1.0, t);
      for (let i = 0; i < 7; i++) glassEye(-700 + hash(i + 3) * 1400, -380 + hash(i + 8) * 300, .7, t, back(prog(t, ta(10, 1) + i * .15, ta(10, 1) + i * .15 + .3)));
    });
    bokeh(t, 12);
  } },
  // 19. A hall of mirrors: each reflection is glassier and later. "desto fremder wirkst du."
  { t0: ta(10, 5) - .1, capY: 380, draw(t, lt) {
    const cam = camOf(lt, { x: lerp(-80, 80, eio(lt / 2.5)), y: -40, z: 1.3 });
    drawBG(cam, 'rgba(40,20,80,.3)');
    withCam(cam, () => {
      for (let i = 0; i < 5; i++) {
        const x = -680 + i * 340, g = i / 4;
        X.save(); X.translate(x, -60); X.scale(.85 - Math.abs(i - 2) * .05, .85 - Math.abs(i - 2) * .05);
        body(() => rr(-150, -360, 300, 640, 140), '#ffcf6e', '#d89a3a', P.rim, 5, 4, 3);
        rr(-130, -340, 260, 600, 125); X.save(); X.clip(); X.fillStyle = '#2c3e66'; X.fillRect(-150, -360, 300, 640);
        if (g < .3) mira(0, 250, .5, { t: t - g, mood: 'worried', look: [0, -.2], armL: 'down', armR: 'down' });
        else { X.save(); X.globalAlpha = 1 - g * .55; miraAs({ hood: '#b9b2f0', hood2: '#8f86d8', skin: '#cfc6f0', skin2: '#a79ed6', pants: '#7c86c9', pants2: '#5b63a8' }, () => mira(0, 250, .5, { t: t - g * 1.6, mood: 'calm', look: [0, 0], armL: 'down', armR: 'down', tilt: g * .15 })); X.restore(); }
        X.fillStyle = `rgba(200,183,255,${g * .35})`; X.fillRect(-150, -360, 300, 640);
        X.rotate(-.5); X.fillStyle = 'rgba(255,255,255,.15)'; X.fillRect(-60, -500, 30, 1000); X.restore();
        X.restore();
      }
    });
    bokeh(t, 14);
  } },
  // 20. "Und was hilft?" Mira looks up at the hoodie, hopeful.
  { t0: ta(11, 0) - .1, capY: -400, draw(t, lt) {
    const cam = camOf(lt, { x: 0, y: 0, z: 1.02 });
    drawBG(cam);
    withCam(cam, () => {
      rocksField(t, cam, ROCKS_B);
      rock(-430, 430, 300, t, 3);
      mira(-430, 430, .9, { t, mood: 'calm', look: [1, -.6], talk: M(t), armL: 'hold', armR: 'hold' });
      hoodieGlass(380, -20, .85, { t, mood: 'happy', look: [-.8, .3], armL: 'open', armR: 'up' });
    });
    bokeh(t, 18);
  } },
  // 21. Close-up feet: they press into the ground, mint rings spread. "Drück die Füße in den Boden."
  { t0: ta(12, 0) - .1, capY: -400, sfx: 'thump', draw(t, lt) {
    const press = eo(prog(t, ta(12, 2), ta(12, 2) + .3));
    const cam = camOf(lt, { x: 0, y: 120, z: 1.0 });
    drawBG(cam);
    withCam(cam, () => {
      body(() => { X.beginPath(); X.ellipse(0, 380, 1300, 300, 0, Math.PI, 0); X.lineTo(1300, 900); X.lineTo(-1300, 900); X.closePath(); }, '#4a389c', '#2c2163', P.rim, 0, 0, 4);
      for (let i = 0; i < 4; i++) { if (lt < .25) break; const p = ((lt - .25) * .7 + i / 4) % 1; X.strokeStyle = `rgba(124,240,198,${.8 * (1 - p) * press})`; X.lineWidth = 8; X.beginPath(); X.ellipse(0, 400, 300 + p * 900, 60 + p * 180, 0, 0, TAU); X.stroke(); }
      X.save(); X.translate(0, 340); feetClose(t, press); X.restore();
    });
    bokeh(t, 12);
  } },
  // 22. Close-up: her hand on a rough brick wall. "Fass was Raues an."
  { t0: ta(12, 6) - .1, capY: -400, draw(t, lt) {
    const cam = camOf(lt, { x: 0, y: 0, z: lerp(1.05, 1.12, lt / 2) });
    withCam(cam, () => {
      brickWall(t);
      const k = eo(lt / .5);
      glow(-20, 120, 420, 'rgba(255,207,110,.35)', k);
      for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, r2 = 300 + Math.sin(t * 6 + i) * 20; X.strokeStyle = `rgba(255,207,110,${.7 * k})`; X.lineWidth = 7; X.lineCap = 'round'; X.beginPath(); X.moveTo(-20 + Math.cos(a) * 260, 80 + Math.sin(a) * 260); X.lineTo(-20 + Math.cos(a) * r2, 80 + Math.sin(a) * r2); X.stroke(); }
      hand(-20, lerp(700, 330, k), 1.7, -.05);
    });
    vignette(.4);
  } },
  // 23. Back in the room, colour coming back: she names what she sees. "Sag laut, was du siehst."
  { t0: ta(12, 10) - .1, capY: -410, sfx: 'pops', draw(t, lt) {
    const cam = camOf(lt, { x: -20, y: 30, z: 1.06 });
    const back2 = eio(lt / 2.2);
    withCam(cam, () => {
      zimmer(t, { mood: 'smile', look: [.6, -.2], talk: M(t) + .3 * Math.abs(Math.sin(t * 6)), armL: 'table', armR: 'point', warm: back2 });
      const L = [['REGEN', -500, -260, ta(12, 11)], ['LAMPE', 330, -300, ta(12, 12)], ['TASSE', 160, 150, ta(12, 13)], ['SPIEGEL', 560, -120, ta(12, 14)]];
      for (const [s, x, y, at] of L) wordTag(x, y, 1, s, back(prog(t, at, at + .35)));
      soundWaves(-120, -50, t, .8);
    });
    desat((1 - back2) * .5);
  } },
  // 24. Mira and a friend on a bench under a street lamp. "Kommt es oft, sprich mit jemandem darüber."
  { t0: ta(13, 0) - .1, capY: -420, draw(t, lt) {
    const cam = camOf(lt, { x: lerp(-60, 40, eio(lt / 3)), y: 40, z: 1.0 });
    drawBG(cam);
    withCam(cam, () => {
      rocksField(t, cam, ROCKS_B);
      rock(0, 520, 760, t, 5);
      streetLamp(560, 520, t);
      bench(-40, 520);
      mira(-230, 420, .78, { t, mood: 'calm', look: [1, 0], talk: M(t), armL: 'table', armR: 'table', seated: true });
      miraAs(FRIEND, () => mira(160, 420, .78, { t: t + 1, mood: 'smile', look: [-1, 0], armL: 'table', armR: 'table', seated: true }));
      bubble(-300, -230, 220, 140, P.cream, back(prog(t, ta(13, 3), ta(13, 3) + .4)), 1, () => { X.save(); X.scale(.17, .17); hoodieGlass(0, 40, 1, { t, mood: 'happy' }); X.restore(); });
      bubble(250, -260, 200, 130, P.cream, back(prog(t, ta(13, 5), ta(13, 5) + .4)), -1, () => heart(0, 6, 44, P.coral));
    });
    bokeh(t, 14);
  } },
  // 25. The room, warm again; the hoodie is a small reflection in the window. "Aber eine Frage bleibt:"
  { t0: ta(14, 0) - .1, capY: -400, draw(t, lt) {
    const cam = camOf(lt, { x: lerp(-80, -40, eio(lt / 2)), y: 20, z: lerp(1.1, 1.18, eio(lt / 2)) });
    withCam(cam, () => {
      zimmer(t, { mood: 'calm', look: [-.6, -.4], armL: 'table', armR: 'table', warm: 1, rain: .5 });
      X.save(); X.globalAlpha = .55; hoodieGlass(-640, -220, .32, { t, mood: 'happy', talk: N(t), armR: 'wave' }); X.restore();
    });
  } },
  // 26. Pull back: the room is a set again, the watching self looks at it. "Wenn du dir selbst zuschaust,"
  { t0: ta(14, 4) - .1, capY: -410, sfx: 'whoosh', draw(t, lt) {
    const k = eio(lt / 1.15);
    const cam = camOf(lt, { x: lerp(-420, 0, k), y: lerp(-40, 40, k), z: lerp(2.2, .95, k) });
    drawBG(cam);
    withCam(cam, () => {
      rocksField(t, cam, ROCKS_B);
      diorama(-420, 60, .36, t, { room: { mood: 'calm', look: [-.5, -.3], warm: 1 } });
      rock(560, 400, 280, t, 4);
      watcher(560, 330, .75, { t, mood: 'calm', look: [-1, .2], armL: 'down', armR: 'down' }, .6);
      X.save(); X.setLineDash([12, 16]); X.strokeStyle = 'rgba(124,240,198,.6)'; X.lineWidth = 5; X.beginPath(); X.moveTo(530, -100); X.lineTo(-100, 20); X.stroke(); X.restore();
    });
    bokeh(t, 18);
  } },
  // 27. Further back: that scene is itself a picture, watched by yet another self. "wer schaut da zu?"
  { t0: ta(14, 9) - .1, capY: 380, sfx: 'boom', get at() { return ta(15, 0) - .15; }, draw(t, lt) {
    const z = lerp(1, .52, eio(lt / 2.2));
    const cam = camOf(lt, { x: lerp(0, 380, eio(lt / 2.2)), y: lerp(0, -20, eio(lt / 2.2)), z });
    drawBG(cam);
    withCam(cam, () => {
      rocksField(t, cam, [[-1500, -700, 120, 1], [2000, 900, 160, 2]]);
      framed(0, 0, 1, () => { X.drawImage(BG, -1300, -800); rock(560, 400, 280, t, 4); diorama(-420, 60, .36, t, { room: { mood: 'calm', look: [-.5, -.3], warm: 1 } }); watcher(560, 330, .75, { t, mood: 'calm', look: [-1, .2], armL: 'down', armR: 'down' }, .6); });
      rock(1650, 900, 520, t, 6);
      watcher(1650, 820, 1.35, { t: t + .5, mood: 'worried', look: [-1, -.2], armL: 'down', armR: 'down' }, .45);
      glow(1650, -560, 380, 'rgba(255,207,110,.35)'); text('?', 1650, -540, 560, P.gold, 900);
    });
    bokeh(t, 22);
  } },
  // 28. The hoodie leans in with a comment card. "Schreib's in die Kommentare."
  { t0: ta(15, 0) - .1, capY: -410, sfx: 'pop', draw(t, lt) {
    const cam = camOf(lt, { x: 0, y: -20, z: 1.0 });
    drawBG(cam);
    withCam(cam, () => {
      rocksField(t, cam, ROCKS_A);
      hoodieGlass(-480, 0, .95, { t, mood: 'happy', talk: N(t), look: [.8, .3], armL: 'open', armR: 'point' });
      commentCard(420, 60, 1.05, t, back(prog(t, ta(15, 0), ta(15, 0) + .45)));
      for (let i = 0; i < 6; i++) { const p = ((lt * .5 + i / 6) % 1); heart(420 + Math.sin(i * 2 + t) * 260, 200 - p * 560, 22 + i * 3, i % 2 ? P.coral : P.lav, (1 - p) * clamp(lt * 2)); }
    });
    bokeh(t, 18);
  } },
  // 29. End card with where to get help; both figures small at the side.
  { t0: te(15, lastWord(15)) + .5, capY: 0, draw(t, lt) {
    const cam = camOf(lt, { x: 0, y: 0, z: 1.0 });
    drawBG(cam);
    withCam(cam, () => {
      rocksField(t, cam, ROCKS_A);
      rock(-620, 430, 240, t, 3); mira(-640, 400, .6, { t, mood: 'smile', look: [1, 0], armL: 'down', armR: 'wave' });
      hoodieGlass(-420, 60, .45, { t, mood: 'happy', armL: 'wave', armR: 'rest' });
      const k = back(prog(lt, .1, .6));
      X.save(); X.translate(260, -60); X.scale(k, k);
      X.shadowColor = 'rgba(0,0,0,.5)'; X.shadowBlur = 50; X.shadowOffsetY = 20;
      rr(-560, -210, 1120, 420, 50); X.fillStyle = 'rgba(28,20,60,.92)'; X.fill(); X.shadowColor = 'transparent';
      X.strokeStyle = P.lav; X.lineWidth = 5; X.stroke();
      text('Kommt das oft oder hält lange an?', 0, -120, 50, P.cream, 900);
      text('Sprich mit deiner Hausarztpraxis', 0, -30, 40, P.lav, 800);
      text('oder einer Psychotherapeutin.', 0, 24, 40, P.lav, 800);
      text('TelefonSeelsorge · kostenlos · rund um die Uhr', 0, 104, 36, P.gold, 800);
      text('0800 111 0 111', 0, 156, 46, P.gold, 900);
      X.restore();
    });
    bokeh(t, 18);
  } },
];
