import words from './words.json';
export const FPS = 30;
export const TOTAL_S = 34.4;
export const TOTAL_FRAMES = TOTAL_S * FPS;
export type Word = {w: string; s: number; e: number};
export const WORDS = words as Word[];
export const f = (s: number) => Math.round(s * FPS);

// Scene boundaries in seconds (global time)
export const SC = {
  s1: [0, 7.0],
  car: [7.0, 8.45],
  love: [8.45, 9.95],
  knows: [9.95, 12.45],
  compare: [12.45, 16.85],
  cried: [16.85, 19.35],
  plan: [19.35, 22.15],
  late: [22.15, 23.7],
  road: [23.7, 25.8],
  s6: [25.8, 34.4],
} as const;

export const COLORS = {
  bg: '#000000',
  figure: '#CFCFCF',
  text: '#FFFFFF',
  red: '#FF2A1F',
  warm: '#FFF1DE',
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
export const HIGHLIGHT: Record<number, string> = {};

export const wordT = (i: number) => WORDS[i].s;
