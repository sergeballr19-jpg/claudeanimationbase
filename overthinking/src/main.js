// main.js: picks the scene for time t, draws transitions between scenes, then captions and finish.
window.FPS = FPS;
window.FRAMES = Math.ceil(DURATION * FPS);
window.CUES = SCENES.map(s => s.t0);

const MAIN = X;
const BUF = [0, 1].map(() => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; });
function sceneAt(t) { let i = 0; while (i + 1 < SCENES.length && t >= SCENES[i + 1].t0) i++; return i; }
function paint(i, t) {
  const S = SCENES[i], lt = t - S.t0;
  X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = 1; X.globalCompositeOperation = 'source-over'; X.filter = 'none';
  X.fillStyle = P.void0; X.fillRect(0, 0, W, H);
  S.draw(t, lt, S);
  X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = 1; X.filter = 'none';
  vignette(S.vig == null ? .5 : S.vig);
}
function paintTo(c, i, t) { X = c.getContext('2d'); paint(i, t); X = MAIN; return c; }

// transitions: 'iris' (circle opens, like the reference), 'whip' (fast blurred pan), 'zoom' (fly through the old shot)
const TR_DUR = { iris: .55, whip: .3, zoom: .4 };
window.draw = function (frame) {
  const t = frame / FPS, i = sceneAt(t), S = SCENES[i], lt = t - S.t0;
  const tr = S.tr, dur = TR_DUR[tr] || 0;
  if (i > 0 && tr && lt < dur) {
    const k = lt / dur, A = paintTo(BUF[0], i - 1, t), B = paintTo(BUF[1], i, t);
    X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = 1; X.filter = 'none';
    if (tr === 'iris') {
      const [cx, cy] = S.irisAt || [W / 2, H / 2], r = eio(k) * 1250;
      X.drawImage(A, 0, 0); X.save(); circ(cx, cy, r); X.clip(); X.drawImage(B, 0, 0); X.restore();
      X.strokeStyle = P.gold; X.lineWidth = 16 * (1 - k) + 4; circ(cx, cy, r); X.stroke();
    } else if (tr === 'whip') {
      const d = S.dir || 1, off = eio(k) * W * d, bl = Math.sin(k * Math.PI) * 28;
      X.filter = `blur(${bl.toFixed(1)}px)`; X.drawImage(A, -off, 0); X.drawImage(B, W * d - off, 0); X.filter = 'none';
    } else if (tr === 'zoom') {
      const [cx, cy] = S.zoomAt || [W / 2, H / 2], ek = eio(k);
      X.save(); X.translate(W / 2, H / 2); X.scale(.75 + .25 * ek, .75 + .25 * ek); X.translate(-W / 2, -H / 2); X.drawImage(B, 0, 0); X.restore();
      X.save(); X.globalAlpha = 1 - ek; X.translate(cx, cy); X.scale(1 + ek * 5, 1 + ek * 5); X.translate(-cx, -cy); X.drawImage(A, 0, 0); X.restore();
    }
  } else {
    paint(i, t);
    const k = lt * FPS; if (i > 0 && k < 3 && !tr) { X.fillStyle = `rgba(255,245,230,${.12 * (1 - k / 3)})`; X.fillRect(0, 0, W, H); }
  }
  X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = 1;
  CAPTION_Y = S.capY || 0; CAPTION_X = S.capX || 0;
  captions(t);
  grain(t);
};

if (!location.search.includes('render')) {
  const audio = document.getElementById('a'), q = new URLSearchParams(location.search);
  const start = parseFloat(q.get('t') || 0);
  draw(Math.round(start * FPS));
  C.addEventListener('click', () => { audio.currentTime = start; audio.play(); });
  (function loop() { if (!audio.paused) draw(Math.min(FRAMES - 1, Math.round(audio.currentTime * FPS))); requestAnimationFrame(loop); })();
}
