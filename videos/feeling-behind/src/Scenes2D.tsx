import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {COLORS, FPS, WORDS} from './timing';
import {prog, lerp, eOut, eIn, eInOut, eBack, clamp} from './ease';

const T = () => useCurrentFrame() / FPS; // global seconds (sequences are not offset)
const ws = (i: number) => WORDS[i].s;

const glowF = (c: string, a = 1) => `drop-shadow(0 0 ${6 * a}px ${c}) drop-shadow(0 0 ${22 * a}px ${c}aa)`;

// ---------- shared backdrop ----------
export const Backdrop: React.FC<{tint?: string; tintAmt?: number; seed?: number}> = ({tint, tintAmt = 0, seed = 1}) => {
  const t = T();
  const dots = Array.from({length: 38}, (_, i) => {
    const h = (n: number) => {
      const x = Math.sin((i + 1) * 127.1 * seed + n * 311.7) * 43758.5453;
      return x - Math.floor(x);
    };
    const x = h(1) * 1920 + Math.sin(t * 0.3 + i) * 20;
    const y = ((h(2) * 1080 - t * (8 + h(3) * 14)) % 1080 + 1080) % 1080;
    return <circle key={i} cx={x} cy={y} r={1.2 + h(4) * 2.2} fill={COLORS.figure} opacity={0.08 + h(5) * 0.16} />;
  });
  return (
    <AbsoluteFill style={{background: COLORS.bg}}>
      {tint && (
        <AbsoluteFill
          style={{background: `radial-gradient(ellipse 70% 60% at 50% 55%, ${tint} 0%, transparent 70%)`, opacity: tintAmt}}
        />
      )}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 85% 85% at 50% 50%, transparent 55%, rgba(5,10,20,0.6) 100%)'}} />
      <svg width={1920} height={1080} style={{position: 'absolute'}}>{dots}</svg>
    </AbsoluteFill>
  );
};

// ---------- icons ----------
const CAR_BODY = 'M22 128 L22 108 Q24 96 38 93 L64 89 L84 63 Q90 56 102 56 L136 56 Q148 56 155 65 L172 89 Q184 93 184 106 L184 128 Z';
const HEART = 'M100 168 C42 126 22 98 30 68 C38 40 76 34 100 62 C124 34 162 40 170 68 C178 98 158 126 100 168 Z';

