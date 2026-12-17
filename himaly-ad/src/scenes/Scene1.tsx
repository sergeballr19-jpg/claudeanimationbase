import React from "react";
import { AbsoluteFill } from "remotion";
import { C } from "../theme";
import { blink, EIN, EOUT, pop, pr, shake, tw, wob, useSceneFrame } from "../anim";
import { OldScale } from "../characters/OldScale";
import { Goldi } from "../characters/Goldi";
import { QMark, Ticks } from "../characters/parts";
import { Bubbles, Burst, Ring, Sparkle } from "../fx";

/** 0–3 s: confused old bathroom scale transforms into a goldfish, question marks everywhere. */
export const Scene1: React.FC = () => {
  const f = useSceneFrame();
  // camera: punch-in, gentle drift, shake on the transform
  const zoom = tw(f, 0, 14, 1.35, 1, EOUT) * (1 + f * 0.0012);
  const sh = shake(f, 58, 14, 16);
  const pre = f >= 38 && f < 60 ? Math.sin(f * 2.2) * tw(f, 38, 58, 0, 9) : 0;

  // old scale lifetime
  const morph = pr(f, 56, 64, EIN); // 0 → 1 scale disappears
  const sq = 1 + Math.max(0, Math.sin(f * 0.9)) * tw(f, 40, 58, 0, 0.12);
  const oldVisible = morph < 1;
  // goldfish
  const gp = pop(f, 62, 9, 150, 0.9);
  const flash = tw(f, 60, 72, 0.85, 0) * (f >= 60 ? 1 : 0);

  const qs: [number, number, number, number][] = [
    [300, 720, -14, 69],
    [800, 680, 12, 75],
    [560, 600, 0, 81],
  ];
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 52%, ${C.navy3} 0%, ${C.navy2} 40%, ${C.navy} 85%)` }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <defs>
          <linearGradient id="ray" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={C.blueGlow} stopOpacity={0.28} />
            <stop offset="1" stopColor={C.blueGlow} stopOpacity={0} />
          </linearGradient>
        </defs>
        <g transform={`translate(${540 + sh.x},${1000 + sh.y}) scale(${zoom}) rotate(${sh.r}) translate(-540,-1000)`}>
          {/* light rays */}
          {[0, 1, 2, 3].map((i) => (
            <path key={i} d={`M${180 + i * 230 + wob(f, 0.02, 30, i)},-100 L${80 + i * 260},1900 L${200 + i * 260},1900 Z`} fill="url(#ray)" opacity={0.5} />
          ))}
          <Bubbles f={f} n={22} seed={2} speed={f > 60 ? 1.6 : 0.8} />
          {/* floor glow */}
          <ellipse cx={540} cy={1420} rx={360} ry={50} fill={C.blue} opacity={0.18} />

          {oldVisible && (
            <g
              transform={`translate(${540 + pre},${1080}) rotate(${morph * 200 + wob(f, 0.08, 3)}) scale(${(1 - morph) * 1.25 * (1 + wob(f, 0.15, 0.015))})`}
            >
              <OldScale
                display="78,4"
                look={f < 22 ? [-0.7, -0.6] : f < 40 ? [0.7, -0.6] : [0, -0.9]}
                open={blink(f, [18, 46])}
                mouth={f < 40 ? "o" : "worried"}
                worry={f < 40 ? 10 : 16}
                brow={f > 40 ? 8 : 0}
                scratch={1}
                scratchPhase={f * 0.9}
                squash={sq}
              />
            </g>
          )}
          {/* first question mark for the old scale */}
          {f < 60 && (
            <g opacity={1 - morph}>
              <QMark x={790} y={720 + wob(f, 0.12, 8)} s={pop(f, 6) * 1.25} rot={12 + wob(f, 0.1, 6)} />
              <Ticks x={360} y={780} s={pop(f, 10) * 1.2} rot={-20} />
            </g>
          )}

          {/* poof */}
          {f >= 58 && f < 86 && (
            <g>
              {[
                [-120, -40, 90], [110, -60, 100], [0, -130, 110], [-60, 90, 80], [90, 80, 95], [0, 0, 130],
              ].map(([dx, dy, r], i) => {
                const t = pr(f, 58 + i, 80 + i, EOUT);
                return <circle key={i} cx={540 + dx * (0.6 + t)} cy={1060 + dy * (0.6 + t)} r={r * (0.3 + t * 0.9)} fill="#fff" opacity={(1 - t) * 0.9} />;
              })}
              <Ring f={f} at={60} x={540} y={1060} r0={60} r1={560} dur={18} />
              <Burst f={f} at={60} x={540} y={1060} n={18} dist={460} size={1.2} />
            </g>
          )}

          {/* Goldi */}
          {f >= 62 && (
            <g transform={`translate(${520 + wob(f, 0.07, 18)},${1080 + wob(f, 0.11, 16)}) rotate(${wob(f, 0.09, 4) + (1 - gp) * -30}) scale(${gp * 1.3})`}>
              <Goldi
                f={f}
                look={f < 72 ? [0, 0] : f < 78 ? [-0.6, -0.7] : f < 84 ? [0.7, -0.7] : [0.1, -0.9]}
                open={blink(f, [86])}
                mouth="o"
                worry={12}
                brow={f > 70 ? 6 : 0}
                finSpeed={1.6}
              />
            </g>
          )}
          {/* question marks around Goldi */}
          {qs.map(([x, y, r, at], i) =>
            f >= at ? (
              <g key={i}>
                <QMark x={x + wob(f, 0.1, 8, i)} y={y + wob(f, 0.13, 10, i * 2)} s={pop(f, at) * (i === 2 ? 1.5 : 1.15)} rot={r + wob(f, 0.1, 8, i)} />
              </g>
            ) : null
          )}
          {f >= 72 && <Ticks x={690} y={860} s={pop(f, 72) * 1.2} rot={18} />}
          {/* sparkles */}
          {[
            [200, 520, 0], [900, 900, 10], [180, 1300, 20], [880, 1400, 30],
          ].map(([x, y, ph], i) => (
            <Sparkle key={i} x={x} y={y} s={0.4 + 0.3 * Math.abs(Math.sin(f * 0.15 + ph))} color={i % 2 ? C.blueGlow : "#fff"} opacity={0.8} />
          ))}
        </g>
        {/* flash */}
        <rect x={0} y={0} width={1080} height={1920} fill="#fff" opacity={flash} />
      </svg>
    </AbsoluteFill>
  );
};
