// scenes.js: the shot list. Every shot starts on a spoken word; average shot ~1.9 s.
// Curiosity ladder (open loops): hook -> example -> "das Seltsame" -> "der Haken" -> "eine Frage" -> "die Antwort?" -> payoff.
const ta = (l, i) => WS(l, i), te = (l, i) => WE(l, i);
const MT = t => talkAmp('M', t), ET = t => talkAmp('E', t);
EMPH.clear();
['GEHIRN', 'PROBLEME', 'EXISTIEREN', 'OKAY', 'PUNKT', 'PUNKT?', 'SAUER', 'FILM', 'FALSCHES', 'EGAL?', 'OVERTHINKING', 'SELTSAME:', 'QUÄLEN', 'SONDERN?', 'GRÜBELN', 'PROBLEMLÖSEN', 'SICHER', 'HAKEN:', 'NIE', 'KÖRPER?', 'ECHT', 'HERZRASEN', 'ANSPANNUNG', 'DECKE', 'FRAGE', 'TUN?', 'KLEINSTEN', 'TERMIN', 'SPÄTER', 'JETZT', 'BODEN', 'ATEMZUG', 'NACHRICHT?', 'ZUG!', 'GERNE!', 'NIE', 'KOPF'].forEach(w => EMPH.add(w));
function space(t, cam, tint, rocks = ROCKS_A) { drawBG(cam, tint); }
const R2 = [[-840, -360, 80, 1], [820, -330, 60, 2], [880, 360, 110, 3], [-900, 380, 70, 4]];

