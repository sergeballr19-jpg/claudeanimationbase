import React from "react";
import { AbsoluteFill } from "remotion";
import { C, FONT } from "../theme";
import { blink, EIN, EOUT, hash, pop, pr, tw, wob, useSceneFrame } from "../anim";
import { HimalyScale } from "../product/Himaly";
import { Phone } from "../product/Phone";
import { AppScreen, BT } from "../product/AppScreen";
import { Leon, POSES } from "../characters/Leon";
import { Sparkle } from "../fx";

// phone position inside Leon's hand (screen coords) — see Leon geometry
const HAND_PHONE: [number, number] = [897, 1034];
const SC: [number, number] = [290, 1300]; // scale centre
// big phone
export const BIG_W = 640;
export const BIG_C: [number, number] = [540, 1090];
// final phone position in scene 5 (match cut)
export const END_W = 270;
export const END_C: [number, number] = [790, 1135];

/** quadratic bezier point */
const qb = (t: number, a: number[], b: number[], c: number[]) => [
  (1 - t) ** 2 * a[0] + 2 * (1 - t) * t * b[0] + t * t * c[0],
  (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * b[1] + t * t * c[1],
];

export const Scene4: React.FC = () => {
  const f = useSceneFrame();
  // ---------- phase A : Bluetooth pairing (0–76)
  const zoomA = tw(f, 58, 74, 1, 14, EIN);
  const aOpacity = tw(f, 68, 74, 1, 0);
  const enter = tw(f, 0, 12, 1.5, 1, EOUT);
  const btP = pop(f, 18);
  const connected = f >= 52;
  const arcA = [SC[0], SC[1] - 210], arcC = [HAND_PHONE[0] - 10, HAND_PHONE[1] - 60], arcB = [620, 640];

  // ---------- phase B : app on big phone (66–240)
  const bIn = pr(f, 64, 80, EOUT);
  const bScale0 = tw(f, 64, 80, 0.15, 1, EOUT);
  const bx = HAND_PHONE[0] + (BIG_C[0] - HAND_PHONE[0]) * bIn;
  const by = HAND_PHONE[1] + (BIG_C[1] - HAND_PHONE[1]) * bIn;
  // match-cut out to scene 5
  const out = pr(f, 216, 240, (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2));
  const fx = bx + (END_C[0] - BIG_C[0]) * out;
  const fy = by + (END_C[1] - BIG_C[1]) * out;
  const fs = bScale0 * (1 + (END_W / BIG_W - 1) * out);
  const fr = tw(f, 216, 240, 0, 4);
  const appPulse = f >= 206 && f < 222 ? Math.sin(((f - 206) / 16) * Math.PI) * 0.03 : 0;
  const bgCream = tw(f, 220, 240, 0, 1);

  return (
    <AbsoluteFill style={{ background: C.navy, overflow: "hidden" }}>
      {/* ---------- phase A ---------- */}
      {f < 76 && (
        <AbsoluteFill style={{ transform: `scale(${zoomA * enter})`, transformOrigin: `${HAND_PHONE[0]}px ${HAND_PHONE[1]}px`, opacity: aOpacity }}>
          <AbsoluteFill style={{ background: `radial-gradient(circle at 40% 55%, ${C.navy3} 0%, ${C.navy2} 45%, ${C.navy} 90%)` }} />
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
            <rect x={0} y={1800} width={1080} height={200} fill={C.navy2} />
            <rect x={0} y={1796} width={1080} height={10} fill={C.navy3} />
            <ellipse cx={SC[0]} cy={SC[1] + 230} rx={240} ry={40} fill={C.blue} opacity={0.25} />
            {/* pairing waves from the scale */}
            {f >= 20 &&
              [0, 1, 2].map((i) => {
                const t = ((f - 20 + i * 10) % 30) / 30;
                return <circle key={i} cx={SC[0]} cy={SC[1] - 210} r={50 + t * 220} fill="none" stroke={C.blueGlow} strokeWidth={8 * (1 - t)} opacity={1 - t} />;
              })}
            {/* data dots travelling scale → phone */}
            {f >= 30 && (
              <>
                <path d={`M${arcA[0]},${arcA[1]} Q${arcB[0]},${arcB[1]} ${arcC[0]},${arcC[1]}`} stroke={C.blueGlow} strokeWidth={5} strokeDasharray="4 22" strokeLinecap="round" fill="none" opacity={tw(f, 30, 36, 0, 0.8)} />
                {Array.from({ length: 5 }).map((_, i) => {
                  const t = ((f - 30) / 18 + i * 0.2) % 1;
                  const [x, y] = qb(t, arcA, arcB, arcC);
                  return <circle key={i} cx={x} cy={y} r={14} fill="#fff" stroke={C.blue} strokeWidth={6} />;
                })}
              </>
            )}
          </svg>
          {/* the scale (top view) with BT badge */}
          <div style={{ position: "absolute", left: SC[0] - 180, top: SC[1] - 180, transform: `rotate(${-8 + wob(f, 0.08, 1.5)}deg) translateY(${wob(f, 0.1, 6)}px)` }}>
            <HimalyScale size={360} displayOn={tw(f, 10, 16, 0, 1)} sensorGlow={f > 20 ? 0.4 + 0.3 * Math.sin(f * 0.3) : 0} />
          </div>
          <div
            style={{
              position: "absolute", left: SC[0] - 56, top: SC[1] - 266, width: 112, height: 112, borderRadius: 56,
              background: C.blue, display: "flex", alignItems: "center", justifyContent: "center",
              transform: `scale(${btP * (1 + 0.06 * Math.sin(f * 0.4))})`, boxShadow: `0 0 0 8px ${C.navy}, 0 0 50px rgba(76,141,255,0.8)`,
            }}
          >
            <BT s={2.2} />
          </div>
          {/* Leon */}
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
            <g transform={`translate(680,${1800 + wob(f, 0.12, 3)}) scale(0.95)`}>
              <Leon pose={POSES.phone} expr={{ mouth: f > 52 ? "grin" : "smile", brow: f > 52 ? 8 : 2, look: [0.7, -0.5], open: blink(f, [8, 40]) }} headTilt={4} phoneGlow={connected ? 1 : 0.4} />
            </g>
            {connected &&
              [0, 1, 2].map((i) => (
                <Sparkle key={i} x={HAND_PHONE[0] - 60 + i * 60} y={HAND_PHONE[1] - 140 - pop(f, 52 + i * 2) * 40} s={0.4 * pop(f, 52 + i * 2)} color={i === 1 ? "#fff" : C.blueGlow} />
              ))}
          </svg>
          {connected && (
            <div
              style={{
                position: "absolute", left: 760, top: 770, transform: `translate(-50%,-50%) scale(${pop(f, 52)})`,
                background: "#fff", color: C.navy, fontFamily: FONT, fontWeight: 800, fontSize: 38, padding: "14px 26px", borderRadius: 999,
                display: "flex", gap: 12, alignItems: "center", boxShadow: `0 0 0 5px ${C.blue}`,
              }}
            >
              <span style={{ width: 40, height: 40, borderRadius: 20, background: C.blue, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28 }}>✓</span>
              Verbunden
            </div>
          )}
        </AbsoluteFill>
      )}

      {/* ---------- phase B ---------- */}
      {f >= 64 && (
        <AbsoluteFill>
          <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 45%, ${C.navy3} 0%, ${C.navy} 80%)`, opacity: bIn }} />
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: bIn * (1 - bgCream) }}>
            {Array.from({ length: 11 * 19 }).map((_, i) => {
              const x = (i % 11) * 100 + 40, y = Math.floor(i / 11) * 100 + 40;
              return <circle key={i} cx={x} cy={y} r={3} fill={C.blueGlow} opacity={0.15 + 0.15 * Math.sin(f * 0.08 + hash(i) * 6)} />;
            })}
            {/* floating glyphs */}
            {[
              [120, 640, "bt"], [960, 760, "chart"], [110, 1500, "pct"], [970, 1420, "bt"],
            ].map(([x, y, k], i) => (
              <g key={i} transform={`translate(${x},${(y as number) + wob(f, 0.06, 20, i)}) scale(${pop(f, 80 + i * 4)})`} opacity={0.75}>
                <circle r={50} fill={C.navy2} stroke={C.blue} strokeWidth={5} />
                {k === "bt" && <path d="M-12,-12 L12,10 L0,22 L0,-22 L12,-10 L-12,12" stroke="#fff" strokeWidth={6} fill="none" strokeLinejoin="round" strokeLinecap="round" />}
                {k === "chart" && <path d="M-24,16 L-8,-2 L6,8 L24,-16" stroke="#fff" strokeWidth={7} fill="none" strokeLinejoin="round" strokeLinecap="round" />}
                {k === "pct" && <text y={14} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill="#fff">%</text>}
              </g>
            ))}
          </svg>
          <AbsoluteFill style={{ background: C.cream, opacity: bgCream }} />
          <div
            style={{
              position: "absolute",
              left: fx - BIG_W / 2,
              top: fy - (BIG_W * 2.05) / 2,
              transform: `scale(${fs * (1 + appPulse)}) rotate(${fr}deg)`,
              opacity: tw(f, 64, 70, 0, 1),
            }}
          >
            <Phone width={BIG_W} glow={f >= 206 ? 0.5 + appPulse * 10 : 0.25}>
              <AppScreen f={f} />
            </Phone>
          </div>
          {/* "App" badge pop near the end of the line */}
          {f >= 206 && f < 230 && (
            <div
              style={{
                position: "absolute", left: 540, top: 395, transform: `translate(-50%,-50%) scale(${pop(f, 206)})`, opacity: tw(f, 220, 228, 1, 0),
                background: C.blue, color: "#fff", fontFamily: FONT, fontWeight: 900, fontSize: 40, padding: "12px 30px", borderRadius: 999, boxShadow: `0 0 0 5px ${C.navy}`,
              }}
            >
              Alles in einer App
            </div>
          )}
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
