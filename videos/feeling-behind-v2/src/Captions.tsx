import React from 'react';
import {useCurrentFrame} from 'remotion';
import {CHUNKS, COLORS, FPS, HIGHLIGHT, WORDS} from './timing';
import {prog, eOut} from './ease';

const glow = (_c: string) =>
  `0 0 6px rgba(255,255,255,0.95), 0 0 18px rgba(255,255,255,0.75), 0 0 42px rgba(255,255,255,0.45), 0 0 90px rgba(255,255,255,0.25)`;

const Line: React.FC<{from: number; to: number; t: number}> = ({from, to, t}) => (
  <div style={{display: 'flex', justifyContent: 'center', gap: '0 22px', flexWrap: 'nowrap'}}>
    {WORDS.slice(from, to + 1).map((w, k) => {
      const i = from + k;
      const a = prog(t, w.s - 0.05, w.s + 0.12, eOut);
      const c = HIGHLIGHT[i] ?? COLORS.text;
      return (
        <span
          key={i}
          style={{
            opacity: a,
            transform: `translateY(${(1 - a) * 10}px)`,
            filter: `blur(${(1 - a) * 8}px)`,
            color: c,
            textShadow: glow(c),
            display: 'inline-block',
          }}
        >
          {w.w}
        </span>
      );
    })}
  </div>
);

export const Captions: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 66, height: 260}}>
      {CHUNKS.map((c, ci) => {
        const start = WORDS[c.from].s - 0.1;
        const lastIdx = c.to2 ?? c.to;
        const next = CHUNKS[ci + 1];
        const end = next ? Math.min(WORDS[next.from].s - 0.1, WORDS[lastIdx].e + 1.1) : 999;
        if (t < start - 0.05 || t > end + 0.02) return null;
        const out = next ? prog(t, end - 0.16, end) : 0;
        return (
          <div
            key={ci}
            style={{
              position: 'absolute', left: 0, right: 0, top: 0,
              fontFamily: 'Nunito', fontWeight: 800, fontSize: 84, letterSpacing: -0.5,
              lineHeight: 1.18, textAlign: 'center',
              opacity: 1 - out,
              transform: `translateY(${-out * 14}px)`,
              filter: `blur(${out * 5}px)`,
            }}
          >
            <Line from={c.from} to={c.to} t={t} />
            {c.to2 !== undefined ? <Line from={c.to + 1} to={c.to2} t={t} /> : null}
          </div>
        );
      })}
    </div>
  );
};
