import React from 'react';
import {useCurrentFrame} from 'remotion';
import {FPS, SC, WORDS} from './timing';
import {prog, lerp, clamp, eOut, eInOut, eBack} from './ease';

type P = [number, number];
const WH = '#FFFFFF';
const GLOW = 'drop-shadow(0 0 6px rgba(255,255,255,0.95)) drop-shadow(0 0 22px rgba(255,255,255,0.6)) drop-shadow(0 0 60px rgba(255,255,255,0.3))';
const ws = (i: number) => WORDS[i].s;

// pictogram person: thick round strokes, solid head
type Pose = {head: P; neck: P; hip: P; elL: P; haL: P; elR: P; haR: P; knL: P; ftL: P; knR: P; ftR: P};
const Person: React.FC<{pose: Pose; x: number; y: number; s?: number; flip?: boolean; o?: number}> = ({pose, x, y, s = 1, flip, o = 1}) => {
  const L = (a: P, b: P, w: number) => <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={WH} strokeWidth={w} strokeLinecap="round" />;
  const sh = pose.neck;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`} opacity={o}>
      {L(pose.hip, pose.knL, 30)}{L(pose.knL, pose.ftL, 28)}
      {L(pose.hip, pose.knR, 30)}{L(pose.knR, pose.ftR, 28)}
      {L(sh, pose.hip, 50)}
      {L(sh, pose.elL, 24)}{L(pose.elL, pose.haL, 22)}
      {L(sh, pose.elR, 24)}{L(pose.elR, pose.haR, 22)}
      <circle cx={pose.head[0]} cy={pose.head[1]} r={34} fill={WH} />
    </g>
  );
};
const mix = (a: Pose, b: Pose, k: number): Pose => {
  const o: any = {};
  for (const key of Object.keys(a) as (keyof Pose)[]) o[key] = [lerp(a[key][0], b[key][0], k), lerp(a[key][1], b[key][1], k)];
  return o;
};
const STAND: Pose = {head: [0, -330], neck: [0, -270], hip: [0, -140], elL: [-36, -200], haL: [-44, -128], elR: [36, -200], haR: [44, -128], knL: [-22, -70], ftL: [-30, 0], knR: [22, -70], ftR: [30, 0]};
const POINT: Pose = {...STAND, elR: [70, -268], haR: [140, -300]};
const ARMS_UP: Pose = {...STAND, elL: [-60, -320], haL: [-70, -390], elR: [60, -320], haR: [70, -390]};
const WALK = (p: number): Pose => {
  const a = Math.sin(p) * 34;
  return {...STAND, head: [8, -330], neck: [6, -270], knL: [-a * 0.6, -70], ftL: [-a * 1.1, 0], knR: [a * 0.6, -70], ftR: [a * 1.1, 0], elL: [a * 0.5, -205], haL: [a, -140], elR: [-a * 0.5, -205], haR: [-a, -140]};
};
const SIT_HUG: Pose = {head: [10, -250], neck: [-6, -196], hip: [-40, -60], elL: [40, -150], haL: [70, -110], elR: [44, -140], haR: [74, -100], knL: [60, -150], ftL: [70, -20], knR: [66, -140], ftR: [80, -10]};
const SIT_HEAD: Pose = {head: [30, -238], neck: [6, -196], hip: [-40, -60], elL: [70, -150], haL: [44, -232], elR: [76, -140], haR: [50, -226], knL: [60, -110], ftL: [110, -10], knR: [66, -100], ftR: [118, 0]};

// subtle grey vignette glow behind everything, like a stage light
export const Stage: React.FC<{t: number}> = ({t}) => (
  <div style={{position: 'absolute', inset: 0, background: `radial-gradient(ellipse ${980 + Math.sin(t * 0.8) * 40}px 620px at 50% 48%, #242424 0%, #0d0d0d 55%, #000 100%)`}} />
);

const Wrap: React.FC<{children: React.ReactNode; inK: number; outK: number; kind: 'pop' | 'rise' | 'blur' | 'zoom' | 'slide' | 'draw' | 'drop'}> = ({children, inK, outK, kind}) => {
  let tr = '', op = Math.min(inK, 1 - outK), bl = (1 - inK) * 6 + outK * 8;
  if (kind === 'pop') tr = `scale(${0.6 + 0.4 * inK - 0.1 * outK})`;
  if (kind === 'rise') tr = `translateY(${(1 - inK) * 120 - outK * 80}px)`;
  if (kind === 'blur') { tr = `scale(${1.08 - 0.08 * inK})`; bl = (1 - inK) * 24 + outK * 20; }
  if (kind === 'zoom') tr = `scale(${1.5 - 0.5 * inK + outK * 0.4})`;
  if (kind === 'slide') tr = `translateX(${(1 - inK) * 400 - outK * 400}px)`;
  if (kind === 'drop') tr = `translateY(${(inK - 1) * 160 + outK * 60}px)`;
  if (kind === 'draw') { tr = `scale(${1 - outK * 0.1})`; bl = outK * 10; }
  return (
    <div style={{position: 'absolute', inset: 0, opacity: op, transform: tr, transformOrigin: '960px 640px', filter: `blur(${bl}px)`}}>
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, filter: GLOW, overflow: 'visible'}}>{children}</svg>
    </div>
  );
};

