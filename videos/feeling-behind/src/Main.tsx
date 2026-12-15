import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Bedroom3D} from './Bedroom3D';
import {IconsScene, FramesScene, RoadsScene} from './Scenes2D';
import {Captions} from './Captions';
import {COLORS, FPS, SC, WORDS, f} from './timing';

const Sfx: React.FC<{at: number; src: string; vol: number; rate?: number; skip?: number; len?: number}> = ({at, src, vol, rate = 1, skip = 0, len = 3}) => (
  <Sequence from={Math.max(0, f(at))} durationInFrames={f(len)} layout="none">
    <Audio src={staticFile('sfx/' + src)} volume={vol} playbackRate={rate} startFrom={f(skip)} />
  </Sequence>
);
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
      <Sfx at={0.02} src="buzz.mp3" vol={0.55} skip={0.42} len={1.2} />
      <Sfx at={WORDS[19].s + 0.08 - 0.55 - 0.4} src="whoosh.mp3" vol={0.45} />
      <Sfx at={WORDS[22].s + 0.08 - 0.55 - 0.45} src="whoosh.mp3" vol={0.38} rate={0.9} />
      <Sfx at={WORDS[25].s + 0.08 - 0.55 - 0.38} src="whoosh.mp3" vol={0.42} rate={1.12} />
      <Sfx at={15.7 - 0.5} src="whoosh.mp3" vol={0.4} rate={0.8} />
      <Sfx at={WORDS[51].s - 0.05 - 0.2} src="paper.mp3" vol={0.85} len={1.3} />
      <Sfx at={21.4 - 0.38} src="whoosh.mp3" vol={0.3} rate={1.2} />
      <Sfx at={24.55 - 0.6} src="whoosh.mp3" vol={0.28} rate={0.7} />
      <Sfx at={28.25 - 1.11} src="step.mp3" vol={0.9} len={2} />
    </AbsoluteFill>
  );
};
