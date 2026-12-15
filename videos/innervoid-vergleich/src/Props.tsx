import React from 'react';
import {C} from './Kid';
import {hash, clamp} from './anim';

const shadow = (dx = 0, dy = 14, r = 0) => <></>;

// ---------- highlight card (front = perfect moment, back = cardboard on a stick) ----------
export const CardArt: React.FC<{kind: number}> = ({kind}) => {
  if (kind === 0)
    return (
      <g>
        <rect x={-110} y={-140} width={220} height={190} rx={16} fill="#7FD6E8" />
        <circle cx={60} cy={-96} r={22} fill={C.yellow} />
        <path d="M-80 30 L-80 0 Q-78 -18 -56 -20 L-30 -46 Q-20 -56 0 -56 L40 -56 Q56 -56 64 -44 L84 -20 Q100 -16 100 4 L100 30 Z" fill={C.coral} />
        <path d="M-22 -20 L-8 -42 L20 -42 L20 -20 Z M30 -20 L30 -42 L48 -42 L62 -20 Z" fill="#CFF4FF" />
        <circle cx={-46} cy={32} r={18} fill="#2A1E3D" /><circle cx={62} cy={32} r={18} fill="#2A1E3D" />
        <circle cx={-46} cy={32} r={7} fill="#ddd" /><circle cx={62} cy={32} r={7} fill="#ddd" />
      </g>
    );
  if (kind === 1)
    return (
      <g>
        <rect x={-110} y={-140} width={220} height={190} rx={16} fill="#FFB3C2" />
        <circle cx={-36} cy={-30} r={34} fill="#F6C9A6" /><path d="M-72 -40 Q-60 -80 -20 -68 Q0 -60 -4 -36 Q-30 -60 -72 -40Z" fill="#6B3A2A" />
        <circle cx={36} cy={-30} r={34} fill="#D9A27E" /><path d="M2 -40 Q20 -84 60 -64 Q76 -40 70 -10 Q60 -50 2 -40Z" fill="#2A1E3D" />
        <path d="M-80 50 Q-36 0 0 50 Q36 0 80 50 Z" fill={C.hoodie} />
        <path d="M0 -112 C-20 -132 -44 -112 -24 -94 L0 -74 L24 -94 C44 -112 20 -132 0 -112Z" fill={C.coral} />
      </g>
    );
  return (
    <g>
      <rect x={-110} y={-140} width={220} height={190} rx={16} fill="#B9A6FF" />
      <path d="M-46 -100 L46 -100 L40 -40 Q30 -6 0 -2 Q-30 -6 -40 -40 Z" fill={C.yellow} />
      <path d="M-46 -90 Q-80 -86 -66 -54 Q-58 -40 -40 -44 M46 -90 Q80 -86 66 -54 Q58 -40 40 -44" stroke={C.yellow} strokeWidth={10} fill="none" />
      <rect x={-12} y={-4} width={24} height={26} fill="#E0A93E" />
      <rect x={-40} y={20} width={80} height={20} rx={6} fill="#E0A93E" />
      <path d="M-20 -80 L-12 -60" stroke="#fff" strokeWidth={8} strokeLinecap="round" opacity={0.6} />
    </g>
  );
};