// ---------- scenes ----------
const Car: React.FC<{t: number}> = ({t}) => {
  const a = SC.car[0];
  const drive = prog(t, a - 0.05, a + 0.7, eOut);
  const x = lerp(-700, 0, drive);
  const bounce = Math.sin(clamp((t - a - 0.65) / 0.35) * Math.PI) * 8;
  const rot = (1 - drive) * 900;
  const wheel = (cx: number) => (
    <g transform={`translate(${cx} 0) rotate(${rot})`}>
      <circle r={56} fill={WH} /><circle r={30} fill="#000" />
      <rect x={-6} y={-30} width={12} height={60} fill={WH} /><rect x={-30} y={-6} width={60} height={12} fill={WH} />
    </g>
  );
  return (
    <g transform={`translate(${960 + x} ${780 + bounce})`}>
      <path d="M-330 -40 Q-330 -110 -260 -120 L-170 -128 L-100 -215 Q-80 -238 -40 -238 L140 -238 Q180 -238 205 -210 L270 -130 L320 -120 Q360 -110 360 -60 L360 -20 Q360 0 340 0 L-310 0 Q-330 0 -330 -20 Z" fill={WH} />
      <path d="M-70 -135 L-20 -205 L60 -205 L60 -135 Z M90 -135 L90 -205 L150 -205 Q170 -205 185 -185 L225 -135 Z" fill="#000" />
      <g transform="translate(0 0)">{wheel(-190)}{wheel(210)}</g>
      {[0, 1, 2].map((k) => <line key={k} x1={-400 - k * 30} y1={-60 + k * 30} x2={-520 - k * 60} y2={-60 + k * 30} stroke={WH} strokeWidth={10} strokeLinecap="round" opacity={(1 - drive) * 0.9} />)}
    </g>
  );
};

const Love: React.FC<{t: number}> = ({t}) => {
  const a = SC.love[0];
  const come = prog(t, a, a + 0.7, eInOut);
  const h = prog(t, ws(22) - 0.1, ws(22) + 0.25, eBack);
  const beat = 1 + 0.06 * Math.max(0, Math.sin((t - a) * 9));
  return (
    <g>
      <Person pose={{...STAND, elR: [40, -205], haR: [96, -170]}} x={lerp(700, 850, come)} y={900} s={1.1} />
      <Person pose={{...STAND, elR: [40, -205], haR: [96, -170]}} x={lerp(1220, 1070, come)} y={900} s={1.04} flip />
      <path transform={`translate(960 400) scale(${h * beat * 1.6})`} d="M0 -20 C-20 -55 -75 -40 -60 5 L0 60 L60 5 C75 -40 20 -55 0 -20Z" fill={WH} />
    </g>
  );
};

