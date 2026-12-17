import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { C, ensureFonts, FONT } from "./theme";
import { EIN, EOUT, hash, LeadCtx, tw } from "./anim";
import { S1, S2, S3, S4, S5, TOTAL, VO_START } from "./timing";
import { Scene1 } from "./scenes/Scene1";
import { Scene2 } from "./scenes/Scene2";
import { Scene3 } from "./scenes/Scene3";
import { Scene4 } from "./scenes/Scene4";
import { Scene5 } from "./scenes/Scene5";
import { Subtitles } from "./Subtitles";
import { Streaks } from "./fx";

ensureFonts();

/** overall sound-effect level (0.5 ≈ −6 dB), kept well under the voice */
const SFX_GAIN = 0.5;

/** [global frame, sfx name, volume] — sound effects only, no music */
const SFX: [number, string, number][] = [
  // scene 1
  [0, "whoosh_fast", 0.45], [6, "pop", 0.5], [38, "magic", 0.5], [60, "poof", 0.75], [62, "pop_hi", 0.45],
  [66, "bubble", 0.3], [69, "pop_hi", 0.4], [72, "boing", 0.35], [75, "pop_hi", 0.4], [81, "pop_hi", 0.4], [84, "whoosh", 0.65],
  // scene 2
  [94, "step", 0.45], [102, "step", 0.45], [110, "step", 0.45], [126, "thud", 0.75], [128, "ticks", 0.4], [142, "beep", 0.45],
  [148, "swoosh_low", 0.3], [156, "flip", 0.8], [164, "pop", 0.35], [178, "swoosh_low", 0.3], [186, "whoosh", 0.45],
  [200, "glitch", 0.45], [206, "delete", 0.55], [208, "crumple", 0.45], [209, "pop", 0.4], [212, "boing", 0.45], [216, "pop_hi", 0.35],
  [229, "glitch", 0.3], [232, "riser", 0.5],
  // scene 3
  [244, "whoosh_fast", 0.65], [255, "impact", 0.95], [272, "shine", 0.5], [300, "beep", 0.4], [312, "pop", 0.5], [313, "ping", 0.25],
  [326, "pop", 0.5], [344, "whoosh_fast", 0.35], [346, "pop", 0.45], [376, "whoosh", 0.65],
  // scene 4
  [390, "swoosh_low", 0.4], [408, "pop", 0.45], [410, "ping", 0.4], [420, "ping", 0.35], [430, "ping", 0.3], [442, "connect", 0.65],
  [448, "whoosh", 0.65], [470, "blip_hi", 0.4], [476, "ticks", 0.35], [494, "blip", 0.4], [500, "blip", 0.4], [506, "blip", 0.4],
  [512, "blip", 0.4], [520, "draw", 0.55], [540, "swoosh_low", 0.28], [556, "pop", 0.42], [563, "pop", 0.42], [570, "pop", 0.42],
  [596, "shine", 0.4], [606, "whoosh", 0.55],
  // scene 5
  [632, "whoosh", 0.55], [644, "shine", 0.35], [674, "pop", 0.5], [682, "whoosh_fast", 0.4], [686, "ticks", 0.45],
  [710, "chaching", 0.85], [710, "popper", 0.55], [736, "pop", 0.5], [768, "pop", 0.5], [780, "click", 0.45], [780, "splash", 0.3], [792, "pop_hi", 0.3],
];

const Lead: React.FC<{ from: number; lead: number; dur: number; children: React.ReactNode; name: string }> = ({ from, lead, dur, children, name }) => (
  <Sequence from={from - lead} durationInFrames={dur + lead} name={name}>
    <LeadCtx.Provider value={lead}>{children}</LeadCtx.Provider>
  </Sequence>
);

/** B1: whip-pan between scene 1 and 2 */
const Whip: React.FC<{ children: React.ReactNode; side: "out" | "in"; at: number }> = ({ children, side, at }) => {
  const f = useCurrentFrame();
  const x = side === "out" ? tw(f, at - 6, at + 3, 0, -1300, EIN) : tw(f, at - 6, at + 6, 1300, 0, EOUT);
  const blur = Math.min(18, Math.abs(side === "out" ? tw(f, at - 6, at + 3, 0, 1, EIN) * (f < at + 3 ? 18 : 0) : (1 - tw(f, at - 6, at + 6, 0, 1, EOUT)) * 18));
  return <AbsoluteFill style={{ transform: `translateX(${x}px)`, filter: blur > 0.5 ? `blur(${blur}px)` : undefined }}>{children}</AbsoluteFill>;
};

