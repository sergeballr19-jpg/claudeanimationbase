// main.js: composes scenes, transitions, word captions and finishing overlays. window.renderAt(t) draws one frame.
const canvas = document.getElementById('c'), out = canvas.getContext('2d');
const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
const bufA = mk(), bufB = mk(), ca = bufA.getContext('2d'), cb = bufB.getContext('2d');
const TR = .32; // transition length (s), centered on the cut
const TRANS = ['zoom', 'whipL', 'zoom', 'whipUp', 'iris', 'whipL', 'zoom', 'iris', 'whipUp', 'zoom', 'whipL', 'zoom', 'whipUp', 'iris', 'zoom'];
const EMPH = new Set(['weg', 'bedeuten', 'gefahr', 'alarmanlage', 'deaktivierung', 'abstand', 'alarm', 'kaputt', 'mutiger', 'mauer', 'wartet', 'streit', 'abwasch', 'nähe', 'aussprechen']);

// grain tile
const grain = mk(); grain.width = grain.height = 256; { const g = grain.getContext('2d'), id = g.createImageData(256, 256), r = rng(3);
  for (let i = 0; i < id.data.length; i += 4) { const v = r() * 255; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; } g.putImageData(id, 0, 0); }
const DUST = (() => { const r = rng(91); return Array.from({ length: 34 }, () => ({ x: r() * W, y: r() * H, s: r() * 10 + 4, v: r() * 30 + 10, p: r() * TAU })); })();

function sceneAt(t) { let i = 0; for (let k = 0; k < SCENES.length; k++) if (t >= SCENES[k].start()) i = k; return i; }
function drawScene(ctx, i, t) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H); SCENES[i].draw(ctx, t); ctx.restore(); }

function composite(t) {
  const i = sceneAt(t), s0 = SCENES[i].start();
  const next = SCENES[i + 1], s1 = next ? next.start() : Infinity;
  // inside a transition window? (cut at sN; window [sN - TR/2, sN + TR/2])
  let from = -1, to = -1, k = 0;
  if (next && t > s1 - TR / 2) { from = i; to = i + 1; k = (t - (s1 - TR / 2)) / TR; }
  else if (i > 0 && t < s0 + TR / 2) { from = i - 1; to = i; k = (t - (s0 - TR / 2)) / TR; }
  out.setTransform(1, 0, 0, 1, 0, 0);
  if (from < 0) { drawScene(out, i, t); return i; }
  drawScene(ca, from, t); drawScene(cb, to, Math.max(t, SCENES[to].start()));
  const type = TRANS[(to - 1) % TRANS.length], e = E.inOut(clamp(k));
  out.fillStyle = '#000'; out.fillRect(0, 0, W, H);
  const blurDraw = (img, x, y, s, a, streak) => { // cheap motion smear: a few offset copies
    for (let j = 0; j < 4; j++) { out.globalAlpha = a * (j ? .22 : 1); const d = j * streak;
      out.drawImage(img, x + (type === 'whipL' ? d : 0), y + (type === 'whipUp' ? d : 0) + (type === 'zoom' ? 0 : 0), W * s, H * s); }
    out.globalAlpha = 1; };
  const sp = Math.sin(e * Math.PI) * 60;
  if (type === 'whipL') { blurDraw(bufA, -e * W, 0, 1, 1, sp); blurDraw(bufB, W - e * W, 0, 1, 1, sp); }
  else if (type === 'whipUp') { blurDraw(bufA, 0, -e * H, 1, 1, sp); blurDraw(bufB, 0, H - e * H, 1, 1, sp); }
  else if (type === 'zoom') {
    const sA = 1 + e * .6, sB = .7 + e * .3;
    out.globalAlpha = 1; out.drawImage(bufA, W / 2 - W * sA / 2, H / 2 - H * sA / 2, W * sA, H * sA);
    out.globalAlpha = E.out(clamp(k * 1.6 - .2)); out.drawImage(bufB, W / 2 - W * sB / 2, H / 2 - H * sB / 2, W * sB, H * sB); out.globalAlpha = 1;
  } else { // iris
    out.drawImage(bufA, 0, 0); out.save(); out.beginPath(); out.arc(W / 2, H / 2, e * 1150, 0, TAU); out.clip(); out.drawImage(bufB, 0, 0); out.restore();
    out.lineWidth = 16; out.strokeStyle = C.gold; out.globalAlpha = 1 - e; out.beginPath(); out.arc(W / 2, H / 2, e * 1150, 0, TAU); out.stroke(); out.globalAlpha = 1;
  }
  return k < .5 ? from : to;
}