const Knows: React.FC<{t: number}> = ({t}) => {
  const a = SC.knows[0];
  const arrowP = prog(t, ws(26) - 0.1, ws(28) + 0.1, eInOut);
  const hit = prog(t, ws(28) + 0.05, ws(28) + 0.3, eBack);
  const tx = 1340, ty = 560;
  const ax = lerp(760, tx - 20, arrowP), ay = lerp(600, ty, arrowP) - Math.sin(arrowP * Math.PI) * 120;
  const ang = Math.atan2(ty - 600 - Math.cos(arrowP * Math.PI) * 120 * Math.PI / 1, 580) * 0;
  return (
    <g>
      <Person pose={POINT} x={620} y={900} s={1.1} />
      {[200, 140, 80].map((r, i) => <circle key={i} cx={tx} cy={ty} r={r * (1 + hit * 0.04)} fill={i === 1 ? WH : 'none'} stroke={WH} strokeWidth={i === 1 ? 0 : 26} opacity={i === 1 ? 0.0 : 1} />)}
      <circle cx={tx} cy={ty} r={36} fill={WH} />
      {arrowP > 0 && (
        <g transform={`translate(${ax} ${ay}) rotate(${ang - 8 + (1 - arrowP) * -10})`}>
          <line x1={-170} y1={0} x2={0} y2={0} stroke={WH} strokeWidth={14} strokeLinecap="round" />
          <path d="M10 0 L-34 -24 L-34 24 Z" fill={WH} />
          <path d="M-170 0 L-200 -26 M-170 0 L-200 26 M-150 0 L-180 -26 M-150 0 L-180 26" stroke={WH} strokeWidth={10} strokeLinecap="round" />
        </g>
      )}
      {hit > 0 && [0, 1, 2, 3, 4, 5].map((k) => {
        const an = (k / 6) * Math.PI * 2;
        return <line key={k} x1={tx + Math.cos(an) * 230} y1={ty + Math.sin(an) * 230} x2={tx + Math.cos(an) * (230 + 60 * hit)} y2={ty + Math.sin(an) * (230 + 60 * hit)} stroke={WH} strokeWidth={12} strokeLinecap="round" opacity={1 - prog(t, ws(28) + 0.4, ws(28) + 1.0)} />;
      })}
    </g>
  );
};

// whole life (long tangled line) vs. their best ten seconds (small bright frame)
const Compare: React.FC<{t: number}> = ({t}) => {
  const draw = prog(t, ws(32) - 0.2, ws(35) + 0.2, eInOut);
  const fr = prog(t, ws(37) - 0.1, ws(37) + 0.3, eBack);
  const ten = Math.round(clamp((t - ws(38)) / 0.9) * 10);
  const scribble = 'M300 760 C 360 520, 470 860, 520 620 S 640 420, 600 700 S 760 860, 780 560 S 640 380, 860 450 S 980 800, 820 760 S 700 560, 880 600';
  return (
    <g>
      <Person pose={SIT_HEAD} x={400} y={1000} s={1.05} />
      <line x1={200} y1={1004} x2={700} y2={1004} stroke={WH} strokeWidth={10} strokeLinecap="round" />
      <path d={scribble} transform="translate(-40 -170)" stroke={WH} strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - draw} />
      <g transform={`translate(1360 560) scale(${fr}) rotate(${(1 - fr) * -10})`}>
        <rect x={-170} y={-150} width={340} height={300} rx={26} fill="none" stroke={WH} strokeWidth={16} />
        <path d="M-130 110 L-50 10 L10 70 L60 20 L130 110 Z" fill={WH} />
        <circle cx={80} cy={-70} r={34} fill={WH} />
        <g transform="translate(0 -235)">
          <circle r={62} fill="none" stroke={WH} strokeWidth={12} />
          <rect x={-12} y={-96} width={24} height={26} rx={6} fill={WH} />
          <text y={22} textAnchor="middle" fontFamily="Nunito" fontWeight={900} fontSize={62} fill={WH}>{ten}</text>
        </g>
      </g>
      <text x={1050} y={620} textAnchor="middle" fontFamily="Nunito" fontWeight={900} fontSize={72} fill={WH} opacity={prog(t, ws(36), ws(37))}>vs</text>
    </g>
  );
};

