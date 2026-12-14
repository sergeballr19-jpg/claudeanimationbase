import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';

// Ad disclosure, visible for the whole video.
export const Anzeige: React.FC = () => (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    <div style={{position: 'absolute', left: 40, top: 120, padding: '8px 18px', borderRadius: 10, background: 'rgba(0,0,0,0.55)',
      border: '2px solid rgba(255,255,255,0.75)', color: 'white', fontFamily: 'Inter', fontWeight: 700, fontSize: 34, letterSpacing: 0.5}}>
      Anzeige
    </div>
  </AbsoluteFill>
);

// End-card CTA: pill text + bouncing arrow pointing down (shot 7).
export const CTA: React.FC<{start: number}> = ({start}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const sp = spring({frame: f - start, fps, config: {damping: 11, stiffness: 170}});
  if (f < start) return null;
  const bob = Math.sin((f - start) / 4.2) * 16;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div style={{position: 'absolute', left: 470, top: 1505, transform: `translate(-50%, -50%) scale(${sp})`,
        padding: '20px 40px', borderRadius: 60, background: 'linear-gradient(90deg, #7C4DFF, #00B8D4)',
        boxShadow: '0 0 40px rgba(124,77,255,0.8)', color: 'white', fontFamily: 'Inter Display', fontWeight: 900, fontSize: 54, whiteSpace: 'nowrap'}}>
        Preis im Shop checken
      </div>
      <svg style={{position: 'absolute', left: 470 - 55, top: 1585 + bob, opacity: interpolate(sp, [0, 1], [0, 1])}} width="110" height="120" viewBox="0 0 110 120">
        <defs>
          <linearGradient id="ag" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#B47CFF" />
            <stop offset="1" stopColor="#00E5FF" />
          </linearGradient>
        </defs>
        <path d="M40 0 H70 V62 H100 L55 115 L10 62 H40 Z" fill="url(#ag)" stroke="white" strokeWidth="5" strokeLinejoin="round" />
      </svg>
    </AbsoluteFill>
  );
};
