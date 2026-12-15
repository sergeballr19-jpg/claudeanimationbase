import React from 'react';

export type Pt = [number, number];
export type Pose = {l: [Pt, Pt, Pt]; r: [Pt, Pt, Pt]};

export const POSES: Record<string, Pose> = {
  down: {l: [[130, 300], [108, 410], [118, 505]], r: [[270, 300], [292, 410], [282, 505]]},
  handsUp: {l: [[130, 300], [92, 400], [150, 352]], r: [[270, 300], [308, 400], [250, 352]]},
  hug: {l: [[130, 300], [150, 410], [252, 335]], r: [[270, 300], [250, 410], [148, 335]]},
  wave: {l: [[130, 300], [108, 410], [118, 505]], r: [[270, 300], [335, 245], [338, 150]]},
};

export const lerpPose = (a: Pose, b: Pose, t: number): Pose => {
  const m = (p: Pt, q: Pt): Pt => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  return {
    l: [m(a.l[0], b.l[0]), m(a.l[1], b.l[1]), m(a.l[2], b.l[2])],
    r: [m(a.r[0], b.r[0]), m(a.r[1], b.r[1]), m(a.r[2], b.r[2])],
  };
};

export type PersonProps = {
  frame: number;
  pose?: Pose;
  eyes?: 'neutral' | 'wide' | 'happy' | 'blank' | 'closed';
  mouth?: 'o' | 'smile' | 'flat' | 'small';
  look?: Pt; // pupil offset
  hoodie?: string;
  hoodieDark?: string;
  skin?: string;
  hair?: string;
  hairStyle?: 'bob' | 'short' | 'bun';
  blinkSeed?: number;
  brows?: 'none' | 'worried' | 'raised';
  children?: React.ReactNode; // drawn in person coordinates, on top
  behind?: React.ReactNode;
};

// Person drawn in a 400 x 720 box; the SVG viewBox has margins around it.
export const VB = {x: -200, y: -300, w: 800, h: 1100};