export const HighlightCard: React.FC<{x: number; y: number; s?: number; kind: number; flip?: number; rot?: number; glow?: number; stick?: boolean}> = ({x, y, s = 1, kind, flip = 0, rot = 0, glow = 1, stick = true}) => {
  // flip 0 = front, 1 = back. squash horizontally through 0.5
  const sx = Math.cos(flip * Math.PI);
  const showBack = flip > 0.5;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      {showBack && stick && <rect x={-9} y={40} width={18} height={420} rx={6} fill="#8E6F4E" />}
      <g transform={`scale(${Math.max(0.03, Math.abs(sx))} 1)`}>
        {!showBack ? (
          <g>
            <rect x={-130} y={-162} width={260} height={300} rx={24} fill="#fff" stroke={C.yellow} strokeWidth={glow * 8} />
            <CardArt kind={kind} />
            <rect x={-100} y={70} width={130} height={14} rx={7} fill="#D8D2E6" />
            <path d="M70 76 C62 66 48 70 56 82 L70 94 L84 82 C92 70 78 66 70 76Z" fill={C.coral} />
            <g transform="translate(-92 -136)">
              <rect x={-6} y={-16} width={74} height={34} rx={17} fill={C.ink} />
              <text x={31} y={9} fontFamily="Inter" fontWeight={900} fontSize={22} fill={C.yellow} textAnchor="middle">10s</text>
            </g>
          </g>
        ) : (
          <g transform="scale(-1 1)">
            <rect x={-130} y={-162} width={260} height={300} rx={24} fill="#B99A72" />
            {Array.from({length: 12}, (_, i) => <line key={i} x1={-120 + i * 22} y1={-158} x2={-120 + i * 22} y2={134} stroke="#9C7F5A" strokeWidth={4} />)}
            <rect x={-40} y={-10} width={80} height={34} rx={4} fill="#E8DCC0" opacity={0.85} transform="rotate(-8)" />
            <path d="M-130 -100 L-100 -162 M120 138 L130 100" stroke="#8C6E4B" strokeWidth={6} />
          </g>
        )}
      </g>
    </g>
  );
};

// ---------- phone close-up with scrolling feed ----------
export const BigPhone: React.FC<{x: number; y: number; s?: number; t: number; scroll: number; glow?: string; purple?: number}> = ({x, y, s = 1, t, scroll, purple = 0}) => {
  const cards = [0, 1, 2, 0, 1, 2, 0];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <defs>
        <clipPath id="scr"><rect x={-190} y={-370} width={380} height={740} rx={40} /></clipPath>
        <radialGradient id="phg"><stop offset="0" stopColor={purple > 0.5 ? '#B48CFF' : '#9FD8FF'} stopOpacity={0.55} /><stop offset="1" stopColor="#9FD8FF" stopOpacity={0} /></radialGradient>
      </defs>
      <ellipse cx={0} cy={0} rx={520} ry={560} fill="url(#phg)" />
      <rect x={-214} y={-400} width={428} height={800} rx={64} fill="#1B1530" stroke="#4A4070" strokeWidth={8} />
      <g clipPath="url(#scr)">
        <rect x={-190} y={-370} width={380} height={740} fill="#F3EEFF" />
        {cards.map((k, i) => (
          <g key={i} transform={`translate(0 ${-180 + i * 340 - scroll})`}>
            <circle cx={-140} cy={-150} r={18} fill={[C.coral, C.hoodie, C.lila][k]} />
            <rect x={-110} y={-158} width={120} height={14} rx={7} fill="#C9C0DD" />
            <g transform="translate(0 30) scale(1.45 1.25)"><CardArt kind={k} /></g>
            <path d="M-150 130 C-158 120 -172 124 -164 136 L-150 148 L-136 136 C-128 124 -142 120 -150 130Z" fill={C.coral} />
            <rect x={-120} y={128} width={90} height={12} rx={6} fill="#C9C0DD" />
          </g>
        ))}
        <rect x={-190} y={-370} width={380} height={740} fill="#7B4FE0" opacity={purple * 0.45} />
      </g>
      <rect x={-50} y={-386} width={100} height={22} rx={11} fill="#1B1530" />
      <path d="M150 -360 L190 -360 L190 -250 Z" fill="#fff" opacity={0.12} />
    </g>
  );
};

// hand holding phone (close-up), skin + mint sleeve
export const Hand: React.FC<{x: number; y: number; s?: number; rot?: number}> = ({x, y, s = 1, rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-120} y={60} width={240} height={420} rx={110} fill={C.hoodie} />
    <rect x={-120} y={60} width={240} height={60} rx={30} fill={C.hoodieD} />
    <ellipse cx={0} cy={20} rx={120} ry={110} fill={C.skin} />
    {[-70, -25, 20, 65].map((fx, i) => <rect key={i} x={fx - 22} y={-110 + Math.abs(i - 1.5) * 14} width={44} height={120} rx={22} fill={C.skin} />)}
    <rect x={-150} y={-30} width={60} height={110} rx={30} fill={C.skin} transform="rotate(-30 -120 20)" />
  </g>
);