// ---------- captions ----------
function currentWord(t) {
  for (const [li, L_] of TL.lines.entries()) {
    const nextStart = li + 1 < TL.lines.length ? TL.lines[li + 1].start - .03 : Infinity;
    if (t < L_.start - .05 || t > Math.min(L_.end + .35, nextStart)) continue;
    const ws = L_.words; let idx = -1;
    for (let j = 0; j < ws.length; j++) if (t >= ws[j].s - .04) idx = j;
    if (idx < 0) continue;
    const w = ws[idx], until = idx + 1 < ws.length ? ws[idx + 1].s - .04 : Math.min(L_.end + .3, nextStart);
    if (t <= until) return { line: L_, w, idx };
  }
  return null;
}
function capFill(ctx, x0, x1, who, age, emph) {
  const g = ctx.createLinearGradient(x0, 0, x1, 0);
  const band = who === 'du' ? [C.pink, '#ffb14a'] : emph ? [C.gold, '#ff8a3d'] : [C.mint, C.gold];
  const p = clamp(age / .35);
  if (emph) { g.addColorStop(0, band[0]); g.addColorStop(1, band[1]); return g; }
  // a colour band sweeps across the word as it lands, then settles to cream with a coloured first letter
  g.addColorStop(0, band[0]); g.addColorStop(clamp(.12 + p * .1), band[0]); g.addColorStop(clamp(.22 + p * .1), C.cream);
  g.addColorStop(clamp(p * .9), C.cream); g.addColorStop(clamp(p * .9 + .05), band[1]); g.addColorStop(clamp(p * .9 + .12), C.cream); g.addColorStop(1, C.cream);
  return g;
}
function drawWord(ctx, str, x, y, size, who, age, emph) {
  ctx.font = `900 ${size}px 'Inter Display'`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const w = ctx.measureText(str).width;
  ctx.lineJoin = 'round';
  ctx.lineWidth = size * .2; ctx.strokeStyle = 'rgba(8,4,24,.55)'; ctx.strokeText(str, x + 6, y + 10);
  ctx.lineWidth = size * .14; ctx.strokeStyle = C.ink; ctx.strokeText(str, x, y);
  ctx.fillStyle = capFill(ctx, x - w / 2, x + w / 2, who, age, emph); ctx.fillText(str, x, y);
  return w;
}
function captions(t, si) {
  const sc = SCENES[si], cw = currentWord(t);
  if (!cw) return;
  if (sc.quoteFrom && cw.line.id === sc.quoteFrom[0] && cw.w.s >= Wd(...sc.quoteFrom) - .01) return; // bubble shows the quote
  const ctx = out; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (cw.line.id === 'N0') { // hook: the whole question builds up, newest word pops
    const ws = cw.line.words.slice(0, cw.idx + 1).map(w => ({ ...w, u: w.w.toUpperCase() }));
    const size = 98, maxW = 940, lh = size * 1.08; ctx.font = `900 ${size}px 'Inter Display'`;
    const rows = [[]]; let rw = 0; const all = cw.line.words.map(w => w.w.toUpperCase());
    // lay out using the FULL sentence so words don't jump when the line wraps
    const pos = []; let x = 0, r = 0; const sp = ctx.measureText(' ').width;
    all.forEach((u, j) => { const ww = ctx.measureText(u).width; if (x + ww > maxW && x > 0) { r++; x = 0; } pos.push({ r, x, ww }); x += ww + sp; });
    const rowW = []; pos.forEach(p => rowW[p.r] = Math.max(rowW[p.r] || 0, p.x + p.ww));
    const y0 = sc.capY - (pos[pos.length - 1].r * lh) / 2;
    ws.forEach((w, j) => { const p = pos[j], age = t - w.s, pop = .5 + .5 * E.back(clamp(age / .16)); const cx = W / 2 - rowW[p.r] / 2 + p.x + p.ww / 2, cy = y0 + p.r * lh;
      ctx.save(); ctx.translate(cx, cy); ctx.scale(pop, pop); drawWord(ctx, w.u, 0, 0, size, 'narr', age, EMPH.has(norm(w.w))); ctx.restore(); });
    ctx.restore(); return;
  }
  const str = cw.w.w.replace(/[„“]/g, '').toUpperCase(), age = t - cw.w.s, emph = EMPH.has(norm(cw.w.w));
  let size = emph ? 168 : 150; ctx.font = `900 ${size}px 'Inter Display'`; const mw = ctx.measureText(str).width; if (mw > 940) size *= 940 / mw;
  const pop = .6 + .4 * E.back(clamp(age / .14)), sy = sc.capY + (1 - clamp(age / .14)) * 24;
  ctx.translate(W / 2, sy); ctx.scale(pop, pop); ctx.rotate(emph ? -.03 : 0);
  drawWord(ctx, str, 0, 0, size, cw.line.who, age, emph);
  ctx.restore();
}

function finish(t) {
  const ctx = out; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  for (const d of DUST) { const y = (d.y - t * d.v) % H, yy = y < 0 ? y + H : y; glow(ctx, d.x + Math.sin(t * .7 + d.p) * 30, yy, d.s * 3, '#ffd7a0', .25); }
  const v = ctx.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, H * .75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.45)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = .06; ctx.globalCompositeOperation = 'overlay'; const ox = Math.floor(hash(Math.floor(t * 30)) * 256), oy = Math.floor(hash(Math.floor(t * 30) + 5) * 256);
  ctx.fillStyle = ctx.createPattern(grain, 'repeat'); ctx.translate(-ox, -oy); ctx.fillRect(0, 0, W + 256, H + 256);
  ctx.restore();
}

window.renderAt = t => { const si = composite(t); captions(t, si); finish(t); };
window.DURATION = TL.duration;
window.ready = document.fonts.load("900 100px 'Inter Display'").then(() => document.fonts.load("800 100px 'Inter Display'")).then(() => document.fonts.load("700 40px 'Inter'")).then(() => true);
