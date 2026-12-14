import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile} from 'remotion';
import {BADGES, FPS, LINES, SFX, SHOTS, s} from './timeline';
import {Clip} from './Clip';
import {Flash, Grade, LagGlitch, Wind} from './Effects';
import {MonitorReveal} from './MonitorReveal';
import {Captions} from './Captions';
import {Anzeige, CTA} from './Overlays';

const len = (sh: {from: number; to: number}) => sh.to - sh.from;

export const Spot: React.FC = () => {
  const {s1, s2, s3, s4, s5, s6, s7} = SHOTS;
  return (
    <AbsoluteFill style={{backgroundColor: '#05030f'}}>
      {/* 1 HOOK: XCU J1, old monitor stutters, fist on desk */}
      <Sequence from={s1.from} durationInFrames={len(s1)}>
        <Clip src={s1.src} inSec={s1.in} dur={len(s1)} zoom={[1.18, 1.34]} drift={[0, -30]} driftY={[0, 40]} shakes={[{at: 34, amp: 26}]} whipOut />
        <LagGlitch src={s1.src} inSec={s1.in} beats={[[0, 6], [10, 13], [27, 33]]} />
      </Sequence>
      {/* 2 Whip-pan: J2 leans in */}
      <Sequence from={s2.from} durationInFrames={len(s2)}>
        <Clip src={s2.src} inSec={s2.in} dur={len(s2)} zoom={[1.05, 1.16]} drift={[0, -40]} whipIn />
      </Sequence>
      {/* 3 J1 drama push-in */}
      <Sequence from={s3.from} durationInFrames={len(s3)}>
        <Clip src={s3.src} inSec={s3.in} dur={len(s3)} zoom={[1.0, 1.28]} driftY={[0, 60]} shakes={[{at: 30, amp: 10}]} />
      </Sequence>
      {/* 4 J2 pulls the blanket */}
      <Sequence from={s4.from} durationInFrames={len(s4)}>
        <Clip src={s4.src} inSec={s4.in} dur={len(s4)} zoom={[1.06, 1.2]} drift={[30, -30]} rate={1.25} />
      </Sequence>
      {/* 5 PRODUCT REVEAL (3D) */}
      <Sequence from={s5.from} durationInFrames={len(s5)}>
        <MonitorReveal from={s5.from} dur={len(s5)} />
      </Sequence>
      <Flash at={s5.from} len={9} />
      {/* 6 Jaw drop + wind */}
      <Sequence from={s6.from} durationInFrames={len(s6)}>
        <Clip src={s6.src} inSec={s6.in} dur={len(s6)} zoom={[1.0, 1.22]} shakes={[{at: 2, amp: 14}]} />
        <Wind />
      </Sequence>
      {/* 7 Both at the new monitor, CTA */}
      <Sequence from={s7.from} durationInFrames={len(s7)}>
        <Clip src={s7.src} inSec={s7.in} dur={len(s7)} zoom={[1.0, 1.1]} driftY={[0, -30]} />
      </Sequence>

      <Grade />
      <Captions />
      <CTA start={s7.from + 18} />
      <Anzeige />

      {/* voices */}
      {LINES.map((l) => (
        <Sequence key={l.id} from={s(l.at)}>
          <Audio src={staticFile(`vo_p/${l.id}.wav`)} volume={1} />
        </Sequence>
      ))}
      {/* sfx */}
      {SFX.map((x, i) => (
        <Sequence key={i} from={s(x.at)} durationInFrames={x.len ? s(x.len) : undefined}>
          <Audio src={staticFile(x.f)} startFrom={x.in ? s(x.in) : 0} volume={(fr) => (x.len ? Math.min(1, (s(x.len) - fr) / 8) * x.v : x.v)} />
        </Sequence>
      ))}
      {BADGES.map((b, i) => (
        <Sequence key={`pop${i}`} from={Math.round(b.at * FPS)}>
          <Audio src={staticFile('sfx/pop.mp3')} volume={0.9} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