// ---------- balance scale ----------
export const Scale: React.FC<{x: number; y: number; s?: number; tilt: number; t: number; pile: number}> = ({x, y, s = 1, tilt, t, pile}) => {
  const a = (tilt * Math.PI) / 180;
  const L = 420;
  const lx = -Math.cos(a) * L, ly = -Math.sin(a) * L, rx = Math.cos(a) * L, ry = Math.sin(a) * L;
  const pan = (px: number, py: number, content: React.ReactNode) => (
    <g transform={`translate(${px} ${py})`}>
      <path d="M0 0 L-150 220 M0 0 L150 220" stroke="#E6DCFF" strokeWidth={6} />
      <path d="M-180 220 Q0 300 180 220 Z" fill="#C6B4FC" stroke="#F1EAFF" strokeWidth={6} />
      <g transform="translate(0 222)">{content}</g>
    </g>
  );
  const junk = [
    {c: C.coral, w: 150, h: 70, x: -60, y: -40, r: -8}, {c: C.hoodie, w: 120, h: 60, x: 70, y: -36, r: 10}, {c: '#8A9BD8', w: 170, h: 54, x: 0, y: -92, r: 4},
    {c: C.yellow, w: 90, h: 90, x: -90, y: -120, r: -14}, {c: '#E8E2F4', w: 110, h: 80, x: 80, y: -130, r: 16}, {c: '#FF9A5A', w: 130, h: 50, x: -10, y: -170, r: -6},
    {c: '#6B5AA8', w: 100, h: 70, x: 40, y: -220, r: 12}, {c: '#F2ECE0', w: 150, h: 40, x: -50, y: -240, r: -18},
  ];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-120 330 L120 330 L40 290 L-40 290 Z" fill="#8D70DA" />
      <rect x={-18} y={-20} width={36} height={320} rx={14} fill="#A086E6" />
      <circle cx={0} cy={-20} r={30} fill={C.yellow} />
      <line x1={lx} y1={ly - 20} x2={rx} y2={ry - 20} stroke={C.yellow} strokeWidth={22} strokeLinecap="round" />
      {pan(lx, ly - 20, <HighlightCard x={0} y={-150} s={0.45} kind={1} stick={false} />)}
      {pan(rx, ry - 20,
        <g>
          {junk.map((j, i) => i < Math.round(pile * junk.length) ? (
            <g key={i} transform={`translate(${j.x} ${j.y}) rotate(${j.r + Math.sin(t * 2 + i) * 2})`}>
              <rect x={-j.w / 2} y={-j.h / 2} width={j.w} height={j.h} rx={16} fill={j.c} />
              <rect x={-j.w / 2 + 12} y={-j.h / 2 + 10} width={j.w * 0.4} height={8} rx={4} fill="#fff" opacity={0.4} />
            </g>
          ) : null)}
          {pile > 0.9 && (
            <g transform={`translate(0 ${-300 + Math.sin(t * 2) * 6})`}>
              <path d="M-70 0 Q-80 -50 -30 -50 Q-20 -90 30 -70 Q80 -80 76 -30 Q100 0 60 10 L-50 10 Q-90 10 -70 0Z" fill="#7C7FA8" />
              {[0, 1, 2].map((k) => <line key={k} x1={-30 + k * 30} y1={20 + ((t * 120 + k * 30) % 60)} x2={-36 + k * 30} y2={36 + ((t * 120 + k * 30) % 60)} stroke="#9FD8FF" strokeWidth={6} strokeLinecap="round" />)}
            </g>
          )}
        </g>
      )}
    </g>
  );
};

