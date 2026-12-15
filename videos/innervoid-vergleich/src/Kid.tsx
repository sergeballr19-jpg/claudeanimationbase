import React from 'react';
import {blinkAt} from './anim';

export const C = {
  cream: '#F2ECE0',
  mint: '#78F0C6',
  lila: '#C6B4FC',
  yellow: '#FCCC6C',
  coral: '#FE6E7D',
  hoodie: '#44D4B2',
  hoodieD: '#2FB396',
  pants: '#2B3A67',
  skin: '#F6C9A6',
  skinD: '#E3A985',
  hair: '#3D2A5C',
  ink: '#2A1E3D',
  orange: '#FF9A5A',
  space0: '#100C20',
  space1: '#170C27',
};

type P = [number, number];
const ik = (s: P, t: P, a: number, b: number, pole: P): {e: P; h: P} => {
  let dx = t[0] - s[0], dy = t[1] - s[1];
  let d = Math.hypot(dx, dy);
  const dd = Math.min(Math.max(d, Math.abs(a - b) + 1), a + b - 1);
  const ux = dx / (d || 1), uy = dy / (d || 1);
  const h: P = [s[0] + ux * dd, s[1] + uy * dd];
  const cosA = (a * a + dd * dd - b * b) / (2 * a * dd);
  const sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));
  let px = -uy, py = ux;
  if (px * pole[0] + py * pole[1] < 0) { px = -px; py = -py; }
  return {e: [s[0] + ux * a * cosA + px * a * sinA, s[1] + uy * a * cosA + py * a * sinA], h};
};

export type Pose = 'down' | 'phone' | 'head' | 'cross' | 'point' | 'wave' | 'shrug' | 'chin' | 'knees' | 'reach' | 'hug';
const POSES: Record<Pose, [P, P]> = {
  down: [[-135, -10], [135, -10]],
  phone: [[-38, -150], [38, -150]],
  head: [[-118, -440], [118, -440]],
  cross: [[72, -150], [-72, -138]],
  point: [[-130, -10], [310, -330]],
  wave: [[-130, -10], [200, -470]],
  shrug: [[-215, -190], [215, -190]],
  chin: [[60, -150], [22, -330]],
  knees: [[-70, 20], [70, 20]],
  reach: [[-130, -10], [250, -120]],
  hug: [[-150, -120], [150, -120]],
};

export type Expr = 'neutral' | 'worried' | 'surprised' | 'smile' | 'skeptical' | 'tired' | 'sad' | 'happy';

export type Pal = {hoodie: string; hoodieD: string; hair: string; skin: string; skinD: string; pants: string; clip?: string | null};
export const KID_PAL: Pal = {hoodie: C.hoodie, hoodieD: C.hoodieD, hair: C.hair, skin: C.skin, skinD: C.skinD, pants: C.pants, clip: C.yellow};