/** B2: digital glitch out of scene 2 */
const GlitchOut: React.FC<{ children: React.ReactNode; at: number }> = ({ children, at }) => {
  const f = useCurrentFrame();
  const g = f >= at - 10 && f < at;
  const k = Math.floor(f / 2);
  const dx = g ? (hash(k) - 0.5) * 60 : 0;
  const black = tw(f, at - 4, at, 0, 1);
  return (
    <AbsoluteFill style={{ transform: `translateX(${dx}px)` }}>
      {children}
      {g && (
        <AbsoluteFill>
          {Array.from({ length: 7 }).map((_, i) => (
            <div
              key={i}
              style={{
                position: "absolute",
                left: (hash(k * 7 + i) - 0.5) * 200,
                top: hash(k * 13 + i) * 1920,
                width: 1300,
                height: 20 + hash(k * 3 + i) * 120,
                background: i % 3 === 0 ? C.blue : i % 3 === 1 ? C.navy : "rgba(255,255,255,0.7)",
                mixBlendMode: i % 3 === 2 ? "screen" : "normal",
                opacity: 0.85,
              }}
            />
          ))}
        </AbsoluteFill>
      )}
      <AbsoluteFill style={{ background: "#05070F", opacity: black }} />
    </AbsoluteFill>
  );
};

const Werbung: React.FC = () => (
  <div
    style={{
      position: "absolute", left: 36, top: 176, padding: "6px 16px", borderRadius: 10, background: "rgba(11,21,51,0.72)",
      color: "#fff", fontFamily: FONT, fontWeight: 700, fontSize: 24, letterSpacing: 1,
    }}
  >
    Werbung
  </div>
);

export const HimalyAd: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: C.navy }}>
      <Sequence from={S1} durationInFrames={S2 + 4} name="Scene 1 · Goldfisch">
        <Whip side="out" at={S2}>
          <Scene1 />
        </Whip>
      </Sequence>
      <Lead from={S2} lead={6} dur={S3 - S2} name="Scene 2 · Alte Waage">
        <GlitchOut at={S3 - S2 + 6}>
          <Whip side="in" at={6}>
            <Scene2 />
          </Whip>
        </GlitchOut>
      </Lead>
      <Sequence from={S3} durationInFrames={S4 - S3} name="Scene 3 · Himaly Reveal">
        <Scene3 />
      </Sequence>
      <Sequence from={S4} durationInFrames={S5 - S4} name="Scene 4 · Bluetooth + App">
        <Scene4 />
        <AbsoluteFill style={{ background: "#05070F", opacity: tw(f, S4, S4 + 7, 1, 0) }} />
      </Sequence>
      <Sequence from={S5} durationInFrames={TOTAL - S5} name="Scene 5 · Preis + CTA">
        <Scene5 />
      </Sequence>

      {/* whip streaks over the first cut */}
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        <svg width={1080} height={1920}>
          <Streaks f={f} opacity={tw(f, S2 - 7, S2 - 3, 0, 1) * tw(f, S2 + 2, S2 + 8, 1, 0)} dir={-1} />
        </svg>
      </AbsoluteFill>

      <Werbung />
      <Subtitles />

      {/* voice-over */}
      {VO_START.map((s, i) => (
        <Sequence key={i} from={Math.round(s * 30)} name={`VO ${i + 1}`}>
          <Audio src={staticFile(`vo/vo${i + 1}_loud.wav`)} volume={1} />
        </Sequence>
      ))}
      {/* sound effects */}
      {SFX.map(([at, name, vol], i) => (
        <Sequence key={`s${i}`} from={at} durationInFrames={75} name={`sfx ${name}`}>
          <Audio src={staticFile(`sfx/${name}.wav`)} volume={vol * SFX_GAIN} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