// ---------- clock ----------
export const Clock: React.FC<{x: number; y: number; r: number; t: number; speed?: number}> = ({x, y, r, t, speed = 1}) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r + 26} fill="#FF9A5A" />
    <circle r={r} fill={C.cream} />
    {Array.from({length: 12}, (_, i) => {
      const a = (i / 12) * Math.PI * 2;
      return <line key={i} x1={Math.cos(a) * r * 0.82} y1={Math.sin(a) * r * 0.82} x2={Math.cos(a) * r * 0.92} y2={Math.sin(a) * r * 0.92} stroke={C.ink} strokeWidth={i % 3 ? 6 : 12} strokeLinecap="round" />;
    })}
    <line x1={0} y1={0} x2={0} y2={-r * 0.5} stroke={C.ink} strokeWidth={16} strokeLinecap="round" transform={`rotate(${t * 40 * speed})`} />
    <line x1={0} y1={0} x2={0} y2={-r * 0.75} stroke={C.coral} strokeWidth={10} strokeLinecap="round" transform={`rotate(${t * 400 * speed})`} />
    <circle r={16} fill={C.ink} />
    <path d={`M${-r * 0.5} ${-r * 0.7} Q${-r * 0.2} ${-r * 0.9} ${r * 0.1} ${-r * 0.85}`} stroke="#fff" strokeWidth={10} fill="none" opacity={0.6} strokeLinecap="round" />
    {[-1, 1].map((d) => <circle key={d} cx={d * r * 0.62} cy={-r - 30} r={34} fill="#FF9A5A" />)}
  </g>
);

// ---------- checklist board ----------
export const Board: React.FC<{x: number; y: number; s?: number; checks: number[]; reveal: number[]}> = ({x, y, s = 1, checks, reveal}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-300 330 L-260 380 M300 330 L260 380" stroke="#8A5640" strokeWidth={22} strokeLinecap="round" />
    <rect x={-420} y={-330} width={840} height={660} rx={34} fill="#D9824A" />
    <rect x={-390} y={-300} width={780} height={600} rx={22} fill="#2E2152" />
    {[0, 1].map((i) => {
      const r = reveal[i];
      const c = checks[i];
      const yy = -150 + i * 260;
      return (
        <g key={i} opacity={r} transform={`translate(${(1 - r) * 40} ${yy})`}>
          <rect x={-340} y={-90} width={180} height={180} rx={24} fill="#3F2F6E" />
          {i === 0 ? (
            <g>
              <ellipse cx={-250} cy={20} rx={70} ry={40} fill={C.cream} />
              <path d="M-250 -70 C-250 -70 -276 -34 -276 -16 C-276 0 -264 10 -250 10 C-236 10 -224 0 -224 -16 C-224 -34 -250 -70 -250 -70Z" fill="#7FCBFF" />
            </g>
          ) : (
            <g>
              <path d="M-300 -30 L-250 -56 L-200 -24 L-212 30 L-262 52 L-300 20 Z" fill={C.cream} />
              <path d="M-282 -12 L-248 4 L-218 -14 M-270 24 L-240 12" stroke="#A89EBE" strokeWidth={5} fill="none" />
            </g>
          )}
          <rect x={-120} y={-36} width={300} height={22} rx={11} fill="#8C7FB8" />
          <rect x={-120} y={8} width={210} height={22} rx={11} fill="#6B5E99" />
          <rect x={210} y={-60} width={120} height={120} rx={24} fill="none" stroke={C.cream} strokeWidth={10} />
          {c > 0 && <path d="M228 0 L262 36 L320 -50" stroke={C.mint} strokeWidth={22} fill="none" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - c} />}
        </g>
      );
    })}
  </g>
);