const Cried: React.FC<{t: number}> = ({t}) => {
  const a = SC.cried[0];
  const lt = t - a;
  const tears = [0, 1, 2].map((k) => {
    const ph = ((lt * 0.9 + k / 3) % 1);
    return <path key={k} transform={`translate(${1010 + k * 6} ${640 + ph * 200}) scale(${0.9})`} d="M0 -26 C0 -26 -16 -4 -16 8 C-16 18 -8 26 0 26 C8 26 16 18 16 8 C16 -4 0 -26 0 -26Z" fill={WH} opacity={(1 - ph) * prog(t, a + 0.3, a + 0.6)} />;
  });
  return (
    <g>
      <path d="M1440 260 A110 110 0 1 0 1550 400 A90 90 0 1 1 1440 260Z" fill={WH} />
      {[[1250, 230], [1660, 470], [1320, 420]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={8 + Math.sin(t * 3 + i) * 3} fill={WH} />)}
      <Person pose={SIT_HUG} x={940} y={940} s={1.15} />
      {tears}
      <line x1={560} y1={950} x2={1360} y2={950} stroke={WH} strokeWidth={10} strokeLinecap="round" />
    </g>
  );
};

const Plan: React.FC<{t: number}> = ({t}) => {
  const a = SC.plan[0];
  const up = prog(t, a + 0.1, ws(49) + 0.1, eInOut);
  const fail = prog(t, ws(51) - 0.05, ws(51) + 0.35, eOut);
  const crumple = prog(t, ws(51) + 0.6, ws(51) + 1.1, eInOut);
  const pts = `M-200 140 L-120 60 L-40 90 L40 -20 L120 -80`;
  return (
    <g transform={`translate(960 600) rotate(${crumple * -14}) scale(${1 - crumple * 0.35} ${1 - crumple * 0.45})`}>
      <path d="M-260 -300 L180 -300 L260 -220 L260 300 L-260 300 Z" fill="none" stroke={WH} strokeWidth={16} strokeLinejoin="round" />
      <path d="M180 -300 L180 -220 L260 -220" fill="none" stroke={WH} strokeWidth={12} />
      {[0, 1, 2].map((k) => <line key={k} x1={-200} y1={-230 + k * 40} x2={k === 2 ? 20 : 120} y2={-230 + k * 40} stroke={WH} strokeWidth={14} strokeLinecap="round" />)}
      <path d={pts} stroke={WH} strokeWidth={16} fill="none" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - up} />
      {fail > 0 && <path d={`M120 -80 L${120 + 80 * fail} ${-80 + 330 * fail}`} stroke={WH} strokeWidth={16} strokeLinecap="round" />}
      {fail > 0.9 && <path d="M180 220 L220 260 M220 220 L180 260" stroke={WH} strokeWidth={14} strokeLinecap="round" transform="translate(-20 -10)" />}
      {crumple > 0 && [[-120, -120], [60, 40], [-60, 200], [160, -160]].map(([x, y], i) => <path key={i} d={`M${x} ${y} l${40 * crumple} ${30 * crumple} l${-30 * crumple} ${40 * crumple}`} stroke={WH} strokeWidth={10} fill="none" />)}
    </g>
  );
};

const Late: React.FC<{t: number}> = ({t}) => {
  const a = SC.late[0];
  const spin = 1 - prog(t, a, ws(54) + 0.2, eOut);
  const ok = prog(t, ws(54) + 0.1, ws(54) + 0.45, eBack);
  return (
    <g transform="translate(960 600)">
      <circle r={250} fill="none" stroke={WH} strokeWidth={22} />
      {Array.from({length: 12}, (_, i) => {
        const an = (i / 12) * Math.PI * 2;
        return <line key={i} x1={Math.cos(an) * 200} y1={Math.sin(an) * 200} x2={Math.cos(an) * 222} y2={Math.sin(an) * 222} stroke={WH} strokeWidth={i % 3 ? 8 : 16} strokeLinecap="round" />;
      })}
      <line x1={0} y1={0} x2={0} y2={-120} stroke={WH} strokeWidth={22} strokeLinecap="round" transform={`rotate(${spin * 720 + 60})`} />
      <line x1={0} y1={0} x2={0} y2={-175} stroke={WH} strokeWidth={14} strokeLinecap="round" transform={`rotate(${spin * 2160})`} />
      <circle r={22} fill={WH} />
      <g transform={`translate(260 190) scale(${ok})`}>
        <circle r={90} fill={WH} />
        <path d="M-40 0 L-10 32 L44 -30" stroke="#000" strokeWidth={22} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </g>
  );
};

