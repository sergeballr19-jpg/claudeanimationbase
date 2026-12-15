import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Bedroom3D} from './Bedroom3D';
import {IconsScene, FramesScene, RoadsScene} from './Scenes2D';
import {Captions} from './Captions';
import {COLORS, FPS, SC, WORDS, f} from './timing';
import {prog, eOut, eInOut} from './ease';

const IRIS = {x: 1005, y: 560};

export const Main: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const vis = (r: readonly [number, number]) => t >= r[0] && t < r[1];
  const iris = prog(t, 6.15, 6.6, eInOut);
  const irisR = iris * 2300;
  const s6In = 1 - prog(t, 25.0, 25.7, eOut);
  const fadeIn = prog(t, 0, 0.2);
  const fadeOut = prog(t, 33.55, 34);
  return (
    <AbsoluteFill style={{background: COLORS.bg}}>
      {vis(SC.s1) && <AbsoluteFill><Bedroom3D mode="night" t0={0} /></AbsoluteFill>}
      {vis(SC.s2) && t < SC.s3[1] && (
        <AbsoluteFill style={{clipPath: iris < 1 ? `circle(${irisR}px at ${IRIS.x}px ${IRIS.y}px)` : undefined}}>
          <IconsScene />
        </AbsoluteFill>
      )}
      {t >= SC.s2[0] && t < SC.s3[1] && !vis(SC.s2) && <IconsScene />}
      {iris > 0 && iris < 1 && (
        <svg width={1920} height={1080} style={{position: 'absolute'}}>
          <circle cx={IRIS.x} cy={IRIS.y} r={irisR} fill="none" stroke={COLORS.phone} strokeWidth={10} opacity={1 - iris} style={{filter: `drop-shadow(0 0 18px ${COLORS.phone})`}} />
        </svg>
      )}
      {vis(SC.s4) && <FramesScene />}
      {vis(SC.s6) && <AbsoluteFill><Bedroom3D mode="dawn" t0={0} /></AbsoluteFill>}
      {vis(SC.s5) && <AbsoluteFill style={{opacity: t > 25.0 ? s6In : 1}}><RoadsScene /></AbsoluteFill>}
      <Captions />
      <AbsoluteFill style={{background: COLORS.bg, opacity: Math.max(1 - fadeIn, fadeOut) * (t < 1 ? 0.85 : 1), pointerEvents: 'none'}} />
      <Audio src={staticFile('voice.wav')} />
    </AbsoluteFill>
  );
};