// ---------- brain control panel ----------
export const BrainPanel: React.FC<{x: number; y: number; s?: number; t: number; lever: number}> = ({x, y, s = 1, t, lever}) => {
  const blink = (k: number) => (Math.sin(t * 6 + k * 1.7) > 0.2 ? 1 : 0.35);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {/* brain */}
      <g transform="translate(0 -250)">
        <path d="M-330 40 Q-380 -60 -300 -130 Q-280 -230 -170 -230 Q-110 -300 0 -260 Q110 -300 170 -230 Q280 -230 300 -130 Q380 -60 330 40 Q300 130 180 120 Q100 170 0 130 Q-100 170 -180 120 Q-300 130 -330 40 Z" fill="#FF9EC4" />
        <path d="M0 -250 Q-20 -100 0 120 M-200 -150 Q-150 -100 -210 -30 Q-160 20 -230 70 M200 -150 Q150 -100 210 -30 Q160 20 230 70 M-90 -190 Q-60 -130 -110 -80 M90 -190 Q60 -130 110 -80" stroke="#E2709E" strokeWidth={12} fill="none" strokeLinecap="round" />
        <path d="M-240 -150 Q-200 -200 -140 -200" stroke="#fff" strokeWidth={14} fill="none" opacity={0.5} strokeLinecap="round" />
      </g>
      {/* console */}
      <path d="M-460 -60 L460 -60 L520 260 L-520 260 Z" fill="#4B3A8C" />
      <path d="M-460 -60 L460 -60 L470 -20 L-470 -20 Z" fill="#6A56B8" />
      {/* screen with two figures being compared */}
      <rect x={-200} y={0} width={400} height={180} rx={20} fill="#1B1236" stroke="#8D70DA" strokeWidth={6} />
      <g transform="translate(-80 140)"><circle cy={-90} r={26} fill={C.mint} /><rect x={-30} y={-60} width={60} height={60} rx={20} fill={C.mint} /></g>
      <g transform="translate(80 140)"><circle cy={-110} r={30} fill={C.lila} /><rect x={-34} y={-76} width={68} height={76} rx={22} fill={C.lila} /></g>
      <text x={0} y={110} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={70} fill={C.yellow} opacity={0.5 + 0.5 * blink(3)}>≠</text>
      {/* buttons */}
      {[-400, -330, -260, 270, 340, 410].map((bx, i) => (
        <circle key={i} cx={bx} cy={40 + (i % 2) * 70} r={24} fill={[C.coral, C.yellow, C.mint][i % 3]} opacity={blink(i)} />
      ))}
      {/* dials */}
      {[-330, 340].map((dx, i) => (
        <g key={i} transform={`translate(${dx} 190)`}>
          <circle r={44} fill="#2E2152" stroke="#8D70DA" strokeWidth={6} />
          <line x1={0} y1={0} x2={0} y2={-34} stroke={C.cream} strokeWidth={8} strokeLinecap="round" transform={`rotate(${Math.sin(t * 3 + i) * 70})`} />
        </g>
      ))}
      {/* lever */}
      <g transform="translate(0 250)">
        <rect x={-70} y={-20} width={140} height={40} rx={14} fill="#2E2152" />
        <g transform={`rotate(${-50 + lever * 100})`}>
          <rect x={-10} y={-190} width={20} height={190} rx={10} fill="#D8D2E6" />
          <circle cy={-200} r={40} fill={C.coral} />
          <circle cx={-12} cy={-212} r={12} fill="#fff" opacity={0.6} />
        </g>
      </g>
    </g>
  );
};