const Road: React.FC<{t: number}> = ({t}) => {
  const a = SC.road[0];
  const lt = t - a;
  const split = prog(t, a, ws(58) + 0.2, eInOut);
  const walkP = lt * 0.12;
  return (
    <g>
      {/* shared road from bottom, then two branches */}
      <path d="M760 1100 L900 760 M1160 1100 L1020 760" stroke={WH} strokeWidth={14} strokeLinecap="round" />
      <path d={`M900 760 Q 820 600 ${lerp(900, 640, split)} ${lerp(760, 380, split)} M1020 760 Q 1100 600 ${lerp(1020, 1280, split)} ${lerp(760, 380, split)}`} stroke={WH} strokeWidth={14} fill="none" strokeLinecap="round" />
      <path d={`M960 680 Q 960 640 ${lerp(960, 960, split)} ${lerp(700, 420, split)}`} stroke={WH} strokeWidth={14} fill="none" strokeLinecap="round" opacity={split} />
            {/* other people far ahead on the other branches */}
      <Person pose={WALK(t * 6)} x={700} y={500} s={0.45 * split} o={split} />
      <Person pose={WALK(t * 6 + 1)} x={1230} y={510} s={0.42 * split} o={split} />
      {/* you: on your own road */}
      <Person pose={WALK(t * 6)} x={960 + Math.sin(walkP) * 4} y={lerp(1060, 990, clamp(walkP * 2))} s={0.95} />
    </g>
  );
};

export const IconScenes: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const k = (r: readonly [number, number], dIn = 0.35, dOut = 0.25) => [prog(t, r[0], r[0] + dIn, eOut), prog(t, r[1] - dOut, r[1], eInOut)] as const;
  const on = (r: readonly [number, number]) => t >= r[0] - 0.01 && t <= r[1] + 0.01;
  return (
    <>
      <Stage t={t} />
      {on(SC.car) && (() => { const [i, o] = k(SC.car, 0.2); return <Wrap inK={i} outK={o} kind="draw"><Car t={t} /></Wrap>; })()}
      {on(SC.love) && (() => { const [i, o] = k(SC.love); return <Wrap inK={i} outK={o} kind="blur"><Love t={t} /></Wrap>; })()}
      {on(SC.knows) && (() => { const [i, o] = k(SC.knows); return <Wrap inK={i} outK={o} kind="slide"><Knows t={t} /></Wrap>; })()}
      {on(SC.compare) && (() => { const [i, o] = k(SC.compare, 0.45, 0.3); return <Wrap inK={i} outK={o} kind="zoom"><Compare t={t} /></Wrap>; })()}
      {on(SC.cried) && (() => { const [i, o] = k(SC.cried, 0.5); return <Wrap inK={i} outK={o} kind="rise"><Cried t={t} /></Wrap>; })()}
      {on(SC.plan) && (() => { const [i, o] = k(SC.plan); return <Wrap inK={i} outK={o} kind="drop"><Plan t={t} /></Wrap>; })()}
      {on(SC.late) && (() => { const [i, o] = k(SC.late); return <Wrap inK={i} outK={o} kind="pop"><Late t={t} /></Wrap>; })()}
      {on(SC.road) && (() => { const [i, o] = k(SC.road, 0.4, 0.01); return <Wrap inK={i} outK={o} kind="rise"><Road t={t} /></Wrap>; })()}
    </>
  );
};
