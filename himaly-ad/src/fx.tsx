import React from "react";
import { C } from "./theme";
import { hash, pop, wob } from "./anim";

/** 4-point sparkle star */
export const Sparkle: React.FC<{ x: number; y: number; s: number; color?: string; rot?: number; opacity?: number }> = ({ x, y, s, color = "#fff", rot = 0, opacity = 1 }) => (
  <path
    transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}
    d="M0,-40 C4,-8 8,-4 40,0 C8,4 4,8 0,40 C-4,8 -8,4 -40,0 C-8,-4 -4,-8 0,-40Z"
    fill={color}
    opacity={opacity}
  />
);

/** rising bubbles field */
export const Bubbles: React.FC<{ f: number; n?: number; w?: number; h?: number; color?: string; seed?: number; speed?: number }> = ({ f, n = 18, w = 1080, h = 1920, color = C.blueGlow, seed = 1, speed = 1 }) => (
  <g>
    {Array.from({ length: n }).map((_, i) => {
      const r = 6 + hash(i * 3 + seed) * 22;
      const sp = (1.5 + hash(i * 7 + seed) * 3) * speed;
      const x0 = hash(i * 11 + seed) * w;
      const y = h + 60 - ((f * sp + hash(i * 13 + seed) * h * 1.3) % (h + 160));
      const x = x0 + wob(f, 0.05 + hash(i) * 0.05, 14, i);
      return <circle key={i} cx={x} cy={y} r={r} fill="none" stroke={color} strokeWidth={3} opacity={0.25 + hash(i * 5) * 0.3} />;
    })}
  </g>
);

/** burst of particles from a point, starting at frame `at` */
export const Burst: React.FC<{ f: number; at: number; x: number; y: number; n?: number; dist?: number; colors?: string[]; size?: number; seed?: number; dur?: number }> = ({
  f, at, x, y, n = 14, dist = 320, colors = [C.blue, "#fff", C.cream], size = 1, seed = 3, dur = 22,
}) => {
  const t = (f - at) / dur;
  if (t < 0 || t > 1) return null;
  const e = 1 - (1 - t) ** 3;
  return (
    <g>
      {Array.from({ length: n }).map((_, i) => {
        const a = (i / n) * Math.PI * 2 + hash(i + seed) * 0.5;
        const d = dist * (0.6 + hash(i * 3 + seed) * 0.6) * e;
        const s = (1 - t) * size * (0.5 + hash(i * 5 + seed) * 0.7);
        const col = colors[i % colors.length];
        return i % 2 ? (
          <Sparkle key={i} x={x + Math.cos(a) * d} y={y + Math.sin(a) * d} s={s * 0.9} color={col} rot={t * 90} />
        ) : (
          <circle key={i} cx={x + Math.cos(a) * d} cy={y + Math.sin(a) * d} r={14 * s} fill={col} />
        );
      })}
    </g>
  );
};

/** expanding ring */
export const Ring: React.FC<{ f: number; at: number; x: number; y: number; r0?: number; r1?: number; dur?: number; color?: string; w?: number }> = ({ f, at, x, y, r0 = 40, r1 = 500, dur = 18, color = C.blueGlow, w = 10 }) => {
  const t = (f - at) / dur;
  if (t < 0 || t > 1) return null;
  const e = 1 - (1 - t) ** 3;
  return <circle cx={x} cy={y} r={r0 + (r1 - r0) * e} fill="none" stroke={color} strokeWidth={w * (1 - t)} opacity={1 - t} />;
};

/** scale-in pop helper returning a transform string */
export const popT = (f: number, at: number, x: number, y: number, base = 1, rot = 0) => {
  const p = pop(f, at);
  return `translate(${x},${y}) rotate(${rot * (1 - p)}) scale(${base * p})`;
};

/** horizontal speed streaks */
export const Streaks: React.FC<{ f: number; opacity: number; dir?: 1 | -1; color?: string; seed?: number }> = ({ f, opacity, dir = 1, color = C.blueGlow, seed = 9 }) => {
  if (opacity <= 0) return null;
  return (
    <g opacity={opacity}>
      {Array.from({ length: 16 }).map((_, i) => {
        const y = hash(i * 5 + seed) * 1920;
        const len = 200 + hash(i * 7 + seed) * 600;
        const x = ((f * 90 * dir + hash(i * 3 + seed) * 2400) % 2400) - 600;
        return <rect key={i} x={dir > 0 ? x : 1080 - x - len} y={y} width={len} height={4 + hash(i) * 10} rx={6} fill={i % 3 ? color : "#fff"} opacity={0.5 + hash(i * 9) * 0.5} />;
      })}
    </g>
  );
};
