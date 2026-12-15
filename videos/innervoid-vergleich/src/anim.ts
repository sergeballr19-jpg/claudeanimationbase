import {Easing, interpolate} from 'remotion';
import WORDS_RAW from './words.json';
import SEGS from './segs.json';

export const FPS = 60;
export type Word = {w: string; s: number; e: number; spk: 'D' | 'M'; seg: number};
export const WORDS = WORDS_RAW as Word[];
export const SEG = (SEGS as any).segs as {id: number; spk: string; s: number; e: number; text: string}[];
export const TOTAL = (SEGS as any).total as number;

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const eo = Easing.out(Easing.cubic);
export const ei = Easing.in(Easing.cubic);
export const eio = Easing.inOut(Easing.cubic);
export const back = Easing.out(Easing.back(1.6));
export const softBack = Easing.out(Easing.back(1.15));
export const prog = (t: number, a: number, b: number, ease: (x: number) => number = eio) =>
  interpolate(t, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});

// start time of a word inside a segment (first match, or nth)
export const wt = (seg: number, text: string, nth = 0) => {
  const list = WORDS.filter((w) => w.seg === seg && w.w.toLowerCase().replace(/[^a-zäöüß0-9]/g, '').startsWith(text.toLowerCase()));
  if (!list[nth]) throw new Error(`word not found ${seg} ${text}`);
  return list[nth].s;
};
export const segS = (i: number) => SEG[i].s;
export const segE = (i: number) => SEG[i].e;

// mouth openness 0..1 for a speaker at time t
export const mouth = (spk: 'D' | 'M', t: number) => {
  for (const w of WORDS) {
    if (w.spk !== spk) continue;
    if (t >= w.s - 0.02 && t <= w.e + 0.02) {
      const k = (t - w.s) / Math.max(0.08, w.e - w.s);
      return 0.35 + 0.65 * Math.abs(Math.sin(k * Math.PI * Math.max(1, Math.round((w.e - w.s) / 0.14))));
    }
  }
  return 0;
};

// deterministic hash
export const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export const blinkAt = (t: number, seed = 0) => {
  const period = 3.1 + seed * 0.7;
  const p = (t + seed * 1.3) % period;
  return p < 0.13 ? 1 - Math.abs(p - 0.065) / 0.065 : 0; // 0 open -> 1 closed
};
