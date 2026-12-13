// heimersheim.js: three SG Heimersheim players dance the reference choreography, painted by hand.
// Their bodies follow POSE (pose_data.js): every joint tracked from the reference video, frame by frame, so the moves,
// positions and timing match it. Faces, hair and kits are drawn from the players' photos.
//   0.0–13.7  the dance in a painted school hallway (iris in; the right player runs out at the end; brush wipe)
//   13.7–17.8 club end card: crest, name, the three heads bobbing to the beat (iris out)
(() => {
  const FPS = POSE.fps, J = {}; POSE.names.forEach((n, i) => J[n] = i);
  const EXIT = 12.75, WIPE = 13.45, CARD = 13.75;

  // ---------- the players (drawn from the photos) ----------
  const KIT = { shirt: '#F6F4EE', shirtSh: '#DCE3EA', pattern: '#C3CFDC', stripe: '#24222A', gold: '#C9A45C', shorts: '#EFEDE7' };
  const PLAYERS = {
    // left in the frame: the curly one (photo 3)
    L: { skin: '#E3A988', skinDk: '#B87A5C', lip: '#C9786A', hair: '#3A2417', hairLt: '#6B4A32', style: 'curls', shoe: '#F1EEE6', shoeAcc: '#D35B5B', sock: '#F2F0EA', mouth: 'smile', seed: 3 },
    // middle, further back: undercut with a side part and a light goatee (photo 2)
    M: { skin: '#EDBE9F', skinDk: '#C78E6F', lip: '#D08374', hair: '#3B2A1F', hairLt: '#6A5040', style: 'slick', beard: true, shoe: '#24222A', shoeAcc: '#F1EEE6', sock: '#F2F0EA', mouth: 'smirk', seed: 7 },
    // right: the tall one with the afro (photo 1); he runs out at the end
    R: { skin: '#5E3827', skinDk: '#3F2419', lip: '#7A4335', hair: '#18151A', hairLt: '#3A3036', style: 'afro', shoe: '#F1EEE6', shoeAcc: '#2B2233', sock: '#F2F0EA', mouth: 'flat', seed: 11 },
  };

  // ---------- pose access ----------
  const V = (a, b) => [b[0] - a[0], b[1] - a[1]], add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k];
  const mid = (a, b, k = .5) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)], len = v => Math.hypot(v[0], v[1]) || 1e-6;
  const perp = v => { const d = len(v); return [-v[1] / d, v[0] / d]; };
  function poseAt(who, t) {
    const D = POSE[who], f = clamp(t * FPS, 0, POSE.n - 1), i = Math.floor(f), k = f - i, a = D[i], b = D[Math.min(i + 1, POSE.n - 1)], P = {};
    for (const n in J) { const j = J[n] * 2; P[n] = [lerp(a[j], b[j], k), lerp(a[j + 1], b[j + 1], k)]; }
    return P;
  }
  // The right player's tracking breaks up as he leaves the frame: from EXIT on he runs out to the right. The upper body
  // keeps its last tracked pose, leaning into the run; the legs are a drawn run cycle with his real leg lengths.
  function exitPose(t) {
    const P = poseAt('R', EXIT), dt = Math.max(0, t - EXIT), hip = mid(P.hipL, P.hipR), T = len(V(mid(P.shL, P.shR), hip));
    const k = easeIn(seg(t, EXIT, EXIT + .55)), dx = k * 1250 + dt * 80, bob = -Math.abs(Math.sin(dt * 11)) * T * .08 * seg(t, EXIT, EXIT + .15);
    const lean = .3 * ease(seg(t, EXIT, EXIT + .25)), c = Math.cos(lean), sn = Math.sin(lean), run = ease(seg(t, EXIT, EXIT + .2));
    const out = {}, H = [hip[0] + dx, hip[1] + bob];
    for (const n in P) {
      if (/^(kn|an|he|to)/.test(n)) continue;
      const [x, y] = V(hip, P[n]), sw = /^(wr|fi)/.test(n) ? Math.sin(dt * 11 + (n.endsWith('L') ? 0 : Math.PI)) * T * .35 * run : 0;
      out[n] = [H[0] + x * c - y * sn + sw, H[1] + x * sn + y * c];
    }
    const thigh = T * .95, shin = T * .9;
    for (const side of ['L', 'R']) {
      const hp = out['hip' + side], ph = dt * 11 + (side === 'L' ? 0 : Math.PI);
      const a1 = Math.sin(ph) * .7 + .2, a2 = a1 - (.2 + .75 * Math.max(0, -Math.cos(ph)));   // thigh swings, shin trails
      const kn = add(hp, [Math.sin(a1) * thigh, Math.cos(a1) * thigh]), an = add(kn, [Math.sin(a2) * shin, Math.cos(a2) * shin]);
      const sh = n => add(V(hip, P[n + side]), H);          // the tracked leg, carried along with the body
      out['kn' + side] = mid(sh('kn'), kn, run); out['an' + side] = mid(sh('an'), an, run);
      out['he' + side] = mid(sh('he'), add(an, [-T * .08, T * .06]), run); out['to' + side] = mid(sh('to'), add(an, [T * .26, T * .1]), run);
    }
    return out;
  }

  // ---------- painting the players ----------
  const SW = 1.05;   // body outline weight
  // A limb as straight tapered segments with a round joint between them: a curve through a sharply bent knee or elbow
  // would loop over itself. The joint is painted last without an outline, so the two segments read as one shape.
  function limb(P, w0, w1, col, sw = SW) {
    const n = P.length - 1, wAt = i => lerp(w0, w1, i / n);
    for (let i = 0; i < n; i++) paint(segPts(P[i], P[i + 1], wAt(i), wAt(i + 1)), { wash: col, ink: PAL.ink, sw });
    for (let i = 1; i < n; i++) { const r = wAt(i) / 2 * .93; paint(ellPts(P[i][0], P[i][1], r, r, 14), { wash: col, ink: null }); }
  }
  function segPts(a, b, wa, wb) {
    const n = perp(V(a, b)), d = V(a, b), u = [d[0] / len(d), d[1] / len(d)], pts = [];
    // a capsule: flat sides, round ends
    for (let k = 0; k <= 6; k++) { const q = -Math.PI / 2 + k / 6 * Math.PI; pts.push([b[0] + (u[0] * Math.cos(q) + n[0] * Math.sin(q)) * wb / 2, b[1] + (u[1] * Math.cos(q) + n[1] * Math.sin(q)) * wb / 2]); }
    for (let k = 0; k <= 6; k++) { const q = Math.PI / 2 + k / 6 * Math.PI; pts.push([a[0] + (u[0] * Math.cos(q) + n[0] * Math.sin(q)) * wa / 2, a[1] + (u[1] * Math.cos(q) + n[1] * Math.sin(q)) * wa / 2]); }
    return pts;
  }
  function shoe(heel, toe, A, T, pl) {
    const dir = toe[0] >= heel[0] ? 1 : -1, w = T * .085, sole = Math.min(Math.max(heel[1], toe[1], A[1] + T * .09), A[1] + T * .16) + T * .015;
    const back = Math.min(heel[0], A[0] - dir * w) , front = lerp(A[0], toe[0], .7) + dir * T * .05;
    const xb = dir > 0 ? Math.min(heel[0], A[0]) - w * .5 : Math.max(heel[0], A[0]) + w * .5;
    const pts = [[A[0] - dir * w * .9, A[1] - T * .02], [A[0] + dir * w * .9, A[1] - T * .02], [front - dir * T * .03, toe[1] - T * .07],
                 [front, sole - T * .03], [front - dir * T * .04, sole], [xb, sole], [xb - dir * T * .01, sole - T * .07]];
    paint(pts, { wash: pl.shoe, ink: PAL.ink, sw: SW * .9, curv: .45 });
    inkLine([[xb + dir * T * .01, sole - T * .03], [front - dir * T * .05, sole - T * .035]], .7, pl.shoeAcc, 'ink', 0);
  }
  // bilinear point on the shirt: u 0..1 left→right, v 0..1 collar→hem
  const onShirt = (S, u, v) => mid(mid(S.tl, S.tr, u), mid(S.bl, S.br, u), v);

  function drawBody(who, P, t) {
    const pl = PLAYERS[who];
    boilSeed('body' + who);
    const sh = mid(P.shL, P.shR), hp = mid(P.hipL, P.hipR), T = len(V(sh, hp));
    // left/right as seen on screen
    const [sA, sB] = P.shL[0] < P.shR[0] ? [P.shL, P.shR] : [P.shR, P.shL];
    const [hA, hB] = P.hipL[0] < P.hipR[0] ? [P.hipL, P.hipR] : [P.hipR, P.hipL];
    const us = V(sA, sB), uh = V(hA, hB), down = V(sh, hp);
    const widthS = Math.max(len(us), T * .55), widthH = Math.max(len(uh), T * .42);
    const uS = [us[0] / len(us), us[1] / len(us)], uH = [uh[0] / len(uh), uh[1] / len(uh)];

    // floor shadow
    const fy = Math.max(P.anL[1], P.anR[1], P.toL[1], P.toR[1]) + T * .06, fx = (P.anL[0] + P.anR[0]) / 2;
    paint(ellPts(fx, fy, T * .75, T * .09, 20), { wash: '#4A2219', washOp: 90, ink: null });

    // legs: thigh + shin as one limb, then socks and shoes
    for (const s of ['L', 'R']) {
      const H = P['hip' + s], K = P['kn' + s], A = P['an' + s];
      limb([H, K, A], T * .28, T * .18, pl.skin);
      const sockTop = mid(A, K, .32);
      limb([sockTop, add(A, [0, T * .04])], T * .19, T * .18, pl.sock, SW * .8);
      inkLine([mid(A, K, .26), add(mid(A, K, .26), perp(V(K, A)), T * .001)].map((p, i) => add(p, perp(V(K, A)), (i ? 1 : -1) * T * .08)), .6, KIT.stripe);
      shoe(P['he' + s], P['to' + s], A, T, pl);
    }
    // shorts: waist across the hips down to two leg openings
    const kA = P.hipL[0] < P.hipR[0] ? P.knL : P.knR, kB = P.hipL[0] < P.hipR[0] ? P.knR : P.knL;
    const oA = mid(hA, kA, .5), oB = mid(hB, kB, .5), crotch = add(mid(hA, hB), down, .32);
    const nA = perp(V(hA, kA)), nB = perp(V(hB, kB));
    const shorts = [add(hA, uH, -T * .1), add(hB, uH, T * .1), add(oB, nB, -T * .15), add(oB, nB, T * .13), crotch, add(oA, nA, -T * .13), add(oA, nA, T * .15)];
    paint(shorts, { wash: KIT.shorts, ink: PAL.ink, sw: SW });
    inkLine([add(hB, uH, T * .09), add(oB, nB, -T * .14)], .7, KIT.stripe);
    inkLine([add(hA, uH, -T * .09), add(oA, nA, T * .14)], .7, KIT.stripe);

    // shirt (untucked, over the shorts)
    const S = {
      tl: add(add(sA, uS, -widthS * .1), down, .02), tr: add(add(sB, uS, widthS * .1), down, .02),
      bl: add(add(hA, uH, -widthH * .2), down, .1), br: add(add(hB, uH, widthH * .2), down, .1),
    };
    const neckL = mid(sA, sB, .36), neckR = mid(sA, sB, .64), vBot = add(sh, down, .2);
    const shirt = [neckL, S.tl, add(onShirt(S, 0, .3), uS, -T * .02), S.bl, mid(S.bl, S.br), S.br, add(onShirt(S, 1, .3), uS, T * .02), S.tr, neckR, vBot];
    paint(shirt, { wash: KIT.shirt, ink: PAL.ink, sw: SW });
    // the print: a pale geometric lattice on the chest, fading out downward
    boilSeed('lat' + who);
    for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) {
      const u0 = .1 + i * .2 + (r % 2) * .1, v0 = .12 + r * .1;
      if (u0 > .85 || (r === 1 && u0 > .6 && u0 < .8)) continue;
      inkLine([onShirt(S, u0, v0 + .07), onShirt(S, u0 + .08, v0), onShirt(S, u0 + .16, v0 + .07)], .5, KIT.pattern, 'inkfine', 0);
    }
    // three black shoulder stripes, collar, crest
    for (const [a, b] of [[S.tl, neckL], [S.tr, neckR]])
      for (let k = 0; k < 3; k++) inkLine([add(mid(a, b, .08), down, .012 + k * .025), add(mid(b, a, .1), down, .012 + k * .025)], .75, KIT.stripe);
    inkLine([neckL, vBot, neckR], 1.2, '#E4E1DA', 'ink', 0);
    const cr = onShirt(S, .72, .26), cs = T * .075, ang = Math.atan2(uS[1], uS[0]);
    paint(shieldPts(cr[0], cr[1], cs, ang), { wash: '#F3EAD6', ink: KIT.gold, sw: .65 });
    inkLine([add(cr, [-cs * .5, cs * .15]), add(cr, [0, -cs * .05]), add(cr, [cs * .5, cs * .15])], .45, KIT.gold, 'inkfine');
    // sponsor: the little window man above the wordmark
    const lg = onShirt(S, .5, .44), ls = T * .06;
    paint(rotPts(rectPts(lg[0] - ls * .75, lg[1] - ls * .8, ls * 1.5, ls * 1.5), lg, ang), { wash: '#FBFAF6', ink: KIT.stripe, sw: .55 });
    paint(ellPts(lg[0], lg[1] - ls * .15, ls * .2, ls * .23, 10), { wash: '#FBFAF6', ink: KIT.stripe, sw: .45 });
    inkLine(rotPts([[lg[0] - ls * .6, lg[1] - ls * .6], [lg[0] - ls * .25, lg[1] + ls * .2], [lg[0], lg[1] + ls * .35], [lg[0] + ls * .25, lg[1] + ls * .2], [lg[0] + ls * .6, lg[1] - ls * .6]], lg, ang), .8, KIT.stripe, 'ink', .3);
    const sp = onShirt(S, .5, .6), spw = widthS * .86, sa = ang, fs = Math.round(spw * .088), sph = fs * 1.45;
    paint(rotPts(rectPts(sp[0] - spw / 2, sp[1] - sph / 2, spw, sph), sp, sa), { wash: '#FBFAF6', ink: KIT.stripe, sw: .7 });
    paint(rotPts(rectPts(sp[0] + spw * .01, sp[1] - sph / 2, spw * .49, sph), sp, sa), { wash: KIT.stripe, ink: null });
    letter('FENSTER', ...add(sp, uS, -spw * .245), fs, KIT.stripe, { ink: false, rot: sa, font: `800 ${fs}px Inter, sans-serif` });
    letter('SCHMITT', ...add(sp, uS, spw * .26), fs, '#FBFAF6', { ink: false, rot: sa, font: `800 ${fs}px Inter, sans-serif` });
    flushLetters();   // the wordmark belongs to the shirt: arms and heads paint over it
    return { T, sh, S, uS, down, sA, sB };
  }

  function drawArms(who, P, B) {
    const pl = PLAYERS[who], T = B.T;
    for (const s of ['L', 'R']) {
      boilSeed('arm' + who + s);
      const S = P['sh' + s], E = P['el' + s], W_ = P['wr' + s], F = P['fi' + s];
      limb([S, E, W_], T * .17, T * .12, pl.skin);
      // hand: a mitten pointing along the fingers
      const d = V(W_, F), hc = add(W_, d, .45), a = Math.atan2(d[1], d[0]);
      paint(ellPts(hc[0], hc[1], Math.max(len(d) * .55, T * .085), T * .075, 14, 0, a), { wash: pl.skin, ink: PAL.ink, sw: SW * .85 });
      // short sleeve: a tube from the shoulder joint over the upper half of the upper arm, stripes running down it
      const end = mid(S, E, .42), ua = V(S, E), n = perp(ua), st = add(S, ua, -.08);
      paint(segPts(st, end, T * .25, T * .2), { wash: KIT.shirt, ink: PAL.ink, sw: SW });
      for (let k = -1; k <= 1; k++) inkLine([add(st, n, k * T * .045), add(mid(st, end, .75), n, k * T * .04)], .55, KIT.stripe);
    }
  }

  // ---------- heads ----------
  function headFrame(P, T) {
    const [eA, eB] = P.earL[0] < P.earR[0] ? [P.earL, P.earR] : [P.earR, P.earL];
    const em = mid(eA, eB), hr = T * .34;
    const yaw = clamp((P.nose[0] - em[0]) / (hr * .7), -1, 1);
    const roll = clamp(Math.atan2(eB[1] - eA[1], eB[0] - eA[0]), -.45, .45);
    return { c: [em[0], em[1] - hr * .12], hr, yaw, roll };
  }
  // A cartoon head of one player, centred at (cx, cy), radius hr. mood: smile | grin | smirk | flat | o.
  function head(who, cx, cy, hr, yaw, roll, t, mood) {
    const pl = PLAYERS[who], fx = yaw * hr * .32, sw = .85;
    boilSeed('head' + who);
    push(); translate(cx, cy); rotate(roll);
    // hair behind the head
    if (pl.style === 'curls') paint(bumpy(-yaw * hr * .05, -hr * .25, hr * 1.28, hr * 1.12, 15, .09, pl.seed, Math.PI * .95, Math.PI * 2.05), { wash: pl.hair, ink: PAL.ink, sw });
    if (pl.style === 'afro') paint(bumpy(-yaw * hr * .05, -hr * .32, hr * 1.12, hr * .95, 22, .05, pl.seed, Math.PI * .92, Math.PI * 2.08), { wash: pl.hair, ink: PAL.ink, sw });
    // ears
    for (const s of [-1, 1]) { const vis = 1 - Math.max(0, s * yaw) * .9; if (vis > .2) paint(ellPts(s * hr * .88 - yaw * hr * .1, hr * .08, hr * .16 * vis, hr * .22, 12), { wash: pl.skinDk, ink: PAL.ink, sw: sw * .8 }); }
    // face
    paint(facePts(hr, yaw), { wash: pl.skin, ink: PAL.ink, sw });
    // hair in front
    if (pl.style === 'afro') {
      paint(hairCap(hr, yaw, -.38, 1.05, .08, pl.seed), { wash: pl.hair, ink: PAL.ink, sw });
      for (let i = 0; i < 9; i++) { const a = Math.PI * (1.12 + i * .085), r = hr * (.82 + .1 * hash(i + pl.seed)); inkLine([[Math.cos(a) * r, Math.sin(a) * r * .85 - hr * .3], [Math.cos(a + .06) * r * .92, Math.sin(a + .06) * r * .8 - hr * .3]], .5, pl.hairLt, 'inkfine'); }
    } else if (pl.style === 'curls') {
      paint(hairCap(hr, yaw, -.3, 1.12, .12, pl.seed), { wash: pl.hair, ink: PAL.ink, sw });
      // curls tumbling onto the forehead
      for (let i = 0; i < 6; i++) {
        const x = (-.62 + i * .25) * hr + fx * .6, y = -hr * (.42 - .05 * Math.sin(i * 2.1)) + wob(t, .6, i * .3) * hr * .015;
        paint(ellPts(x, y, hr * .15, hr * .17, 10, 0, i), { wash: pl.hair, ink: PAL.ink, sw: sw * .8 });
        inkLine([[x - hr * .05, y], [x, y - hr * .06], [x + hr * .05, y + hr * .01]], .45, pl.hairLt, 'inkfine');
      }
    } else if (pl.style === 'slick') {
      // faded sides, then the long top swept back and over to one side with a part
      paint(hairCap(hr, yaw, -.3, .97, 0, pl.seed), { wash: mixCol(pl.skin, pl.hair, .72), ink: null });
      const q = [[-hr * .86, -hr * .42], [-hr * .76, -hr * .86], [-hr * .32, -hr * 1.18], [hr * .28, -hr * 1.2], [hr * .76, -hr * .98], [hr * .9, -hr * .5], [hr * .6, -hr * .6], [hr * .05, -hr * .66], [-hr * .45, -hr * .56]].map(([x, y]) => [x + fx * .4, y]);
      paint(q, { wash: pl.hair, ink: PAL.ink, sw, curv: .5 });
      inkLine([[-hr * .45 + fx * .4, -hr * .62], [-hr * .55 + fx * .4, -hr * .92]], .6, PAL.ink);
      for (let i = 0; i < 4; i++) inkLine([[(-hr * .3 + i * hr * .25) + fx * .4, -hr * .72], [(-hr * .05 + i * hr * .25) + fx * .4, -hr * 1.0]], .45, pl.hairLt, 'inkfine');
    }
    // brows, eyes (with blinks), nose, mouth
    const blink = frac((t + pl.seed * .37) / 3.3) < .035;
    for (const s of [-1, 1]) {
      const ex = s * hr * .33 + fx, ey = -hr * .02, far = Math.max(0, -s * yaw);
      const ew = hr * .13 * (1 - far * .5);
      inkLine([[ex - ew * 1.1, ey - hr * .2 + (s < 0 ? 0 : -hr * .01)], [ex + ew * 1.1, ey - hr * .23]], 1.25, pl.hair, 'ink', .4);
      if (blink) inkLine([[ex - ew, ey], [ex, ey + hr * .03], [ex + ew, ey]], .8, PAL.ink);
      else {
        paint(ellPts(ex, ey, ew, hr * .085, 12), { wash: PAL.cream, ink: PAL.ink, sw: .55 });
        paint(ellPts(ex + yaw * ew * .35, ey + hr * .01, hr * .06 * (1 - far * .3), hr * .07, 10), { wash: '#2A1C17', ink: null });
      }
    }
    inkLine([[fx * 1.25 + hr * .02, hr * .06], [fx * 1.35 + hr * .07, hr * .28], [fx * 1.2 - hr * .03, hr * .31]], .65, pl.skinDk, 'inkfine', .5);
    const my = hr * .5, mx = fx * 1.1;
    if (pl.beard) {
      paint([[mx - hr * .14, my + hr * .14], [mx + hr * .14, my + hr * .14], [mx + hr * .08, my + hr * .36], [mx - hr * .08, my + hr * .36]], { wash: mixCol(pl.skin, pl.hair, .5), ink: null, curv: .6 });
      inkLine([[mx - hr * .2, my - hr * .07], [mx + hr * .2, my - hr * .07]], .7, mixCol(pl.skin, pl.hair, .6), 'inkfine', .5);
    }
    if (mood === 'grin') paint([[mx - hr * .22, my - hr * .02], [mx + hr * .22, my - hr * .02], [mx + hr * .1, my + hr * .14], [mx - hr * .1, my + hr * .14]], { wash: '#FBF4EA', ink: PAL.ink, sw: .6, curv: .5 });
    else if (mood === 'o') paint(ellPts(mx, my + hr * .03, hr * .08, hr * .1, 10), { wash: '#6A2E2A', ink: PAL.ink, sw: .55 });
    else if (mood === 'smile') inkLine([[mx - hr * .2, my - hr * .02], [mx, my + hr * .08], [mx + hr * .2, my - hr * .03]], .85, pl.lip);
    else if (mood === 'smirk') inkLine([[mx - hr * .16, my + hr * .02], [mx + hr * .06, my + hr * .03], [mx + hr * .2, my - hr * .05]], .85, pl.lip);
    else inkLine([[mx - hr * .15, my + hr * .01], [mx + hr * .15, my + hr * .01]], .85, pl.lip);
    pop();
  }
  function facePts(hr, yaw) {
    const p = []; for (let i = 0; i < 26; i++) { const a = i / 26 * TAU, c = Math.cos(a), s = Math.sin(a);
      const jaw = s > 0 ? 1 - .22 * s * s : 1;   // a narrower chin
      p.push([c * hr * .86 * jaw + (c * yaw > 0 ? c * yaw * hr * .04 : 0), s * hr * (s > 0 ? 1.05 : .98)]); }
    return p;
  }
  // hair cap over the top of the head, down to a hairline at y = line·hr (temples a little lower)
  function hairCap(hr, yaw, line, sc, bump, seed) {
    const p = []; for (let i = 0; i <= 20; i++) { const a = Math.PI + i / 20 * Math.PI, r = hr * sc * (1 + bump * (hash(i * 3.1 + seed) - .5));
      p.push([Math.cos(a) * r * .98, Math.sin(a) * r * .98 - hr * .06]); }
    p.push([hr * .86, -hr * .05], [hr * .55, hr * line], [yaw * hr * .2, hr * (line - .06)], [-hr * .55, hr * line], [-hr * .86, -hr * .05]);
    return p;
  }
  function bumpy(cx, cy, rx, ry, n, amt, seed, a0, a1) {
    const p = []; for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n), k = 1 + amt * Math.sin(i * 2.7 + seed) + amt * .6 * (hash(i + seed) - .5);
      p.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]); }
    return p;
  }
  function shieldPts(cx, cy, s, a = 0) {
    const P = [[-1, -1], [0, -1.12], [1, -1], [1, .1], [.62, .7], [0, 1.1], [-.62, .7], [-1, .1]].map(([x, y]) => [x * s, y * s]);
    return P.map(([x, y]) => [cx + x * Math.cos(a) - y * Math.sin(a), cy + x * Math.sin(a) + y * Math.cos(a)]);
  }
  const rotPts = (P, c, a) => P.map(([x, y]) => { const dx = x - c[0], dy = y - c[1]; return [c[0] + dx * Math.cos(a) - dy * Math.sin(a), c[1] + dx * Math.sin(a) + dy * Math.cos(a)]; });

  // mouths through the dance: small acted changes on the big moments
  const MOODS = {
    L: [[0, 'smile'], [6.1, 'grin'], [7.4, 'smile'], [10.0, 'grin'], [11.2, 'smile'], [12.0, 'o'], [12.6, 'smile']],
    M: [[0, 'smirk'], [6.2, 'grin'], [7.6, 'smirk'], [11.8, 'grin'], [13, 'smirk']],
    R: [[0, 'flat'], [1.0, 'smirk'], [6.3, 'grin'], [7.5, 'flat'], [10.1, 'smirk'], [11.9, 'grin'], [12.9, 'smirk']],
  };
  const moodAt = (who, t) => { let m = MOODS[who][0][1]; for (const [k, v] of MOODS[who]) if (t >= k) m = v; return m; };

  function player(who, t) {
    const P = who === 'R' && t > EXIT ? exitPose(t) : poseAt(who, t);
    const B = drawBody(who, P, t);
    // neck, then the head, then the arms over everything (hands come up to the face and over the head)
    const hf = headFrame(P, B.T);
    boilSeed('neck' + who);
    limb([add(hf.c, [0, hf.hr * .7]), add(B.sh, B.down, .03)], hf.hr * .62, hf.hr * .72, PLAYERS[who].skinDk);
    head(who, hf.c[0], hf.c[1], hf.hr, hf.yaw, hf.roll, t, moodAt(who, t));
    drawArms(who, P, B);
  }

  // ---------- the hallway ----------
  function hallway(t) {
    boilSeed('ceil');
    paint(rectPts(-80, -80, W + 160, 760), { wash: '#4E3C33', ink: null });
    paint([[-80, -80], [700, -80], [470, 610], [-80, 560]], { wash: '#6E584A', ink: null });
    paint([[700, -80], [W + 80, -80], [W + 80, 430], [470, 610]], { wash: '#3E2F28', ink: null });
    inkLine([[700, -80], [470, 610]], 1.4, '#2E221D');
    boilSeed('wall');
    paint(rectPts(-80, 540, W + 160, 760), { wash: '#E8D6B8', ink: null });
    paint([[-80, 545], [470, 610], [W + 80, 440], [W + 80, 560], [-80, 600]], { wash: '#D7C09C', ink: null });
    // lights in the ceiling
    for (const [x, y] of [[880, 470], [1010, 430], [960, 560]]) { boilSeed('lamp' + x); paint(rrPts(x - 40, y - 9, 80, 18, 8), { wash: '#FFF1D2', ink: null }); }
    // door on the left, glass hallway on the right, the brick pillar
    boilSeed('door');
    paint(rectPts(40, 760, 250, 560), { wash: '#8A5A30', ink: PAL.ink, sw: .9 });
    paint(rectPts(70, 790, 190, 520), { wash: '#B9773E', ink: null });
    paint(rectPts(110, 840, 46, 140), { wash: '#C9D7DD', ink: PAL.ink, sw: .6 });
    paint(ellPts(240, 1060, 10, 10, 10), { wash: '#C9A45C', ink: PAL.ink, sw: .5 });
    boilSeed('glass');
    paint(rectPts(780, 620, 380, 700), { wash: '#8F9AA0', ink: null });
    for (let i = 0; i < 4; i++) inkLine([[800 + i * 100, 640], [800 + i * 100, 1300]], .7, '#5F686E');
    paint(rectPts(800, 700, 300, 40), { wash: '#D9E2E6', ink: null });
    boilSeed('brick');
    paint(rectPts(560, 610, 220, 720), { wash: '#6C4A3A', ink: PAL.ink, sw: .8 });
    for (let r = 0; r < 16; r++) { const y = 650 + r * 43; inkLine([[566, y], [774, y]], .5, '#4E3329', 'inkfine', 0);
      for (let c = 0; c < 3; c++) { const x = 566 + ((c + (r % 2) * .5) * 72) % 208; inkLine([[x, y], [x, y + 43]], .45, '#4E3329', 'inkfine', 0); } }
    // carpet: a warm red-brown floor with rows running into the distance
    boilSeed('floor');
    paint(rectPts(-80, 1290, W + 160, 720), { wash: '#7B3A2B', ink: null });
    paint(rectPts(-80, 1290, W + 160, 30), { wash: '#55281F', ink: null });
    for (let i = 0; i < 7; i++) { const y = 1350 + i * i * 13 + i * 40; inkLine([[-40, y], [W + 40, y - 6]], .9, '#8F4A36', 'dry', 0); }
  }

  // ---------- shots ----------
  function dance(t, lt) {
    const push_ = 1 + .025 * ease(seg(t, 0, 13.5));
    camBegin(W / 2 + 6 * wob(t, .07), H / 2 + 40 * (push_ - 1) * 10 * 0 + 4 * wob(t, .05, .3), push_);
    hallway(t);
    player('M', t); player('L', t); player('R', t);
    camEnd();
    if (lt < .55) iris(W / 2, H * .47, lerp(0, 1300, easeIn(lt / .55)));
    if (t > WIPE) brushWipe((t - WIPE) / ((CARD - WIPE) * 2), [PAL.ink, KIT.gold]);
  }

  function card(t, lt, dur) {
    boilSeed('cardbg');
    paint(rectPts(-60, -60, W + 120, H + 120), { wash: '#24212B', ink: null });
    glow(W / 2, 760, 620, '#C9A45C', .55 + .1 * pulse(t, 3));
    // the crest pops in and settles
    const k = backOut(seg(t, CARD + .2, CARD + .65)), wig = spring(t, CARD + .65, 5, 14) * .05;
    if (k > .01) {
      push(); translate(W / 2, 760); scale(k); rotate(wig);
      boilSeed('crest');
      paint(shieldPts(0, 0, 210), { wash: '#F3EAD6', ink: KIT.gold, sw: 2.4 });
      paint(shieldPts(0, 0, 182), { wash: '#F8F1E2', ink: KIT.gold, sw: 1 });
      // the Ahr valley: two hills, a river, a grape and the church on the hill
      paint([[-150, 90], [-90, 10], [-20, 60], [60, -10], [150, 70], [150, 120], [-150, 120]], { wash: '#E7D4A8', ink: KIT.gold, sw: 1, curv: .5 });
      inkLine([[-140, 140], [-60, 120], [20, 150], [140, 125]], 1.3, KIT.gold);
      for (let i = 0; i < 7; i++) { const gx = [-14, 0, 14, -7, 7, 0, 0][i], gy = [-70, -70, -70, -55, -55, -40, -90][i]; paint(ellPts(gx, gy, 8, 8, 8), { wash: '#EADBB5', ink: KIT.gold, sw: .6 }); }
      paint([[50, -40], [50, -80], [62, -100], [74, -80], [74, -40]], { wash: '#EADBB5', ink: KIT.gold, sw: .7 });
      inkLine([[62, -118], [62, -100]], .8, KIT.gold); inkLine([[55, -110], [69, -110]], .8, KIT.gold);
      pop();
    }
    // name and place (the one piece of lettering in the film: the club's name)
    const a1 = seg(t, CARD + .7, CARD + 1.0), a2 = seg(t, CARD + .95, CARD + 1.25);
    if (a1 > 0) letter('SG HEIMERSHEIM', W / 2, 1105, 86, '#F6F4EE', { ink: false, pop: a1, font: '900 86px Inter, sans-serif' });
    if (a2 > 0) { letter('AHR', W / 2, 1195, 54, KIT.gold, { ink: false, pop: a2, font: '800 54px Inter, sans-serif' });
      boilSeed('rule'); inkLine([[W / 2 - 330 * ease(a2), 1150], [W / 2 + 330 * ease(a2), 1150]], 1.4, KIT.gold, 'ink', 0); }
    flushLetters();
    // the three players pop up below, out of step with each other, and bob to the beat
    const order = [['L', 300, 1.2, -.08], ['M', 540, 1.35, .05], ['R', 780, 1.5, .1]];
    for (const [who, x, d, tilt] of order) {
      const k2 = backOut(seg(t, CARD + d, CARD + d + .4)); if (k2 <= .01) continue;
      const bob = pulse(t + d * .13, 5) * 14, y = 1600 + (1 - k2) * 420 - bob;
      boilSeed('bust' + who);
      paint([[x - 120, 1920], [x - 115, y + 150], [x - 60, y + 110], [x + 60, y + 110], [x + 115, y + 150], [x + 120, 1920]], { wash: KIT.shirt, ink: PAL.ink, sw: 1, curv: .3 });
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) inkLine([[x + s * (60 + i * 9), y + 112 + i * 4], [x + s * (102 + i * 6), y + 146 + i * 9]], .7, KIT.stripe);
      paint(ellPts(x, y + 92, 34, 30, 12), { wash: PLAYERS[who].skinDk, ink: PAL.ink, sw: .8 });
      head(who, x, y, 86, wob(t, .4, d) * .15, tilt + wob(t, BPM / 120, d) * .06, t, seg(t, CARD + d + .5, CARD + d + .6) > 0 ? 'grin' : 'smile');
    }
    if (lt > dur - .7) iris(W / 2, 900, lerp(1300, 0, easeIn((lt - (dur - .7)) / .6)));
    if (lt < .3) brushWipe(.5 + lt / ((CARD - WIPE) * 2), [PAL.ink, KIT.gold]);
  }

  shots([[0, dance], [CARD, card]]);
})();
