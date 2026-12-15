import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {continueRender, delayRender} from 'remotion';
import script from './script.json';
import {lerpPose, Person, POSES, Pose, Pt, VB} from './Person';

const fontFamily = 'NunitoLocal';
if (typeof document !== 'undefined') {
  const h = delayRender('fonts');
  Promise.all(
    ['700', '800', '900'].map((w) =>
      new FontFace(fontFamily, `url(${staticFile(`nunito-${w}.ttf`)})`, {weight: w}).load().then((ff) => document.fonts.add(ff)),
    ),
  ).then(() => continueRender(h));
}

export const FPS = 30;
export const TOTAL_SEC = 38;
const ACCENT = '#5CF2FF'; // karaoke colour for this video: cyan
const W = 1080;

type Word = {t: string; s: number; e: number};
type Sentence = {words: Word[]; keyword: string; kwAt: number};
const S = script as Sentence[];

// keyword timing tweaks: the hook keyword lands immediately
const KW_AT = S.map((s, i) => (i === 0 ? 0.12 : i === 6 ? 22.48 : s.kwAt));
const SCENE_START = S.map((s, i) => (i === 0 ? 0 : s.words[0].s - 0.2));
const SCENE_END = S.map((_, i) => (i < S.length - 1 ? SCENE_START[i + 1] : TOTAL_SEC));

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ease = Easing.bezier(0.33, 0, 0.2, 1);
const hash = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/* ---------------- background ---------------- */
const Background: React.FC<{warm: number}> = ({warm}) => {
  const f = useCurrentFrame();
  const stars = Array.from({length: 120}, (_, i) => i);
  const dust = Array.from({length: 22}, (_, i) => i);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: 'linear-gradient(180deg,#0E0A24 0%,#1A1240 45%,#120C2E 100%)'}} />
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at ${30 + Math.sin(f / 90) * 6}% ${28 + Math.cos(f / 110) * 4}%, rgba(120,70,200,0.45), transparent 45%),
          radial-gradient(circle at ${75 + Math.cos(f / 100) * 5}% 70%, rgba(40,140,170,0.28), transparent 42%),
          radial-gradient(circle at 50% 95%, rgba(170,60,140,0.25), transparent 40%)`,
        }}
      />
      <AbsoluteFill
        style={{
          opacity: warm,
          background: 'radial-gradient(circle at 50% 45%, rgba(255,170,110,0.38), transparent 60%)',
        }}
      />
      <svg width={W} height={1920} style={{position: 'absolute'}}>
        {stars.map((i) => {
          const x = hash(i) * W;
          const y = hash(i + 500) * 1920;
          const r = 1 + hash(i + 900) * 2.4;
          const tw = 0.35 + 0.65 * Math.abs(Math.sin(f / (18 + hash(i + 77) * 30) + i));
          return <circle key={i} cx={x} cy={y} r={r} fill="#E9E2FF" opacity={tw} />;
        })}
        {dust.map((i) => {
          const x = (hash(i + 40) * W + f * (0.3 + hash(i) * 0.5)) % W;
          const y = (hash(i + 60) * 1920 - f * (0.4 + hash(i + 3) * 0.6) + 1920 * 4) % 1920;
          return <circle key={'d' + i} cx={x} cy={y} r={7 + hash(i + 8) * 7} fill="#FFD9A0" opacity={0.12} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

/* place a Person so that its chest point lands at (cx, cy) with given width */
const Place: React.FC<{cx: number; cy: number; w: number; style?: React.CSSProperties; children: React.ReactNode}> = ({
  cx,
  cy,
  w,
  style,
  children,
}) => {
  const h = (w * VB.h) / VB.w;
  return (
    <div style={{position: 'absolute', left: cx - w / 2, top: cy - h / 2, width: w, height: h, ...style}}>{children}</div>
  );
};

const Island: React.FC<{cx: number; cy: number; w: number}> = ({cx, cy, w}) => (
  <svg style={{position: 'absolute', left: cx - w / 2, top: cy - w * 0.12, overflow: 'visible'}} width={w} height={w * 0.4}>
    <path d={`M 0 ${w * 0.08} Q ${w / 2} ${w * 0.42} ${w} ${w * 0.08} Z`} fill="#3A2A78" />
    <ellipse cx={w / 2} cy={w * 0.08} rx={w / 2} ry={w * 0.08} fill="#5B44A8" />
    <ellipse cx={w / 2} cy={w * 0.08} rx={w / 2} ry={w * 0.08} fill="none" stroke="#FF9E8A" strokeOpacity={0.5} strokeWidth={3} />
  </svg>
);

/* ---------------- scenes ---------------- */
const t2f = (t: number) => t * FPS;

// 0: hook — looking at own hands, body outline drifting out of sync
const SceneHook: React.FC<{f: number}> = ({f}) => {
  const lift = interpolate(f, [0, 14], [0, 1], {...clamp, easing: ease});
  const pose = lerpPose(POSES.down, POSES.handsUp, lift);
  const look: Pt = [0, 12];
  const drift = Math.sin(f / 9) * 14;
  const q = Array.from({length: 3}, (_, i) => i);
  const scale = interpolate(f, [0, 150], [1, 1.07]);
  return (
    <AbsoluteFill style={{transform: `scale(${scale})`}}>
      <Place cx={540 + drift} cy={770 - 6} w={1000} style={{opacity: 0.32, filter: 'blur(2px) hue-rotate(60deg)'}}>
        <Person frame={f + 4} pose={pose} eyes="wide" mouth="o" look={look} />
      </Place>
      <Place cx={540} cy={770} w={1000}>
        <Person frame={f} pose={pose} eyes="wide" mouth="o" look={look} brows="raised" />
      </Place>
      {q.map((i) => {
        const appear = spring({frame: f - 30 - i * 12, fps: FPS, config: {damping: 10}});
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: [250, 790, 830][i],
              top: [520, 480, 680][i] + Math.sin(f / 12 + i) * 10,
              fontFamily,
              fontWeight: 900,
              fontSize: [90, 110, 70][i],
              color: '#C9B8FF',
              transform: `scale(${appear}) rotate(${(i - 1) * 12}deg)`,
              opacity: 0.9,
            }}
          >
            ?
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// 1: remote controlled — marionette strings to the hands
const SceneRemote: React.FC<{f: number}> = ({f}) => {
  const a = Math.sin(f / 10);
  const b = Math.sin(f / 10 + Math.PI);
  const pose: Pose = {
    l: [[130, 300], [80, 380 + a * 30], [55, 300 + a * 55]],
    r: [[270, 300], [320, 380 + b * 30], [345, 300 + b * 55]],
  };
  const tilt = a * 10;
  const barY = -50;
  const lEnd: Pt = [200 - 190 * Math.cos((tilt * Math.PI) / 180), barY - 190 * Math.sin((tilt * Math.PI) / 180)];
  const rEnd: Pt = [200 + 190 * Math.cos((tilt * Math.PI) / 180), barY + 190 * Math.sin((tilt * Math.PI) / 180)];
  const strings = (
    <g>
      <line x1={lEnd[0]} y1={lEnd[1]} x2={pose.l[2][0]} y2={pose.l[2][1]} stroke="#EDE3FF" strokeWidth={3} opacity={0.85} />
      <line x1={rEnd[0]} y1={rEnd[1]} x2={pose.r[2][0]} y2={pose.r[2][1]} stroke="#EDE3FF" strokeWidth={3} opacity={0.85} />
      <line x1={200} y1={barY} x2={200} y2={70} stroke="#EDE3FF" strokeWidth={3} opacity={0.6} />
      <g transform={`rotate(${tilt} 200 ${barY})`}>
        <rect x={0} y={barY - 14} width={400} height={28} rx={14} fill="#C98B5A" />
        <rect x={186} y={barY - 70} width={28} height={140} rx={14} fill="#B07445" />
      </g>
    </g>
  );
  return (
    <AbsoluteFill>
      <Place cx={540} cy={820} w={880}>
        <Person frame={f} pose={pose} eyes="blank" mouth="flat" look={[0, 0]}>
          {strings}
        </Person>
      </Place>
    </AbsoluteFill>
  );
};

// 2: watching yourself from outside
const SceneOutside: React.FC<{f: number}> = ({f}) => {
  const rise = interpolate(f, [4, 40], [0, 1], {...clamp, easing: ease});
  const bob = Math.sin(f / 16) * 14;
  const dash = -f * 2;
  return (
    <AbsoluteFill>
      <Island cx={360} cy={1200} w={520} />
      <Place cx={360} cy={840} w={640}>
        <Person frame={f} pose={POSES.down} eyes="blank" mouth="flat" />
      </Place>
      <div style={{position: 'absolute', inset: 0, opacity: rise}}>
        <svg width={W} height={1920} style={{position: 'absolute'}}>
          <line
            x1={680}
            y1={520 + bob + (1 - rise) * 120}
            x2={420}
            y2={700}
            stroke="#BFEFFF"
            strokeWidth={5}
            strokeDasharray="4 16"
            strokeDashoffset={dash}
            strokeLinecap="round"
          />
        </svg>
        <Place
          cx={760}
          cy={700 + bob + (1 - rise) * 120}
          w={760}
          style={{opacity: 0.55, filter: 'drop-shadow(0 0 22px #9FE9FF) saturate(0.4) brightness(1.4)'}}
        >
          <Person frame={f + 20} pose={POSES.down} eyes="neutral" look={[-10, 10]} mouth="small" blinkSeed={2} />
        </Place>
      </div>
    </AbsoluteFill>
  );
};

// 3: becoming glassy — the name of it
const SceneName: React.FC<{f: number}> = ({f}) => {
  const fade = interpolate(f, [10, 55], [1, 0.42], clamp);
  const parts = Array.from({length: 26}, (_, i) => i);
  return (
    <AbsoluteFill>
      <Place
        cx={540}
        cy={770}
        w={1000}
        style={{opacity: fade, filter: `drop-shadow(0 0 ${interpolate(f, [10, 55], [0, 30], clamp)}px #B9A6FF)`}}
      >
        <Person frame={f} pose={POSES.down} eyes="blank" mouth="flat" />
      </Place>
      <svg width={W} height={1920} style={{position: 'absolute'}}>
        {parts.map((i) => {
          const start = 10 + hash(i) * 40;
          const p = interpolate(f, [start, start + 45], [0, 1], clamp);
          const x = 330 + hash(i + 3) * 420 + Math.sin(f / 10 + i) * 10;
          const y = 560 + hash(i + 9) * 560 - p * 380;
          return <circle key={i} cx={x} cy={y} r={5 + hash(i + 1) * 8} fill="#D9CCFF" opacity={p > 0 ? (1 - p) * 0.9 : 0} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

// 4: stress turns the feelings down
const SceneStress: React.FC<{f: number; t0: number}> = ({f, t0}) => {
  const shake = Math.sin(f * 1.7) * interpolate(f, [8, 20, 60], [0, 6, 2], clamp);
  const labels = ['GEFÜHLE', 'NÄHE', 'KÖRPER'];
  const pop = spring({frame: f, fps: FPS, config: {damping: 14}});
  return (
    <AbsoluteFill>
      {/* stress icons */}
      {[0, 1, 2].map((i) => {
        const ap = spring({frame: f - 6 - i * 5, fps: FPS, config: {damping: 9}});
        const x = [170, 820, 860][i];
        const y = [560, 520, 1230][i];
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x + shake * (i % 2 ? -1 : 1),
              top: y + Math.sin(f / 9 + i) * 8,
              transform: `scale(${ap}) rotate(${(i - 1) * 14}deg)`,
              fontSize: 96,
            }}
          >
            <svg width={120} height={120} viewBox="0 0 120 120">
              {i === 1 ? (
                <g>
                  <circle cx={60} cy={60} r={48} fill="#FFF4E0" stroke="#FFB74A" strokeWidth={8} />
                  <line x1={60} y1={60} x2={60} y2={28} stroke="#2A1D3F" strokeWidth={7} strokeLinecap="round" transform={`rotate(${f * 12} 60 60)`} />
                  <line x1={60} y1={60} x2={82} y2={60} stroke="#2A1D3F" strokeWidth={7} strokeLinecap="round" />
                </g>
              ) : i === 0 ? (
                <g>
                  <rect x={22} y={18} width={70} height={86} rx={8} fill="#E6E0F7" transform="rotate(-8 60 60)" />
                  <rect x={30} y={14} width={70} height={86} rx={8} fill="#FFFFFF" />
                  {[34, 50, 66, 82].map((yy) => (
                    <line key={yy} x1={42} y1={yy} x2={88} y2={yy} stroke="#B9B0D8" strokeWidth={6} strokeLinecap="round" />
                  ))}
                </g>
              ) : (
                <path d="M 66 6 L 26 66 L 56 66 L 44 114 L 94 46 L 62 46 Z" fill="#FF6B7A" />
              )}
            </svg>
          </div>
        );
      })}
      {/* panel */}
      <div
        style={{
          position: 'absolute',
          left: 150,
          top: 690,
          width: 780,
          height: 520,
          borderRadius: 40,
          background: 'linear-gradient(180deg,#2C2358,#211A45)',
          border: '4px solid rgba(190,170,255,0.35)',
          boxShadow: '0 30px 80px rgba(0,0,0,0.45)',
          transform: `scale(${0.85 + pop * 0.15}) translateX(${shake}px)`,
          opacity: pop,
          fontFamily,
        }}
      >
        <div style={{position: 'absolute', left: 44, top: 30, color: '#B8A9F0', fontWeight: 800, fontSize: 30, letterSpacing: 4}}>
          DEIN GEHIRN
        </div>
        <div style={{position: 'absolute', right: 40, top: 34, display: 'flex', gap: 12}}>
          {[0, 1, 2].map((i) => (
            <div key={i} style={{width: 18, height: 18, borderRadius: 9, background: i === 0 ? '#FF6B7A' : '#5A4C94'}} />
          ))}
        </div>
        {labels.map((l, i) => {
          const down = interpolate(f, [t2f(16.6 - t0) + i * 7, t2f(16.6 - t0) + i * 7 + 26], [0, 1], {
            ...clamp,
            easing: ease,
          });
          const x = 130 + i * 230;
          const knobY = 130 + down * 250;
          return (
            <div key={l}>
              <div style={{position: 'absolute', left: x - 6, top: 120, width: 12, height: 280, borderRadius: 6, background: '#3E3478'}} />
              <div
                style={{
                  position: 'absolute',
                  left: x - 6,
                  top: knobY,
                  width: 12,
                  height: 400 - knobY,
                  borderRadius: 6,
                  background: ACCENT,
                  opacity: 0.55,
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  left: x - 45,
                  top: knobY - 22,
                  width: 90,
                  height: 44,
                  borderRadius: 14,
                  background: '#F1EDFF',
                  boxShadow: '0 6px 14px rgba(0,0,0,0.35)',
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  left: x - 110,
                  width: 220,
                  top: 430,
                  textAlign: 'center',
                  color: '#E7E0FF',
                  fontWeight: 800,
                  fontSize: 32,
                  letterSpacing: 2,
                }}
              >
                {l}
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// 5: protective switch — shield bubble, stress bolts bounce off
const SceneShield: React.FC<{f: number}> = ({f}) => {
  const sh = spring({frame: f - 6, fps: FPS, config: {damping: 11}});
  const R = 360;
  const cx = 540;
  const cy = 820;
  const bolts = [0, 1, 2, 3, 4];
  return (
    <AbsoluteFill>
      <Place cx={540} cy={780} w={900}>
        <Person frame={f} pose={POSES.hug} eyes="closed" mouth="small" />
      </Place>
      <svg width={W} height={1920} style={{position: 'absolute'}}>
        <defs>
          <radialGradient id="bub" cx="50%" cy="50%" r="50%">
            <stop offset="70%" stopColor="#5CF2FF" stopOpacity={0.02} />
            <stop offset="100%" stopColor="#5CF2FF" stopOpacity={0.3} />
          </radialGradient>
        </defs>
        <g transform={`translate(${cx} ${cy}) scale(${sh}) translate(${-cx} ${-cy})`}>
          <circle cx={cx} cy={cy} r={R} fill="url(#bub)" stroke="#9BF6FF" strokeWidth={6} opacity={0.9} />
          <path d={`M ${cx - 260} ${cy - 220} Q ${cx - 120} ${cy - 360} ${cx + 40} ${cy - 360}`} stroke="#FFFFFF" strokeOpacity={0.5} strokeWidth={14} fill="none" strokeLinecap="round" />
        </g>
        {bolts.map((i) => {
          const ang = [0.1, 3.04, 0.55, 2.6, -0.15][i];
          const t0 = 22 + i * 13;
          const p = interpolate(f, [t0, t0 + 14], [0, 1], clamp);
          const back = interpolate(f, [t0 + 14, t0 + 30], [0, 1], clamp);
          const dist = R + 300 - p * 300 + back * 260;
          const x = cx + Math.cos(ang) * dist;
          const y = cy + Math.sin(ang) * dist;
          const ripple = back > 0 && back < 1;
          return (
            <g key={i} opacity={p > 0 ? 1 - back : 0}>
              <path
                d="M 10 -40 L -18 4 L 2 4 L -8 40 L 24 -8 L 4 -8 Z"
                fill="#FF6B7A"
                transform={`translate(${x} ${y}) scale(1.6) rotate(${(ang * 180) / Math.PI + 90})`}
              />
              {ripple && (
                <circle
                  cx={cx + Math.cos(ang) * R}
                  cy={cy + Math.sin(ang) * R}
                  r={20 + back * 60}
                  fill="none"
                  stroke="#9BF6FF"
                  strokeWidth={5}
                  opacity={1 - back}
                />
              )}
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

// 6: about every second person — every other one lights up
const SceneHalf: React.FC<{f: number; t0: number}> = ({f, t0}) => {
  const hood = ['#4FD6B4', '#FF9E7A', '#8FA8FF', '#FFC857', '#E38BFF', '#6BE38F', '#FF7FA8', '#7FD3FF'];
  const hoodD = ['#36B596', '#E07C58', '#6E86E0', '#E0A83A', '#C46BE0', '#4CC270', '#E05E88', '#5EB2E0'];
  const skins = ['#F6CDAA', '#C98E6A', '#8D5A3F', '#F2D2B6', '#B57B57', '#E8B894', '#6E4530', '#F6CDAA'];
  const hairs = ['bob', 'short', 'bun', 'short', 'bob', 'short', 'bun', 'short'] as const;
  const cols = 4;
  return (
    <AbsoluteFill>
      {[0, 1].map((row) =>
        Array.from({length: cols}, (_, c) => {
          const i = row * cols + c;
          const lit = (i + row) % 2 === 0;
          const on = lit ? interpolate(f, [t2f(22.5 - t0) + i * 2.5, t2f(22.5 - t0) + i * 2.5 + 8], [0, 1], clamp) : 0;
          const x = 175 + c * 243 + (row ? 0 : 0);
          const y = row === 0 ? 700 : 1040;
          return (
            <React.Fragment key={i}>
              <div
                style={{
                  position: 'absolute',
                  left: x - 120,
                  top: y - 160,
                  width: 240,
                  height: 380,
                  borderRadius: 120,
                  background: `radial-gradient(ellipse at 50% 55%, rgba(92,242,255,${0.45 * on}), transparent 70%)`,
                }}
              />
              <Place cx={x} cy={y} w={440} style={{filter: `brightness(${0.55 + 0.45 * on + (lit ? 0 : 0.1)}) saturate(${0.5 + on * 0.6})`}}>
                <Person
                  frame={f + i * 9}
                  blinkSeed={i}
                  hoodie={hood[i]}
                  hoodieDark={hoodD[i]}
                  skin={skins[i]}
                  hairStyle={hairs[i]}
                  eyes={on > 0.5 ? 'wide' : 'neutral'}
                  mouth={on > 0.5 ? 'o' : 'small'}
                />
              </Place>
            </React.Fragment>
          );
        }),
      )}
    </AbsoluteFill>
  );
};

// 7: harmless — colour comes back, a smile
const SceneHarmless: React.FC<{f: number; t0: number}> = ({f, t0}) => {
  const col = interpolate(f, [t2f(26.1 - t0), t2f(27.6 - t0)], [0, 1], {...clamp, easing: ease});
  const check = spring({frame: f - t2f(26.3 - t0), fps: FPS, config: {damping: 9}});
  return (
    <AbsoluteFill>
      <Place cx={540} cy={770} w={1000} style={{filter: `grayscale(${1 - col}) brightness(${0.75 + col * 0.25})`}}>
        <Person frame={f} pose={POSES.down} eyes={col > 0.5 ? 'neutral' : 'blank'} mouth={col > 0.5 ? 'smile' : 'flat'} />
      </Place>
      <div
        style={{
          position: 'absolute',
          left: 760,
          top: 560,
          width: 150,
          height: 150,
          borderRadius: 75,
          background: '#4FD68A',
          boxShadow: '0 0 40px rgba(79,214,138,0.7)',
          transform: `scale(${check})`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <svg width={90} height={90} viewBox="0 0 90 90">
          <path d="M 18 48 L 38 66 L 72 24" stroke="#FFFFFF" strokeWidth={13} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    </AbsoluteFill>
  );
};

// 8: safety — self hug, warm glow, heart
const SceneSafe: React.FC<{f: number}> = ({f}) => {
  const hug = interpolate(f, [0, 16], [0, 1], {...clamp, easing: ease});
  const heart = spring({frame: f - 30, fps: FPS, config: {damping: 10}});
  return (
    <AbsoluteFill>
      <div
        style={{
          position: 'absolute',
          left: 140,
          top: 380,
          width: 800,
          height: 800,
          borderRadius: 400,
          background: 'radial-gradient(circle, rgba(255,190,120,0.55), transparent 65%)',
          transform: `scale(${0.8 + hug * 0.25 + Math.sin(f / 14) * 0.03})`,
        }}
      />
      <Place cx={540} cy={770} w={1000}>
        <Person frame={f} pose={lerpPose(POSES.down, POSES.hug, hug)} eyes="happy" mouth="smile" />
      </Place>
      <svg
        width={150}
        height={140}
        viewBox="0 0 100 92"
        style={{position: 'absolute', left: 790, top: 580 - heart * 30 + Math.sin(f / 10) * 8, transform: `scale(${heart})`}}
      >
        <path d="M 50 88 C 10 60 0 38 12 20 C 24 4 44 8 50 24 C 56 8 76 4 88 20 C 100 38 90 60 50 88 Z" fill="#FF7FA8" />
      </svg>
    </AbsoluteFill>
  );
};

// 9: talk to someone — two people + help card
const SceneTalk: React.FC<{f: number}> = ({f}) => {
  const card = spring({frame: f - 4, fps: FPS, config: {damping: 14}});
  const bub = spring({frame: f - 20, fps: FPS, config: {damping: 10}});
  return (
    <AbsoluteFill>
      <div
        style={{
          position: 'absolute',
          left: 90,
          top: 485,
          width: 900,
          padding: '34px 40px',
          borderRadius: 34,
          background: 'rgba(30,22,64,0.92)',
          border: '4px solid rgba(92,242,255,0.55)',
          boxShadow: '0 24px 60px rgba(0,0,0,0.45)',
          fontFamily,
          color: '#F2EEFF',
          textAlign: 'center',
          transform: `translateY(${(1 - card) * 40}px)`,
          opacity: card,
        }}
      >
        <div style={{fontWeight: 900, fontSize: 46}}>Hält das Gefühl länger an?</div>
        <div style={{fontWeight: 700, fontSize: 34, marginTop: 14, color: '#CFC6F2'}}>
          Sprich mit deiner Hausarztpraxis oder einer Psychotherapeutin / einem Psychotherapeuten.
        </div>
        <div style={{fontWeight: 800, fontSize: 34, marginTop: 18, color: ACCENT}}>
          TelefonSeelsorge · kostenlos · rund um die Uhr
          <br />
          0800 111 0 111
        </div>
      </div>
      <Island cx={540} cy={1290} w={820} />
      <Place cx={390} cy={1010} w={480}>
        <Person frame={f} pose={POSES.down} eyes="neutral" mouth="small" look={[8, 0]} />
      </Place>
      <Place cx={690} cy={1010} w={480}>
        <Person
          frame={f + 15}
          blinkSeed={3}
          pose={POSES.wave}
          hoodie="#FFC857"
          hoodieDark="#E0A83A"
          skin="#C98E6A"
          hair="#3B2A20"
          hairStyle="bun"
          eyes="happy"
          mouth="smile"
        />
      </Place>
      <div
        style={{
          position: 'absolute',
          left: 420,
          top: 860 + Math.sin(f / 12) * 6,
          width: 120,
          height: 90,
          borderRadius: 30,
          background: '#F1EDFF',
          transform: `scale(${bub})`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 10,
        }}
      >
        {[0, 1, 2].map((i) => (
          <div key={i} style={{width: 16, height: 16, borderRadius: 8, background: '#7C6BC4', opacity: 0.4 + 0.6 * Math.abs(Math.sin(f / 6 - i))}} />
        ))}
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- keyword ---------------- */
const Keyword: React.FC<{text: string; f: number}> = ({text, f}) => {
  const s = spring({frame: f, fps: FPS, config: {damping: 9, stiffness: 160}});
  const size = Math.min(150, 900 / (text.length * 0.74));
  return (
    <div
      style={{
        position: 'absolute',
        top: 300,
        left: 0,
        width: W,
        textAlign: 'center',
        fontFamily,
        fontWeight: 900,
        fontSize: size,
        letterSpacing: 2,
        color: '#F4F0FF',
        transform: `translateY(${Math.sin(f / 20) * 6}px) scale(${0.4 + s * 0.6})`,
        opacity: Math.min(1, s * 1.5),
        textShadow: '0 0 30px rgba(92,242,255,0.55), 0 8px 0 rgba(20,10,50,0.6)',
      }}
    >
      <span style={{color: ACCENT}}>{text.slice(0, 1)}</span>
      {text.slice(1)}
    </div>
  );
};

/* ---------------- karaoke captions ---------------- */
const Captions: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  let idx = 0;
  for (let i = 0; i < S.length; i++) if (t >= SCENE_START[i]) idx = i;
  const sent = S[idx];
  const sceneF = f - t2f(SCENE_START[idx]);
  const outro = interpolate(t, [35.2, 35.8], [1, 0], clamp);
  const appear = idx === 0 ? 1 : interpolate(sceneF, [0, 5], [0, 1], clamp);
  return (
    <div
      style={{
        position: 'absolute',
        left: 60,
        width: 860,
        top: 1335,
        display: 'flex',
        justifyContent: 'center',
        opacity: outro * appear,
      }}
    >
      <div
        style={{
          background: 'rgba(14,8,34,0.66)',
          borderRadius: 34,
          padding: '22px 34px',
          fontFamily,
          fontWeight: 800,
          fontSize: 58,
          lineHeight: 1.22,
          textAlign: 'center',
          color: '#FFFFFF',
          boxShadow: '0 10px 30px rgba(0,0,0,0.3)',
        }}
      >
        {sent.words.map((w, i) => {
          const spoken = t >= w.s;
          const active = t >= w.s && t < (sent.words[i + 1]?.s ?? w.e + 0.3);
          return (
            <span
              key={i}
              style={{
                display: 'inline-block',
                margin: '0 9px',
                color: spoken ? ACCENT : '#FFFFFF',
                transform: `scale(${active ? 1.05 : 1})`,
                textShadow: active ? `0 0 18px ${ACCENT}` : 'none',
              }}
            >
              {w.t}
            </span>
          );
        })}
      </div>
    </div>
  );
};

/* ---------------- main ---------------- */
const SCENES = [SceneHook, SceneRemote, SceneOutside, SceneName, SceneStress, SceneShield, SceneHalf, SceneHarmless, SceneSafe, SceneTalk];

export const Main: React.FC = () => {
  const f = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const t = f / FPS;
  const warm = interpolate(t, [28.3, 29.5, 31.3, 32.5], [0, 1, 1, 0.4], clamp);
  const camScale = 1.02 + Math.sin(f / 70) * 0.015;
  const camX = Math.sin(f / 95) * 10;
  const camY = Math.cos(f / 80) * 8;
  const endFade = interpolate(f, [durationInFrames - 12, durationInFrames - 1], [1, 0], clamp);

  return (
    <AbsoluteFill style={{backgroundColor: '#0E0A24'}}>
      <AbsoluteFill style={{opacity: endFade}}>
        <Background warm={warm} />
        <AbsoluteFill style={{transform: `translate(${camX}px, ${camY}px) scale(${camScale})`}}>
          {S.map((s, i) => {
            const from = Math.round(t2f(SCENE_START[i]));
            const to = Math.round(t2f(SCENE_END[i]));
            const lf = f - from;
            if (f < from - 1 || f > to + 8) return null;
            const fadeIn = i === 0 ? 1 : interpolate(lf, [0, 8], [0, 1], clamp);
            const fadeOut = i === S.length - 1 ? 1 : interpolate(f, [to, to + 8], [1, 0], clamp);
            const zoom = i === 0 ? 1 : interpolate(lf, [0, 10], [1.06, 1], {...clamp, easing: ease});
            const Comp = SCENES[i];
            return (
              <AbsoluteFill key={i} style={{opacity: Math.min(fadeIn, fadeOut), transform: `scale(${zoom})`}}>
                <Comp f={lf} t0={SCENE_START[i]} />
              </AbsoluteFill>
            );
          })}
        </AbsoluteFill>
        {S.map((s, i) => {
          const from = t2f(KW_AT[i]);
          const to = t2f(SCENE_END[i]);
          if (f < from || f > to + 6) return null;
          const out = i === S.length - 1 ? 1 : interpolate(f, [to - 2, to + 6], [1, 0], clamp);
          return (
            <div key={i} style={{position: 'absolute', inset: 0, opacity: out}}>
              <Keyword text={s.keyword} f={f - from} />
            </div>
          );
        })}
        <Captions />
      </AbsoluteFill>

      <Audio src={staticFile('voice_n.wav')} />
      <Audio src={staticFile('music_n.wav')} volume={(fr) => interpolate(fr, [0, 15, durationInFrames - 40, durationInFrames], [0, 1, 1, 0], clamp)} />
      <Sequence from={0}>
        <Audio src={staticFile('whoosh_n.wav')} volume={0.9} />
      </Sequence>
      <Sequence from={Math.round(t2f(12.9))}>
        <Audio src={staticFile('whoosh_n.wav')} volume={0.5} />
      </Sequence>
      <Sequence from={Math.round(t2f(18.4))}>
        <Audio src={staticFile('whoosh_n.wav')} volume={0.4} />
      </Sequence>
      {[1, 2, 4, 6, 7, 8, 9].map((i) => (
        <Sequence key={i} from={Math.round(t2f(KW_AT[i]))}>
          <Audio src={staticFile('pop_n.wav')} volume={0.35} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
