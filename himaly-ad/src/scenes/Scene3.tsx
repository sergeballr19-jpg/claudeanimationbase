import React from "react";
import { AbsoluteFill } from "remotion";
import { C, FONT } from "../theme";
import { blink, EIN, EOUT, pop, pr, shake, soft, tw, wob, useSceneFrame } from "../anim";
import { HimalyScale } from "../product/Himaly";
import { Leon } from "../characters/Leon";
import { Burst, Ring, Sparkle, Streaks } from "../fx";

const PX = 540, PY = 960, SIZE = 640;

const Callout: React.FC<{ f: number; at: number; x: number; y: number; text: string; lines: [number, number][]; anchor: [number, number] }> = ({ f, at, x, y, text, lines, anchor }) => {
  if (f < at) return null;
  const p = pop(f, at);
  const d = pr(f, at, at + 10, EOUT);
  return (
    <>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {lines.map(([lx, ly], i) => {
          const ex = anchor[0] + (lx - anchor[0]) * d;
          const ey = anchor[1] + (ly - anchor[1]) * d;
          return (
            <g key={i}>
              <line x1={anchor[0]} y1={anchor[1]} x2={ex} y2={ey} stroke={C.blueGlow} strokeWidth={5} strokeDasharray="12 10" strokeLinecap="round" />
              {d > 0.95 && <circle cx={lx} cy={ly} r={12 * p} fill={C.blue} stroke="#fff" strokeWidth={4} />}
            </g>
          );
        })}
      </svg>
      <div
        style={{
          position: "absolute",
          left: x,
          top: y,
          transform: `translate(-50%,-50%) scale(${p})`,
          background: C.blue,
          color: "#fff",
          fontFamily: FONT,
          fontWeight: 800,
          fontSize: 42,
          padding: "16px 30px",
          borderRadius: 999,
          whiteSpace: "nowrap",
          boxShadow: `0 0 0 5px ${C.navy}, 0 0 40px rgba(76,141,255,0.6)`,
        }}
      >
        {text}
      </div>
    </>
  );
};

/** 8–13 s: the real black Himaly scale slides in dramatically. */
export const Scene3: React.FC = () => {
  const f = useSceneFrame();
  const slide = pr(f, 4, 16, EOUT);
  const px = tw(f, 4, 16, 1500, 0, EOUT);
  const settle = soft(f, 16);
  const rot = f < 16 ? 26 * (1 - slide) - 6 : -6 + 2 * settle + wob(f, 0.05, 0.6);
  const hero = 1 + tw(f, 20, 150, 0, 0.07, (t) => t);
  const sh = shake(f, 16, 16, 26);
  const flash = f >= 15 ? tw(f, 15, 22, 0.38, 0) : 0;
  const floatY = f > 20 ? wob(f, 0.08, 8) : 0;
  // exit: zoom through the glass
  const zin = tw(f, 136, 150, 1, 7, EIN);
  const fadeOut = tw(f, 142, 150, 0, 1);
  const spot = tw(f, 12, 26, 0, 1);

  return (
    <AbsoluteFill style={{ background: C.navy, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translate(${sh.x}px,${sh.y}px) rotate(${sh.r}deg) scale(${zin})`, transformOrigin: `${PX}px ${PY + 40}px` }}>
        {/* backdrop */}
        <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 48%, ${C.navy3} 0%, ${C.navy2} 35%, ${C.navy} 75%)`, opacity: 0.4 + spot * 0.6 }} />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <defs>
            <linearGradient id="spot" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#BFD6FF" stopOpacity={0.35} />
              <stop offset="1" stopColor="#BFD6FF" stopOpacity={0} />
            </linearGradient>
            <radialGradient id="floorGlow">
              <stop offset="0" stopColor={C.blue} stopOpacity={0.55} />
              <stop offset="1" stopColor={C.blue} stopOpacity={0} />
            </radialGradient>
          </defs>
          <path d="M440,-50 L640,-50 L980,1500 L100,1500 Z" fill="url(#spot)" opacity={spot} />
          <ellipse cx={PX} cy={PY + 420} rx={460} ry={90} fill="url(#floorGlow)" opacity={spot} />
          {/* rotating light rays behind product */}
          <g transform={`translate(${PX},${PY}) rotate(${f * 0.6})`} opacity={0.18 * spot}>
            {Array.from({ length: 12 }).map((_, i) => (
              <path key={i} d="M0,0 L-60,-1100 L60,-1100 Z" fill={C.blueGlow} transform={`rotate(${i * 30})`} />
            ))}
          </g>
          <Streaks f={f} opacity={tw(f, 0, 6, 0, 1) * tw(f, 14, 22, 1, 0)} dir={-1} />
          <Ring f={f} at={16} x={PX} y={PY} r0={300} r1={900} dur={20} />
          <Ring f={f} at={19} x={PX} y={PY} r0={300} r1={760} dur={20} color="#fff" w={6} />
          <Burst f={f} at={16} x={PX} y={PY} n={16} dist={560} size={1.1} dur={26} />
        </svg>

        {/* the product */}
        <div
          style={{
            position: "absolute",
            left: PX - SIZE / 2,
            top: PY - SIZE / 2 + floatY,
            transform: `translateX(${px}px) rotate(${rot}deg) scale(${hero * (f < 16 ? 1 + (1 - slide) * 0.2 : 1)})`,
            filter: f < 16 ? `blur(${(1 - slide) * 10}px)` : undefined,
          }}
        >
          <HimalyScale
            size={SIZE}
            display="78,4"
            displayOn={tw(f, 60, 66, 0, 1)}
            glare={tw(f, 32, 54, -0.4, 1.4, (t) => t)}
            sensorGlow={f >= 72 && f < 110 ? 0.5 + 0.5 * Math.sin((f - 72) * 0.35) : 0}
          />
        </div>

        {/* sparkles */}
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          {[
            [PX - 300, PY - 300, 22], [PX + 310, PY - 250, 30], [PX + 290, PY + 300, 40], [PX - 320, PY + 260, 50], [PX + 40, PY - 380, 36],
          ].map(([x, y, at], i) =>
            f > at ? <Sparkle key={i} x={x} y={y} s={0.7 * Math.abs(Math.sin((f - at) * 0.12)) * pop(f, at)} color={i % 2 ? "#fff" : C.blueGlow} /> : null
          )}
        </svg>

        <Callout f={f} at={72} x={540} y={PY - 440} text="4 silberne Sensoren" anchor={[540, PY - 400]} lines={[[PX - 205, PY - 140], [PX + 220, PY - 175]]} />
        <Callout f={f} at={86} x={540} y={PY + 470} text="Digitales Display" anchor={[540, PY + 430]} lines={[[PX + 10, PY + 75]]} />

        {/* Leon cameo, pointing at the scale */}
        {f >= 104 && (
          <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, pointerEvents: "none" }}>
            <svg width={1080} height={1920}>
              <g transform={`translate(${tw(f, 104, 116, -120, 150, EOUT)},${2010 + tw(f, 104, 116, 300, 0, EOUT)}) rotate(${tw(f, 104, 118, -18, 4, EOUT)}) scale(0.82)`}>
                <Leon pose={{ la: [-14, -72], lh: "point", ra: [10, 8], rh: "fist" }} expr={{ mouth: "grin", brow: 8, look: [0.9, -0.3], open: blink(f, [132]) }} headTilt={6} />
              </g>
            </svg>
          </div>
        )}
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "#fff", opacity: flash }} />
      <AbsoluteFill style={{ background: "#05070F", opacity: fadeOut }} />
    </AbsoluteFill>
  );
};
