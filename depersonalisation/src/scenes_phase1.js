// scenes.js: PHASE 1 test shots (four stills to match against the Derealisation reference).
const ta = (l, i) => WS(l, i), te = (l, i) => WE(l, i);
const M = t => talkAmp('M', t), N = t => talkAmp('N', t);
function desatRect(a, x, y, w, h) { if (a <= 0) return; X.save(); X.globalCompositeOperation = 'saturation'; X.globalAlpha = clamp(a); X.fillStyle = '#808080'; X.fillRect(x, y, w, h); X.restore(); }
function lightBeams(t, a = 1) { // soft diagonal light shafts like the reference's close-ups
  X.save(); X.globalAlpha = .07 * a; X.fillStyle = '#e8ecff'; X.translate(W * .35, 0); X.rotate(-.42);
  const sh = Math.sin(t * .3) * 40; X.fillRect(-120 + sh, -400, 150, 2200); X.fillRect(90 + sh, -400, 60, 2200); X.restore();
}

const SCENES = [
  // 1. Mira's room at night: she looks at her own hand
  { t0: 0, capY: -390, draw(t, lt) {
    const cam = camOf(lt + 9, { x: lerp(-60, -20, eio(lt / 3)), y: lerp(40, 20, lt / 3), z: lerp(1.1, 1.16, eio(lt / 3)) });
    withCam(cam, () => zimmer(t, { mood: 'worried', look: [1, -.45], talk: M(t), armL: 'table', armR: [1.55, 1.45], tilt: -.05, lag: .25 }));
  } },
  // 2. "Ich bin die Depersonalisation." the glass hoodie, big, with the name
  { t0: 3, capY: 240, draw(t, lt) {
    const cam = camOf(lt, { x: 0, y: -40, z: lerp(.98, 1.06, eio(lt / 2.3)) });
    drawBG(cam);
    withCam(cam, () => {
      rocksField(t, cam, ROCKS_A);
      const burst = prog(t, 3.5, 4.8);
      for (let i = 0; i < 3; i++) { X.strokeStyle = `rgba(200,183,255,${(1 - burst) * .7 + .15})`; X.lineWidth = 10; circ(0, -60, 240 + eo(burst) * 380 + i * 70); X.stroke(); }
      hoodieGlass(0, -10, 1.0, { t, mood: 'happy', talk: N(t), armL: 'open', armR: 'wave' });
      for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + t * .4, r = 470 + Math.sin(t * 2 + i) * 30; star4(Math.cos(a) * r, -60 + Math.sin(a) * r * .5, 10, i % 2 ? P.gold : P.lav, .55); }
    });
    bokeh(t, 24);
  } },
  // 3. dialogue: Mira on her rock, the hoodie floats over and points at her
  { t0: 6, capY: -390, draw(t, lt) {
    const cam = camOf(lt, { x: lerp(-60, 40, eio(lt / 3)), y: 30, z: 1.02 });
    drawBG(cam);
    withCam(cam, () => {
      rocksField(t, cam, [[-860, -380, 70, 1], [820, -360, 60, 2], [330, -470, 40, 5]]);
      rock(-560, 360, 300, t, 3);
      mira(-600, 360, .86, { t, mood: 'worried', look: [1, -.4], talk: M(t), armL: 'down', armR: 'hold' });
      hoodieGlass(260, 80, .95, { t, mood: 'calm', talk: N(t), look: [-.8, .2], armL: [210, -10, -.12], armR: 'low' });
    });
    bokeh(t, 18);
  } },
  // 4. close-up: her hand moves, and a glass copy of it trails a beat behind
  { t0: 9, capY: -390, draw(t, lt) {
    const cam = camOf(lt, { x: 0, y: 0, z: lerp(1, 1.05, lt / 3) });
    drawBG(cam, 'rgba(30,40,90,.35)');
    lightBeams(t);
    withCam(cam, () => {
      const wav = Math.sin(t * 1.6) * .12, wavLag = Math.sin((t - .45) * 1.6) * .12;
      ghostHand(150, 250, 1.6, wavLag + .2, .9, t);
      hand(-20, 300, 1.6, wav);
      for (let i = 0; i < 18; i++) { const a = hash(i + 7) * TAU, r = 280 + hash(i + 2) * 420; star4(Math.cos(a) * r, -100 + Math.sin(a) * r * .6, 5 + hash(i) * 7, i % 3 ? P.lav : '#fff', .35 + .4 * Math.abs(Math.sin(t * 2 + i))); }
    });
    bokeh(t, 14, .7);
  } },
];
