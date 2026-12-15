import React from 'react';
import {blinkAt, hash} from './anim';

type P = [number, number];
// "Der Vergleich": a friendly glassy phone-shaped ghost with a measuring ruler down its side
export const Ghost: React.FC<{
  x: number; y: number; s?: number; t: number; mouthOpen?: number;
  mood?: 'smile' | 'smug' | 'kind' | 'wow'; hands?: [P, P]; look?: P; opacity?: number; tilt?: number; id?: string; megaphone?: boolean;
}> = ({x, y, s = 1, t, mouthOpen = 0, mood = 'smile', hands, look = [0, 0], opacity = 1, tilt = 0, id = 'g', megaphone = false}) => {
  const bob = Math.sin(t * 2.2) * 10;
  const w = (k: number) => Math.sin(t * 4 + k) * 8;
  const body = `M-140 -150 Q-140 -230 -60 -230 L60 -230 Q140 -230 140 -150 L140 140 Q122 ${205 + w(0)} 93 ${168 + w(1)} Q70 ${212 + w(2)} 47 ${172 + w(3)} Q23 ${212 + w(4)} 0 ${172 + w(5)} Q-23 ${212 + w(6)} -47 ${172 + w(7)} Q-70 ${212 + w(8)} -93 ${168 + w(9)} Q-122 ${205 + w(10)} -140 140 Z`;
  const h: [P, P] = hands ?? [[-205, 40 + Math.sin(t * 2.6) * 12], [205, 40 + Math.cos(t * 2.4) * 12]];
  const bl = blinkAt(t, 2);
  const eyeRy = 26 * (1 - bl * 0.9);
  const mo = mouthOpen;
  const sparks = Array.from({length: 7}, (_, i) => {
    const a = hash(i + 3) * Math.PI * 2;
    const r = 230 + hash(i + 9) * 90;
    const tw = 0.4 + 0.6 * Math.abs(Math.sin(t * (1.5 + hash(i) * 2) + i));
    const sx = Math.cos(a) * r, sy = Math.sin(a) * r * 0.8 - 20;
    const z = 8 + hash(i + 1) * 10;
    return <path key={i} d={`M${sx} ${sy - z} Q${sx} ${sy} ${sx + z} ${sy} Q${sx} ${sy} ${sx} ${sy + z} Q${sx} ${sy} ${sx - z} ${sy} Q${sx} ${sy} ${sx} ${sy - z} Z`} fill="#F4EEFF" opacity={tw} />;
  });
  return (
    <g transform={`translate(${x} ${y + bob * s}) scale(${s}) rotate(${tilt})`} opacity={opacity}>
      <defs>
        <linearGradient id={`gb${id}`} x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0" stopColor="#D9CCFF" stopOpacity={0.78} />
          <stop offset="1" stopColor="#8E6CF0" stopOpacity={0.5} />
        </linearGradient>
        <radialGradient id={`gg${id}`}>
          <stop offset="0" stopColor="#B79CFF" stopOpacity={0.55} />
          <stop offset="1" stopColor="#B79CFF" stopOpacity={0} />
        </radialGradient>
      </defs>
      <ellipse cx={0} cy={-20} rx={330} ry={330} fill={`url(#gg${id})`} />
      {sparks}
      <path d={body} fill={`url(#gb${id})`} stroke="#F1EAFF" strokeWidth={7} strokeLinejoin="round" />
      {/* notch / speaker */}
      <rect x={-34} y={-214} width={68} height={14} rx={7} fill="#6C51C8" opacity={0.55} />
      {/* ruler ticks on the left edge */}
      {Array.from({length: 15}, (_, i) => (
        <line key={i} x1={-140} y1={-190 + i * 22} x2={-140 + (i % 4 === 0 ? 34 : 18)} y2={-190 + i * 22} stroke="#F1EAFF" strokeWidth={4} strokeLinecap="round" opacity={0.85} />
      ))}
      {/* gloss stripes */}
      <path d="M60 -222 L128 -222 L128 -170 Z" fill="#fff" opacity={0.35} />
      <path d="M100 -60 L128 -90 L128 -50 L100 -20 Z" fill="#fff" opacity={0.25} />
      <path d="M-100 -200 Q-90 -218 -60 -220" stroke="#fff" strokeWidth={10} strokeLinecap="round" fill="none" opacity={0.6} />
      {/* face */}
      {[-1, 1].map((d) => (
        <g key={d}>
          <ellipse cx={d * 50 + look[0] * 6} cy={-70 + look[1] * 6} rx={mood === 'wow' ? 22 : 19} ry={mood === 'smug' ? eyeRy * 0.55 : eyeRy} fill="#2B1E4A" />
          {eyeRy > 6 && <circle cx={d * 50 + 7 + look[0] * 6} cy={-80 + look[1] * 6} r={7} fill="#fff" />}
        </g>
      ))}
      {mood === 'smug' && <path d="M-74 -104 L-28 -96 M28 -96 L74 -104" stroke="#2B1E4A" strokeWidth={8} strokeLinecap="round" />}
      <ellipse cx={-88} cy={-28} rx={20} ry={11} fill="#FF9EC4" opacity={0.6} />
      <ellipse cx={88} cy={-28} rx={20} ry={11} fill="#FF9EC4" opacity={0.6} />
      {mo > 0.05 ? (
        <g>
          <ellipse cx={0} cy={-16} rx={22 + mo * 6} ry={6 + mo * 18} fill="#3A2468" />
          <ellipse cx={0} cy={-8 + mo * 8} rx={12} ry={4 + mo * 5} fill="#FF9EC4" />
        </g>
      ) : (
        <path d={mood === 'smug' ? 'M-30 -22 Q6 2 34 -30' : 'M-30 -24 Q0 6 30 -24'} stroke="#3A2468" strokeWidth={8} fill="none" strokeLinecap="round" />
      )}
      {/* floating hands */}
      {h.map((p, i) => (
        <g key={i}>
          <circle cx={p[0]} cy={p[1]} r={36} fill="#CDBDFF" fillOpacity={0.75} stroke="#F1EAFF" strokeWidth={6} />
          <circle cx={p[0] - 8} cy={p[1] - 10} r={9} fill="#fff" opacity={0.6} />
        </g>
      ))}
      {megaphone && (
        <g transform={`translate(${h[1][0]} ${h[1][1]}) rotate(-18)`}>
          <path d="M-10 -26 L150 -100 L150 100 L-10 26 Z" fill="#A98BFF" stroke="#F1EAFF" strokeWidth={6} strokeLinejoin="round" />
          <ellipse cx={150} cy={0} rx={22} ry={100} fill="#7D5BE6" stroke="#F1EAFF" strokeWidth={6} />
          {[0, 1, 2].map((k) => {
            const ph = (t * 1.6 + k / 3) % 1;
            return <path key={k} d={`M${190 + ph * 140} ${-60 - ph * 40} Q${220 + ph * 160} 0 ${190 + ph * 140} ${60 + ph * 40}`} stroke="#E6DCFF" strokeWidth={10} fill="none" strokeLinecap="round" opacity={1 - ph} />;
          })}
        </g>
      )}
    </g>
  );
};
