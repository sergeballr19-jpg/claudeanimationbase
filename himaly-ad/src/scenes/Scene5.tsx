import React from "react";
import { AbsoluteFill } from "remotion";
import { C, FONT } from "../theme";
import { EOUT, hash, pop, pr, shake, tw, wob, useSceneFrame } from "../anim";
import { HimalyScale } from "../product/Himaly";
import { Phone } from "../product/Phone";
import { AppScreen } from "../product/AppScreen";
import { BIG_W, END_C, END_W } from "./Scene4";
import { Goldi } from "../characters/Goldi";
import { Burst, Ring, Sparkle } from "../fx";

const PRICE_AT = 80; // "neunundvierzig"

/** one rolling digit column */
const Roll: React.FC<{ f: number; digit: number; land: number; h: number }> = ({ f, digit, land, h }) => {
  const spins = 2;
  const p = pr(f, land - 24, land, EOUT);
  const pos = (spins * 10 + digit) * p;
  return (
    <span style={{ display: "inline-block", height: h, overflow: "hidden", verticalAlign: "top", position: "relative", width: "0.66em" }}>
      <span style={{ position: "absolute", left: 0, right: 0, top: -pos * h, display: "flex", flexDirection: "column", alignItems: "center" }}>
        {Array.from({ length: spins * 10 + 10 }).map((_, i) => (
          <span key={i} style={{ height: h, lineHeight: `${h}px` }}>
            {i % 10}
          </span>
        ))}
      </span>
    </span>
  );
};