const SCENES = [
  // ---- HOOK ----
  // 1. "Dein Gehirn ..." a tiny glowing thing in the dark rushes at us: it is a brain
  { t0: 0, capY: 300, draw(t, lt) {
    const k = eio(prog(lt, 0, 1.6));
    const cam = camOf(lt, { x: 0, y: -40, z: lerp(.25, 1.0, k) });
    space(t, cam);
    withCam(cam, () => { rocksField(t, cam, R2); glow(0, -40, 520, 'rgba(255,143,184,.45)'); brain(0, -40, 1.05, { t, mood: 'happy', armL: .4, armR: 2.6 }); });
    bokeh(t, 22);
  } },
  // 2. "... erschafft manchmal Probleme" the brain at a press stamping out angry problems
  { t0: ta(0, 2) - .08, capY: -400, draw(t, lt) {
    const cam = camOf(lt, { x: lerp(-80, 60, lt / 1.4), y: 0, z: 1 });
    space(t, cam);
    withCam(cam, () => {
      rocksField(t, cam, R2);
      body(() => rr(-1100, 240, 2200, 90, 40), '#2c2a5e', '#1e1c45', P.rim, 0, 10, 4);
      for (let i = 0; i < 12; i++) { X.fillStyle = '#55507f'; circ(-1050 + ((i * 190 + t * 300) % 2200), 285, 22); X.fill(); }
      for (let i = 0; i < 4; i++) { const x = -200 + ((i * 330 + lt * 330) % 1320); if (x > -150) problem(x + 120, 140, .8, t, { seed: i }); }
      machine(-520, 30, .9, t, 'PROBLEM-PRESSE', 2);
      brain(-520, -330, .6, { t, mood: 'proud', armL: 2.2, armR: 1.2 + Math.sin(t * 10) * .4, hat: true });
    });
  } },
  // 3. "... die überhaupt nicht existieren." a hand swipes through: it's a hologram
  { t0: ta(0, 5) - .08, capY: 330, draw(t, lt) {
    const cam = camOf(lt, { x: 0, y: -40, z: lerp(1.15, 1.25, lt / 1.8) });
    space(t, cam, 'rgba(40,140,180,.12)');
    const h = eo(prog(t, ta(0, 7) - .1, ta(0, 8) + .2));
    withCam(cam, () => {
      problem(0, -40, 2.2, t, { holo: h, seed: 3 });
      X.save(); X.translate(lerp(900, -700, eio(prog(t, ta(0, 7) - .15, ta(0, 8) + .4))), 40); X.rotate(-1.5); hand(0, 0, 1.2); X.restore();
    });
  } },
  // 4. "Und du merkst es nicht mal." Mira strolls happily; a holographic monster tails her
  { t0: ta(0, 9) - .1, tr: 'whip', capY: -380, draw(t, lt) {
    const cam = camOf(lt, { x: lerp(-100, 100, lt / 1.7), y: 0, z: 1 });
    space(t, cam);
    withCam(cam, () => {
      rock(-40, 360, 600, t, 5);
      problem(-450 + lt * 60, -60, 1.3, t, { holo: 1, seed: 7 });
      mira(120 + lt * 60, 360, .9, { t: t * 1.5, mood: 'smile', look: [1, 0], armL: 'down', armR: 'down' });
      for (let i = 0; i < 3; i++) { const k = (t * .8 + i / 3) % 1; X.save(); X.globalAlpha = 1 - k; text('♪', 280 + lt * 60 + k * 120, -200 - k * 120 - i * 10, 60, P.mint, 900); X.restore(); }
    });
    bokeh(t, 16);
  } },
  // ---- THE EXAMPLE ----
  // 5. "Beispiel: Du schreibst einer Freundin." the phone, a draft being typed and sent
  { t0: ta(1, 0) - .1, tr: 'whip', capY: -330, capX: 260, draw(t, lt) {
    const sendAt = ta(1, 4) + .3;
    const cam = camOf(lt, { x: 0, y: 0, z: lerp(.92, 1, eio(lt / 1.6)) });
    space(t, cam, 'rgba(10,30,60,.2)');
    withCam(cam, () => {
      phone(-500, 0, .86, t, { draft: { text: ME, a: ta(1, 1), b: ta(1, 4) - .05, send: sendAt }, msgs: [{ me: true, text: ME, at: sendAt }], glowA: .7 });
      mira(560, 760, 1.25, { t, mood: 'smile', look: [-1, .4], armL: 'hold', armR: 'down', tilt: -.06 });
    });
  } },
  // 6. "Und sie antwortet nur:" typing dots ... suspense close-up on the phone
  { t0: ta(1, 5) - .08, capY: 0, capX: 400, draw(t, lt) {
    const cam = camOf(lt, { x: 0, y: 180, z: lerp(1.15, 1.3, lt / 1.6) });
    space(t, cam);
    withCam(cam, () => phone(-440, 0, 1, t, { msgs: [{ me: true, text: ME, at: 0 }, { me: false, text: 'Okay.', at: ta(1, 9) }], typing: [ta(1, 5), ta(1, 9)], glowA: .6 }));
  } },
  // 7. "Mit Punkt." we fly into the full stop
  { t0: ta(1, 10) - .08, capY: -380, draw(t, lt) {
    const k = ei(prog(lt, .05, .85));
    const cam = camOf(lt, { x: lerp(0, 0, k), y: 0, z: lerp(1, 9, k) });
    space(t, cam, 'rgba(255,255,255,.0)');
    X.fillStyle = '#fff'; X.fillRect(0, 0, W, H);
    withCam(cam, () => { text('Okay', -30, 0, 230, P.ink, 800, 'right'); circ(20, 70, 26); X.fillStyle = P.coral; X.fill(); glow(20, 70, 160, 'rgba(255,111,125,.5)', 1 - k); });
    if (k > .3) { X.fillStyle = `rgba(255,111,125,${(k - .3) * 1.4})`; circ(W / 2 + 20, H / 2 + 70 * 0, (k - .3) * 2400); X.fill(); }
  } },
  // ---- THE SPIRAL STARTS ----
  // 8. "Okay... mit Punkt?" Mira's face lit by the phone
  { t0: ta(2, 0) - .1, tr: 'zoom', capY: 330, draw(t, lt) {
    const cam = camOf(lt, { x: 0, y: -60, z: lerp(1.05, 1.18, lt / 2.4) });
    space(t, cam);
    withCam(cam, () => { glow(-60, -180, 500, 'rgba(160,200,255,.45)'); mira(-60, 640, 1.55, { t, mood: 'worried', look: [0, .6], talk: MT(t), armL: 'hold', armR: 'hold' }); });
  } },
  // 9. "Ist sie sauer auf mich?" an imagined, furious Lena in a thought bubble
  { t0: ta(2, 3) - .1, capY: 380, draw(t, lt) {
    const cam = camOf(lt, { x: 0, y: 0, z: 1.02 });
    space(t, cam, 'rgba(120,20,40,.15)');
    withCam(cam, () => {
      mira(-560, 760, 1.1, { t, mood: 'scared', look: [1, -.8], talk: MT(t), armL: 'hold', armR: 'down' });
      const k = back(prog(lt, 0, .35), 2);
      for (let i = 0; i < 3; i++) { circ(-330 + i * 70, -150 - i * 60, (14 + i * 8) * k); X.fillStyle = P.cream; X.fill(); }
      X.save(); X.translate(260, -170); X.scale(k, k);
      body(() => cloud([[0, 0, 360, 230], [-250, -80, 140, 120], [250, -90, 150, 130], [0, -160, 180, 120]]), P.cream, '#cdbfae', null, 6, 6);
      person(0, 190, 2.4, 3, t, 'flat');
      X.strokeStyle = P.ink; X.lineWidth = 9; for (const sg of [-1, 1]) { X.beginPath(); X.moveTo(sg * 50, -205); X.lineTo(sg * 12, -185); X.stroke(); }
      for (let i = 0; i < 3; i++) { const kk = (t * 1.6 + i / 3) % 1; X.fillStyle = `rgba(255,111,125,${1 - kk})`; circ(-90 + i * 90, -330 - kk * 100, 20 + kk * 20); X.fill(); }
      X.restore();
    });
  } },
  // 10. "Drei Sekunden später ..." a stopwatch ticks 0:01 0:02 0:03
  { t0: ta(3, 0) - .1, tr: 'whip', dir: -1, capY: 380, draw(t, lt) {
    const cam = camOf(lt, { x: 0, y: -80, z: lerp(1, 1.08, lt / .9) });
    space(t, cam);
    withCam(cam, () => stopwatch(0, -60, .95, 1 + clamp(lt / .7) * 2.2, t));
  } },
  // 11. "... hat dein Kopf schon einen ganzen Film gedreht." iris into the cinema in her head
  { t0: ta(3, 3) - .1, tr: 'iris', capY: 0, draw(t, lt) {
    const cam = camOf(lt, { x: 0, y: 0, z: lerp(1.0, .9, eio(lt / 2.5)) });
    withCam(cam, () => {
      cinema(t, (tt) => {
        X.fillStyle = '#1b1530'; X.fillRect(-760, -400, 1520, 800);
        const c = clamp((t - ta(3, 9)) / .25);
        X.save(); X.translate(0, 40); X.rotate(-.04);
        body(() => rr(-300, -40, 600, 280, 20), '#2b2346', '#1b1530', null, 0, 0);
        for (let i = 0; i < 6; i++) { X.fillStyle = i % 2 ? '#fff' : '#2b2346'; X.beginPath(); X.moveTo(-300 + i * 100, -40); X.lineTo(-240 + i * 100, -40); X.lineTo(-280 + i * 100, 10); X.lineTo(-340 + i * 100, 10); X.fill(); }
        X.save(); X.translate(-300, -40); X.rotate(-.5 * (1 - eo(c))); X.fillStyle = '#2b2346'; X.fillRect(0, -60, 600, 60); for (let i = 0; i < 6; i++) { X.fillStyle = '#fff'; X.beginPath(); X.moveTo(i * 100 + 10, -60); X.lineTo(i * 100 + 70, -60); X.lineTo(i * 100 + 40, 0); X.lineTo(i * 100 - 20, 0); X.fill(); } X.restore();
        text('SZENE 1 · TAKE 1', 0, 120, 48, P.cream, 900);
        X.restore();
      });
    });
  } },
  // 12. "Hab ich was Falsches gesagt?" on the screen: the imagined scene
  { t0: ta(4, 0) - .1, capY: 400, draw(t, lt) {
    const cam = camOf(lt, { x: 0, y: -60, z: lerp(1.1, 1.2, lt / 1.5) });
    withCam(cam, () => cinema(t, tt => filmScene('wrong', t)));
  } },
  // 13. "Mag sie mich nicht mehr?" Lena walks off with others
  { t0: ta(4, 5) - .08, capY: 400, draw(t, lt) {
    const cam = camOf(lt, { x: 0, y: -60, z: lerp(1.25, 1.35, lt / 1.2) });
    withCam(cam, () => cinema(t, tt => filmScene('leave', t)));
  } },
  // 14. "Bin ich allen egal?" pull back: alone on a rock, everyone on far rocks
  { t0: ta(4, 10) - .08, capY: -420, draw(t, lt) {
    const k = eio(prog(lt, 0, 1.3));
    const cam = camOf(lt, { x: 0, y: 0, z: lerp(2.6, .9, k) });
    space(t, cam, 'rgba(20,10,60,.25)');
    withCam(cam, () => filmScene('alone', t));
  } },
  // ---- NAME IT + OPEN LOOP ----
  // 15. "Das ist Overthinking." the carousel of worries spins faster and faster
  { t0: ta(5, 0) - .1, tr: 'zoom', capY: 380, draw(t, lt) {
    const cam = camOf(lt, { x: 0, y: -40, z: 1 });
    space(t, cam);
    const sp = .8 + lt * lt * 2.5;
    withCam(cam, () => { carousel(0, 0, lt, sp, 6, 1); mira(0, 720, 1.15, { t, mood: 'scared', look: [Math.sin(lt * sp * 2) * .9, -.4], armL: 'head', armR: 'head' }); carousel(0, 0, lt + .001, sp, 0); });
  } },
  // 16. "Und das Seltsame:" everything freezes, colour drains, a spotlight
  { t0: ta(5, 3) - .1, capY: 380, draw(t, lt) {
    const cam = camOf(lt * .2, { x: 0, y: -40, z: lerp(1, 1.12, eio(lt / 1.1)) });
    space(t, cam);
    withCam(cam, () => { carousel(0, 0, 0, 0, 6, 1, ta(5, 3) - ta(5, 0) + 1.4); mira(0, 720, 1.15, { t: 0, mood: 'scared', look: [.5, -.4], armL: 'head', armR: 'head' }); });
    desat(.85);
    X.fillStyle = 'rgba(5,3,15,.55)'; X.fillRect(0, 0, W, H);
    X.save(); X.globalCompositeOperation = 'lighter'; glow(W / 2, H / 2 - 120, 520, 'rgba(255,230,180,.25)'); X.restore();
  } },
  // 17. "Dein Gehirn macht das nicht, um dich zu quälen." the brain, hands up, all innocence
  { t0: ta(5, 6) - .1, tr: 'whip', capY: 360, draw(t, lt) {
    const cam = camOf(lt, { x: 0, y: -80, z: lerp(1, 1.06, lt / 2) });
    space(t, cam);
    withCam(cam, () => { rocksField(t, cam, R2); brain(0, -80, 1.25, { t, mood: 'innocent', armL: 2.6 + Math.sin(t * 6) * .1, armR: 2.6 - Math.sin(t * 6) * .1, halo: lt > .9 }); });
    bokeh(t, 20);
  } },
  // 18. "Sondern?" Mira leans in, one eyebrow up
  { t0: ta(6, 0) - .1, capY: 330, draw(t, lt) {
    const cam = camOf(lt, { x: 0, y: -240, z: lerp(1.2, 1.35, eio(lt / 1)) });
    space(t, cam);
    withCam(cam, () => mira(0, 700, 1.5, { t, mood: 'focus', look: [0, 0], talk: MT(t), armL: 'hip', armR: 'chin', tilt: .1 }));
  } },
  // ---- THE MECHANISM ----
  // 19. "Es verwechselt Grübeln mit Problemlösen." the wrong label is slapped on the worry machine
  { t0: ta(7, 0) - .1, tr: 'whip', capY: -410, draw(t, lt) {
    const slap = back(prog(t, ta(7, 4) - .15, ta(7, 4) + .15), 2.5);
    const cam = camOf(lt, { x: 0, y: 40, z: 1 });
    space(t, cam);
    withCam(cam, () => {
      machine(-60, 120, 1.1, t, 'GRÜBELN', 1.4);
      if (slap > 0) { X.save(); X.translate(-60, 286); X.rotate(-.06); X.scale(slap, slap); rr(-300, -50, 600, 100, 20); X.fillStyle = P.gold; X.fill(); text('PROBLEMLÖSEN', 0, 3, 52, P.ink, 900); X.restore(); }
      brain(560, -40, .75, { t, mood: 'proud', armL: 1.9, armR: .4, look: [-1, .3] });
    });
  } },
  // 20. "Es glaubt: Wenn ich nur lange genug nachdenke, bin ich sicher." the safety bar never arrives
  { t0: ta(7, 5) - .1, capY: 380, draw(t, lt) {
    const cam = camOf(lt, { x: 0, y: 0, z: lerp(.98, 1.04, lt / 3) });
    space(t, cam);
    const p = lt < 2.1 ? eo(lt / 2.1) * .99 : lerp(.99, .12, eio(prog(lt, 2.1, 2.5)));
    withCam(cam, () => {
      brain(-560, -60, .8, { t, mood: lt > 2.2 ? 'shock' : 'sweat', armL: .6, armR: 2.2, look: [1, -.3] });
      X.save(); X.translate(-330, -200); X.scale(1.45, 1.45); progressBar(0, 0, 620, 'SICHERHEIT WIRD BERECHNET …', p, P.mint); X.restore();
      for (let i = 0; i < 5; i++) { const a = t * 2 + i; X.fillStyle = `rgba(200,183,255,${.4 + .3 * Math.sin(a)})`; circ(-200 + i * 50, 30, 10); X.fill(); }
    });
  } },
  // ---- THE CATCH ----
  // 21. "Aber hier ist der Haken:" a giant fish hook drops in
  { t0: ta(8, 0) - .1, capY: 380, draw(t, lt) {
    const d = spring(prog(lt, 0, .9), 2.2, 4.5);
    const cam = camOf(lt, { x: 0, y: 0, z: 1 });
    space(t, cam, 'rgba(160,20,50,.18)');
    withCam(cam, () => fishHook(120, lerp(-700, -40, d), 1.1, t));
  } },
  // 22. "Grübeln löst fast nie etwas." the brain sprints on a treadmill, the solution stays put
  { t0: ta(8, 5) - .1, tr: 'whip', capY: -400, draw(t, lt) {
    const cam = camOf(lt, { x: 0, y: 40, z: 1 });
    space(t, cam);
    withCam(cam, () => { treadmill(t); brain(-150, -60 + Math.abs(Math.sin(t * 14)) * -25, .75, { t: t * 3, mood: 'sweat', armL: .2 + Math.sin(t * 14) * .8, armR: .2 - Math.sin(t * 14) * .8, look: [1, 0] }); });
  } },
  // 23. "Es fühlt sich nur so an." felt progress 100%, real progress 0%
  { t0: ta(8, 10) - .1, capY: 400, draw(t, lt) {
    const cam = camOf(lt, { x: 0, y: 0, z: 1.02 });
    space(t, cam);
    withCam(cam, () => {
      X.save(); X.translate(-640, -260); X.scale(1.4, 1.4);
      progressBar(0, 0, 800, 'GEFÜHLT PRODUKTIV', eo(prog(lt, 0, .4)), P.gold);
      progressBar(0, 190, 800, 'WIRKLICH GELÖST', 0, P.coral);
      X.restore();
    });
  } },
  // ---- THE BODY ----
  // 24. "Und dein Körper? Der hält den Film für echt." the projector beam hits Mira
  { t0: ta(9, 0) - .1, tr: 'iris', irisAt: [W / 2, H * .55], capY: -420, draw(t, lt) {
    const cam = camOf(lt, { x: 0, y: 0, z: 1 });
    space(t, cam);
    withCam(cam, () => {
      const on = prog(t, ta(9, 3) - .1, ta(9, 3) + .2);
      X.save(); X.globalAlpha = .25 * on + .05; X.fillStyle = '#cfe3ff'; X.beginPath(); X.moveTo(-900, -500); X.lineTo(160, -300); X.lineTo(160, 300); X.closePath(); X.fill(); X.restore();
      body(() => rr(-1000, -560, 160, 120, 20), '#2c2a5e', '#1e1c45', null, 0, 6); circ(-840, -500, 40); X.fillStyle = '#cfe3ff'; X.fill();
      X.save(); X.translate(Math.sin(t * 40) * 6 * on, 0);
      mira(260, 560, 1.15, { t, mood: on > .5 ? 'scared' : 'worried', look: [-1, -.2], armL: 'front', armR: 'down' });
      if (on > 0) { X.save(); X.globalAlpha = .35 * on; X.globalCompositeOperation = 'lighter'; X.fillStyle = '#9fc6ff'; circ(260, -40, 300); X.fill(); X.restore(); }
      X.restore();
    });
  } },
  // 25. "Herzrasen."
  { t0: ta(9, 9) - .1, capY: 330, draw(t, lt) {
    const cam = camOf(lt, { x: 0, y: -60, z: 1 + lt * .2 });
    space(t, cam, `rgba(180,20,50,${.2 + .1 * Math.sin(t * 20)})`);
    withCam(cam, () => iconHeart(0, -80, t * 2.2, 1.9));
  } },
  // 26. "Anspannung." shoulders up, tension zigzags
  { t0: ta(9, 10) - .08, capY: 360, draw(t, lt) {
    const cam = camOf(lt, { x: Math.sin(t * 50) * 5, y: -40, z: 1.35 });
    space(t, cam);
    withCam(cam, () => {
      mira(0, 660, 1.3, { t: 0, mood: 'scared', look: [0, 0], armL: [.25, -.4], armR: [.25, -.4] });
      X.strokeStyle = P.coral; X.lineWidth = 10; X.lineCap = 'round';
      for (const sg of [-1, 1]) for (let i = 0; i < 3; i++) { X.beginPath(); const x0 = sg * (190 + i * 50), y0 = -190 - i * 40; X.moveTo(x0, y0); X.lineTo(x0 + sg * 20, y0 - 30); X.lineTo(x0 - sg * 5, y0 - 55); X.lineTo(x0 + sg * 25, y0 - 85); X.stroke(); }
    });
  } },
  // 27. "Nächte, in denen du an die Decke starrst." top-down: in bed, 03:12
  { t0: ta(9, 11) - .1, tr: 'whip', capY: -100, draw(t, lt) {
    const cam = camOf(lt, { x: 0, y: -100, z: lerp(.75, .82, lt / 2), r: -.05 });
    withCam(cam, () => { bedTop(t, { clock: lt > 1.2 ? '03:13' : '03:12' }); carousel(0, 0, t * .3, .4, 4, .55); });
    X.fillStyle = 'rgba(10,10,50,.28)'; X.fillRect(0, 0, W, H);
  } },
  // 28. "Und wie komm ich da raus?" she sits up and looks right at us
  { t0: ta(10, 0) - .1, capY: 360, draw(t, lt) {
    const cam = camOf(lt, { x: 0, y: -120, z: lerp(1.3, 1.45, lt / 1.6) });
    space(t, cam, 'rgba(10,10,50,.2)');
    withCam(cam, () => mira(0, 700, 1.4, { t, mood: 'worried', look: [0, 0], talk: MT(t), armL: 'shrug', armR: 'shrug' }));
  } },
  // ---- THE WAY OUT ----
  // 29. "Mit einer Frage, die sich fast niemand stellt:" a sealed golden card turns slowly
  { t0: ta(11, 0) - .1, tr: 'zoom', capY: 380, draw(t, lt) {
    const cam = camOf(lt, { x: 0, y: -60, z: lerp(.85, 1.05, eio(lt / 2.5)) });
    space(t, cam);
    withCam(cam, () => { rocksField(t, cam, R2); questionCard(0, -60, 1, t, 0); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + t * .5; star4(Math.cos(a) * 560, -60 + Math.sin(a) * 330, 12, P.gold, .6); } });
    bokeh(t, 24);
  } },
  // 30. "Kann ich gerade etwas tun?" the card flips open: JA / NEIN
  { t0: ta(11, 8) - .15, capY: 400, draw(t, lt) {
    const cam = camOf(lt, { x: 0, y: -60, z: 1.08 });
    space(t, cam);
    withCam(cam, () => questionCard(0, -80, 1.1, t, eio(prog(lt, 0, .4))));
    bokeh(t, 20);
  } },
  // 31. "Wenn ja: Mach den kleinsten Schritt." one small step up
  { t0: ta(12, 0) - .1, tr: 'whip', capY: -410, draw(t, lt) {
    const cam = camOf(lt, { x: 0, y: 0, z: 1 });
    space(t, cam, 'rgba(20,120,80,.15)');
    const st = eio(prog(t, ta(12, 4), ta(12, 5) + .3));
    withCam(cam, () => {
      stairs(t);
      mira(lerp(-740, -450, st), lerp(260, 150, st) - Math.sin(st * Math.PI) * 60, .8, { t, mood: st > .5 ? 'smile' : 'focus', look: [1, -.3], armL: 'down', armR: st > .2 && st < .9 ? 'front' : 'down' });
      if (st > .95) for (let i = 0; i < 8; i++) star4(-450 + (hash(i) - .5) * 300, 0 - hash(i + 2) * 200, 14, P.gold, 1 - prog(t, ta(12, 5) + .3, ta(12, 5) + 1));
    });
  } },
  // 32. "Wenn nein: Schreib den Gedanken auf und gib ihm einen Termin." writing it down
  { t0: ta(12, 6) - .1, capY: -420, draw(t, lt) {
    const cam = camOf(lt, { x: 0, y: 40, z: lerp(1, 1.05, lt / 2.7) });
    space(t, cam);
    withCam(cam, () => notebook(0, 80, 1.15, t, ta(12, 8), ta(12, 16) + .2));
  } },
  // 33. "Später. Nicht jetzt." the worry goes into a box marked LATER, lid shut, stamped
  { t0: ta(12, 17) - .1, capY: -420, draw(t, lt) {
    const cam = camOf(lt, { x: 0, y: 40, z: 1 });
    space(t, cam);
    const drop = eio(prog(lt, 0, .5)), close = prog(lt, .55, .85), st = prog(t, ta(12, 18), ta(12, 18) + .25);
    withCam(cam, () => {
      if (close < .9) problem(0, lerp(-420, 60, drop), lerp(1, .6, drop), t, { holo: .4, seed: 2 });
      laterBox(0, 200, 1.2, t, close, st);
    });
  } },
  // 34. "Dann hol dich zurück ins Jetzt." iris: back to the present, a calm green glow
  { t0: ta(13, 0) - .1, tr: 'iris', capY: -420, draw(t, lt) {
    const cam = camOf(lt, { x: 0, y: 0, z: lerp(1, 1.05, lt / 2) });
    space(t, cam, 'rgba(20,110,100,.22)');
    withCam(cam, () => { rock(0, 330, 420, t, 6); mira(0, 330, .95, { t, mood: 'calm', look: [0, 0], armL: 'down', armR: 'down' }); for (let i = 0; i < 3; i++) { const k = (t * .5 + i / 3) % 1; X.strokeStyle = `rgba(124,240,198,${.6 * (1 - k)})`; X.lineWidth = 6; ell(0, 330, 200 + k * 500, 40 + k * 100); X.stroke(); } });
  } },
  // 35. "Füße auf den Boden." feet press down, the ground lights up
  { t0: ta(13, 6) - .1, capY: -380, draw(t, lt) {
    const cam = camOf(lt, { x: 0, y: 260, z: 1.6 });
    space(t, cam, 'rgba(20,110,100,.22)');
    const press = eo(prog(lt, .1, .45));
    withCam(cam, () => {
      ell(0, 330, 700, 120); X.fillStyle = '#2f9c66'; X.fill(); ell(0, 320, 700, 100); X.fillStyle = '#4fc98a'; X.fill();
      glow(0, 330, 500, 'rgba(124,240,198,.7)', press);
      for (let i = 0; i < 2; i++) { const k = (lt * .9 + i * .5) % 1; X.strokeStyle = `rgba(255,255,255,${.7 * (1 - k) * press})`; X.lineWidth = 6; ell(0, 330, 120 + k * 560, 20 + k * 90); X.stroke(); }
      mira(0, 330 + press * 4, .95, { t: 0, mood: 'closed', armL: 'down', armR: 'down' });
    });
  } },
  // 36. "Ein langer Atemzug." the breath circle
  { t0: ta(13, 10) - .1, capY: -400, draw(t, lt) {
    const cam = camOf(lt, { x: 0, y: 0, z: 1 });
    space(t, cam, 'rgba(20,110,100,.22)');
    const R = 220 + 200 * Math.sin(Math.min(1, lt / 1.5) * Math.PI);
    withCam(cam, () => { for (let i = 3; i >= 0; i--) { X.fillStyle = `rgba(124,240,198,${.07 + i * .03})`; circ(0, 40, R + i * 60); X.fill(); } X.strokeStyle = 'rgba(200,255,235,.8)'; X.lineWidth = 6; circ(0, 40, R); X.stroke(); mira(0, 760, 1.15, { t: t * .5, mood: 'closed', armL: 'down', armR: 'down' }); });
  } },
  // ---- THE PAYOFF ----
  // 37. "Ach, übrigens..." the phone buzzes on the table
  { t0: ta(14, 0) - .1, tr: 'whip', capY: -400, draw(t, lt) {
    const cam = camOf(lt, { x: 0, y: 0, z: 1 });
    X.fillStyle = '#b86b3c'; X.fillRect(0, 0, W, H);
    withCam(cam, () => {
      for (let i = -6; i < 7; i++) { X.fillStyle = i % 2 ? 'rgba(0,0,0,.06)' : 'rgba(255,255,255,.04)'; X.fillRect(-1200, i * 120, 2400, 60); }
      body(() => rr(380, -380, 320, 240, 30), '#ff6f7d', '#cf4659', P.rim, 6, 6); ell(540, -370, 130, 26); X.fillStyle = '#5a2c1b'; X.fill();
      phone(-120, 60, .62, t, { buzz: prog(lt, .1, .2) * (1 - prog(lt, 1.1, 1.3)), msgs: [{ me: true, text: ME, at: 0 }, { me: false, text: 'Okay.', at: 0 }], rot: -.25, glowA: .8 });
      for (const sg of [-1, 1]) for (let i = 0; i < 3; i++) { X.strokeStyle = `rgba(255,255,255,${(.7 - i * .18) * (Math.sin(t * 18) > 0 ? 1 : .5)})`; X.lineWidth = 10; X.beginPath(); X.arc(-120, 60, 400 + i * 60, sg > 0 ? -.35 : Math.PI - .35, sg > 0 ? .35 : Math.PI + .35); X.stroke(); }
    });
  } },
  // 38. "... die Antwort auf die Nachricht?" close on the phone: Lena is typing ...
  { t0: ta(14, 2) - .1, capY: 0, capX: 400, draw(t, lt) {
    const cam = camOf(lt, { x: 0, y: 160, z: lerp(1.15, 1.32, lt / 2) });
    space(t, cam);
    withCam(cam, () => phone(-440, 0, 1, t, { msgs: [{ me: true, text: ME, at: 0 }, { me: false, text: 'Okay.', at: 0 }, { me: false, text: 'Sorry, war im Zug!', at: ta(15, 0) - .05 }, { me: false, text: 'Klar, gerne! ♥', at: ta(15, 4) - .05 }], typing: [ta(14, 2), ta(15, 0) - .05], glowA: .7 }));
  } },
  // 39. "Sorry, war im Zug! Klar, gerne!" Mira reads it out and laughs; the imagined anger pops
  { t0: ta(15, 0) - .1, capY: 380, draw(t, lt) {
    const cam = camOf(lt, { x: 0, y: -40, z: 1 });
    space(t, cam);
    const pop2 = prog(t, ta(15, 4), ta(15, 4) + .35);
    withCam(cam, () => {
      if (pop2 < 1) { X.save(); X.translate(380, -260); X.scale(1 + pop2 * .3, 1 + pop2 * .3); X.globalAlpha = 1 - pop2; body(() => cloud([[0, 0, 260, 170], [-160, -60, 110, 90], [170, -60, 120, 100]]), P.cream, '#cdbfae', null, 6, 6); person(0, 130, 1.8, 3, t, 'flat'); X.restore(); }
      if (pop2 > 0) for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, d = 120 + eo(pop2) * 380; X.fillStyle = `rgba(246,239,226,${1 - pop2})`; circ(380 + Math.cos(a) * d, -260 + Math.sin(a) * d * .7, 14); X.fill(); }
      mira(-380, 700, 1.2, { t, mood: t > ta(15, 3) ? 'smile' : 'focus', look: [.6, .5], talk: MT(t), armL: 'hold', armR: t > ta(15, 4) ? 'up' : 'down' });
      phone(-140, 180, .32, t, { msgs: [{ me: false, text: 'Klar, gerne! ♥', at: 0 }] });
      if (t > ta(15, 4)) for (let i = 0; i < 18; i++) { const k = prog(t, ta(15, 4), ta(15, 4) + 1.6); X.save(); X.translate((hash(i) - .5) * 1600, -600 + k * 1300 * (.6 + hash(i + 1) * .5)); X.rotate(t * 4 + i); X.fillStyle = CROWD_COLS[i % 8]; X.fillRect(-12, -6, 24, 12); X.restore(); }
    });
  } },
  // 40. "Das Problem hat nie existiert." the hologram problem dissolves to pixels; the brain looks sheepish
  { t0: ta(16, 0) - .1, tr: 'zoom', capY: 380, draw(t, lt) {
    const cam = camOf(lt, { x: 0, y: -60, z: 1 });
    space(t, cam);
    const d = prog(lt, .3, 1.3);
    withCam(cam, () => {
      rocksField(t, cam, R2);
      if (d < 1) problem(220, -120, 1.3, t, { holo: 1, seed: 5 });
      for (let i = 0; i < 60; i++) { if (d <= 0) break; const a = hash(i) * TAU, r = hash(i + 7) * 110 + eo(d) * 600; X.fillStyle = `rgba(143,230,255,${1 - d})`; X.fillRect(220 + Math.cos(a) * r, -120 + Math.sin(a) * r - d * 200, 14, 14); }
      brain(-420, 0, .85, { t, mood: 'sheepish', armL: .5, armR: 2.9 });
    });
    bokeh(t, 18);
  } },
  // 41. "Nur in deinem Kopf." pull back to Mira's silhouette in profile, a tiny spark in her head; recap card
  { t0: ta(16, 5) - .1, capY: 0, draw(t, lt) {
    const k = eio(prog(lt, 0, 2.5));
    const cam = camOf(lt, { x: 0, y: lerp(-200, 0, k), z: lerp(3.2, 1, k) });
    space(t, cam);
    withCam(cam, () => {
      X.fillStyle = '#2a1f4a'; circ(0, -120, 300); X.fill(); X.beginPath(); X.moveTo(-200, 120); X.quadraticCurveTo(0, 300, 260, 600); X.lineTo(-420, 600); X.closePath(); X.fill();
      X.strokeStyle = P.rim; X.lineWidth = 8; X.beginPath(); X.arc(0, -120, 300, -1.2, .6); X.stroke();
      glow(40, -180, 200, 'rgba(255,143,184,.6)'); brain(40, -180, .3, { t, mood: 'happy', armL: .3, armR: .3 });
    });
    bokeh(t, 22);
    const r = eo(prog(t, te(16, 8) + .55, te(16, 8) + 1.2));
    if (r > 0) { X.fillStyle = `rgba(8,5,20,${.5 * r})`; X.fillRect(0, 0, W, H); recap(r); }
  } },
];
