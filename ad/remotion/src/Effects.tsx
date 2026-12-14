import React from 'react';
import {AbsoluteFill, OffthreadVideo, interpolate, random, staticFile, useCurrentFrame} from 'remotion';
import {FPS} from './timeline';

// Lag glitch for the old monitor: horizontal slice tears + RGB split + frozen
// frames, only on a few beats so it reads as stutter, not as a broken video.
export const LagGlitch: React.FC<{src: string; inSec: number; beats: [number, number][]}> = ({src, inSec, beats}) => {
  const f = useCurrentFrame();
  const on = beats.some(([a, b]) => f >= a && f < b);
  if (!on) return null;
  const freezeFrame = Math.round(inSec * FPS) + beats.find(([a, b]) => f >= a && f < b)![0];
  const slices = Array.from({length: 7}, (_, i) => {
    const top = random(`t${i}-${Math.floor(f / 2)}`) * 100;
    const h = 2 + random(`h${i}-${Math.floor(f / 2)}`) * 7;
    const dx = (random(`x${i}-${f}`) - 0.5) * 90;
    return {top, h, dx};
  });
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {slices.map((sl, i) => (
        <AbsoluteFill key={i} style={{clipPath: `inset(${sl.top}% 0 ${Math.max(0, 100 - sl.top - sl.h)}% 0)`, transform: `translateX(${sl.dx}px)`}}>
          <OffthreadVideo src={staticFile(src)} startFrom={freezeFrame} muted style={{width: '100%', height: '100%', objectFit: 'cover', transform: 'scale(1.08)', filter: i % 2 ? 'hue-rotate(160deg) saturate(2)' : 'saturate(1.6)'}} />
        </AbsoluteFill>
      ))}
      <AbsoluteFill style={{background: 'repeating-linear-gradient(0deg, rgba(0,255,255,0.06) 0 2px, transparent 2px 6px)', mixBlendMode: 'screen'}} />
    </AbsoluteFill>
  );
};

export const Flash: React.FC<{at: number; len?: number; color?: string}> = ({at, len = 10, color = '#ffffff'}) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [at - 3, at, at + len], [0, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  if (o <= 0) return null;
  return <AbsoluteFill style={{backgroundColor: color, opacity: o, pointerEvents: 'none'}} />;
};

// Wind streaks blowing from the screen toward J1 (shot 6).
export const Wind: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'screen'}}>
      {Array.from({length: 26}, (_, i) => {
        const y = random(`wy${i}`) * 1920;
        const speed = 60 + random(`ws${i}`) * 80;
        const len = 160 + random(`wl${i}`) * 260;
        const x = ((random(`wx${i}`) * 1600 + f * speed) % 1700) - 400;
        const o = 0.15 + random(`wo${i}`) * 0.35;
        return (
          <div key={i} style={{position: 'absolute', left: 1080 - x, top: y, width: len, height: 3, borderRadius: 3,
            background: `linear-gradient(90deg, rgba(255,170,90,0), rgba(255,200,140,${o}), rgba(255,170,90,0))`}} />
        );
      })}
    </AbsoluteFill>
  );
};

// Soft vignette + haze to glue the AI clips and the 3D shot together.
export const Grade: React.FC = () => (
  <AbsoluteFill style={{pointerEvents: 'none', background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(6,3,25,0.55) 100%)'}} />
);
