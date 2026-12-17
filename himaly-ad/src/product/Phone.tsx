import React from "react";

/** Generic smartphone frame (no brand), screen content passed as children. Aspect 9:19.5 */
export const Phone: React.FC<{ width: number; children?: React.ReactNode; glow?: number; style?: React.CSSProperties }> = ({ width, children, glow = 0, style }) => {
  const w = width;
  const h = w * 2.05;
  return (
    <div
      style={{
        position: "relative",
        width: w,
        height: h,
        borderRadius: w * 0.14,
        background: "linear-gradient(145deg, #2a3358, #0b1029 55%, #1b2247)",
        padding: w * 0.035,
        boxSizing: "border-box",
        boxShadow: `0 ${w * 0.06}px ${w * 0.12}px rgba(3,8,30,0.45), inset 0 0 0 ${w * 0.008}px #3b4677${glow ? `, 0 0 ${w * 0.25 * glow}px rgba(80,150,255,${0.55 * glow})` : ""}`,
        ...style,
      }}
    >
      <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: w * 0.11, overflow: "hidden", background: "#F7F9FD" }}>
        {children}
        <div
          style={{
            position: "absolute",
            top: w * 0.03,
            left: "50%",
            transform: "translateX(-50%)",
            width: w * 0.28,
            height: w * 0.075,
            borderRadius: w * 0.04,
            background: "#0b1029",
          }}
        />
      </div>
    </div>
  );
};