// ---------- old book with 1954 ----------
export const Book: React.FC<{x: number; y: number; s?: number; open: number; t: number}> = ({x, y, s = 1, open, t}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={250} rx={420} ry={40} fill="#000" opacity={0.25} />
    {/* pages (open) */}
    <g opacity={open}>
      <path d="M0 -200 Q-200 -250 -400 -200 L-400 220 Q-200 170 0 220 Z" fill="#F5EBD3" />
      <path d="M0 -200 Q200 -250 400 -200 L400 220 Q200 170 0 220 Z" fill="#FBF3DF" />
      {Array.from({length: 7}, (_, i) => (
        <g key={i}>
          <line x1={-350} y1={-130 + i * 48} x2={-60} y2={-130 + i * 48 + 6} stroke="#C9B48E" strokeWidth={8} strokeLinecap="round" />
          <line x1={60} y1={-130 + i * 48 + 6} x2={340 - (i % 3) * 50} y2={-130 + i * 48} stroke="#C9B48E" strokeWidth={8} strokeLinecap="round" />
        </g>
      ))}
      <g transform="translate(-205 40)"><circle cx={-40} cy={0} r={34} fill="none" stroke={C.ink} strokeWidth={6} /><circle cx={40} cy={0} r={34} fill="none" stroke={C.ink} strokeWidth={6} /><path d="M-6 0 L6 0" stroke={C.ink} strokeWidth={6} /></g>
      <g transform="translate(200 40)"><circle cx={-50} cy={0} r={36} fill={C.mint} /><circle cx={50} cy={-10} r={42} fill={C.lila} /><path d="M-10 -6 L10 -6 M0 -16 L0 4" stroke={C.ink} strokeWidth={6} strokeLinecap="round" /></g>
      {/* flipping page */}
      <path d={`M0 -200 Q${120 * Math.cos(t * 3)} -230 ${300 * Math.cos(t * 2.4)} -200 L${300 * Math.cos(t * 2.4)} 220 Q${120 * Math.cos(t * 3)} 190 0 220 Z`} fill="#FFF9EA" opacity={0.85} />
    </g>
    {/* cover (closed) */}
    <g opacity={1 - open} transform={`scale(${1 - open * 0.3} 1)`}>
      <rect x={-260} y={-230} width={520} height={460} rx={20} fill="#8A4A3A" />
      <rect x={-260} y={-230} width={40} height={460} rx={10} fill="#6E3A2E" />
      <rect x={-180} y={-150} width={380} height={300} rx={14} fill="none" stroke={C.yellow} strokeWidth={8} />
    </g>
    <g transform={`translate(0 ${-320 + Math.sin(t * 2) * 8})`}>
      <rect x={-170} y={-70} width={340} height={120} rx={60} fill={C.yellow} />
      <text x={0} y={30} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={100} fill={C.ink} letterSpacing={-3}>1954</text>
    </g>
  </g>
);

export const House: React.FC<{x: number; y: number; s?: number; c: string; t: number; k: number}> = ({x, y, s = 1, c, t, k}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-60} y={-100} width={120} height={100} rx={8} fill={c} />
    <path d="M-76 -96 L0 -170 L76 -96 Z" fill="#7A4B3A" />
    <rect x={-20} y={-56} width={40} height={56} rx={6} fill="#5A3626" />
    <rect x={20} y={-86} width={26} height={22} rx={4} fill={C.yellow} opacity={0.8 + 0.2 * Math.sin(t * 3 + k)} />
  </g>
);

// tiny person (for crowds/village)
export const Tiny: React.FC<{x: number; y: number; s?: number; c: string; hair: string; glow?: number; t: number; k: number; sad?: boolean}> = ({x, y, s = 1, c, hair, glow = 0, t, k, sad = false}) => (
  <g transform={`translate(${x} ${y + Math.sin(t * 2 + k) * 2}) scale(${s})`}>
    {glow > 0 && <ellipse cx={0} cy={-60} rx={60} ry={50} fill="#B48CFF" opacity={0.35 * glow} />}
    <rect x={-26} y={-70} width={52} height={70} rx={20} fill={c} />
    <circle cx={0} cy={-96} r={28} fill={C.skin} />
    <path d="M-29 -98 Q-28 -130 0 -128 Q28 -130 29 -98 Q10 -112 -29 -98Z" fill={hair} />
    <circle cx={-10} cy={-94} r={4} fill={C.ink} /><circle cx={10} cy={-94} r={4} fill={C.ink} />
    {sad && <path d="M-8 -78 Q0 -84 8 -78" stroke={C.ink} strokeWidth={3} fill="none" />}
    {glow > 0 && <rect x={-12} y={-56} width={24} height={34} rx={5} fill="#D4C2FF" />}
  </g>
);

// ---------- 30-min timer ----------
export const Timer: React.FC<{x: number; y: number; r: number; fill: number; t: number}> = ({x, y, r, fill, t}) => {
  const a = fill * Math.PI; // 30 of 60 minutes = half circle
  const ex = Math.sin(a) * r * 0.82, ey = -Math.cos(a) * r * 0.82;
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-40} y={-r - 70} width={80} height={50} rx={14} fill={C.coral} />
      <circle r={r + 24} fill={C.coral} />
      <circle r={r} fill={C.cream} />
      <path d={`M0 0 L0 ${-r * 0.82} A${r * 0.82} ${r * 0.82} 0 ${a > Math.PI ? 1 : 0} 1 ${ex} ${ey} Z`} fill={C.mint} />
      {Array.from({length: 12}, (_, i) => {
        const b = (i / 12) * Math.PI * 2;
        return <line key={i} x1={Math.sin(b) * r * 0.86} y1={-Math.cos(b) * r * 0.86} x2={Math.sin(b) * r * 0.96} y2={-Math.cos(b) * r * 0.96} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />;
      })}
      <circle r={r * 0.34} fill={C.ink} />
      <text y={r * 0.12} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={r * 0.34} fill={C.cream} letterSpacing={-2}>30</text>
    </g>
  );
};

