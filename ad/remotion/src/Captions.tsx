import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {FPS, LINES, SHOTS, abs} from './timeline';

const COLOR = {J1: '#00E5FF', J2: '#B47CFF'} as const;

// Word-by-word captions: max 3 words on screen, lower third, left of the
// TikTok action column (x < 880) and above the bottom UI (y < 1450).
export const Captions: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / FPS;

  // find the chunk on screen
  for (const line of LINES) {
    for (let ci = 0; ci < line.chunks.length; ci++) {
      const chunk = line.chunks[ci];
      const start = abs(line, chunk[0].s);
      const next = line.chunks[ci + 1];
      const end = next ? abs(line, next[0].s) : abs(line, chunk[chunk.length - 1].e) + 0.3;
      if (t < start - 0.02 || t >= end) continue;
      const color = COLOR[line.speaker];
      // Lower third below chins in close-ups; in the end card the CTA owns that band, so lift the text onto the monitor back.
      const top = f >= SHOTS.s7.from ? 1200 : 1480;
      return (
        <AbsoluteFill style={{pointerEvents: 'none'}}>
          <div style={{position: 'absolute', left: 60, width: 820, top, height: 200, display: 'flex', justifyContent: 'center', alignItems: 'center', flexWrap: 'wrap', gap: '0 22px'}}>
            {chunk.map((w, wi) => {
              const ws = Math.round(abs(line, w.s) * fps);
              const we = abs(line, w.e) * fps;
              if (f < ws - 1) return null;
              const pop = spring({frame: f - ws + 1, fps, config: {damping: 10, stiffness: 260, mass: 0.5}});
              const active = f >= ws - 1 && f < Math.max(we, ws + 4);
              const size = w.key ? 118 : 92;
              let sx = 0;
              let sy = 0;
              let rot = 0;
              if (w.key) {
                const d = f - ws;
                const k = d < 14 ? 9 * Math.exp(-d / 5) : 1.2;
                sx = Math.sin(f * 2.9) * k;
                sy = Math.cos(f * 3.7) * k * 0.6;
                rot = Math.sin(f * 2.1) * (d < 14 ? 3 : 0.5);
              }
              const fill = active ? '#FFFFFF' : color;
              const glow = active ? `0 0 18px ${color}, 0 0 42px ${color}, 0 0 6px #fff` : `0 0 14px ${color}99`;
              return (
                <span key={wi} style={{
                  display: 'inline-block',
                  fontFamily: 'Inter Display',
                  fontWeight: 900,
                  fontSize: size,
                  lineHeight: 1.05,
                  letterSpacing: -1,
                  color: fill,
                  WebkitTextStroke: `5px rgba(8,4,30,0.9)`,
                  paintOrder: 'stroke fill',
                  textShadow: glow,
                  transform: `translate(${sx}px, ${sy}px) rotate(${rot}deg) scale(${interpolate(pop, [0, 1], [0.4, 1]) * (active ? 1.06 : 1)})`,
                  opacity: interpolate(pop, [0, 0.3], [0, 1], {extrapolateRight: 'clamp'}),
                }}>
                  {w.t}
                </span>
              );
            })}
          </div>
        </AbsoluteFill>
      );
    }
  }
  return null;
};