/** 21–28 s: premium product shot, price, CTA, disclosure. */
export const Scene5: React.FC = () => {
  const f = useSceneFrame();
  const sh = shake(f, PRICE_AT, 10, 9);
  const scaleIn = pr(f, 2, 16, EOUT);
  const badge = pop(f, 52, 10, 160);
  const priceH = 200;
  const camZ = tw(f, 0, 210, 1.0, 1.05, (t) => t);

  return (
    <AbsoluteFill style={{ background: C.cream, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translate(${sh.x}px,${sh.y}px) scale(${camZ})` }}>
        {/* soft studio background */}
        <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 62%, #FFFFFF 0%, ${C.cream} 55%, ${C.cream2} 100%)` }} />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <circle cx={560} cy={1080} r={440} fill={C.blue} opacity={0.08} />
          <circle cx={560} cy={1080} r={330} fill={C.blue} opacity={0.08} />
          <g transform={`translate(560,1080) rotate(${f * 0.4})`} opacity={0.07}>
            {Array.from({ length: 16 }).map((_, i) => (
              <path key={i} d="M0,0 L-40,-900 L40,-900 Z" fill={C.navy} transform={`rotate(${i * 22.5})`} />
            ))}
          </g>
          <ellipse cx={540} cy={1430} rx={420} ry={40} fill={C.navy} opacity={0.12} />
          <Ring f={f} at={PRICE_AT} x={540} y={600} r0={100} r1={700} dur={20} color={C.blue} w={12} />
        </svg>

        {/* product */}
        <div
          style={{
            position: "absolute",
            left: 390 - 250,
            top: 1145 - 250 + wob(f, 0.07, 6),
            transform: `translateX(${(1 - scaleIn) * -900}px) rotate(${-8 + (1 - scaleIn) * -20}deg)`,
          }}
        >
          <HimalyScale size={500} displayOn={tw(f, 14, 20, 0, 1)} glare={tw(f, 20, 44, -0.4, 1.4, (t) => t)} />
        </div>
        {/* phone (continues from scene 4) */}
        <div
          style={{
            position: "absolute",
            left: END_C[0] - BIG_W / 2,
            top: END_C[1] - (BIG_W * 2.05) / 2 + wob(f, 0.08, 5, 1),
            transform: `scale(${END_W / BIG_W}) rotate(4deg)`,
          }}
        >
          <Phone width={BIG_W} glow={0.2}>
            <AppScreen f={400} scroll={400} />
          </Phone>
        </div>

        {/* price block */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 420, display: "flex", flexDirection: "column", alignItems: "center", fontFamily: FONT }}>
          <div
            style={{
              background: C.navy, color: "#fff", fontWeight: 800, fontSize: 40, padding: "10px 30px", borderRadius: 999,
              transform: `scale(${pop(f, 44)}) rotate(-3deg)`,
            }}
          >
            Aktuell nur
          </div>
          <div
            style={{
              marginTop: 18, display: "flex", alignItems: "flex-start", fontWeight: 900, fontSize: 190, color: C.navy, letterSpacing: -6,
              lineHeight: `${priceH}px`, height: priceH, transform: `scale(${badge * (1 + (f >= PRICE_AT && f < PRICE_AT + 8 ? 0.08 * Math.sin(((f - PRICE_AT) / 8) * Math.PI) : 0))})`,
              textShadow: `0 6px 0 ${C.blue}`,
            }}
          >
            <Roll f={f} digit={1} land={PRICE_AT - 8} h={priceH} />
            <Roll f={f} digit={7} land={PRICE_AT - 6} h={priceH} />
            <span>,</span>
            <Roll f={f} digit={4} land={PRICE_AT - 2} h={priceH} />
            <Roll f={f} digit={9} land={PRICE_AT} h={priceH} />
            <span style={{ marginLeft: 14 }}>€</span>
          </div>
          <div style={{ width: tw(f, PRICE_AT, PRICE_AT + 10, 0, 520, EOUT), height: 14, borderRadius: 7, background: C.blue, marginTop: 8 }} />
          <div style={{ marginTop: 14, fontWeight: 700, fontSize: 34, color: C.navy2, opacity: tw(f, PRICE_AT + 6, PRICE_AT + 14, 0, 1) }}>17,49 € – Preis kann variieren</div>
          <div
            style={{
              marginTop: 18, display: "flex", alignItems: "center", gap: 14, background: "#fff", color: C.navy, fontWeight: 900, fontSize: 40,
              padding: "12px 30px", borderRadius: 999, boxShadow: `0 0 0 5px ${C.navy}`, transform: `scale(${pop(f, 106)})`,
            }}
          >
            <span style={{ width: 46, height: 46, borderRadius: 12, background: C.navy, display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
              <svg width={30} height={30} viewBox="0 0 30 30">
                <path d="M6,10 L24,10 L22,26 L8,26 Z" fill="#fff" />
                <path d="M10,10 Q10,3 15,3 Q20,3 20,10" stroke="#fff" strokeWidth={3} fill="none" />
              </svg>
            </span>
            im TikTok Shop
          </div>
        </div>

        {/* confetti */}
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <Burst f={f} at={PRICE_AT} x={540} y={610} n={22} dist={560} size={1.3} dur={30} colors={[C.blue, C.navy, "#fff", C.blueGlow]} />
          {f >= PRICE_AT &&
            Array.from({ length: 36 }).map((_, i) => {
              const t = (f - PRICE_AT) / 60;
              if (t > 1) return null;
              const x = 540 + (hash(i) - 0.5) * 1100 * Math.min(1, t * 3);
              const y = 610 - 500 * hash(i * 3) * Math.min(1, t * 4) + 1400 * t * t;
              const col = [C.blue, C.navy, "#fff", C.blueGlow][i % 4];
              return <rect key={i} x={x} y={y} width={16} height={26} rx={3} fill={col} transform={`rotate(${f * 12 + i * 40},${x + 8},${y + 13})`} opacity={1 - t * 0.6} />;
            })}
          {[
            [170, 480, 0], [910, 520, 2], [200, 820, 4], [880, 800, 1],
          ].map(([x, y, ph], i) => (
            <Sparkle key={i} x={x} y={y} s={(0.35 + 0.25 * Math.abs(Math.sin(f * 0.12 + ph))) * pop(f, PRICE_AT + i * 2)} color={i % 2 ? C.blue : C.navy} />
          ))}
        </svg>

        {/* CTA */}
        <div
          style={{
            position: "absolute", left: 540, top: 1488, transform: `translate(-50%,-50%) scale(${pop(f, 138) * (1 + (f > 150 ? 0.03 * Math.sin(f * 0.4) : 0))})`,
            background: C.blue, color: "#fff", fontFamily: FONT, fontWeight: 900, fontSize: 50, padding: "22px 46px", borderRadius: 999,
            boxShadow: `0 0 0 6px ${C.navy}, 0 18px 40px rgba(31,107,255,0.45)`, display: "flex", alignItems: "center", gap: 18, whiteSpace: "nowrap",
          }}
        >
          Link unten
          <svg width={44} height={52} viewBox="0 0 44 52" style={{ transform: `translateY(${Math.abs(Math.sin(f * 0.3)) * 10}px)` }}>
            <path d="M22,4 L22,42 M6,28 L22,46 L38,28" stroke="#fff" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </svg>
        </div>
        {/* Goldi cameo — now happy */}
        {f >= 150 && (
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
            <g transform={`translate(${tw(f, 150, 166, -200, 150, EOUT) + wob(f, 0.08, 8)},${1330 + wob(f, 0.12, 10)}) scale(${0.36})`}>
              <Goldi f={f} happy look={[0.6, -0.2]} worry={-6} brow={8} finSpeed={2} />
            </g>
            {f >= 162 && <Sparkle x={260} y={1250} s={0.45 * pop(f, 162)} color={C.blue} />}
          </svg>
        )}
      </AbsoluteFill>

      {/* disclosure */}
      <div
        style={{
          position: "absolute", left: 0, right: 0, top: 1568, display: "flex", justifyContent: "center", opacity: pr(f, 4, 12),
        }}
      >
        <div style={{ background: "rgba(11,21,51,0.88)", color: "#fff", fontFamily: FONT, fontWeight: 700, fontSize: 28, padding: "10px 24px", borderRadius: 14 }}>
          Werbung | Körperfettwerte sind Schätzwerte.
        </div>
      </div>
    </AbsoluteFill>
  );
};
