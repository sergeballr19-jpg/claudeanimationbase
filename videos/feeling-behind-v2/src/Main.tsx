import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Bedroom3D} from './Bedroom3D';
import {IconScenes} from './Icons';
import {Captions} from './Captions';
import {COLORS, FPS, SC, TOTAL_S, WORDS, f} from './timing';
import {prog, eInOut} from './ease';

const Sfx: React.FC<{at: number; src: string; vol: number; rate?: number; skip?: number; len?: number}> = ({at, src, vol, rate = 1, skip = 0, len = 3}) => (
  <Sequence from={Math.max(0, f(at))} durationInFrames={f(len)} layout="none">
    <Audio src={staticFile('sfx/' + src)} volume={vol} playbackRate={rate} startFrom={f(skip)} />
  </Sequence>
);
const ws = (i: number) => WORDS[i].s;

export const Main: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const out1 = prog(t, 6.55, 7.0, eInOut);
  const in6 = prog(t, SC.s6[0] - 0.2, SC.s6[0] + 0.5, eInOut);
  const fadeIn = prog(t, 0, 0.25);
  const fadeOut = prog(t, TOTAL_S - 0.6, TOTAL_S - 0.05);
  return (
    <AbsoluteFill style={{background: COLORS.bg}}>
      {t < SC.s1[1] && <AbsoluteFill style={{opacity: 1 - out1, transform: `scale(${1 + out1 * 0.06})`}}><Bedroom3D mode="night" t0={0} /></AbsoluteFill>}
      {t >= SC.car[0] && t < SC.s6[0] + 0.6 && <AbsoluteFill style={{opacity: t > SC.s6[0] - 0.2 ? 1 - in6 : 1}}><IconScenes /></AbsoluteFill>}
      {t >= SC.s6[0] - 0.2 && <AbsoluteFill style={{opacity: in6}}><Bedroom3D mode="dawn" t0={0} /></AbsoluteFill>}
      <Captions />
      <AbsoluteFill style={{background: '#000', opacity: Math.max(1 - fadeIn, fadeOut), pointerEvents: 'none'}} />
      <Audio src={staticFile('voice.wav')} />
      <Sfx at={0.02} src="buzz.mp3" vol={0.5} skip={0.42} len={1.2} />
      <Sfx at={SC.car[0] - 0.45} src="whoosh.mp3" vol={0.45} rate={1.1} />
      <Sfx at={ws(26) - 0.45} src="whoosh.mp3" vol={0.35} rate={1.2} />
      <Sfx at={SC.compare[0] - 0.5} src="whoosh.mp3" vol={0.38} rate={0.85} />
      <Sfx at={SC.cried[0] - 0.5} src="whoosh.mp3" vol={0.28} rate={0.7} />
      <Sfx at={ws(51) - 0.2} src="paper.mp3" vol={0.85} len={1.5} />
      <Sfx at={SC.road[0] - 0.4} src="whoosh.mp3" vol={0.3} rate={1.0} />
      <Sfx at={28.4 - 1.11} src="step.mp3" vol={0.9} len={2} />
    </AbsoluteFill>
  );
};
