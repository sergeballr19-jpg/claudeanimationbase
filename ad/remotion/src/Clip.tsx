import React from 'react';
import {AbsoluteFill, OffthreadVideo, interpolate, staticFile, useCurrentFrame, Easing} from 'remotion';
import {FPS} from './timeline';

// One AI clip, trimmed, with an extra procedural camera move on top so no
// shot is ever static: push-in, drift and optional impact shakes.
export const Clip: React.FC<{
  src: string;
  inSec: number;
  dur: number;
  zoom?: [number, number];
  drift?: [number, number]; // px x over shot
  driftY?: [number, number];
  shakes?: {at: number; amp: number}[]; // local frames
  whipIn?: boolean;
  whipOut?: boolean;
  rate?: number;
}> = ({src, inSec, dur, zoom = [1.04, 1.12], drift = [0, 0], driftY = [0, 0], shakes = [], whipIn, whipOut, rate = 1}) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [0, dur], [0, 1], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const z = zoom[0] + (zoom[1] - zoom[0]) * p;
  let x = drift[0] + (drift[1] - drift[0]) * p;
  let y = driftY[0] + (driftY[1] - driftY[0]) * p;
  for (const sh of shakes) {
    const d = f - sh.at;
    if (d >= 0 && d < 10) {
      const k = sh.amp * Math.exp(-d / 3);
      x += Math.sin(d * 2.7) * k;
      y += Math.cos(d * 3.3) * k;
    }
  }
  let blur = 0;
  if (whipIn) {
    const w = interpolate(f, [0, 5], [1, 0], {extrapolateRight: 'clamp', easing: Easing.out(Easing.quad)});
    x += -420 * w;
    blur = Math.max(blur, 28 * w);
  }
  if (whipOut) {
    const w = interpolate(f, [dur - 4, dur], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.in(Easing.quad)});
    x += 420 * w;
    blur = Math.max(blur, 28 * w);
  }
  return (
    <AbsoluteFill style={{overflow: 'hidden', backgroundColor: '#07051a'}}>
      <OffthreadVideo
        src={staticFile(src)}
        startFrom={Math.round(inSec * FPS)}
        playbackRate={rate}
        muted
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          transform: `translate(${x}px, ${y}px) scale(${z})`,
          filter: blur ? `blur(${blur}px)` : undefined,
        }}
      />
    </AbsoluteFill>
  );
};
