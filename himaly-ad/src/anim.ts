import { Easing, interpolate, spring } from "remotion";

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const EIO = Easing.bezier(0.65, 0, 0.35, 1);
export const EOUT = Easing.bezier(0.16, 1, 0.3, 1);
export const EIN = Easing.bezier(0.7, 0, 0.84, 0);
export const EBACK = Easing.bezier(0.34, 1.56, 0.64, 1);

/** tween f in [a,b] from v0 to v1 (clamped) */
export const tw = (f: number, a: number, b: number, v0: number, v1: number, e: (t: number) => number = EIO) =>
  interpolate(f, [a, b], [v0, v1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });

/** progress 0..1 */
export const pr = (f: number, a: number, b: number, e: (t: number) => number = EIO) => tw(f, a, b, 0, 1, e);

/** bouncy spring starting at `at` */
export const pop = (f: number, at: number, damping = 11, stiffness = 170, mass = 0.8) =>
  spring({ frame: f - at, fps: 30, config: { damping, stiffness, mass } });

export const soft = (f: number, at: number) => spring({ frame: f - at, fps: 30, config: { damping: 20, stiffness: 120 } });

export const wob = (f: number, speed = 0.1, amp = 1, ph = 0) => Math.sin(f * speed + ph) * amp;

/** pseudo-random 0..1 from a number */
export const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/** decaying camera shake */
export const shake = (f: number, at: number, dur = 12, amp = 18) => {
  const t = f - at;
  if (t < 0 || t > dur) return { x: 0, y: 0, r: 0 };
  const k = (1 - t / dur) ** 2 * amp;
  return { x: Math.sin(t * 2.7) * k, y: Math.cos(t * 3.9) * k * 0.8, r: Math.sin(t * 2.1) * k * 0.05 };
};

/** blink: returns eye openness (0..1) with blinks at listed frames */
export const blink = (f: number, at: number[]) => {
  let o = 1;
  for (const b of at) {
    const d = f - b;
    if (d >= 0 && d < 6) o = Math.min(o, Math.abs(d - 2.5) / 2.5);
  }
  return Math.max(0.08, o);
};

/** piecewise eased keyframes: [[frame, ...values]] → values at f (holds outside range) */
export const keys = (f: number, kf: number[][], e: (t: number) => number = EIO): number[] => {
  if (f <= kf[0][0]) return kf[0].slice(1);
  for (let i = 0; i < kf.length - 1; i++) {
    const a = kf[i], b = kf[i + 1];
    if (f <= b[0]) {
      const t = e((f - a[0]) / Math.max(1e-6, b[0] - a[0]));
      return a.slice(1).map((v, j) => v + (b[j + 1] - v) * t);
    }
  }
  return kf[kf.length - 1].slice(1);
};

import { createContext, useContext } from "react";
import { useCurrentFrame } from "remotion";
/** scenes may start a few frames early (for transitions); their local f stays aligned to the scene start */
export const LeadCtx = createContext(0);
export const useSceneFrame = () => useCurrentFrame() - useContext(LeadCtx);