export const Person: React.FC<PersonProps> = ({
  frame,
  pose = POSES.down,
  eyes = 'neutral',
  mouth = 'small',
  look = [0, 0],
  hoodie = '#4FD6B4',
  hoodieDark = '#36B596',
  skin = '#F6CDAA',
  hair = '#2B1F48',
  hairStyle = 'bob',
  blinkSeed = 0,
  brows = 'none',
  children,
  behind,
}) => {
  const breathe = Math.sin(frame / 22) * 0.012;
  // blink every ~3.4s for 5 frames
  const cyc = (frame + blinkSeed * 37) % 102;
  const blink = cyc < 5 ? Math.abs(Math.sin((cyc / 5) * Math.PI)) : 0;
  const eyeScaleY = eyes === 'closed' ? 0.08 : 1 - blink * 0.92;
  const headBob = Math.sin(frame / 22 + 0.8) * 3;

  const arm = (pts: [Pt, Pt, Pt], key: string) => (
    <g key={key}>
      <polyline
        points={pts.map((p) => p.join(',')).join(' ')}
        fill="none"
        stroke={hoodieDark}
        strokeWidth={42}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={pts[2][0]} cy={pts[2][1]} r={23} fill={skin} />
    </g>
  );

  const eye = (cx: number) => {
    if (eyes === 'happy') {
      return (
        <path
          d={`M ${cx - 22} ${188} Q ${cx} ${162} ${cx + 22} ${188}`}
          stroke="#2A1D3F"
          strokeWidth={9}
          fill="none"
          strokeLinecap="round"
        />
      );
    }
    const big = eyes === 'wide' ? 1.15 : 1;
    const pr = eyes === 'wide' ? 10 : eyes === 'blank' ? 9 : 14;
    return (
      <g transform={`translate(${cx} 182) scale(1 ${eyeScaleY}) translate(${-cx} -182)`}>
        <ellipse cx={cx} cy={182} rx={25 * big} ry={30 * big} fill="#FFFFFF" />
        <circle cx={cx + look[0]} cy={184 + look[1]} r={pr} fill="#231833" />
        <circle cx={cx + look[0] + 5} cy={177 + look[1]} r={4.5} fill="#FFFFFF" />
      </g>
    );
  };

  const hairShape = () => {
    if (hairStyle === 'short') {
      return (
        <path
          d="M 92 178 Q 88 50 200 48 Q 315 52 308 175 Q 290 110 230 100 Q 170 125 120 110 Q 100 140 92 178 Z"
          fill={hair}
        />
      );
    }
    if (hairStyle === 'bun') {
      return (
        <g fill={hair}>
          <circle cx={200} cy={42} r={42} />
          <path d="M 92 190 Q 84 52 200 56 Q 316 52 308 190 Q 298 120 250 108 Q 200 140 140 112 Q 100 135 92 190 Z" />
        </g>
      );
    }
    return (
      <g fill={hair}>
        <path d="M 86 250 Q 70 60 200 52 Q 330 60 314 250 Q 300 255 296 200 Q 290 125 240 108 Q 190 150 125 118 Q 105 150 104 200 Q 100 255 86 250 Z" />
        <circle cx={268} cy={92} r={13} fill="#FF8FB8" />
      </g>
    );
  };

  return (
    <svg viewBox={`${VB.x} ${VB.y} ${VB.w} ${VB.h}`} width="100%" height="100%" style={{overflow: 'visible'}}>
      {behind}
      <g transform={`translate(200 660) scale(${1 - breathe * 0.4} ${1 + breathe}) translate(-200 -660)`}>
        {/* legs */}
        <rect x={150} y={520} width={42} height={135} rx={18} fill="#2E2A5E" />
        <rect x={208} y={520} width={42} height={135} rx={18} fill="#2E2A5E" />
        <ellipse cx={166} cy={660} rx={34} ry={16} fill="#EDE8FF" />
        <ellipse cx={234} cy={660} rx={34} ry={16} fill="#EDE8FF" />
        {/* body */}
        <path
          d="M 124 300 Q 124 272 160 268 L 240 268 Q 276 272 276 300 L 288 528 Q 288 545 270 545 L 130 545 Q 112 545 112 528 Z"
          fill={hoodie}
        />
        <path d="M 165 270 Q 200 312 235 270" stroke={hoodieDark} strokeWidth={10} fill="none" strokeLinecap="round" />
        <line x1={186} y1={292} x2={184} y2={340} stroke="#FFFFFF" strokeOpacity={0.7} strokeWidth={5} strokeLinecap="round" />
        <line x1={214} y1={292} x2={216} y2={340} stroke="#FFFFFF" strokeOpacity={0.7} strokeWidth={5} strokeLinecap="round" />
        <rect x={150} y={430} width={100} height={52} rx={16} fill={hoodieDark} opacity={0.55} />
        {arm(pose.l, 'l')}
        {arm(pose.r, 'r')}
        {/* head */}
        <g transform={`translate(0 ${headBob})`}>
          <rect x={182} y={240} width={36} height={36} rx={10} fill={skin} />
          <circle cx={200} cy={168} r={108} fill={skin} />
          {hairShape()}
          {eye(158)}
          {eye(242)}
          {brows === 'worried' && (
            <g stroke="#2A1D3F" strokeWidth={7} strokeLinecap="round">
              <line x1={136} y1={140} x2={174} y2={132} />
              <line x1={226} y1={132} x2={264} y2={140} />
            </g>
          )}
          {brows === 'raised' && (
            <g stroke="#2A1D3F" strokeWidth={7} strokeLinecap="round" fill="none">
              <path d="M 136 138 Q 156 122 176 132" />
              <path d="M 224 126 Q 246 110 266 124" />
            </g>
          )}
          <ellipse cx={130} cy={222} rx={20} ry={11} fill="#FF8FA8" opacity={0.5} />
          <ellipse cx={270} cy={222} rx={20} ry={11} fill="#FF8FA8" opacity={0.5} />
          {mouth === 'o' && <ellipse cx={200} cy={236} rx={13} ry={17} fill="#5A2440" />}
          {mouth === 'smile' && (
            <path d="M 176 228 Q 200 254 224 228" stroke="#5A2440" strokeWidth={8} fill="none" strokeLinecap="round" />
          )}
          {mouth === 'flat' && (
            <line x1={184} y1={236} x2={216} y2={236} stroke="#5A2440" strokeWidth={8} strokeLinecap="round" />
          )}
          {mouth === 'small' && (
            <path d="M 188 232 Q 200 242 212 232" stroke="#5A2440" strokeWidth={7} fill="none" strokeLinecap="round" />
          )}
        </g>
      </g>
      {children}
    </svg>
  );
};
