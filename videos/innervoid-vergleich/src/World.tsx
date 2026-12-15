import React from 'react';
import {hash} from './anim';
import {C} from './Kid';

export const W = 1920, H = 1080;

export const Space: React.FC<{t: number; hue?: number}> = ({t, hue = 0}) => {
  const stars = Array.from({length: 150}, (_, i) => {
    const x = hash(i) * W, y = hash(i + 500) * H;
    const r = 0.8 + hash(i + 900) * 2.4;
    const tw = 0.35 + 0.65 * Math.abs(Math.sin(t * (0.6 + hash(i + 77) * 1.8) + i));
    return <circle key={i} cx={x} cy={y} r={r} fill="#F4EEFF" opacity={tw * (0.4 + hash(i + 3) * 0.6)} />;
  });
  const neb = (cx: number, cy: number, r: number, col: string, a: number, k: number) => (
    <ellipse cx={cx + Math.sin(t * 0.12 + k) * 60} cy={cy + Math.cos(t * 0.1 + k) * 40} rx={r} ry={r * 0.7} fill={`url(#neb${k})`} opacity={a}>
    </ellipse>
  );
  return (
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      <defs>
        <linearGradient id="spbg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={C.space1} />
          <stop offset="1" stopColor={C.space0} />
        </linearGradient>
        {[['#7A44C8', 0], ['#1E7C86', 1], ['#D0703E', 2], ['#9A4FD0', 3]].map(([c, k]) => (
          <radialGradient key={k as number} id={`neb${k}`}>
            <stop offset="0" stopColor={c as string} stopOpacity={0.55} />
            <stop offset="0.5" stopColor={c as string} stopOpacity={0.18} />
            <stop offset="1" stopColor={c as string} stopOpacity={0} />
          </radialGradient>
        ))}
      </defs>
      <rect width={W} height={H} fill="url(#spbg)" />
      {neb(420 + hue * 200, 260, 700, '', 0.9, 0)}
      {neb(1550, 820, 760, '', 0.75, 1)}
      {neb(1450 - hue * 300, 180, 520, '', 0.55, 2)}
      {neb(300, 900, 520, '', 0.6, 3)}
      {stars}
    </svg>
  );
};

