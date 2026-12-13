// main.js: picks the scene for time t, draws it, then captions and finishing passes.
window.FPS = FPS;
window.FRAMES = Math.ceil(DURATION * FPS);
window.CUES = SCENES.map(s => s.t0);

function sceneAt(t) { let i = 0; while (i + 1 < SCENES.length && t >= SCENES[i + 1].t0) i++; return i; }
window.draw = function (frame) {
  const t = frame / FPS, i = sceneAt(t), S = SCENES[i], lt = t - S.t0;
  X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = 1; X.globalCompositeOperation = 'source-over'; X.filter = 'none';
  X.fillStyle = P.void0; X.fillRect(0, 0, W, H);
  CAPTION_Y = S.capY || 0;
  S.draw(t, lt, S);
  X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = 1;
  vignette(S.vig == null ? .5 : S.vig);
  // a 3-frame flash-blur on every hard cut keeps the cuts snappy, like the reference
  const k = lt * FPS; if (i > 0 && k < 3) { X.fillStyle = `rgba(255,245,230,${.12 * (1 - k / 3)})`; X.fillRect(0, 0, W, H); }
  captions(t);
  grain(t);
};

// live preview: click to play with sound, ?t=12.5 to jump, ?still to stop
if (!location.search.includes('render')) {
  const audio = document.getElementById('a'), q = new URLSearchParams(location.search);
  let start = parseFloat(q.get('t') || 0);
  draw(Math.round(start * FPS));
  C.addEventListener('click', () => { audio.currentTime = start; audio.play(); });
  (function loop() {
    if (!audio.paused) draw(Math.min(FRAMES - 1, Math.round(audio.currentTime * FPS)));
    requestAnimationFrame(loop);
  })();
}
