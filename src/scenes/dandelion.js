// dandelion.js: "Pusteblume", a 5-second portrait (1080 × 1920) test with a human character, Mia.
// See STORYBOARD.md. One continuous shot:
//   0.00–0.95  iris opens; Mia smiles at the dandelion she's holding
//   0.95–1.45  she breathes in (eyes close, shoulders rise, cheeks puff)
//   1.45–1.80  she blows; the seeds burst off the stem
//   1.80–3.00  the seeds float up into the tall sky; her eyes follow one; the camera tilts up
//   3.00–3.90  that seed sinks back down, swaying; the camera comes back down
//   3.90–4.25  it lands on her nose: eyes cross, a small take
//   4.25–5.00  she giggles, the seed hops off; iris closes on her face
(() => {
  const U = 125, X = 560, GY = 1770;               // Mia's size unit (head radius ≈ 1U), feet x, ground y
  const SKIN = '#F4CBA8', SKIN_DK = '#D99E7E', HAIR = '#5E3826', HAIR_LT = '#83503A', SHIRT = PAL.clay, SHIRT_DK = PAL.clayDk;
  const PANTS = mixCol(PAL.indigo, PAL.cream, .18), SHOE = '#5A3B2E', STEM = mixCol(PAL.sap, PAL.ink, .35);
  const T_BREATH = .95, T_BLOW = 1.45, T_BURST = 1.5, T_WONDER = 1.78, T_FALL = 3.05, T_LAND = 3.9, T_GIGGLE = 4.25, T_HOP = 4.32, T_IRIS = 4.55;

  // ---------- a tiny 2D transform list, used both to draw (p5) and to find world points (seeds, nose, eyes) ----------
  const apply = ops => { for (const [k, a, b] of ops) k === 't' ? translate(a, b) : k === 'r' ? rotate(a) : scale(a, b); };
  const xf = (ops, [x, y]) => {
    for (let i = ops.length - 1; i >= 0; i--) {
      const [k, a, b] = ops[i];
      if (k === 't') { x += a; y += b; } else if (k === 's') { x *= a; y *= b; }
      else { const c = Math.cos(a), s = Math.sin(a); [x, y] = [x * c - y * s, x * s + y * c]; }
    }
    return [x, y];
  };

  // ---------- Mia's pose: a pure function of t ----------
  function pose(t) {
    const P = { lift: .02 * U * Math.sin(t * 2.6), lean: 0, ht: .02 * Math.sin(t * 1.7), sq: 0, puff: 0, brow: 0,
                eyes: 'open', mouth: 'smile', fx: -.2 * U, fy: 0, handUp: 0, tuft: 0 };
    // inhale: rise, puff the cheeks, eyes close
    const inh = ease(seg(t, T_BREATH, T_BLOW)), out = ease(seg(t, T_BLOW, T_WONDER));
    P.lift += .17 * U * inh * (1 - out);
    P.sq += -.035 * inh * (1 - out) + .05 * Math.sin(Math.PI * seg(t, T_BLOW, T_WONDER));
    P.puff = ease(seg(t, T_BREATH + .1, T_BLOW - .05)) * (1 - .8 * out);
    P.ht += -.05 * inh * (1 - out) + .05 * Math.sin(Math.PI * seg(t, T_BLOW - .05, T_WONDER + .1));   // head back, then into the blow
    P.lean = -.075 * Math.sin(Math.PI * seg(t, T_BLOW - .05, T_WONDER + .25));
    if (t > T_BREATH && t < T_WONDER) P.eyes = t < T_BLOW ? 'closed' : 'squeeze';
    if (t > T_BREATH + .2 && t < T_BLOW) P.mouth = 'puff';
    else if (t >= T_BLOW && t < T_WONDER) P.mouth = 'blow';
    // wonder: eyes open, look up after the seeds; the face turns up with them
    if (t >= T_WONDER) {
      P.mouth = t < 2.35 ? 'open' : 'grin';
      P.brow = .7 * ease(seg(t, T_WONDER, 2.1)) * (1 - .5 * seg(t, 2.6, 3.0));
      P.fy = -.12 * U * Math.sin(Math.PI * seg(t, T_WONDER, T_LAND));
      P.fx = lerp(-.2 * U, .05 * U, ease(seg(t, T_WONDER, 2.8))) - .1 * U * ease(seg(t, 3.0, 3.8));
      P.ht += .07 * Math.sin(Math.PI * seg(t, T_WONDER, T_LAND)) - .04 * ease(seg(t, 3.2, T_LAND));
    }
    // landing: a take (stretch, brows up, a small 'o')
    if (t >= T_LAND - .05) {
      P.mouth = 'o'; P.brow = 1;
      const a = t - T_LAND; P.sq += -.07 * Math.exp(-a * 7) * Math.cos(a * 18) * (a > 0);
    }
    // giggle: eyes squeeze, mouth open, shoulders bounce, hand to cheek
    if (t >= T_GIGGLE) {
      const g = t - T_GIGGLE, on = ease(seg(g, 0, .12));
      P.eyes = 'happy'; P.mouth = 'laugh'; P.brow = .35;
      P.lift += .07 * U * Math.abs(Math.sin(g * 21)) * on;
      P.sq += .03 * Math.sin(g * 42) * on;
      P.ht += .09 * on + .03 * Math.sin(g * 21);
      P.handUp = backOut(seg(g, 0, .3));
      P.fx = lerp(P.fx, -.12 * U, on);
    }
    // blinks: one in the calm opening, one while she watches
    if ((t > .55 && t < .65) || (t > 2.95 && t < 3.04)) P.eyes = 'closed';
    // the hair tuft is the follow-through: it springs after the blow, the landing and the giggle
    P.tuft = .45 * spring(t, T_BLOW, 5, 17) + .5 * spring(t, T_LAND, 6, 20) + .25 * Math.sin((t - T_GIGGLE) * 21) * (t > T_GIGGLE);
    P.sx = 1 + P.sq * .5; P.sy = 1 - P.sq;
    P.body = [['t', X, GY], ['s', P.sx, P.sy]];                                  // feet frame (y up is negative)
    P.upper = [...P.body, ['t', 0, -3.3 * U], ['r', P.lean], ['t', 0, -P.lift]];   // hip frame
    P.head = [...P.upper, ['t', 0, -2.6 * U], ['r', P.ht], ['t', 0, -1.15 * U]];   // head frame, origin at the head's centre
    return P;
  }
  // world points on Mia
  const seedHeadLocal = t => [-1.58 * U + 6 * Math.sin(t * 2.2), -3.6 * U];      // in the hip frame
  const noseLocal = P => [P.fx - .03 * U, .22 * U + P.fy];                        // nose tip, head frame
  const eyeLocal = (P, s) => [P.fx + s * .4 * U, -.06 * U + P.fy];

  // ---------- the seeds ----------
  const N = 20;
  const releasePos = (() => { const P = pose(T_BURST); return xf(P.upper, seedHeadLocal(T_BURST)); })();
  // seed i at time t: blown off up-left, then the breeze carries it up and to the right, swaying
  function seedAt(i, t) {
    const tr = T_BURST + hash(i + 7) * .16, a = t - tr;
    const ang = i / N * TAU + hash(i) * .5, r0 = .42 * U;
    const sx = releasePos[0] + Math.cos(ang) * r0, sy = releasePos[1] + Math.sin(ang) * r0;
    if (a <= 0) return null;
    const k = 2.2, e = (1 - Math.exp(-k * a)) / k;
    const vx = -(220 + 380 * hash(i + 11)) + Math.cos(ang) * 120, vy = -(120 + 380 * hash(i + 23)) + Math.sin(ang) * 120;
    const drift = 70 + 120 * hash(i + 31), rise = 70 + 110 * hash(i + 41);
    const x = sx + vx * e + drift * a + 26 * Math.sin(a * (2 + 2 * hash(i + 51)) + i) * Math.min(1, a);
    const y = sy + vy * e - rise * a;
    return [x, y, .25 * Math.sin(a * 3 + i)];
  }
  // the hero seed: blown up, hangs, sinks back down swaying, lands on her nose, hops off
  function heroAt(t) {
    if (t < T_BURST) return null;
    const p0 = [releasePos[0] + 10, releasePos[1] - .42 * U];
    const nose = xf(pose(Math.min(t, T_HOP)).head, noseLocal(pose(Math.min(t, T_HOP))));
    if (t < T_FALL) {
      const p = kf(t, [[T_BURST, p0], [1.95, [p0[0] - 120, p0[1] - 260]], [2.65, [660, 540]], [T_FALL, [700, 520]]], easeOut);
      return [p[0] + 14 * Math.sin(t * 5), p[1], .2 * Math.sin(t * 4)];
    }
    if (t < T_LAND) {   // falling-leaf sway: swings side to side, lifting at the end of each swing
      const k = seg(t, T_FALL, T_LAND), q = ease(k), sw = Math.sin(k * Math.PI * 3);
      return [lerp(700, nose[0], q) + 75 * sw * (1 - k), lerp(520, nose[1], q) - 22 * Math.abs(sw) * (1 - k), -.35 * Math.cos(k * Math.PI * 3) * (1 - k)];
    }
    if (t < T_HOP) return [nose[0], nose[1], .1 * spring(t, T_LAND, 6, 20)];
    const k = seg(t, T_HOP, 5.2), p = arcPt(nose, [nose[0] + 300, nose[1] - 380], 140, easeOut(k));
    return [p[0], p[1], .4 * k];
  }
  // one seed: a dark achene with a fluffy pappus on top; (x, y) is the achene's tip
  function seed(x, y, rot, s = 1) {
    push(); translate(x, y); rotate(rot); scale(s);
    inkLine([[0, 0], [1, -14], [0, -30]], .45, mixCol(PAL.ink, PAL.ochre, .3), 'inkfine', .5);
    paint(starPts(0, -36, 17, .3, 7, hash(x) * 2), { wash: PAL.cream, washOp: 235, ink: mixCol(PAL.ink, PAL.cream, .55), sw: .35, br: 'inkfine' });
    pop();
  }

  // ---------- the meadow ----------
  function meadow(t) {
    boilSeed('sky');
    paint(rectPts(-300, -400, W + 600, H + 800), { wash: PAL.sky, ink: null });
    paint(ellPts(W / 2, 1450, 1100, 520, 30, 10), { fill: PAL.cream, fillOp: 110, bleed: .3, tex: .4, ink: null });
    boilSeed('sun');
    paint(ellPts(800, 430, 85, 85, 24, 1.5), { wash: mixCol(PAL.cream, PAL.ochre, .25), fill: PAL.ochre, fillOp: 50, ink: mixCol(PAL.ochre, PAL.ink, .3), sw: .7 });
    [[230, 260, 1], [760, 640, .8], [180, 900, .7]].forEach(([cx, cy, s], i) => {   // clouds, drifting
      boilSeed('cloud' + i); const x = cx + t * (10 + 6 * i);
      for (const [dx, dy, r] of [[-70, 10, 70], [0, -20, 95], [80, 8, 75]]) paint(ellPts(x + dx * s, cy + dy * s, r * s * 1.3, r * s, 20, 3), { fill: PAL.cream, fillOp: 190, bleed: .15, tex: .3, ink: null });
    });
    boilSeed('hills');
    paint(ellPts(150, 1500, 700, 230, 36, 3), { wash: mixCol(PAL.teal, PAL.sky, .5), fill: mixCol(PAL.teal, PAL.sky, .2), fillOp: 70, bleed: .08, tex: .5, ink: mixCol(PAL.teal, PAL.ink, .4), sw: .6 });
    paint(ellPts(1050, 1530, 650, 200, 36, 3), { wash: mixCol(PAL.teal, PAL.sky, .35), fill: PAL.teal, fillOp: 60, bleed: .08, tex: .5, ink: mixCol(PAL.teal, PAL.ink, .4), sw: .6 });
    boilSeed('ground');
    paint(rectPts(-300, 1590, W + 600, 900, 4), { wash: mixCol(PAL.sap, PAL.cream, .25), fill: PAL.sap, fillOp: 90, bleed: .05, tex: .6, ink: null });
    inkLine([[-200, 1596], [W / 2, 1588], [W + 200, 1598]], .8, mixCol(PAL.sap, PAL.ink, .45), 'ink', .5);
    // background dandelions (the motif): two still full, swaying
    [[140, 1720, .7], [930, 1680, .55]].forEach(([x, y, s], i) => {
      boilSeed('dand' + i); const sw = wob(t, .4, i * .3) * 8 * s, top = [x + sw, y - 230 * s];
      inkLine([[x, y], [x + sw * .4, y - 120 * s], top], .8 * s, STEM, 'ink', .5);
      paint(ellPts(...top, 40 * s, 40 * s, 18, 2), { wash: PAL.cream, washOp: 210, ink: mixCol(PAL.ink, PAL.cream, .5), sw: .4 * s, br: 'inkfine' });
    });
    // flowers and grass tufts, stable positions (hash), swaying
    for (let i = 0; i < 12; i++) {
      boilSeed('fl' + i); const x = hash(i + 60) * W, y = 1640 + hash(i + 70) * 330;
      paint(starPts(x, y, 11, .45, 5), { wash: i % 3 ? PAL.cream : PAL.rose, ink: null });
      paint(ellPts(x, y, 4, 4, 8), { wash: PAL.ochre, ink: null });
    }
    for (let i = 0; i < 16; i++) {
      boilSeed('tuft' + i); const x = hash(i + 90) * (W + 100) - 50, y = 1610 + hash(i + 95) * 360, s = wob(t, .45, hash(i)) * 6;
      for (const k of [-1, 0, 1]) inkLine([[x + k * 8, y], [x + k * 13 + s, y - 26 - 10 * hash(i + k + 3)]], .7, mixCol(PAL.sap, PAL.ink, .4), 'inkfine', .4);
    }
  }

  // ---------- Mia ----------
  function eye(P, s, t) {
    const [ex, ey] = eyeLocal(P, s), rx = .2 * U, ry = .25 * U, line = mixCol(PAL.ink, SKIN_DK, .15);
    if (P.eyes === 'closed') { inkLine([[ex - rx, ey], [ex, ey + ry * .45], [ex + rx, ey]], .9, line, 'ink', .6); return; }
    if (P.eyes === 'squeeze') { inkLine([[ex - s * rx, ey - ry * .4], [ex + s * rx * .9, ey], [ex - s * rx, ey + ry * .4]], 1, line, 'ink', .3); return; }
    if (P.eyes === 'happy') { inkLine([[ex - rx, ey + ry * .25], [ex, ey - ry * .55], [ex + rx, ey + ry * .25]], 1, line, 'ink', .6); return; }
    // open: white, iris aimed at the target (the dandelion, then the hero seed), so close targets cross her eyes
    const head = P.head, ew = xf(head, [ex, ey]), tgt = P.target, dx = tgt[0] - ew[0], dy = tgt[1] - ew[1], d = Math.hypot(dx, dy) || 1, m = Math.min(1, d / 110);
    const px = ex + dx / d * m * .085 * U, py = ey + dy / d * m * .1 * U;
    paint(ellPts(ex, ey, rx, ry, 18), { wash: PAL.cream, ink: line, sw: .7 });
    paint(ellPts(px, py, .12 * U, .15 * U, 14), { wash: '#4A3326', ink: null });
    paint(ellPts(px, py + .01 * U, .065 * U, .08 * U, 10), { wash: PAL.ink, ink: null });
    paint(ellPts(px + .04 * U, py - .05 * U, .03 * U, .035 * U, 8), { wash: PAL.cream, ink: null });
    inkLine([[ex - rx * 1.05, ey - ry * .55], [ex, ey - ry * 1.08], [ex + rx * 1.05, ey - ry * .55]], .9, line, 'ink', .6);   // upper lid line
  }
  function mouth(P) {
    const mx = P.fx - .02 * U, my = .52 * U + P.fy, line = mixCol(PAL.ink, SKIN_DK, .1), dark = '#7A3036';
    switch (P.mouth) {
      case 'smile': inkLine([[mx - .22 * U, my - .04 * U], [mx, my + .08 * U], [mx + .2 * U, my - .05 * U]], .8, line, 'ink', .6); break;
      case 'grin':
        paint([[mx - .3 * U, my - .06 * U], [mx + .28 * U, my - .07 * U], [mx + .18 * U, my + .1 * U], [mx, my + .17 * U], [mx - .19 * U, my + .1 * U]], { wash: dark, ink: line, sw: .7, curv: .4 });
        paint(ellPts(mx, my + .1 * U, .12 * U, .05 * U, 10), { wash: PAL.rose, ink: null }); break;
      case 'puff': inkLine([[mx - .09 * U, my], [mx + .09 * U, my + .01 * U]], .8, line, 'ink', .3); break;
      case 'blow': paint(ellPts(mx - .03 * U, my, .07 * U, .09 * U, 10), { wash: dark, ink: line, sw: .6 }); break;
      case 'o': paint(ellPts(mx, my + .02 * U, .08 * U, .1 * U, 10), { wash: dark, ink: line, sw: .6 }); break;
      case 'open': paint(ellPts(mx, my + .02 * U, .13 * U, .1 * U, 12), { wash: dark, ink: line, sw: .6 }); break;
      case 'laugh':
        paint([[mx - .3 * U, my - .08 * U], [mx + .3 * U, my - .08 * U], [mx + .2 * U, my + .16 * U], [mx, my + .25 * U], [mx - .2 * U, my + .16 * U]], { wash: dark, ink: line, sw: .7, curv: .4 });
        paint(ellPts(mx, my + .15 * U, .14 * U, .07 * U, 10), { wash: PAL.rose, ink: null }); break;
    }
  }
  function mia(t, P) {
    CLAWD_N = 0;
    // shadow and legs (feet frame)
    boilSeed('mia-shadow');
    paint(ellPts(X, GY + 4, 1.5 * U, .26 * U, 24, 2), { fill: mixCol(PAL.sap, PAL.ink, .5), fillOp: 110, bleed: .05, tex: .3, ink: null });
    push(); apply(P.body);
    boilSeed('mia-legs');
    for (const s of [-1, 1]) {
      paint(ribbon([[s * .45 * U, -3.55 * U], [s * .5 * U, -1.7 * U], [s * .55 * U, -.25 * U]], .85 * U, .62 * U), { wash: PANTS, ink: PAL.ink, sw: .9 });
      paint(ellPts(s * .68 * U, -.13 * U, .42 * U, .19 * U, 16, 0, 0), { wash: SHOE, ink: PAL.ink, sw: .8 });
    }
    pop();
    // upper body (hip frame)
    push(); apply(P.upper);
    boilSeed('mia-torso');
    const shirt = [[-.4 * U, -2.33 * U], [-1.1 * U, -2.17 * U], [-1.22 * U, -1.75 * U], [-1.02 * U, -.9 * U], [-1.03 * U, .06 * U], [0, .13 * U],
                   [1.03 * U, .06 * U], [1.02 * U, -.9 * U], [1.22 * U, -1.75 * U], [1.1 * U, -2.17 * U], [.4 * U, -2.33 * U], [0, -2.0 * U]];
    paint(shirt, { wash: SHIRT, fill: SHIRT_DK, fillOp: 60, bleed: .03, tex: .5, ink: PAL.ink, sw: 1, curv: .25 });
    inkLine([[-.62 * U, -1.0 * U], [-.5 * U, -.3 * U]], .5, SHIRT_DK, 'inkfine', .5);   // a fold
    pop();
    // neck, hair, head, face (head frame)
    push(); apply(P.head);
    boilSeed('mia-neck');
    paint(rrPts(-.27 * U, .55 * U, .54 * U, .75 * U, .1 * U), { wash: SKIN, fill: SKIN_DK, fillOp: 70, bleed: .02, tex: .3, ink: PAL.ink, sw: .8 });
    boilSeed('mia-hairback');
    const back = []; for (let i = 0; i <= 14; i++) { const a = Math.PI + i / 14 * Math.PI; back.push([Math.cos(a) * 1.2 * U, Math.sin(a) * 1.18 * U - .05 * U]); }
    back.push([1.25 * U, .55 * U], [1.32 * U, .82 * U], [.9 * U, .78 * U], [-.9 * U, .78 * U], [-1.32 * U, .82 * U], [-1.25 * U, .55 * U]);
    paint(back, { wash: HAIR, fill: HAIR_LT, fillOp: 60, bleed: .03, tex: .5, ink: PAL.ink, sw: 1, curv: .3 });
    boilSeed('mia-head');
    const hw = 1 + .06 * P.puff;
    paint(ellPts(0, .02 * U, 1.0 * U * hw, 1.05 * U, 32, 0), { wash: SKIN, ink: PAL.ink, sw: 1 });
    boilSeed('mia-face');
    for (const s of [-1, 1]) paint(ellPts(P.fx + s * .66 * U, .3 * U + P.fy, (.19 + .09 * P.puff) * U, (.12 + .07 * P.puff) * U, 14), { fill: PAL.rose, fillOp: 140 + 60 * P.puff, bleed: .1, tex: .2, ink: null });
    eye(P, -1, t); eye(P, 1, t);
    const [nx, ny] = noseLocal(P);
    inkLine([[nx + .03 * U, ny - .2 * U], [nx - .06 * U, ny - .02 * U], [nx + .05 * U, ny]], .7, mixCol(PAL.ink, SKIN_DK, .4), 'inkfine', .6);
    mouth(P);
    boilSeed('mia-bangs');
    const bangs = []; for (let i = 0; i <= 12; i++) { const a = Math.PI * 1.04 + i / 12 * Math.PI * .92; bangs.push([Math.cos(a) * 1.08 * U, Math.sin(a) * 1.12 * U - .02 * U]); }
    const fringe = [[.92 * U, -.35 * U], [.7 * U, -.58 * U], [.38 * U, -.62 * U], [.12 * U, -.72 * U], [-.18 * U, -.6 * U], [-.5 * U, -.68 * U], [-.8 * U, -.55 * U], [-1.0 * U, -.28 * U]];
    paint([...bangs, ...fringe.map(([x, y]) => [x + P.fx * .25, y + P.fy * .5])], { wash: HAIR, fill: HAIR_LT, fillOp: 50, bleed: .03, tex: .5, ink: PAL.ink, sw: 1 });
    for (const s of [-1, 1]) {   // brows, over the hair: raised (and arched) by P.brow
      const bx = P.fx + s * .42 * U, by = -.45 * U + P.fy - P.brow * .12 * U;
      inkLine([[bx - s * .17 * U, by - .01 * U], [bx + s * .02 * U, by - .04 * U - P.brow * .03 * U], [bx + s * .18 * U, by + .05 * U]], 1.2, mixCol(HAIR, PAL.ink, .7), 'ink', .6);
    }
    // the tuft on top: one ribbon, springing
    boilSeed('mia-tuft');
    const ta = -1.25 + P.tuft, tb = [.1 * U, -1.08 * U];
    paint(ribbon([tb, [tb[0] + Math.cos(ta) * .25 * U, tb[1] + Math.sin(ta) * .25 * U], [tb[0] + Math.cos(ta + .6) * .45 * U, tb[1] + Math.sin(ta + .6) * .45 * U]], .16 * U, .03 * U), { wash: HAIR, ink: PAL.ink, sw: .7 });
    pop();
    // arms (hip frame): the near arm holds the dandelion by the face; the other hangs, then goes to her cheek
    push(); apply(P.upper);
    boilSeed('mia-armL');
    const sh = [-1.05 * U, -2.05 * U], hand = [-1.42 * U, -2.2 * U], el = [-1.78 * U, -1.35 * U];
    const sh2 = [1.05 * U, -2.05 * U], hk = P.handUp, sway = .06 * U * Math.sin(t * 2.1);
    const el2 = [lerp(1.4 * U + sway * .5, 1.62 * U, hk), lerp(-1.0 * U, -1.85 * U, hk)], hand2 = [lerp(1.45 * U + sway, .98 * U, hk), lerp(-.02 * U, -3.25 * U, hk)];
    paint(ribbon([sh, el], .36 * U, .32 * U), { wash: SKIN, ink: PAL.ink, sw: .8, curv: .5 });
    paint(ribbon([[lerp(el[0], hand[0], -.08), lerp(el[1], hand[1], -.08)], hand], .32 * U, .27 * U), { wash: SKIN, ink: PAL.ink, sw: .8, curv: .5 });
    paint(ribbon([[lerp(sh[0], el[0], -.05), lerp(sh[1], el[1], -.05)], [lerp(sh[0], el[0], .42), lerp(sh[1], el[1], .42)]], .62 * U, .52 * U), { wash: SHIRT, ink: PAL.ink, sw: .9, curv: .5 });
    // the dandelion: stem from her fist to the seed head
    boilSeed('dandelion');
    const sp = seedHeadLocal(t);
    inkLine([[hand[0], hand[1]], [lerp(hand[0], sp[0], .5) - .08 * U, lerp(hand[1], sp[1], .5)], sp], 1.1, STEM, 'ink', .5);
    if (t < T_BURST + .2) {
      const k = clamp(1 - seg(t, T_BURST - .02, T_BURST + .2));
      paint(ellPts(...sp, .3 * U * (.6 + .4 * k), .3 * U * (.6 + .4 * k), 18, 2), { wash: PAL.cream, washOp: 120 + 100 * k, ink: null });
      for (let i = 0; i < N; i++) {   // seeds still attached
        if (seedAt(i, t)) continue;
        const ang = i / N * TAU + hash(i) * .5;
        push(); translate(...sp); rotate(ang + Math.PI / 2); seed(0, 0, 0, .95); pop();
      }
    }
    paint(ellPts(sp[0], sp[1], .07 * U, .06 * U, 10), { wash: mixCol(PAL.sap, PAL.ochre, .3), ink: PAL.ink, sw: .5 });
    boilSeed('mia-hand');
    paint(ellPts(hand[0], hand[1], .19 * U, .17 * U, 14), { wash: SKIN, ink: PAL.ink, sw: .8 });
    inkLine([[hand[0] + .02 * U, hand[1] - .08 * U], [hand[0] + .12 * U, hand[1] - .02 * U]], .5, SKIN_DK, 'inkfine', .4);
    boilSeed('mia-armR');
    paint(ribbon([sh2, el2], .36 * U, .32 * U), { wash: SKIN, ink: PAL.ink, sw: .8, curv: .5 });
    paint(ribbon([[lerp(el2[0], hand2[0], -.08), lerp(el2[1], hand2[1], -.08)], hand2], .32 * U, .27 * U), { wash: SKIN, ink: PAL.ink, sw: .8, curv: .5 });
    paint(ribbon([[lerp(sh2[0], el2[0], -.05), lerp(sh2[1], el2[1], -.05)], [lerp(sh2[0], el2[0], .42), lerp(sh2[1], el2[1], .42)]], .62 * U, .52 * U), { wash: SHIRT, ink: PAL.ink, sw: .9, curv: .5 });
    paint(ellPts(hand2[0], hand2[1], .19 * U, .17 * U, 14), { wash: SKIN, ink: PAL.ink, sw: .8 });
    pop();
  }

  // ---------- the shot ----------
  function field(t, lt, dur) {
    const P = pose(t);
    const hero = heroAt(t);
    P.target = t < T_WONDER || !hero ? xf(P.upper, seedHeadLocal(t)) : [hero[0], hero[1] - 30];
    camBegin(kf(t, [[0, 560], [2.8, 600], [T_LAND, 560]]),
             kf(t, [[0, 1160], [1.6, 1160], [2.8, 900], [3.2, 910], [T_LAND, 1100], [4.7, 1040]]),
             kf(t, [[0, 1.18], [2.8, 1.1], [T_LAND, 1.18], [4.8, 1.3]]));
    meadow(t);
    mia(t, P);
    for (let i = 1; i < N; i++) { const s = seedAt(i, t); if (s) { boilSeed('seed' + i); seed(s[0], s[1], s[2], 1.45); } }
    if (hero) { boilSeed('hero'); seed(hero[0], hero[1], hero[2], 1.6); }
    const face = toScreen(...xf(P.head, [P.fx * .5, .1 * U]));
    camEnd();
    boilSeed('transition');
    if (lt < .5) iris(...face, lerp(0, 1500, easeIn(lt / .5)));
    if (t > T_IRIS) {
      const r = t < 4.85 ? lerp(1500, 300, ease(seg(t, T_IRIS, 4.85))) : lerp(300, 0, easeIn(seg(t, 4.85, dur - .03)));
      iris(...face, r);
    }
  }

  shots([[0, field]]);
})();