const IconFront: React.FC<{kind: number; color: string}> = ({kind, color}) => {
  const st = {fill: 'none', stroke: color, strokeWidth: 9, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
  if (kind === 0)
    return (
      <g>
        <path d={CAR_BODY} {...st} />
        <path d="M76 89 L92 68 L118 68 L118 89 Z M128 89 L128 68 L146 68 L160 89 Z" {...st} strokeWidth={6} />
        <circle cx={60} cy={130} r={19} {...st} fill={COLORS.bg} />
        <circle cx={148} cy={130} r={19} {...st} fill={COLORS.bg} />
      </g>
    );
  if (kind === 1) return <path d={HEART} {...st} />;
  return (
    <g>
      <circle cx={95} cy={105} r={70} {...st} />
      <circle cx={95} cy={105} r={45} {...st} />
      <circle cx={95} cy={105} r={18} {...st} fill={color} />
      <path d="M95 105 L170 30" {...st} />
      <path d="M160 22 L172 28 L178 40 M152 30 L164 36 L170 48" {...st} strokeWidth={6} />
    </g>
  );
};

const CARD = '#9A8668';
const CARD_D = '#7C6B52';
const IconBack: React.FC<{kind: number; id: string}> = ({kind, id}) => {
  const shape =
    kind === 0 ? <path d={CAR_BODY + ' M41 128 A19 19 0 0 0 79 128 Z M129 128 A19 19 0 0 0 167 128 Z'} /> : kind === 1 ? <path d={HEART} /> : <circle cx={95} cy={105} r={74} />;
  return (
    <g transform="translate(200,0) scale(-1,1)">
      <clipPath id={id}>{shape}</clipPath>
      <g clipPath={`url(#${id})`}>
        <rect x={0} y={0} width={200} height={200} fill={CARD} />
        {Array.from({length: 26}, (_, i) => (
          <line key={i} x1={i * 8} y1={0} x2={i * 8} y2={200} stroke={CARD_D} strokeWidth={2} opacity={0.55} />
        ))}
        <rect x={0} y={0} width={200} height={200} fill="url(#cardShade)" />
      </g>
      <g clipPath={`url(#${id})`}>{React.cloneElement(shape, {fill: 'none', stroke: '#5E5140', strokeWidth: 6})}</g>
      {/* tape holding the stick */}
      <rect x={84} y={kind === 0 ? 88 : 92} width={32} height={22} rx={3} fill="#C9BFA8" opacity={0.85} transform={`rotate(-8 100 100)`} />
    </g>
  );
};

const ICONS = [
  {kind: 0, x: 540, y: 470, word: 19, size: 330},
  {kind: 1, x: 960, y: 420, word: 22, size: 330},
  {kind: 2, x: 1380, y: 470, word: 25, size: 330},
];
const FIG_X = 760;
const PHONE_2D = {x: FIG_X + 22, y: 880};

const SittingFigure: React.FC<{t: number; scale: number; opacity: number}> = ({t, scale, opacity}) => {
  const breathe = Math.sin(t * 1.7) * 2;
  const phoneA = 0.8 + 0.2 * Math.sin(t * 3.1) * Math.sin(t * 1.3);
  return (
    <svg
      width={420} height={330} viewBox="0 0 420 330"
      style={{position: 'absolute', left: FIG_X - 210 - 40, top: 1080 - 330, opacity, transform: `scale(${scale * 1.3})`, transformOrigin: '50% 100%'}}
    >
      {/* bed edge */}
      <rect x={10} y={232} width={400} height={26} rx={10} fill="#2b3e5c" />
      <rect x={30} y={258} width={360} height={80} fill="#22344f" />
      {/* body (side view, facing right) */}
      <g fill={COLORS.figure}>
        <path d={`M170 236 C150 200 160 150 190 ${126 + breathe} C214 ${112 + breathe} 236 128 240 150 C246 180 236 214 226 236 Z`} />
        <circle cx={258} cy={128 + breathe * 0.6} r={30} />
        <path d="M185 228 L292 230 Q306 232 304 248 L302 326 L282 326 L280 252 L196 252 Q172 250 185 228 Z" />
        <path d={`M222 158 Q262 196 278 ${188} L284 180 Q268 176 238 146 Z`} />
      </g>
      {/* phone */}
      <rect x={272} y={170} width={11} height={24} rx={2} fill={COLORS.phone} transform="rotate(-35 278 182)" opacity={phoneA} style={{filter: glowF(COLORS.phone)}} />
    </svg>
  );
};

// Scenes 2 + 3: icons fly out, tower, turn into cardboard, tip over
export const IconsScene: React.FC = () => {
  const t = T();
  const enter = prog(t, 6.25, 6.7);
  const orbit = prog(t, 12.05, 13.3, eInOut) - prog(t, 14.4, 15.3, eInOut);
  const exitFig = prog(t, 15.75, 16.25);
  const pressure = prog(t, 6.6, 11, eInOut) * (1 - prog(t, 13.8, 15));
  const figScale = lerp(1, 0.88, prog(t, 7, 11.5, eInOut)) + 0.12 * prog(t, 14.2, 15.4, eInOut);
  return (
    <AbsoluteFill style={{opacity: enter}}>
      <Backdrop tint={COLORS.pressure + '55'} tintAmt={pressure} seed={2} />
      <AbsoluteFill style={{perspective: 1500, perspectiveOrigin: '50% 45%'}}>
        <AbsoluteFill style={{transformStyle: 'preserve-3d', transform: `rotateY(${-24 * orbit}deg) translateZ(${-40 * orbit}px)`}}>
          {ICONS.map((ic, i) => {
            const land = ws(ic.word) + 0.08;
            const fly = prog(t, land - 0.55, land, eOut);
            if (t < land - 0.55) return null;
            const arc = Math.sin(fly * Math.PI) * -120;
            const x = lerp(PHONE_2D.x, ic.x, fly);
            const towerK = prog(t, land, 11.8, eInOut);
            const y = lerp(PHONE_2D.y, ic.y, fly) + arc + towerK * 26;
            const sc = lerp(0.06, 1, prog(t, land - 0.55, land + 0.25, eBack)) * (1 + 0.14 * towerK);
            const bob = Math.sin(t * 1.3 + i * 2.1) * 6 * fly;
            const turnStart = ws(37) + i * 0.18;
            const turn = prog(t, turnStart, turnStart + 0.95, eInOut);
            const sway = Math.sin(t * 2.2 + i) * 2.5 * prog(t, turnStart + 0.9, turnStart + 1.3);
            const fallStart = 15.7 + i * 0.1;
            const fall = prog(t, fallStart, fallStart + 0.5, eIn);
            const glowA = 1 - turn;
            const S = ic.size;
            return (
              <div
                key={i}
                style={{
                  position: 'absolute', left: x - S / 2, top: y - S / 2 + bob, width: S, height: S,
                  transformStyle: 'preserve-3d',
                  transformOrigin: `50% ${S / 2 + 1080 - ic.y}px`,
                  transform: `scale(${sc}) rotateX(${fall * 88}deg) rotateY(${turn * 180}deg) rotateZ(${sway}deg)`,
                  opacity: 1 - prog(t, fallStart + 0.3, fallStart + 0.5),
                }}
              >
                {/* front */}
                <div style={{position: 'absolute', inset: 0, backfaceVisibility: 'hidden', filter: glowF(COLORS.pressure, 0.6 + 0.6 * glowA)}}>
                  <svg width={S} height={S} viewBox="0 0 200 200"><IconFront kind={ic.kind} color={COLORS.pressure} /></svg>
                </div>
                {/* back: cardboard + stick */}
                <div style={{position: 'absolute', inset: 0, backfaceVisibility: 'hidden', transform: 'rotateY(180deg)'}}>
                  <div
                    style={{
                      position: 'absolute', left: S / 2 - 9, top: S / 2, width: 18, height: 1080,
                      background: 'linear-gradient(90deg,#6E5A40,#8E7655 45%,#6A563D)', borderRadius: 4,
                    }}
                  />
                  <svg width={S} height={S} viewBox="0 0 200 200" style={{position: 'absolute', inset: 0}}>
                    <defs>
                      <linearGradient id={`cardShade`} x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0" stopColor="#fff" stopOpacity={0.08} />
                        <stop offset="1" stopColor="#000" stopOpacity={0.25} />
                      </linearGradient>
                    </defs>
                    <IconBack kind={ic.kind} id={`clip${i}`} />
                  </svg>
                </div>
              </div>
            );
          })}
        </AbsoluteFill>
      </AbsoluteFill>
      <SittingFigure t={t} scale={figScale} opacity={1 - exitFig} />
    </AbsoluteFill>
  );
};

// ---------- scene 4: photo frames ----------
const N = 28;
const paperPts = (w: number, h: number) =>
  Array.from({length: N}, (_, i) => {
    const p = (i / N) * 2 * (w + h);
    if (p < w) return [p - w / 2, -h / 2];
    if (p < w + h) return [w / 2, p - w - h / 2];
    if (p < 2 * w + h) return [w / 2 - (p - w - h), h / 2];
    return [-w / 2, h / 2 - (p - 2 * w - h)];
  });
const ballPts = Array.from({length: N}, (_, i) => {
  const a = (i / N) * Math.PI * 2 - Math.PI * 0.75;
  const r = 52 + (Math.sin(i * 7.3) * 0.5 + 0.5) * 16 - (i % 3 === 0 ? 10 : 0);
  return [Math.cos(a) * r, Math.sin(a) * r];
});

const Frame: React.FC<{x: number; y: number; emph: number; children?: React.ReactNode}> = ({x, y, emph, children}) => {
  const W = 440, H = 540;
  return (
    <div style={{position: 'absolute', left: x - W / 2, top: y - H / 2, width: W, height: H, opacity: 0.45 + 0.55 * emph, transform: `scale(${0.96 + 0.04 * emph})`}}>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible', filter: glowF(COLORS.text, 0.35 + 0.4 * emph)}}>
        <rect x={4} y={4} width={W - 8} height={H - 8} rx={28} fill="#1b2d47" stroke={COLORS.text} strokeWidth={4} />
        <circle cx={46} cy={46} r={18} fill="none" stroke={COLORS.figure} strokeWidth={4} />
        <rect x={76} y={36} width={130} height={10} rx={5} fill={COLORS.figure} opacity={0.6} />
        <rect x={76} y={54} width={80} height={8} rx={4} fill={COLORS.figure} opacity={0.35} />
        <rect x={28} y={84} width={W - 56} height={360} rx={14} fill="#15253c" stroke={COLORS.figure} strokeWidth={3} strokeDasharray="14 12" opacity={0.85} />
        <path d="M48 486 C40 476 32 470 36 462 C40 454 48 456 50 462 C52 456 60 454 64 462 C68 470 60 476 48 486 Z" fill="none" stroke={COLORS.figure} strokeWidth={3.5} />
        <rect x={84} y={466} width={110} height={10} rx={5} fill={COLORS.figure} opacity={0.35} />
      </svg>
      {children}
    </div>
  );
};

export const FramesScene: React.FC = () => {
  const t = T();
  const rise = (d: number) => prog(t, 16.15 + d, 16.85 + d, eBack);
  const split = prog(t, 21.4, 21.85, eIn);
  const emphL = 0.3 + 0.7 * (prog(t, 16.5, 16.9) - prog(t, 18.85, 19.2));
  const emphR = 0.3 + 0.7 * prog(t, 18.85, 19.2);
  const floatY = (i: number) => Math.sin(t * 1.1 + i * 1.7) * 6;
  // tear
  const cried = ws(45);
  const tearFall = prog(t, cried - 0.25, cried + 0.2, eIn);
  const tearY = lerp(-40, 400, tearFall);
  const splash = prog(t, cried + 0.2, cried + 1.1, eOut);
  // plan
  const planIn = prog(t, ws(49) - 0.2, ws(49) + 0.3, eOut);
  const crumple = prog(t, ws(51) - 0.05, ws(51) + 0.4, eInOut);
  const drop = prog(t, ws(51) + 0.4, ws(51) + 0.85, (x) => {
    const b = 1 - Math.abs(Math.cos(x * Math.PI * 1.5)) * (1 - x);
    return b;
  });
  const pp = paperPts(170, 220);
  const pts = pp.map((p, i) => [lerp(p[0], ballPts[i][0], crumple), lerp(p[1], ballPts[i][1], crumple)]);
  const d = 'M' + pts.map((p) => p.map((n) => n.toFixed(1)).join(' ')).join(' L') + ' Z';
  const paperRot = lerp(-6, 25, crumple) + drop * 40;
  const paperY = 264 + lerp(0, 120, drop);
  return (
    <AbsoluteFill>
      <Backdrop seed={3} />
      <div style={{position: 'absolute', inset: 0, transform: `translateX(${-split * 1100}px)`}}>
        <div style={{position: 'absolute', inset: 0, transform: `translateY(${(1 - rise(0)) * 700 + floatY(0)}px) rotate(${(1 - rise(0)) * -8}deg)`}}>
          <Frame x={600} y={650} emph={emphL}>
            {/* tear */}
            {t > cried - 0.25 && splash < 1 && tearFall < 1 && (
              <svg width={60} height={80} style={{position: 'absolute', left: 190, top: tearY, overflow: 'visible', filter: glowF(COLORS.phone, 0.7)}}>
                <path d="M30 4 C30 4 8 36 8 52 C8 66 18 76 30 76 C42 76 52 66 52 52 C52 36 30 4 30 4 Z" fill={COLORS.phone} />
              </svg>
            )}
            {t >= cried + 0.2 && (
              <svg width={440} height={540} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
                <ellipse cx={220} cy={432} rx={20 + splash * 120} ry={5 + splash * 22} fill="none" stroke={COLORS.phone} strokeWidth={4 * (1 - splash) + 0.5} opacity={1 - splash * 0.8} />
                <ellipse cx={220} cy={432} rx={10 + splash * 60} ry={3 + splash * 11} fill="none" stroke={COLORS.phone} strokeWidth={3 * (1 - splash) + 0.5} opacity={1 - splash} />
                <ellipse cx={220} cy={432} rx={46} ry={9} fill={COLORS.phone} opacity={0.35 * Math.min(1, splash * 3)} />
              </svg>
            )}
          </Frame>
        </div>
      </div>
      <div style={{position: 'absolute', inset: 0, transform: `translateX(${split * 1100}px)`}}>
        <div style={{position: 'absolute', inset: 0, transform: `translateY(${(1 - rise(0.15)) * 700 + floatY(1)}px) rotate(${(1 - rise(0.15)) * 8}deg)`}}>
          <Frame x={1320} y={650} emph={emphR}>
            {planIn > 0 && (
              <svg width={440} height={540} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
                <g transform={`translate(${220 + (1 - planIn) * 260} ${paperY}) rotate(${paperRot})`} opacity={planIn}>
                  <path d={d} fill="#E4EAF1" stroke="#9FB0C4" strokeWidth={2} strokeLinejoin="round" />
                  {crumple < 0.98 && (
                    <g opacity={1 - crumple} transform={`scale(${1 - crumple * 0.6})`}>
                      <rect x={-60} y={-86} width={90} height={12} rx={6} fill="#5B6F8A" />
                      {[0, 1, 2, 3].map((k) => (
                        <g key={k} transform={`translate(0 ${-48 + k * 34})`}>
                          <rect x={-62} y={-10} width={20} height={20} rx={4} fill="none" stroke="#5B6F8A" strokeWidth={3} />
                          {k < 2 && <path d="M-58 0 L-53 6 L-45 -6" stroke={COLORS.hope} strokeWidth={4} fill="none" strokeLinecap="round" />}
                          <rect x={-32} y={-5} width={k % 2 ? 70 : 92} height={10} rx={5} fill="#8A9BB0" />
                        </g>
                      ))}
                    </g>
                  )}
                  {crumple > 0.4 && (
                    <g opacity={(crumple - 0.4) / 0.6} stroke="#9FB0C4" strokeWidth={2.5} fill="none" strokeLinecap="round">
                      <path d="M-30 -20 L-5 -4 L18 -26" />
                      <path d="M-22 18 L4 6 L26 20" />
                      <path d="M-5 -4 L4 6" />
                      <path d="M-40 0 L-18 2" />
                    </g>
                  )}
                </g>
              </svg>
            )}
          </Frame>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- scene 5: roads ----------
const ROADS = [
  {x: 150, c: -180}, {x: 470, c: -120}, {x: 760, c: -40}, {x: 1080, c: 40, gold: true}, {x: 1380, c: 120}, {x: 1700, c: 200},
];
export const RoadsScene: React.FC = () => {
  const t = T();
  const enter = prog(t, 21.5, 21.8);
  const main = prog(t, 21.55, 22.6, eInOut);
  const branch = prog(t, ws(58) - 0.2, ws(58) + 0.45, eInOut);
  const gold = prog(t, ws(59) - 0.05, ws(59) + 0.5, eOut);
  const fly = prog(t, 24.45, 25.25, eIn);
  const bloom = prog(t, 24.55, 25.05, eIn);
  const camDrift = prog(t, 21.5, 24.5, (x) => x);
  // traveller dot
  const onMain = prog(t, 21.8, 23.4, eInOut);
  const onGold = prog(t, 23.7, 25.2, eInOut);
  const Hh = 1500;
  const split = {x: 960, y: 980};
  const goldPath = `M${split.x} ${split.y} C ${split.x} ${split.y - 300}, ${1080 + 40} ${400}, 1080 0`;
  const dot = onGold > 0 ? bez(split, {x: split.x, y: split.y - 300}, {x: 1120, y: 400}, {x: 1080, y: 0}, onGold) : {x: 960, y: lerp(Hh, split.y, onMain)};
  return (
    <AbsoluteFill style={{opacity: enter}}>
      <Backdrop tint={COLORS.hope + '40'} tintAmt={gold * 0.8} seed={4} />
      {/* horizon glow */}
      <div style={{position: 'absolute', left: 1080 - 500, top: 300, width: 1000, height: 300, borderRadius: '50%', background: `radial-gradient(ellipse at center, ${COLORS.hope}88, transparent 70%)`, opacity: gold * 0.7, filter: 'blur(20px)'}} />
      <AbsoluteFill style={{perspective: 900, perspectiveOrigin: '50% 30%'}}>
        <div
          style={{
            position: 'absolute', left: 0, top: 1080 - Hh, width: 1920, height: Hh,
            transformOrigin: '50% 100%',
            transform: `translateY(${80 - camDrift * 30}px) rotateX(68deg) translateY(${fly * 900}px) translateX(${-fly * 120}px)`,
          }}
        >
          <svg width={1920} height={Hh} style={{overflow: 'visible'}}>
            <path d={`M960 ${Hh} L${split.x} ${split.y}`} stroke={COLORS.figure} strokeWidth={16} strokeLinecap="round" fill="none" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - main} />
            {ROADS.map((r, i) => {
              const p = `M${split.x} ${split.y} C ${split.x} ${split.y - 300}, ${r.x + r.c} 400, ${r.x} 0`;
              const isG = r.gold;
              const k = clamp(branch * 1.25 - i * 0.05);
              return (
                <g key={i}>
                  <path d={p} stroke={COLORS.figure} strokeOpacity={isG ? 1 - gold : 0.55} strokeWidth={12} strokeLinecap="round" fill="none" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - k} />
                  {isG && <path d={p} stroke={COLORS.hope} strokeWidth={16} strokeLinecap="round" fill="none" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - gold * k} style={{filter: glowF(COLORS.hope, 1.2)}} />}
                </g>
              );
            })}
            {onMain > 0 && <circle cx={dot.x} cy={dot.y} r={22} fill={onGold > 0 ? COLORS.hope : COLORS.text} style={{filter: glowF(onGold > 0 ? COLORS.hope : COLORS.text, 1)}} />}
            {/* hidden path ref to keep goldPath used */}
            <path d={goldPath} stroke="none" fill="none" />
          </svg>
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{background: `radial-gradient(circle at 56% 40%, ${COLORS.hope} 0%, ${COLORS.hope}cc 30%, transparent ${20 + bloom * 120}%)`, opacity: bloom}} />
    </AbsoluteFill>
  );
};

function bez(p0: {x: number; y: number}, p1: {x: number; y: number}, p2: {x: number; y: number}, p3: {x: number; y: number}, k: number) {
  const u = 1 - k;
  return {
    x: u * u * u * p0.x + 3 * u * u * k * p1.x + 3 * u * k * k * p2.x + k * k * k * p3.x,
    y: u * u * u * p0.y + 3 * u * u * k * p1.y + 3 * u * k * k * p2.y + k * k * k * p3.y,
  };
}