export const Calendar: React.FC<{x: number; y: number; s?: number; page: number}> = ({x, y, s = 1, page}) => {
  const p = Math.min(3, Math.floor(page) + 1);
  const f = page % 1;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-170} y={-200} width={340} height={380} rx={30} fill={C.cream} />
      <rect x={-170} y={-200} width={340} height={100} rx={30} fill={C.coral} />
      <rect x={-170} y={-130} width={340} height={30} fill={C.coral} />
      {[-90, 90].map((d) => <rect key={d} x={d - 12} y={-230} width={24} height={60} rx={12} fill={C.ink} />)}
      <text y={110} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={190} fill={C.ink} letterSpacing={-6}>{p}</text>
      <text y={-128} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={44} fill={C.cream}>{'WOCHE'}</text>
      {page < 2.95 && f > 0.6 && (
        <path d={`M-170 -100 L170 -100 L170 ${-100 + (1 - (f - 0.6) / 0.4) * 280} L-170 ${-100 + (1 - (f - 0.6) / 0.4) * 280} Z`} fill="#E8E0D0" />
      )}
    </g>
  );
};

export const Badge: React.FC<{x: number; y: number; n: string; s?: number; c?: string}> = ({x, y, n, s = 1, c = C.yellow}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={110} fill={c} />
    <circle r={92} fill="none" stroke="#fff" strokeWidth={6} opacity={0.5} />
    <text y={52} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={150} fill={C.ink} letterSpacing={-4}>{n}</text>
  </g>
);

export const Steps: React.FC<{x: number; y: number; s?: number; glowStep?: number}> = ({x, y, s = 1, glowStep = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[0, 1, 2, 3].map((i) => (
      <g key={i}>
        <rect x={-200 + i * 160} y={-i * 110 - 110} width={400 - i * 160 + 400} height={110} rx={10} fill={['#8D70DA', '#7B5FCB', '#6A4FB8', '#5B42A6'][i]} />
        <rect x={-200 + i * 160} y={-i * 110 - 110} width={400 - i * 160 + 400} height={18} rx={9} fill={i === 1 ? C.yellow : '#B8A2F4'} opacity={i === 1 ? 0.4 + glowStep * 0.6 : 0.8} />
      </g>
    ))}
  </g>
);

export const Bench: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-330} y={-200} width={660} height={36} rx={14} fill="#8A5640" />
    <rect x={-330} y={-140} width={660} height={40} rx={14} fill="#A0684D" />
    <rect x={-300} y={-100} width={24} height={100} fill="#5A3626" />
    <rect x={276} y={-100} width={24} height={100} fill="#5A3626" />
  </g>
);

export const Bubble: React.FC<{x: number; y: number; s?: number; c?: string; heart?: boolean; flip?: boolean}> = ({x, y, s = 1, c = C.cream, heart, flip}) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    <path d="M-110 -70 Q-110 -110 -70 -110 L70 -110 Q110 -110 110 -70 L110 10 Q110 50 70 50 L-30 50 L-70 90 L-60 50 L-70 50 Q-110 50 -110 10 Z" fill={c} />
    {heart ? (
      <path d="M0 -40 C-20 -70 -60 -50 -40 -16 L0 20 L40 -16 C60 -50 20 -70 0 -40Z" fill={C.coral} transform={flip ? 'scale(-1 1)' : ''} />
    ) : (
      <g><rect x={-70} y={-60} width={140} height={16} rx={8} fill="#B6AACB" /><rect x={-70} y={-24} width={90} height={16} rx={8} fill="#B6AACB" /></g>
    )}
  </g>
);
