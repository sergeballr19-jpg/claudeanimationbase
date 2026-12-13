// scenes.js: the shot list. Each scene starts on a spoken word (WS(line, word)) so cuts land on the voice.
const ta = (l, i) => WS(l, i), te = (l, i) => WE(l, i);
const M = t => talkAmp('M', t), N = t => talkAmp('N', t);
function desatRect(a, x, y, w, h) { if (a <= 0) return; X.save(); X.globalCompositeOperation = 'saturation'; X.globalAlpha = clamp(a); X.fillStyle = '#808080'; X.fillRect(x, y, w, h); X.restore(); }

const SCENES = [
  // 1. the café: the room slowly turns into a cardboard set
  { t0: 0, capY: -330, draw(t, lt) {
    const u = eio(prog(t, 2.0, 4.3));
    const cam = camOf(lt + 9, { x: lerp(120, 260, eio(lt / 5)), y: lerp(80, 40, lt / 5), z: lerp(1.25, 1.5, eio(lt / 5)) });
    withCam(cam, () => cafe(t, { u, mood: t < 1.9 ? 'calm' : 'worried', look: [Math.sin(t * 1.3) * .8 - .2, -.2], talk: M(t), tilt: Math.sin(t * .8) * .04 }));
    desat(u * .7); glassSheet(u * .85, t);
  } },
  // 2. reveal: the café is a tiny stage in the void, and a living pane hangs in front of it
  { t0: 5.0, draw(t, lt) {
    const k = eio(lt / 1.7);
    const cam = camOf(lt, { x: lerp(-380, 0, k), y: lerp(40, 0, k), z: lerp(2.6, 1, k) });
    drawBG(cam);
    withCam(cam, () => {
      rocksField(t, cam, ROCKS_A);
      rock(-380, 245, 430, t * .3, 9);
      X.save(); X.translate(-380, 70); X.scale(.32, .32); X.filter = 'saturate(.35)'; cafe(t, { u: 1, mood: 'worried', look: [1, -.4] }); X.filter = 'none';
      X.strokeStyle = 'rgba(255,255,255,.5)'; X.lineWidth = 8; X.strokeRect(-960, -540, 1920, 1080); X.restore();
      nebel(430, -30, 1.05, { t, mood: 'happy', hands: [[-230, 140], [220, 120 + Math.sin(t * 4) * 20]], look: [-.6, .2] });
    });
    bokeh(t, 20);
  } },
  // 3. "Wer bist du?" close on Mira, the pane's glow on her face
  { t0: ta(2, 0) - .12, draw(t, lt) {
    const cam = camOf(lt, { x: 0, y: 0, z: lerp(1, 1.08, lt / 1.4) });
    drawBG(cam);
    withCam(cam, () => {
      nebel(820, -60, 1.7, { t, mood: 'calm', look: [-1, .3] });
      glow(-380, -150, 500, 'rgba(160,190,255,.35)');
      mira(-380, 640, 1.5, { t, mood: 'scared', look: [1, -.8], talk: M(t), armL: 'down', armR: 'front' });
    });
    bokeh(t, 16);
  } },
  // 4. "Ich bin die Derealisation."
  { t0: ta(3, 0) - .1, capY: 240, draw(t, lt) {
    const cam = camOf(lt, { x: 0, y: -40, z: lerp(.96, 1.08, eio(lt / 2.3)) });
    drawBG(cam);
    withCam(cam, () => {
      rocksField(t, cam, ROCKS_A);
      const burst = prog(t, ta(3, 3), ta(3, 3) + 1.1);
      if (burst > 0 && burst < 1) for (let i = 0; i < 3; i++) { X.strokeStyle = `rgba(200,183,255,${(1 - burst) * .8})`; X.lineWidth = 10; circ(0, -60, 200 + eo(burst) * 500 + i * 70); X.stroke(); }
      nebel(0, -20, 1.2, { t, mood: 'happy', talk: N(t), hands: [[-280, 60 + Math.sin(t * 3) * 30], [290, -40 + Math.sin(t * 5) * 50]] });
      for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + t * .4, r = 420 + Math.sin(t * 2 + i) * 30; star4(Math.cos(a) * r, -60 + Math.sin(a) * r * .5, 10, i % 2 ? P.gold : P.lav, .5 * clamp(burst * 3)); }
    });
    bokeh(t, 24);
  } },
  // 5. "...eine Glasscheibe zwischen dich und die Welt geschoben."
  { t0: ta(3, 4) - .1, capY: -390, draw(t, lt) {
    const land = ta(3, 8) + .15, k = spring(prog(t, ta(3, 8) - .25, land + .5), 2.4, 4.5);
    const cam = camOf(lt, { x: lerp(-120, 80, eio(lt / 4.2)), y: 20, z: 1 });
    drawBG(cam);
    withCam(cam, () => {
      rock(-600, 340, 260, t, 3); rock(560, 330, 300, t, 4);
      const g = clamp(prog(t, land, land + .8));
      X.filter = g > 0 ? `blur(${(g * 7).toFixed(1)}px)` : 'none'; globe(560, 30, 240, t, g); X.filter = 'none';
      desatRect(g * .85, 60, -600, 1200, 1200);
      mira(-600, 340, .8, { t, mood: g > .3 ? 'worried' : 'calm', look: [1, 0], armL: 'down', armR: g > .5 ? 'point' : 'down' });
      nebel(60, lerp(-1300, 0, k), 1.05, { t, mood: 'calm', look: [-.5, 0] });
    });
    bokeh(t, 18);
  } },
  // 6. "Bin ich verrückt?"
  { t0: ta(4, 0) - .12, capY: 230, draw(t, lt) {
    const cam = camOf(lt, { x: 0, y: 0, z: lerp(1.0, 1.15, lt / 1.5), r: lt * .05 });
    drawBG(cam, 'rgba(60,10,60,.25)');
    withCam(cam, () => {
      for (let i = 0; i < 9; i++) { X.strokeStyle = i % 2 ? 'rgba(200,120,255,.35)' : 'rgba(124,240,198,.25)'; X.lineWidth = 26; X.beginPath(); X.arc(0, -150, 140 + i * 85, t * (i % 2 ? 1.2 : -.9) + i, t * (i % 2 ? 1.2 : -.9) + i + 3.6); X.stroke(); }
      for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + t * .6; text('?', Math.cos(a) * 560, -150 + Math.sin(a) * 300, 90 + hash(i) * 50, i % 2 ? P.coral : P.lav, 900); }
      rock(0, 330, 300, t, 7);
      mira(0, 330, .9, { t: t * 2.2, mood: 'scared', look: [Math.sin(t * 6) * .8, -.3], talk: M(t), armL: 'head', armR: 'head' });
    });
  } },
  // 7. "Nein."
  { t0: ta(5, 0) - .1, capY: 260, draw(t, lt) {
    const cam = camOf(lt, { x: 0, y: -60, z: 1.05 });
    drawBG(cam);
    withCam(cam, () => { rocksField(t, cam, ROCKS_A); nebel(0, 0, 1.4, { t, mood: 'kind', look: [Math.sin(t * 7) * .5, 0], hands: [[300, -40 + Math.sin(t * 9) * 12], [-300, 160]] }); });
    bokeh(t, 20);
  } },
  // 8. the reality-check card
  { t0: ta(5, 1) - .1, capY: 400, draw(t, lt) {
    const cam = camOf(lt, { x: 60, y: 0, z: lerp(.9, .98, eio(lt / 1.5)) });
    drawBG(cam);
    withCam(cam, () => {
      rocksField(t, cam, ROCKS_A);
      nebel(740, 60, 1.1, { t, mood: t > ta(5, 16) ? 'happy' : 'calm', look: [-1, 0], hands: [[-230, 40], [200, 150]] });
      checkCard(-140, -70, t, [
        { label: 'Du merkst: nur ein Gefühl', ok: true, at: ta(5, 2) },
        { label: 'Die Welt wirkt unecht', ok: true, at: ta(5, 8) },
        { label: 'Wahn oder Halluzination', ok: false, at: ta(5, 12) },
      ], { at: ta(5, 16), label: 'KEINE PSYCHOSE' }, 1.12);
    });
    bokeh(t, 14);
  } },
  // 9. "Und warum passiert das?"
  { t0: ta(6, 0) - .12, draw(t, lt) {
    const cam = camOf(lt, { x: lerp(-60, 60, lt / 2.3), y: 0, z: 1.02 });
    drawBG(cam);
    withCam(cam, () => {
      rocksField(t, cam, ROCKS_A); rock(-460, 360, 280, t, 2);
      mira(-460, 360, .85, { t, mood: 'focus', look: [.8, -.6], talk: M(t), armL: 'hip', armR: 'chin', tilt: .08 });
      // a question mark drawn from glowing dots
      const k = eo(prog(lt, .1, 1.6));
      const pts = []; for (let i = 0; i <= 40; i++) { const a = -Math.PI * 1.0 + i / 40 * Math.PI * 1.5; pts.push([480 + Math.cos(a) * 150, -220 + Math.sin(a) * 150]); }
      for (let i = 0; i <= 10; i++) pts.push([480, -70 + i * 14]);
      pts.forEach(([x, y], i) => { if (i / pts.length > k) return; glow(x, y, 26, 'rgba(255,207,110,.6)'); circ(x, y, 8); X.fillStyle = P.gold; X.fill(); });
      if (k > .95) { glow(480, 140, 60, 'rgba(255,207,110,.7)'); circ(480, 140, 22); X.fillStyle = P.gold; X.fill(); }
    });
    bokeh(t, 18);
  } },
  // 10. Stress. Angst. Zu wenig Schlaf.
  { t0: ta(7, 0) - .15, capY: 340, draw(t, lt) {
    const cam = camOf(lt, { x: 0, y: -40, z: 1 });
    drawBG(cam, `rgba(120,20,40,${.12 + .08 * Math.sin(t * 7)})`);
    withCam(cam, () => {
      iconStress(-580, -40, t, pop(t, ta(7, 0)));
      iconHeart(0, -100, t, pop(t, ta(7, 1)));
      iconMoon(560, -130, t, pop(t, ta(7, 4) - .1));
    });
    bokeh(t, 14);
  } },
  // 11. the nervous system hits the emergency stop and turns feelings down
  { t0: ta(7, 5) - .1, capY: -410, draw(t, lt) {
    const pressAt = ta(7, 7);
    const handY = lerp(-560, -40, eio(prog(t, pressAt - .35, pressAt))), press = clamp(prog(t, pressAt - .05, pressAt + .08)) * (1 - .5 * prog(t, pressAt + .5, pressAt + .9));
    const warn = clamp(prog(t, pressAt, pressAt + .1)), lower = prog(t, ta(7, 11), te(7, 14) + .2);
    const shake = warn * (1 - prog(t, pressAt + .1, pressAt + .7)) * 10;
    const cam = camOf(lt, { x: Math.sin(t * 60) * shake, y: 40, z: lerp(.98, 1.04, eio(lt / 4)) });
    drawBG(cam, `rgba(200,30,60,${warn * .15 * (1 - lower)})`);
    withCam(cam, () => {
      controlDesk(t, press, lower, warn * (1 - lower * .7));
      // only the pane's glass hand reaches in
      X.save(); X.translate(380, handY - 40); ell(0, 0, 60, 50); X.fillStyle = 'rgba(200,220,255,.55)'; X.fill(); X.strokeStyle = 'rgba(236,246,255,.95)'; X.lineWidth = 6; X.stroke(); X.restore();
    });
    desat(eio(lower) * .7);
  } },
  // 12. "Also... ein Schutzschalter?"
  { t0: ta(8, 0) - .12, capY: 420, draw(t, lt) {
    const off = eio(prog(t, ta(8, 2) + .15, ta(8, 2) + .45));
    const cam = camOf(lt, { x: lerp(-40, 40, lt / 2.6), y: 0, z: lerp(1, 1.06, lt / 2.6) });
    drawBG(cam);
    withCam(cam, () => {
      rocksField(t, cam, ROCKS_A);
      breaker(t, off);
      if (off > .3 && off < 1 || prog(t, ta(8, 2) + .4, ta(8, 2) + .9) < 1 && off > .9) for (let i = 0; i < 10; i++) { const a = hash(i) * TAU, r = 60 + prog(t, ta(8, 2) + .3, ta(8, 2) + .9) * 200; star4(Math.cos(a) * r, 80 + Math.sin(a) * r, 14, P.gold, 1 - prog(t, ta(8, 2) + .3, ta(8, 2) + .9)); }
      mira(640, 640, 1.0, { t, mood: off > .5 ? 'calm' : 'focus', look: [-1, -.3], talk: M(t), armL: 'point', armR: 'down', tilt: -.1 });
    });
    bokeh(t, 14);
  } },
  // 13. "Fast jeder zweite Mensch erlebt mich irgendwann mal kurz."
  { t0: ta(9, 0) - .1, capY: -320, draw(t, lt) {
    const cam = camOf(lt, { x: lerp(-260, 260, eio(lt / 3.9)), y: 60, z: 1 });
    drawBG(cam);
    withCam(cam, () => {
      rock(0, 300, 1300, t * .2, 11);
      for (let row = 0; row < 2; row++) for (let i = 0; i < 22; i++) {
        const idx = row * 22 + i, x = -1300 + i * 124 + row * 62, y = row ? 330 : 230, s = row ? 1.45 : 1.15;
        const has = idx % 2 === 1, k = has ? back(prog(t, ta(9, 3) + i * .035 + row * .1, ta(9, 3) + i * .035 + row * .1 + .35), 2) : 0;
        person(x, y, s, idx * 7 + 3, t, has && k > .5 ? 'flat' : 'calm');
        if (k > 0) { X.save(); X.translate(x, y - 105 * s); X.scale(k * s * .36, k * s * .36); X.globalAlpha = .9; slabPath(1); X.fillStyle = 'rgba(200,225,255,.42)'; X.fill(); X.strokeStyle = '#eef6ff'; X.lineWidth = 8; X.stroke(); X.restore(); }
      }
    });
    bokeh(t, 16);
  } },
  // 14. "Und wie werd ich dich wieder los?" Mira pushes against the glass
  { t0: ta(10, 0) - .12, capY: 330, draw(t, lt) {
    const strain = Math.sin(t * 22) * 4 * prog(lt, .3, .6);
    const cam = camOf(lt, { x: strain, y: 0, z: lerp(1.05, 1.12, lt / 2.4) });
    drawBG(cam);
    withCam(cam, () => {
      const h = mira(0, 730, 1.45, { t, mood: 'scared', look: [0, -.2], talk: M(t), armL: [1.95, 1.25], armR: [1.95, 1.25] });
      X.restore(); X.save(); // screen-space glass with handprints in front of her
      X.setTransform(1, 0, 0, 1, 0, 0);
      glassSheet(1, t); X.strokeStyle = 'rgba(233,216,189,.9)'; X.lineWidth = 40; X.strokeRect(20, 20, W - 40, H - 40);
      X.setTransform(cam.z, 0, 0, cam.z, W / 2 - cam.x * cam.z, H / 2 - cam.y * cam.z);
      for (const [hx, hy] of [h.L, h.R]) { glow(hx, hy, 120, 'rgba(255,255,255,.35)'); X.fillStyle = 'rgba(255,255,255,.45)'; ell(hx, hy, 40, 44); X.fill(); for (let f = 0; f < 4; f++) { ell(hx - 30 + f * 20, hy - 56 + Math.abs(f - 1.5) * 8, 9, 22); X.fill(); } ell(hx + (hx > 0 ? -44 : 44), hy - 4, 10, 20, hx > 0 ? .6 : -.6); X.fill(); }
    });
  } },
  // 15. "Je mehr du mich kontrollierst, desto dicker wird das Glas."
  { t0: ta(11, 0) - .1, capY: -410, draw(t, lt) {
    const thick = 1 + 6 * eio(prog(t, ta(11, 5), ta(11, 14) + .3));
    const cam = camOf(lt, { x: lerp(-60, 40, lt / 5), y: 20, z: lerp(1, 1.07, eio(lt / 5)) });
    drawBG(cam);
    withCam(cam, () => {
      rock(-620, 340, 260, t, 3); rock(580, 330, 300, t, 4);
      const g = clamp((thick - 1) / 6);
      X.filter = `blur(${(2 + g * 10).toFixed(1)}px)`; globe(580, 30, 240, t, .5 + g * .5); X.filter = 'none';
      desatRect(.55 + g * .4, 140, -600, 1200, 1200);
      // staring beams from Mira's eyes to the pane
      const stare = prog(t, ta(11, 4) - .2, ta(11, 4) + .3);
      if (stare > 0) for (let i = 0; i < 2; i++) { X.setLineDash([16, 14]); X.lineDashOffset = -t * 80; X.strokeStyle = `rgba(255,207,110,${.7 * stare})`; X.lineWidth = 5; X.beginPath(); X.moveTo(-600 + (i ? 22 : -22), -90); X.lineTo(-90, -120 + i * 40); X.stroke(); X.setLineDash([]); }
      mira(-620, 340, .8, { t, mood: 'focus', look: [1, 0], armL: 'down', armR: 'chin' });
      nebel(40, -10, 1.0, { t, mood: thick > 4 ? 'calm' : 'happy', thick, look: [-.5, 0] });
    });
    bokeh(t, 12);
  } },
  // 16. "Nenn fünf Dinge, die du siehst."
  { t0: ta(11, 15) - .1, draw(t, lt) {
    const cam = camOf(lt, { x: 0, y: 0, z: lerp(1, 1.05, lt / 2) });
    drawBG(cam, 'rgba(20,90,90,.18)');
    withCam(cam, () => {
      eyeIcon(0, -300, 1.25 * pop(t, ta(11, 15) - .05), t);
      SEE.forEach((fn, i) => {
        const at = ta(11, 16) + i * .26, k = pop(t, at), x = -680 + i * 340, y = 230 + Math.sin(t * 2 + i) * 10;
        if (k <= 0) return; X.save(); X.translate(x, y); X.scale(k * 1.15, k * 1.15); glow(0, 0, 150, 'rgba(124,240,198,.25)'); fn(t); X.restore(); badge(x + 80, y - 80, i + 1, k, P.mint);
      });
    });
    bokeh(t, 14);
  } },
  // 17. "Vier, die du hörst."
  { t0: ta(11, 21) - .1, capY: 20, draw(t, lt) {
    const cam = camOf(lt, { x: 0, y: 0, z: 1.02 });
    drawBG(cam, 'rgba(20,90,90,.18)');
    withCam(cam, () => {
      soundRings(0, -250, t, 4, pop(t, ta(11, 21)));
      earIcon(0, -250, .85 * pop(t, ta(11, 21) - .05), t);
      HEAR.forEach((fn, i) => { const at = ta(11, 21) + .15 + i * .2, k = pop(t, at), x = -630 + i * 420, y = 270; if (k <= 0) return; X.save(); X.translate(x, y); X.scale(k * 1.3, k * 1.3); fn(t); X.restore(); badge(x + 90, y - 80, i + 1, k, P.sky); });
    });
    bokeh(t, 14);
  } },
  // 18. "Halt was Kaltes in der Hand." The pane starts to crack.
  { t0: ta(11, 25) - .1, capY: -330, draw(t, lt) {
    const cam = camOf(lt, { x: 0, y: 0, z: lerp(1, 1.08, lt / 1.8) });
    drawBG(cam, 'rgba(40,120,200,.22)');
    withCam(cam, () => {
      for (let i = 0; i < 26; i++) snowflake((hash(i) - .5) * 2000, ((hash(i + 3) * 1300 + t * (60 + hash(i) * 60)) % 1300) - 650, 14 + hash(i + 6) * 26, .7, t * (hash(i) - .5));
      const up = eo(prog(lt, 0, .5));
      hand(0, lerp(900, 330, up), 1.45);
      iceCube(0, lerp(900, 190, up) + Math.sin(t * 2) * 6, 1.1, t);
    });
    glassSheet(.75, t, eio(prog(t, ta(11, 27), ta(11, 30) + .5)));
  } },
  // 19. "Und atme langsam aus."
  { t0: ta(11, 31) - .1, capY: -380, draw(t, lt) {
    const inh = eio(prog(lt, 0, .7)), exh = eio(prog(t, ta(11, 32), ta(11, 34) + 1.4));
    const R = 210 + 190 * inh - 150 * exh;
    const cam = camOf(lt, { x: 0, y: 0, z: 1 });
    drawBG(cam, 'rgba(20,110,100,.2)');
    withCam(cam, () => {
      for (let i = 3; i >= 0; i--) { X.fillStyle = `rgba(124,240,198,${.07 + i * .03})`; circ(0, 0, R + i * 60); X.fill(); }
      X.strokeStyle = 'rgba(200,255,235,.8)'; X.lineWidth = 6; circ(0, 0, R); X.stroke();
      for (let i = 0; i < 30; i++) { const a = hash(i) * TAU, d = R + 40 + ((t * 70 + hash(i + 2) * 500) % 500) * exh; star4(Math.cos(a) * d, Math.sin(a) * d, 8, P.mint, (1 - (d - R) / 560) * exh); }
      mira(0, 700, 1.15, { t: t * .6, mood: 'closed', armL: 'down', armR: 'down' });
    });
    glassSheet(.55 * (1 - exh), t, 1);
  } },
  // 20. Back in the café: colour and sound come back
  { t0: ta(12, 0) - .25, capY: -330, draw(t, lt) {
    const warm = eo(prog(t, ta(12, 1), ta(12, 3) + .3)), rain = eo(prog(t, ta(12, 5), ta(12, 7) + .2));
    const back2 = eio(prog(t, ta(12, 4), ta(12, 7) + .6));
    const cam = camOf(lt, { x: lerp(120, 60, lt / 4), y: lerp(40, 0, lt / 4), z: lerp(1.2, 1.04, eio(lt / 4)) });
    withCam(cam, () => cafe(t, { u: .55 * (1 - back2), warm, rain: .25 + rain * .75, mood: back2 > .5 ? 'smile' : 'calm', look: [-.6, .3], talk: M(t) }));
    desat(.75 * (1 - back2));
    if (warm > 0 && back2 < 1) withCam(cam, () => { X.save(); X.globalAlpha = warm * (1 - back2); mug(140, 330, t, warm); X.restore(); });
    glassSheet(.6 * (1 - back2), t, 1 - back2);
  } },
  // 21. "Siehst du? Ich werde schon dünner."
  { t0: ta(13, 0) - .1, capY: 250, draw(t, lt) {
    const k = eio(prog(t, ta(13, 3), te(13, 5) + .2));
    const cam = camOf(lt, { x: 0, y: -40, z: lerp(1.02, .96, lt / 2.3) });
    drawBG(cam);
    withCam(cam, () => { rocksField(t, cam, ROCKS_A); nebel(0, -10, 1.2, { t, mood: 'happy', slim: lerp(1, .42, k), alpha: lerp(1, .5, k), look: [0, .2] }); });
    bokeh(t, 22);
  } },
  // 22. "Und wenn du bleibst?"
  { t0: ta(14, 0) - .12, draw(t, lt) {
    const cam = camOf(lt, { x: 0, y: 0, z: lerp(1, 1.06, lt / 1.7) });
    drawBG(cam);
    withCam(cam, () => {
      nebel(560, -60, 1.0, { t, mood: 'calm', slim: .45, alpha: .45, look: [-1, .2] });
      mira(-400, 660, 1.4, { t, mood: 'worried', look: [1, -.3], talk: M(t), armL: 'down', armR: 'hold' });
    });
    bokeh(t, 16);
  } },
  // 23. "Dann sprich mit jemandem. Hausarzt, Therapeutin."
  { t0: ta(15, 0) - .1, capY: -390, draw(t, lt) {
    const cam = camOf(lt, { x: lerp(-40, 40, lt / 5.5), y: 40, z: lerp(1, 1.05, lt / 5.5) });
    const g = X.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#3a2350'); g.addColorStop(1, '#6b3a4f'); X.fillStyle = g; X.fillRect(0, 0, W, H);
    withCam(cam, () => {
      // room: window with soft daylight, rug, plant, lamp
      X.fillStyle = '#ffcf9e'; rr(560, -470, 420, 340, 20); X.fill(); glow(770, -300, 520, 'rgba(255,220,170,.35)');
      X.strokeStyle = '#e9d8bd'; X.lineWidth = 18; X.strokeRect(560, -470, 420, 340); X.beginPath(); X.moveTo(770, -470); X.lineTo(770, -130); X.stroke();
      X.fillStyle = '#4a2a48'; X.fillRect(-1200, 420, 2400, 400);
      ell(0, 470, 760, 90); X.fillStyle = '#c75b6b'; X.fill(); ell(0, 470, 640, 66); X.fillStyle = '#e07a84'; X.fill();
      for (let i = 0; i < 7; i++) { X.save(); X.translate(-860, 300); X.rotate(-1.3 + i * .43 + Math.sin(t + i) * .04); body(() => ell(0, -110, 26, 100), '#4fc98a', '#2f9c66', null, 4, 2); X.restore(); }
      body(() => rr(-930, 280, 140, 160, 26), '#ff9e5e', '#d4673a', null, 5, 4);
      armchair(-430, 400, '#2a9c84', '#1f7564'); armchair(430, 400, '#d89a3a', '#a8721f', -1);
      mira(-430, 600, .78, { t, mood: t > ta(15, 8) ? 'smile' : 'calm', look: [1, 0], armL: 'table', armR: 'table', seated: true });
      therapist(430, 600, .78, { t, look: -1, talk: 0 });
      nebel(0, -170, .45, { t, mood: 'happy', slim: .42, alpha: .4 * (1 - prog(t, ta(15, 6), ta(15, 9) + .4)) });
      bubble(-230, -10, 190, 120, P.cream, pop(t, ta(15, 2)), -1, () => { X.save(); X.scale(.17, .17); slabPath(1); X.fillStyle = 'rgba(150,170,255,.7)'; X.fill(); X.restore(); });
      bubble(230, -70, 200, 120, P.cream, pop(t, ta(15, 4)), 1, () => { X.strokeStyle = P.coral; X.lineWidth = 10; X.lineCap = 'round'; X.beginPath(); X.arc(-10, -10, 32, 0, Math.PI); X.stroke(); circ(22, -10, 6); X.stroke(); X.beginPath(); X.moveTo(-10, 22); X.lineTo(-10, 40); X.stroke(); circ(-10, 40, 9); X.fillStyle = P.coral; X.fill(); });
      bubble(280, -70, 200, 120, P.cream, pop(t, ta(15, 5)) * (t > ta(15, 5) ? 1 : 0), 1, () => { X.fillStyle = P.coral; X.beginPath(); X.moveTo(0, 34); X.bezierCurveTo(-60, -6, -36, -52, 0, -22); X.bezierCurveTo(36, -52, 60, -6, 0, 34); X.fill(); });
      bubble(0, -260, 160, 120, '#3ccf8e', pop(t, ta(15, 9)), 1, () => { X.strokeStyle = '#fff'; X.lineWidth = 12; X.lineCap = 'round'; X.beginPath(); X.moveTo(-28, 0); X.lineTo(-6, 22); X.lineTo(32, -20); X.stroke(); });
    });
  } },
  // 24. "Die Welt war nie weg. Sie war nur kurz leise."
  { t0: ta(16, 0) - .15, draw(t, lt) {
    const k = eio(lt / 4.5);
    const cam = camOf(lt, { x: 0, y: lerp(160, 0, k), z: lerp(1.35, 1.0, k) });
    withCam(cam, () => {
      cityDawn(t, k);
      // the last shards of glass drift away and dissolve
      for (let i = 0; i < 40; i++) {
        const a = hash(i) * TAU, d = 80 + eo(prog(lt, 0, 3.2)) * (700 + hash(i + 1) * 600), al = 1 - prog(lt, 1 + hash(i) * 1.5, 3 + hash(i) * 1.5);
        if (al <= 0) continue;
        X.save(); X.translate(Math.cos(a) * d, -60 + Math.sin(a) * d * .7); X.rotate(t * (hash(i + 2) - .5) * 4); X.globalAlpha = al;
        X.beginPath(); X.moveTo(-26, -18); X.lineTo(30, -8); X.lineTo(4, 28); X.closePath(); X.fillStyle = 'rgba(220,235,255,.6)'; X.fill(); X.strokeStyle = '#fff'; X.lineWidth = 3; X.stroke(); X.restore();
      }
      mira(0, 700, .85, { t: t * .7, mood: 'smile', look: [0, -.3], armL: 'down', armR: 'down' });
    });
    // closing card with real help, once the voice is done
    const c = eo(prog(t, te(16, 9) + .5, te(16, 9) + 1.2));
    if (c > 0) {
      X.save(); X.globalAlpha = c; X.translate(W / 2, 250 + (1 - c) * 30);
      X.shadowColor = 'rgba(30,10,40,.45)'; X.shadowBlur = 40; rr(-640, -130, 1280, 260, 44); X.fillStyle = 'rgba(27,21,48,.82)'; X.fill(); X.shadowColor = 'transparent';
      text('Hält das Gefühl länger an?', 0, -66, 46, P.cream, 900);
      text('Sprich mit deiner Hausarztpraxis oder einer Psychotherapeutin.', 0, -4, 32, P.lav, 700);
      text('TelefonSeelsorge · kostenlos · rund um die Uhr: 0800 111 0 111', 0, 56, 32, P.gold, 800);
      X.restore();
    }
  } },
];
