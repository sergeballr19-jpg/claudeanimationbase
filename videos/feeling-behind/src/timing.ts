import words from './words.json';
export const FPS = 30;
export const TOTAL_S = 34;
export const TOTAL_FRAMES = TOTAL_S * FPS;
export type Word = {w: string; s: number; e: number};
export const WORDS = words as Word[];
export const f = (s: number) => Math.round(s * FPS);

// Scene boundaries in seconds (global time)
export const SC = {
  s1: [0, 6.45],
  s2: [6.2, 12.1],
  s3: [11.9, 16.35],
  s4: [16.1, 21.75],
  s5: [21.5, 25.3],
  s6: [24.85, TOTAL_S],
} as const;

export const COLORS = {
  bg: '#142338',
  figure: '#A3B5C9',
  text: '#F1F5F9',
  pressure: '#A855F7',
  hope: '#FFC857',
  phone: '#38D9FF',
};

// word-index chunks, 2-6 words each (closing question is two lines)
export const CHUNKS: {from: number; to: number; to2?: number}[] = [
  {from: 0, to: 2}, {from: 3, to: 6}, {from: 7, to: 8}, {from: 9, to: 12}, {from: 13, to: 15},
  {from: 16, to: 19}, {from: 20, to: 22}, {from: 23, to: 25}, {from: 26, to: 28},
  {from: 29, to: 31}, {from: 32, to: 34}, {from: 35, to: 39},
  {from: 40, to: 45}, {from: 46, to: 51},
  {from: 52, to: 54}, {from: 55, to: 59},
  {from: 60, to: 64}, {from: 65, to: 70},
  {from: 71, to: 74, to2: 77},
];

// word index -> highlight color
export const HIGHLIGHT: Record<number, string> = {
  4: COLORS.pressure, // ahead
  12: COLORS.phone, // phone
  19: COLORS.pressure, 22: COLORS.pressure, 28: COLORS.pressure,
  37: COLORS.pressure, 38: COLORS.pressure, 39: COLORS.pressure, // best ten seconds
  53: COLORS.hope, 54: COLORS.hope, // not late
  58: COLORS.hope, 59: COLORS.hope, // different road
  67: COLORS.hope, 68: COLORS.hope, 69: COLORS.hope, // one small step
};

export const wordT = (i: number) => WORDS[i].s;
