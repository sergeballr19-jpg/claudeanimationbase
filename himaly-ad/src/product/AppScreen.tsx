import React from "react";
import { C, FONT } from "../theme";
import { EOUT, pop, pr, tw } from "../anim";

/** Illustrative app UI (generic, not the real app). Designed for an inner screen 595 × 1267 px.
 *  `f` drives the build-up; pass a large f for the finished state. */
const W = 595;

const BT: React.FC<{ s?: number; color?: string }> = ({ s = 1, color = "#fff" }) => (
  <svg width={28 * s} height={36 * s} viewBox="0 0 28 36">
    <path d="M6,10 L22,25 L14,32 L14,4 L22,11 L6,26" stroke={color} strokeWidth={3.4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
export { BT };

const History = [
  ["Montag", "79,1"],
  ["Dienstag", "78,8"],
  ["Mittwoch", "78,6"],
  ["Donnerstag", "78,4"],
];
const CHART = [79.6, 79.3, 79.4, 79.0, 78.9, 79.1, 78.8, 78.7, 78.8, 78.6, 78.5, 78.4];

export const AppScreen: React.FC<{ f: number; scroll?: number }> = ({ f, scroll }) => {
  const sc = scroll ?? tw(f, 150, 168, 0, 400, EOUT);
  const weight = tw(f, 86, 100, 0, 78.4, EOUT);
  const chartP = pr(f, 130, 156, (t) => t);
  // chart path
  const cw = 520, ch = 220;
  const min = 78.2, max = 79.8;
  const pts = CHART.map((v, i) => [10 + (i / (CHART.length - 1)) * (cw - 20), 10 + ((max - v) / (max - min)) * (ch - 20)]);
  const d = pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
  const area = `${d} L${pts[pts.length - 1][0]},${ch} L${pts[0][0]},${ch} Z`;
  const len = 640;
  const tiles = [
    { k: "Körperfett*", v: "24,1", u: "%", p: 0.241, at: 166 },
    { k: "Körperwasser*", v: "55,2", u: "%", p: 0.552, at: 173 },
    { k: "Muskelmasse*", v: "56,3", u: "kg", p: 0.72, at: 180 },
  ];
  return (
    <div style={{ position: "absolute", inset: 0, fontFamily: FONT, background: "linear-gradient(180deg,#F7F9FD 0%,#EEF3FC 100%)", overflow: "hidden" }}>
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 78, background: "linear-gradient(180deg,#F7F9FD 75%,rgba(247,249,253,0))", zIndex: 2 }} />
      {/* status bar */}
      <div style={{ position: "absolute", top: 26, left: 40, right: 40, display: "flex", justifyContent: "space-between", fontWeight: 700, fontSize: 24, color: C.navy, zIndex: 3 }}>
        <span>9:41</span>
        <span style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <BT s={0.7} color={C.blue} />
          <span style={{ width: 40, height: 20, border: `3px solid ${C.navy}`, borderRadius: 6, display: "inline-block", position: "relative" }}>
            <span style={{ position: "absolute", inset: 3, right: 10, background: C.navy, borderRadius: 2 }} />
          </span>
        </span>
      </div>
      <div style={{ position: "absolute", left: 0, top: 0, width: W, transform: `translateY(${-sc}px)` }}>
        {/* header */}
        <div style={{ padding: "90px 36px 0" }}>
          <div style={{ fontWeight: 900, fontSize: 50, color: C.navy, letterSpacing: -1 }}>Meine Werte</div>
          <div style={{ display: "flex", gap: 12, marginTop: 14, alignItems: "center" }}>
            <div
              style={{
                display: "flex", alignItems: "center", gap: 8, padding: "8px 16px", borderRadius: 999,
                background: f > 30 ? C.blue : "#D8E2F5", color: f > 30 ? "#fff" : C.navy, fontWeight: 800, fontSize: 22,
                transform: `scale(${f > 30 ? 0.9 + 0.1 * pop(f, 30) : 1})`,
              }}
            >
              <BT s={0.6} color={f > 30 ? "#fff" : C.navy} /> {f > 30 ? "Waage verbunden" : "Verbinde …"}
            </div>
            <div style={{ padding: "8px 14px", borderRadius: 999, border: `2px dashed #9AA8C7`, color: "#5D6B8E", fontWeight: 700, fontSize: 19 }}>Illustrative Darstellung</div>
          </div>
        </div>
        {/* weight card */}
        <div
          style={{
            margin: "26px 30px 0", borderRadius: 34, padding: "26px 32px", color: "#fff",
            background: `linear-gradient(135deg, ${C.blue} 0%, #1748C9 60%, ${C.navy2} 100%)`,
            boxShadow: "0 18px 40px rgba(31,107,255,0.35)",
            transform: `scale(${0.9 + 0.1 * pop(f, 80)})`, opacity: pr(f, 78, 84),
          }}
        >
          <div style={{ fontWeight: 700, fontSize: 24, opacity: 0.85 }}>Heute · Gewicht</div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 10 }}>
            <span style={{ fontWeight: 900, fontSize: 118, letterSpacing: -3 }}>{weight.toFixed(1).replace(".", ",")}</span>
            <span style={{ fontWeight: 800, fontSize: 40 }}>kg</span>
          </div>
          <div style={{ fontWeight: 600, fontSize: 21, opacity: 0.85, display: "flex", gap: 8, alignItems: "center" }}>
            <BT s={0.55} /> per Bluetooth übertragen
          </div>
        </div>
        {/* history */}
        <div style={{ margin: "30px 30px 0" }}>
          <div style={{ fontWeight: 900, fontSize: 30, color: C.navy, marginBottom: 12, opacity: pr(f, 100, 106) }}>Messverlauf</div>
          {History.map(([day, v], i) => {
            const at = 104 + i * 6;
            const p = pr(f, at, at + 10, EOUT);
            return (
              <div
                key={day}
                style={{
                  display: "flex", justifyContent: "space-between", alignItems: "center", background: "#fff", borderRadius: 22,
                  padding: "16px 24px", marginBottom: 10, boxShadow: "0 6px 16px rgba(14,20,48,0.08)",
                  transform: `translateX(${(1 - p) * 640}px)`, opacity: p,
                  border: i === 3 ? `3px solid ${C.blue}` : "3px solid transparent",
                }}
              >
                <span style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  <span style={{ width: 16, height: 16, borderRadius: 8, background: i === 3 ? C.blue : "#B8C6E6" }} />
                  <span style={{ fontWeight: 700, fontSize: 28, color: C.navy }}>{day}</span>
                </span>
                <span style={{ fontWeight: 900, fontSize: 30, color: C.navy }}>{v} kg</span>
              </div>
            );
          })}
        </div>
        {/* chart */}
        <div style={{ margin: "26px 30px 0", background: "#fff", borderRadius: 30, padding: "22px 22px 14px", boxShadow: "0 8px 22px rgba(14,20,48,0.08)", opacity: pr(f, 126, 132) }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ fontWeight: 900, fontSize: 30, color: C.navy }}>Entwicklung</div>
            <div style={{ fontWeight: 700, fontSize: 20, color: "#fff", background: C.navy, borderRadius: 999, padding: "6px 14px" }}>12 Messungen</div>
          </div>
          <svg width={cw} height={ch + 10} style={{ marginTop: 10, overflow: "visible" }}>
            <defs>
              <linearGradient id="area" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor={C.blue} stopOpacity={0.35} />
                <stop offset="1" stopColor={C.blue} stopOpacity={0} />
              </linearGradient>
              <clipPath id="reveal">
                <rect x={0} y={-20} width={cw * chartP} height={ch + 40} />
              </clipPath>
            </defs>
            {[0, 1, 2, 3].map((i) => (
              <line key={i} x1={0} x2={cw} y1={10 + i * 66} y2={10 + i * 66} stroke="#E3E9F5" strokeWidth={2} />
            ))}
            <path d={area} fill="url(#area)" clipPath="url(#reveal)" />
            <path d={d} fill="none" stroke={C.blue} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - chartP)} />
            {pts.map((p, i) => {
              const at = 130 + (i / (pts.length - 1)) * 26;
              return f > at ? <circle key={i} cx={p[0]} cy={p[1]} r={8 * pop(f, at)} fill="#fff" stroke={C.blue} strokeWidth={4} /> : null;
            })}
          </svg>
        </div>
        {/* body composition */}
        <div style={{ margin: "26px 30px 0" }}>
          <div style={{ fontWeight: 900, fontSize: 30, color: C.navy, marginBottom: 12, opacity: pr(f, 162, 168) }}>Geschätzte Körperwerte*</div>
          <div style={{ display: "flex", gap: 12 }}>
            {tiles.map((t) => {
              const p = pop(f, t.at);
              const r = 44, circ = 2 * Math.PI * r;
              const fill = pr(f, t.at, t.at + 16, EOUT) * t.p;
              return (
                <div key={t.k} style={{ flex: 1, background: "#fff", borderRadius: 26, padding: "18px 8px", textAlign: "center", boxShadow: "0 8px 20px rgba(14,20,48,0.08)", transform: `scale(${p})` }}>
                  <svg width={110} height={110}>
                    <circle cx={55} cy={55} r={r} fill="none" stroke="#E3E9F5" strokeWidth={12} />
                    <circle cx={55} cy={55} r={r} fill="none" stroke={C.blue} strokeWidth={12} strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={circ * (1 - fill)} transform="rotate(-90 55 55)" />
                  </svg>
                  <div style={{ fontWeight: 900, fontSize: 34, color: C.navy, marginTop: 4 }}>
                    {t.v}
                    <span style={{ fontSize: 20 }}> {t.u}</span>
                  </div>
                  <div style={{ fontWeight: 700, fontSize: 18, color: "#5D6B8E" }}>{t.k}</div>
                </div>
              );
            })}
          </div>
          <div style={{ fontWeight: 700, fontSize: 19, color: "#5D6B8E", marginTop: 14, opacity: pr(f, 184, 190), lineHeight: 1.3 }}>
            * Schätzwerte · Beispielwerte, illustrative Darstellung
          </div>
        </div>
      </div>
    </div>
  );
};
