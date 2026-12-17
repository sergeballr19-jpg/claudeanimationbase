import React from "react";
import { FONT } from "../theme";

/**
 * The black Himaly smart scale, drawn flat (2D, top view) to match the product photo:
 * square black glass, grey rounded rim, four round brushed-silver sensors in the corners,
 * small logo mark + "Himaly" wordmark centred, hidden white LED display.
 */
export const HimalyScale: React.FC<{
  size: number;
  display?: string;
  displayOn?: number; // 0..1
  glare?: number; // -0.3..1.3 position of moving glare band (<0 or >1 hidden)
  sensorGlow?: number;
  style?: React.CSSProperties;
}> = ({ size, display = "78,4", displayOn = 0, glare = -1, sensorGlow = 0, style }) => {
  const s = size;
  const sensor = (cx: number, cy: number, k: number) => (
    <div
      key={k}
      style={{
        position: "absolute",
        left: (cx - 0.091) * s,
        top: (cy - 0.091) * s,
        width: 0.182 * s,
        height: 0.182 * s,
        borderRadius: "50%",
        background:
          "radial-gradient(circle at 50% 50%, rgba(255,255,255,0.0) 0 8%, rgba(0,0,0,0) 9%), conic-gradient(from 20deg, #2c2d31, #9fa2a8 9%, #3c3d42 20%, #c9cbd0 33%, #35363b 45%, #a3a6ac 58%, #2f3034 70%, #d3d5da 83%, #3a3b40 92%, #2c2d31)",
        boxShadow: `inset 0 0 0 ${0.006 * s}px #121316, inset 0 ${0.01 * s}px ${0.02 * s}px rgba(255,255,255,0.25), inset 0 -${0.012 * s}px ${0.02 * s}px rgba(0,0,0,0.6), 0 0 0 ${0.004 * s}px #4a4c52${
          sensorGlow > 0 ? `, 0 0 ${0.08 * s * sensorGlow}px ${0.01 * s}px rgba(94,161,255,${0.9 * sensorGlow})` : ""
        }`,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: "30%",
          borderRadius: "50%",
          background: "radial-gradient(circle, #8d9096 0%, #4a4c51 70%, #2e2f33 100%)",
          opacity: 0.55,
        }}
      />
    </div>
  );
  return (
    <div
      style={{
        position: "relative",
        width: s,
        height: s,
        borderRadius: 0.11 * s,
        background: "linear-gradient(150deg, #6b6f77 0%, #3a3c42 30%, #232428 70%, #3d4046 100%)",
        boxShadow: `0 ${0.05 * s}px ${0.09 * s}px rgba(5,10,30,0.55), 0 ${0.012 * s}px ${0.02 * s}px rgba(0,0,0,0.5)`,
        ...style,
      }}
    >
      {/* glass */}
      <div
        style={{
          position: "absolute",
          inset: 0.022 * s,
          borderRadius: 0.092 * s,
          overflow: "hidden",
          background: "linear-gradient(165deg, #1d1e22 0%, #0a0a0c 45%, #050506 70%, #111215 100%)",
          boxShadow: `inset 0 0 0 ${0.004 * s}px #000`,
        }}
      >
        {/* static reflection */}
        <div
          style={{
            position: "absolute",
            left: "-20%",
            top: "-60%",
            width: "80%",
            height: "160%",
            transform: "rotate(28deg)",
            background: "linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.07) 40%, rgba(255,255,255,0.02) 100%)",
          }}
        />
        {/* moving glare */}
        {glare > -0.5 && glare < 1.5 && (
          <div
            style={{
              position: "absolute",
              left: `${-60 + glare * 160}%`,
              top: "-50%",
              width: "28%",
              height: "200%",
              transform: "rotate(25deg)",
              background: "linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.28) 50%, rgba(255,255,255,0) 100%)",
            }}
          />
        )}
        {/* LED display */}
        {displayOn > 0 && (
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 0.575 * s,
              textAlign: "center",
              fontFamily: FONT,
              fontWeight: 700,
              fontSize: 0.085 * s,
              color: "#FFFFFF",
              opacity: displayOn,
              letterSpacing: 0.004 * s,
              textShadow: `0 0 ${0.02 * s}px rgba(255,255,255,0.9), 0 0 ${0.05 * s}px rgba(130,180,255,0.8)`,
            }}
          >
            {display}
            <span style={{ fontSize: 0.04 * s, marginLeft: 0.01 * s, fontWeight: 600 }}>kg</span>
          </div>
        )}
      </div>
      {sensor(0.165, 0.305, 0)}
      {sensor(0.835, 0.305, 1)}
      {sensor(0.165, 0.79, 2)}
      {sensor(0.835, 0.79, 3)}
      {/* logo */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 0.425 * s, display: "flex", justifyContent: "center", alignItems: "center", gap: 0.006 * s }}>
        <div style={{ width: 0.034 * s, height: 0.03 * s, borderRadius: "50%", background: "#f2f2f2" }} />
        <div style={{ width: 0.018 * s, height: 0.016 * s, borderRadius: "50%", background: "#f2f2f2", marginLeft: -0.01 * s }} />
        <div style={{ width: 0.009 * s, height: 0.009 * s, borderRadius: "50%", background: "#e8e8e8", marginLeft: 0.004 * s }} />
        <div style={{ width: 0.008 * s, height: 0.008 * s, borderRadius: "50%", background: "#e8e8e8" }} />
      </div>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 0.465 * s,
          textAlign: "center",
          fontFamily: "Helvetica, Arial, sans-serif",
          fontWeight: 500,
          fontSize: 0.038 * s,
          color: "#ECECEC",
          letterSpacing: 0.001 * s,
        }}
      >
        Himaly
      </div>
    </div>
  );
};