// floating half-sphere island; (x,y) = centre of the top surface
export const Island: React.FC<{x: number; y: number; w: number; t?: number; children?: React.ReactNode; id?: string}> = ({x, y, w, t = 0, children, id = 'i'}) => {
  const ry = w * 0.11;
  const bob = Math.sin(t * 1.3 + x * 0.01) * 6;
  return (
    <g transform={`translate(${x} ${y + bob})`}>
      <defs>
        <linearGradient id={`isl${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6A4BB8" />
          <stop offset="1" stopColor="#2A1A55" />
        </linearGradient>
        <radialGradient id={`islg${id}`}>
          <stop offset="0" stopColor="#B08CFF" stopOpacity={0.35} />
          <stop offset="1" stopColor="#B08CFF" stopOpacity={0} />
        </radialGradient>
      </defs>
      <ellipse cx={0} cy={w * 0.15} rx={w * 0.75} ry={w * 0.45} fill={`url(#islg${id})`} />
      <path d={`M${-w / 2} 0 A${w / 2} ${w * 0.4} 0 0 0 ${w / 2} 0 Z`} fill={`url(#isl${id})`} />
      <path d={`M${-w * 0.3} ${w * 0.12} Q${-w * 0.1} ${w * 0.22} ${w * 0.05} ${w * 0.16}`} stroke="#8A6BD8" strokeWidth={6} fill="none" opacity={0.5} strokeLinecap="round" />
      <ellipse cx={0} cy={0} rx={w / 2} ry={ry} fill="#8D70DA" />
      <ellipse cx={0} cy={-ry * 0.15} rx={w / 2 - 14} ry={ry - 8} fill="#A086E6" />
      <path d={`M${-w / 2} 0 A${w / 2} ${ry} 0 0 0 ${w / 2} 0`} stroke={C.orange} strokeWidth={6} fill="none" />
      {children}
    </g>
  );
};

// Warm, detailed bedroom. desat 0..1 turns it into a pale stage set; lampOff darkens.
export const Room: React.FC<{t: number; lampOff?: number; purple?: number; hideBedKid?: boolean}> = ({t, lampOff = 0, purple = 0}) => {
  const rain = Array.from({length: 40}, (_, i) => {
    const x = 280 + hash(i) * 460;
    const y = ((hash(i + 40) * 430 + t * 520 * (0.8 + hash(i + 80) * 0.4)) % 430) + 180;
    return <line key={i} x1={x} y1={y} x2={x - 8} y2={y + 26} stroke="#BFD4FF" strokeWidth={2.5} opacity={0.45} strokeLinecap="round" />;
  });
  const buildings = [
    [290, 420, 80], [370, 380, 70], [440, 450, 90], [530, 360, 60], [590, 410, 85], [670, 470, 70],
  ];
  const steam = [0, 1, 2].map((k) => {
    const ph = (t * 0.5 + k / 3) % 1;
    return <path key={k} d={`M${688 + k * 12} ${640 - ph * 90} q 14 -20 0 -40 q -14 -20 0 -40`} stroke="#fff" strokeWidth={6} fill="none" opacity={(1 - ph) * 0.45} strokeLinecap="round" transform={`translate(${Math.sin(ph * 6 + k) * 6} 0)`} />;
  });
  const lamp = 1 - lampOff;
  return (
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      <defs>
        <radialGradient id="lampglow" cx="0.33" cy="0.5" r="0.55">
          <stop offset="0" stopColor="#FFC27A" stopOpacity={0.5} />
          <stop offset="1" stopColor="#FFC27A" stopOpacity={0} />
        </radialGradient>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1A1442" />
          <stop offset="1" stopColor="#3B2A6E" />
        </linearGradient>
        <radialGradient id="moonG">
          <stop offset="0" stopColor="#FFF4CF" stopOpacity={0.7} />
          <stop offset="1" stopColor="#FFF4CF" stopOpacity={0} />
        </radialGradient>
        <linearGradient id="cone" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFE2A8" stopOpacity={0.55} />
          <stop offset="1" stopColor="#FFE2A8" stopOpacity={0} />
        </linearGradient>
      </defs>
      {/* wall */}
      <rect width={W} height={H} fill="#5B3A62" />
      {Array.from({length: 24}, (_, i) => <rect key={i} x={i * 84} y={0} width={30} height={830} fill="#664470" opacity={0.5} />)}
      <rect x={0} y={0} width={W} height={H} fill="url(#lampglow)" opacity={lamp} />
      {/* window */}
      <rect x={250} y={150} width={520} height={470} rx={18} fill="#3A2440" />
      <rect x={270} y={170} width={480} height={430} rx={8} fill="url(#sky)" />
      <circle cx={640} cy={250} r={90} fill="url(#moonG)" />
      <circle cx={640} cy={250} r={40} fill="#FFF2C8" />
      <circle cx={626} cy={240} r={8} fill="#EBD9A8" />
      {buildings.map(([bx, by, bw], i) => (
        <g key={i}>
          <rect x={bx} y={by} width={bw} height={600 - by} fill="#271D4D" />
          {Array.from({length: 8}, (_, k) => {
            const on = hash(i * 10 + k) > 0.45;
            return on ? <rect key={k} x={bx + 12 + (k % 2) * (bw / 2 - 6)} y={by + 18 + Math.floor(k / 2) * 34} width={14} height={18} fill={C.yellow} opacity={0.75 + 0.25 * Math.sin(t * 2 + k + i)} /> : null;
          })}
        </g>
      ))}
      {rain}
      <rect x={505} y={170} width={10} height={430} fill="#3A2440" />
      <rect x={270} y={380} width={480} height={10} fill="#3A2440" />
      <rect x={230} y={612} width={560} height={26} rx={8} fill="#7A4B3A" />
      {/* curtains */}
      <path d={`M210 130 Q250 ${380 + Math.sin(t) * 6} 222 640 L170 640 L170 130 Z`} fill={C.coral} opacity={0.9} />
      <path d={`M810 130 Q770 ${380 + Math.cos(t) * 6} 798 640 L850 640 L850 130 Z`} fill={C.coral} opacity={0.9} />
      <rect x={160} y={118} width={700} height={18} rx={9} fill="#7A4B3A" />
      {/* picture */}
      <rect x={1420} y={190} width={250} height={180} rx={10} fill="#7A4B3A" />
      <rect x={1436} y={206} width={218} height={148} fill="#7FD6C8" />
      <circle cx={1600} cy={244} r={20} fill={C.yellow} />
      <path d="M1436 354 L1500 270 L1550 330 L1590 290 L1654 354 Z" fill="#2E7C79" />
      {/* shelf with books */}
      <rect x={1060} y={300} width={300} height={16} rx={6} fill="#7A4B3A" />
      {[['#FE6E7D', 40], ['#FCCC6C', 32], ['#78F0C6', 46], ['#C6B4FC', 36], ['#FF9A5A', 42]].map(([c, w], i) => (
        <rect key={i} x={1080 + i * 50} y={300 - (w as number) * 2} width={38} height={(w as number) * 2} rx={5} fill={c as string} />
      ))}
      {/* floor */}
      <rect x={0} y={830} width={W} height={250} fill="#6E4430" />
      {Array.from({length: 7}, (_, i) => <line key={i} x1={0} y1={860 + i * 34} x2={W} y2={860 + i * 34} stroke="#5A3626" strokeWidth={3} />)}
      <ellipse cx={1150} cy={960} rx={520} ry={70} fill={C.coral} opacity={0.55} />
      <ellipse cx={1150} cy={960} rx={440} ry={52} fill="none" stroke={C.yellow} strokeWidth={6} strokeDasharray="20 16" opacity={0.6} />
      {/* bed */}
      <rect x={880} y={500} width={860} height={150} rx={30} fill="#7A4B3A" />
      <rect x={880} y={620} width={860} height={130} rx={24} fill="#F2ECE0" />
      <path d="M1180 628 Q1300 600 1460 630 Q1600 606 1740 640 L1740 760 Q1460 790 1180 760 Z" fill={C.coral} />
      <path d="M1230 660 Q1350 690 1460 660 M1500 680 Q1600 700 1700 676" stroke="#D9505F" strokeWidth={6} fill="none" strokeLinecap="round" />
      <rect x={880} y={740} width={860} height={80} rx={14} fill="#5A3626" />
      <ellipse cx={1600} cy={600} rx={120} ry={40} fill="#FFF8EC" />
      {/* nightstand + lamp + mug */}
      <rect x={560} y={660} width={220} height={170} rx={14} fill="#8A5640" />
      <rect x={578} y={710} width={184} height={50} rx={8} fill="#7A4B3A" />
      <circle cx={670} cy={735} r={8} fill={C.yellow} />
      <path d="M600 470 L560 600 L820 600 L760 470 Z" fill="url(#cone)" opacity={lamp * 0.0} />
      <rect x={606} y={600} width={12} height={60} fill="#3A2440" />
      <ellipse cx={612} cy={660} rx={36} ry={8} fill="#3A2440" />
      <path d="M560 520 L664 520 L644 600 L580 600 Z" transform="translate(0 0)" fill={lamp > 0.5 ? '#FFE2A8' : '#9A8A80'} />
      <path d="M580 600 L470 830 L760 830 L644 600 Z" fill="url(#cone)" opacity={lamp * 0.8} />
      <rect x={670} y={620} width={44} height={40} rx={8} fill="#E2414F" />
      <path d="M714 628 q18 4 0 22" stroke="#E2414F" strokeWidth={7} fill="none" />
      {steam}
      {/* lamp-off darkness / purple stage tint */}
      <rect width={W} height={H} fill="#0E0A22" opacity={lampOff * 0.62} />
      <rect width={W} height={H} fill="#7B5BD6" opacity={purple * 0.25} style={{mixBlendMode: 'color'}} />
    </svg>
  );
};