export const Kid: React.FC<{
  x: number; y: number; s?: number; t: number;
  pose?: Pose; pose2?: Pose; poseK?: number; // blend between pose and pose2
  sit?: boolean; expr?: Expr; mouthOpen?: number; look?: P; headTilt?: number;
  pal?: Pal; hairStyle?: 'kid' | 'long' | 'buzz' | 'bun'; shades?: boolean; rim?: boolean; flip?: boolean;
  phone?: boolean; phoneGlow?: string; seed?: number; lean?: number; opacity?: number; hands?: [P, P];
}> = ({x, y, s = 1, t, pose = 'down', pose2, poseK = 0, sit = false, expr = 'neutral', mouthOpen = 0, look = [0, 0], headTilt = 0, pal = KID_PAL, hairStyle = 'kid', shades = false, rim = true, flip = false, phone = false, phoneGlow = '#9FD8FF', seed = 0, lean = 0, opacity = 1, hands}) => {
  const breathe = Math.sin(t * 2.1 + seed) * 4;
  const Hy = sit ? -300 : -405;
  const H: P = [0, Hy];
  const p1 = POSES[pose], p2 = POSES[pose2 ?? pose];
  const hp: [P, P] = hands ?? [
    [p1[0][0] + (p2[0][0] - p1[0][0]) * poseK, p1[0][1] + (p2[0][1] - p1[0][1]) * poseK],
    [p1[1][0] + (p2[1][0] - p1[1][0]) * poseK, p1[1][1] + (p2[1][1] - p1[1][1]) * poseK],
  ];
  const wave = pose === 'wave' || pose2 === 'wave' ? Math.sin(t * 9) * 25 : 0;
  const sh: [P, P] = [[-102, Hy - 238 + breathe * 0.3], [102, Hy - 238 + breathe * 0.3]];
  const handsAbs: [P, P] = [[hp[0][0], Hy + hp[0][1]], [hp[1][0] + (pose === 'wave' ? wave : 0), Hy + hp[1][1]]];
  const arms = sh.map((sp, i) => ik(sp, handsAbs[i], 140, 130, [i === 0 ? -1 : 1, 0.7]));
  const headY = Hy - 410 + breathe * 0.5;
  const bl = blinkAt(t, seed);
  const eyeRy = 38 * (1 - bl * 0.92);
  // brows by expression
  const brow = {neutral: [0, 0], worried: [14, -6], surprised: [0, -16], smile: [0, -4], skeptical: [-14, -4], tired: [8, 6], sad: [16, -4], happy: [0, -8]}[expr];
  const lid = expr === 'tired' ? 0.45 : expr === 'skeptical' ? 0.22 : 0;
  const pupil = expr === 'surprised' ? 12 : 16;
  const mo = Math.max(mouthOpen, expr === 'surprised' ? 0.6 : 0);
  const mouthPath =
    expr === 'smile' || expr === 'happy' ? 'M-30 0 Q0 26 30 0' : expr === 'worried' || expr === 'sad' || expr === 'tired' ? 'M-24 10 Q0 -6 24 10' : expr === 'skeptical' ? 'M-24 6 Q4 0 26 -4' : 'M-22 4 Q0 12 22 4';
  const skin = pal.skin;
  const sleeve = (i: number) => {
    const a = arms[i];
    return (
      <g key={i}>
        <path d={`M${sh[i][0]} ${sh[i][1]} L${a.e[0]} ${a.e[1]} L${a.h[0]} ${a.h[1]}`} stroke={pal.hoodie} strokeWidth={56} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <path d={`M${a.e[0]} ${a.e[1]} L${a.h[0]} ${a.h[1]}`} stroke={pal.hoodieD} strokeWidth={56} strokeLinecap="round" fill="none" opacity={0.25} />
        <circle cx={a.h[0]} cy={a.h[1]} r={31} fill={skin} />
        <circle cx={a.h[0] + (i ? 8 : -8)} cy={a.h[1] - 6} r={12} fill="#fff" opacity={0.18} />
      </g>
    );
  };
  const legs = sit ? (
    <g>
      <rect x={-128} y={Hy - 24} width={256} height={84} rx={40} fill={pal.pants} />
      <rect x={-128} y={Hy + 30} width={256} height={14} rx={7} fill="#000" opacity={0.15} />
      {[-1, 1].map((d) => (
        <g key={d}>
          <ellipse cx={d * 58} cy={Hy + 20} rx={62} ry={44} fill={pal.pants} />
          <rect x={d * 62 - 32} y={Hy + 30} width={64} height={-Hy - 70} rx={30} fill={pal.pants} />
          <ellipse cx={d * 66} cy={-22} rx={54} ry={26} fill="#fff" />
          <rect x={d * 66 - 50} y={-14} width={100} height={8} rx={4} fill="#D8D2E6" />
        </g>
      ))}
    </g>
  ) : (
    <g>
      {[-1, 1].map((d) => (
        <g key={d}>
          <rect x={d * 52 - 34} y={Hy - 10} width={68} height={-Hy - 20} rx={32} fill={pal.pants} />
          <ellipse cx={d * 60} cy={-24} rx={56} ry={27} fill="#fff" />
          <rect x={d * 60 - 52} y={-16} width={104} height={8} rx={4} fill="#D8D2E6" />
        </g>
      ))}
    </g>
  );
  const crossFront = pose === 'cross' || pose2 === 'cross' || pose === 'hug';
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s}) rotate(${lean})`} opacity={opacity}>
      <ellipse cx={0} cy={0} rx={170} ry={22} fill="#000" opacity={0.22} />
      {legs}
      {!crossFront && sleeve(0)}
      {!crossFront && sleeve(1)}
      {/* hood behind */}
      <ellipse cx={0} cy={Hy - 262} rx={118} ry={48} fill={pal.hoodieD} />
      {/* torso */}
      <path
        d={`M${-112} ${Hy - 230 + breathe} Q${-124} ${Hy - 120} ${-112} ${Hy + 6} Q0 ${Hy + 26} 112 ${Hy + 6} Q124 ${Hy - 120} 112 ${Hy - 230 + breathe} Q0 ${Hy - 272 + breathe} -112 ${Hy - 230 + breathe} Z`}
        fill={pal.hoodie}
      />
      <path d={`M-70 ${Hy - 70} Q0 ${Hy - 82} 70 ${Hy - 70} L62 ${Hy - 10} Q0 ${Hy - 2} -62 ${Hy - 10} Z`} fill={pal.hoodieD} opacity={0.55} />
      <path d={`M-26 ${Hy - 250} L-30 ${Hy - 160} M26 ${Hy - 250} L30 ${Hy - 160}`} stroke="#fff" strokeWidth={9} strokeLinecap="round" />
      <circle cx={-30} cy={Hy - 156} r={8} fill="#fff" />
      <circle cx={30} cy={Hy - 156} r={8} fill="#fff" />
      {rim && <path d={`M112 ${Hy - 220 + breathe} Q124 ${Hy - 120} 112 ${Hy}`} stroke={C.orange} strokeWidth={7} fill="none" opacity={0.75} strokeLinecap="round" />}
      {crossFront && sleeve(1)}
      {crossFront && sleeve(0)}
      {/* phone */}
      {phone && (
        <g transform={`translate(0 ${Hy - 165})`}>
          <ellipse cx={0} cy={-30} rx={120} ry={90} fill={phoneGlow} opacity={0.18} />
          <rect x={-34} y={-58} width={68} height={112} rx={12} fill="#1B1530" stroke="#3B3358" strokeWidth={4} />
          <rect x={-27} y={-50} width={54} height={94} rx={7} fill={phoneGlow} opacity={0.9} />
          <circle cx={-38} cy={10} r={24} fill={skin} />
          <circle cx={38} cy={10} r={24} fill={skin} />
        </g>
      )}
      {/* head */}
      <g transform={`rotate(${headTilt} 0 ${headY + 100})`}>
        <rect x={-30} y={headY + 90} width={60} height={50} rx={20} fill={pal.skinD} />
        <circle cx={-124} cy={headY + 8} r={26} fill={skin} />
        <circle cx={124} cy={headY + 8} r={26} fill={skin} />
        <circle cx={0} cy={headY} r={128} fill={skin} />
        {rim && <path d={`M${128 * Math.cos(-1.1)} ${headY + 128 * Math.sin(-1.1)} A128 128 0 0 1 ${128 * Math.cos(1.0)} ${headY + 128 * Math.sin(1.0)}`} stroke={C.orange} strokeWidth={8} fill="none" opacity={0.8} />}
        {/* hair */}
        {hairStyle === 'kid' && (
          <g fill={pal.hair}>
            <path d={`M-132 ${headY + 10} Q-140 ${headY - 150} 0 ${headY - 140} Q140 ${headY - 150} 134 ${headY + 4} Q120 ${headY - 50} 70 ${headY - 66} Q30 ${headY - 30} -20 ${headY - 70} Q-70 ${headY - 40} -110 ${headY - 50} Q-128 ${headY - 20} -132 ${headY + 10} Z`} />
            <path d={`M-60 ${headY - 120} Q-10 ${headY - 160} 50 ${headY - 128}`} stroke="#5A4280" strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.7} />
          </g>
        )}
        {hairStyle === 'long' && (
          <path d={`M-140 ${headY + 120} Q-160 ${headY - 150} 0 ${headY - 142} Q160 ${headY - 150} 140 ${headY + 120} L110 ${headY + 110} Q120 ${headY - 40} 60 ${headY - 70} Q0 ${headY - 50} -70 ${headY - 70} Q-120 ${headY - 40} -110 ${headY + 110} Z`} fill={pal.hair} />
        )}
        {hairStyle === 'buzz' && <path d={`M-126 ${headY - 10} Q-120 ${headY - 140} 0 ${headY - 132} Q120 ${headY - 140} 126 ${headY - 10} Q60 ${headY - 70} -126 ${headY - 10} Z`} fill={pal.hair} />}
        {hairStyle === 'bun' && (
          <g fill={pal.hair}>
            <circle cx={0} cy={headY - 150} r={54} />
            <path d={`M-130 ${headY} Q-136 ${headY - 140} 0 ${headY - 136} Q136 ${headY - 140} 130 ${headY} Q80 ${headY - 70} 0 ${headY - 64} Q-80 ${headY - 70} -130 ${headY} Z`} />
          </g>
        )}
        {pal.clip && hairStyle === 'kid' && <rect x={62} y={headY - 92} width={52} height={18} rx={9} fill={pal.clip} transform={`rotate(-28 88 ${headY - 83})`} />}
        {/* eyes */}
        {[-1, 1].map((d) => (
          <g key={d}>
            <ellipse cx={d * 48} cy={headY + 4} rx={31} ry={Math.max(3, eyeRy)} fill="#fff" />
            {eyeRy > 8 && <circle cx={d * 48 + look[0] * 10} cy={headY + 8 + look[1] * 10} r={pupil} fill={C.ink} />}
            {eyeRy > 8 && <circle cx={d * 48 + look[0] * 10 + 6} cy={headY + 1 + look[1] * 10} r={5} fill="#fff" />}
            {lid > 0 && <rect x={d * 48 - 33} y={headY - 36} width={66} height={36 + 76 * lid - 36} fill={skin} />}
            <path d={`M${d * 48 - 24} ${headY - 46 + brow[1] + (d < 0 ? brow[0] * 0.5 : -brow[0] * 0.5) * 0} L${d * 48 + 24} ${headY - 46 + brow[1]}`} transform={`rotate(${d * brow[0]} ${d * 48} ${headY - 46})`} stroke={pal.hair} strokeWidth={10} strokeLinecap="round" />
          </g>
        ))}
        {shades && (
          <g>
            <rect x={-92} y={headY - 22} width={78} height={46} rx={16} fill="#1B1530" />
            <rect x={14} y={headY - 22} width={78} height={46} rx={16} fill="#1B1530" />
            <rect x={-14} y={headY - 10} width={28} height={8} fill="#1B1530" />
            <path d={`M-80 ${headY - 12} L-50 ${headY - 12}`} stroke="#fff" strokeWidth={5} opacity={0.5} />
          </g>
        )}
        <ellipse cx={-80} cy={headY + 50} rx={22} ry={13} fill="#FF8FA6" opacity={0.55} />
        <ellipse cx={80} cy={headY + 50} rx={22} ry={13} fill="#FF8FA6" opacity={0.55} />
        {expr === 'tired' && <path d={`M-70 ${headY + 34} Q-48 ${headY + 44} -26 ${headY + 34} M26 ${headY + 34} Q48 ${headY + 44} 70 ${headY + 34}`} stroke="#B88AA8" strokeWidth={5} fill="none" opacity={0.7} />}
        {/* mouth */}
        <g transform={`translate(0 ${headY + 62})`}>
          {mo > 0.05 ? (
            <g>
              <ellipse cx={0} cy={4} rx={18 + mo * 6} ry={5 + mo * 18} fill="#5A2238" />
              <ellipse cx={0} cy={10 + mo * 8} rx={10 + mo * 3} ry={4 + mo * 5} fill="#FF7F95" />
            </g>
          ) : (
            <path d={mouthPath} stroke="#5A2238" strokeWidth={8} fill="none" strokeLinecap="round" />
          )}
        </g>
      </g>
    </g>
  );
};
