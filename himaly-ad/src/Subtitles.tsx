import React from "react";
import { useCurrentFrame } from "remotion";
import { CHUNKS } from "./captions";
import { C, FONT } from "./theme";
import { pop } from "./anim";

/** TikTok-style word-synced captions: each word appears as it's spoken, the current word sits on an electric-blue pill. */
export const Subtitles: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const chunk = CHUNKS.find((c) => t >= c.start - 0.02 && t < c.end);
  if (!chunk) return null;
  const cf = Math.round(chunk.start * 30);
  const enter = pop(f, cf, 12, 220, 0.6);
  return (
    <div
      style={{
        position: "absolute",
        left: 60,
        right: 60,
        top: 300,
        transform: `translate(0,-50%) scale(${0.85 + 0.15 * enter})`,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        alignItems: "center",
        gap: "6px 14px",
        fontFamily: FONT,
        fontWeight: 900,
        fontSize: 78,
        lineHeight: 1.1,
      }}
    >
      {chunk.words.map((w, i) => {
        const wf = Math.round(w.s * 30);
        const shown = f >= wf - 1;
        const next = chunk.words[i + 1];
        const active = shown && (!next || f < Math.round(next.s * 30) - 1);
        const p = pop(f, wf - 1, 12, 260, 0.5);
        return (
          <span
            key={i}
            style={{
              position: "relative",
              display: "inline-block",
              padding: "2px 16px 8px",
              borderRadius: 18,
              opacity: shown ? 1 : 0,
              transform: `scale(${shown ? 0.7 + 0.3 * p : 0.7}) rotate(${active ? -2 : 0}deg)`,
              background: active ? C.blue : "transparent",
              boxShadow: active ? `0 0 0 6px ${C.navy}, 0 10px 30px rgba(31,107,255,0.5)` : "none",
              color: active ? "#fff" : w.e ? "#7FB0FF" : "#fff",
              WebkitTextStroke: active ? "0px" : `14px ${C.navy}`,
              paintOrder: "stroke fill",
              textShadow: active ? "none" : `0 6px 0 ${C.navy}`,
            }}
          >
            {w.w}
          </span>
        );
      })}
    </div>
  );
};
