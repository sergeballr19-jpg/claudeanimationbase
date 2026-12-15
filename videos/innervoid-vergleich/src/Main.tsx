import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {SHOTS, shotAt, shotEnd, Tr} from './Shots';
import {Captions} from './Captions';
import {FPS, TOTAL, wt, segS, prog, eo, eio, lerp, clamp} from './anim';

const TRD: Record<Tr, number> = {cut: 0, pop: 0.3, whip: 0.3, whipL: 0.3, zoom: 0.4, fade: 0.45};

const ShotView: React.FC<{i: number; t: number; style?: React.CSSProperties}> = ({i, t, style}) => {
  const sh = SHOTS[i];
  const d = shotEnd(i) - sh.s;
  const k = eio(clamp((t - sh.s) / d));
  const [s0, x0, y0, s1, x1, y1] = sh.cam;
  const sc = lerp(s0, s1, k), x = lerp(x0, x1, k), y = lerp(y0, y1, k);
  return (
    <AbsoluteFill style={{overflow: 'hidden', ...style}}>
      <AbsoluteFill style={{transform: `translate(${x}px, ${y}px) scale(${sc})`, transformOrigin: '960px 540px'}}>
        {sh.r(t, t - sh.s)}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const SFX: [string, number, number, number][] = [
  // name, time of hit, onset in file, volume
  ['buzz', 0.05, 0.456, 0.55],
  ['shrink', segS(1) + 0.75, 0.05, 0.5],
  ['whoosh', segS(2), 0.449, 0.35],
  ['sparkle', segS(3), 0.0, 0.6],
  ['whoosh', segS(4), 0.449, 0.3],
  ['whoosh', segS(5), 0.449, 0.3],
  ['paper', wt(6, 'hinter'), 0.206, 0.55],
  ['pop', wt(7, 'geweint'), 0.175, 0.5],
  ['pop', wt(8, 'geklappt'), 0.175, 0.5],
  ['lever', wt(10, 'automatisch'), 0.085, 0.5],
  ['paper', segS(11) + 0.05, 0.206, 0.5],
  ['whoosh', wt(12, 'heute'), 0.449, 0.35],
  ['pop', segS(18), 0.175, 0.45],
  ['pop', wt(20, 'dreißig') - 0.1, 0.175, 0.45],
  ['paper', wt(21, 'drei'), 0.206, 0.4],
  ['pop', segS(22), 0.175, 0.45],
  ['pop', segS(24), 0.175, 0.45],
  ['sparkle', wt(25, 'schritt') + 0.3, 0.0, 0.4],
  ['shrink', segS(28), 0.05, 0.35],
  ['lamp', segS(31) + 0.95, 0.48, 0.6],
];

export const Main: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const i = shotAt(t);
  const sh = SHOTS[i];
  const lt = t - sh.s;
  const td = TRD[sh.tr];
  const inTr = i > 0 && td > 0 && lt < td;
  const p = inTr ? lt / td : 1;
  let cur: React.CSSProperties = {};
  let prev: React.CSSProperties | null = null;
  if (inTr) {
    if (sh.tr === 'whip' || sh.tr === 'whipL') {
      const dir = sh.tr === 'whip' ? 1 : -1;
      const e = eio(p);
      const blur = Math.sin(p * Math.PI) * 14;
      cur = {transform: `translateX(${dir * 1920 * (1 - e)}px)`, filter: `blur(${blur}px)`};
      prev = {transform: `translateX(${-dir * 1920 * e}px)`, filter: `blur(${blur}px)`};
    } else if (sh.tr === 'pop') {
      cur = {transform: `scale(${1.12 - 0.12 * eo(p)})`, opacity: clamp(p * 4)};
      prev = {};
    } else if (sh.tr === 'zoom') {
      cur = {transform: `scale(${0.75 + 0.25 * eo(p)})`, opacity: eo(p), borderRadius: 40 * (1 - p)};
      prev = {transform: `scale(${1 + 0.3 * p})`, opacity: 1 - p};
    } else if (sh.tr === 'fade') {
      cur = {opacity: eio(p)};
      prev = {};
    }
  }
  // global fade from black at start, to black at end
  const fadeIn = prog(t, 0, 0.12);
  const fadeOut = 1 - prog(t, TOTAL - 0.9, TOTAL - 0.05);
  return (
    <AbsoluteFill style={{background: '#100C20'}}>
      {prev && <ShotView i={i - 1} t={t} style={prev} />}
      <ShotView i={i} t={t} style={cur} />
      <Captions t={t} pos={sh.cap} />
      <AbsoluteFill style={{background: '#000', opacity: 1 - Math.min(fadeIn, fadeOut), pointerEvents: 'none'}} />
      <Audio src={staticFile('voice.wav')} />
      <Audio src={staticFile('music.mp3')} volume={(fr) => 0.13 * Math.min(1, fr / 60) * (1 - clamp((fr / FPS - (TOTAL - 2.5)) / 2.4))} />
      {SFX.map(([n, at, on, v], k) => {
        const from = Math.round((at - on) * FPS);
        const trim = from < 0 ? -from : 0;
        return (
          <Sequence key={k} from={Math.max(0, from)} durationInFrames={Math.round(3 * FPS)}>
            <Audio src={staticFile(`sfx/${n}.mp3`)} volume={v} startFrom={trim} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
