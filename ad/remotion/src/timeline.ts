// All timing in one place. 30 fps, 450 frames = 15.0 s exactly.
export const FPS = 30;
export const TOTAL = 450;
export const W = 1080;
export const H = 1920;

export const s = (sec: number) => Math.round(sec * FPS);

// Shots: [from, to) in frames. `src` = clip file, `in` = source in-point (s).
export const SHOTS = {
  s1: {from: 0, to: 60, src: 'clips/c1.mp4', in: 1.0},
  s2: {from: 60, to: 105, src: 'clips/c2.mp4', in: 1.05},
  s3: {from: 105, to: 174, src: 'clips/c3.mp4', in: 0.0},
  s4: {from: 174, to: 198, src: 'clips/c4.mp4', in: 0.7},
  s5: {from: 198, to: 315},
  s6: {from: 315, to: 375, src: 'clips/c6.mp4', in: 0.2},
  s7: {from: 375, to: 450, src: 'clips/c7.mp4', in: 0.5},
} as const;

export type Speaker = 'J1' | 'J2';

// Voice lines: file in public/vo_p, placed at `at` seconds.
// Word times are from the TTS alignment of the ORIGINAL file; the processed
// file had `trim` seconds cut from the head and was sped up by `speed`.
export type Word = {t: string; s: number; e: number; key?: boolean};
export type Line = {
  id: string;
  speaker: Speaker;
  at: number;
  trim: number;
  speed: number;
  chunks: Word[][];
};

export const LINES: Line[] = [
  {
    id: 'j1a', speaker: 'J1', at: 0.1, trim: 0.04, speed: 1.1,
    chunks: [
      [{t: 'Bro,', s: 0.08, e: 0.48}, {t: 'warum', s: 0.56, e: 0.88}],
      [{t: 'laggt', s: 0.96, e: 1.2}, {t: 'das', s: 1.28, e: 1.44}, {t: 'so?!', s: 1.52, e: 2.0}],
    ],
  },
  {
    id: 'j2a', speaker: 'J2', at: 1.98, trim: 0.1, speed: 1.2,
    chunks: [
      [{t: 'Du', s: 0.144, e: 0.24}, {t: 'zockst', s: 0.24, e: 0.48}, {t: 'auf', s: 0.56, e: 0.72}],
      [{t: '60 Hertz?!', s: 0.8, e: 2.0, key: true}],
    ],
  },
  {
    id: 'j1b', speaker: 'J1', at: 3.48, trim: 0.12, speed: 1.3,
    chunks: [
      [{t: 'Soll', s: 0.16, e: 0.32}, {t: 'ich', s: 0.4, e: 0.48}, {t: 'jetzt', s: 0.56, e: 0.88}],
      [{t: '500 Euro', s: 0.96, e: 2.24, key: true}],
      [{t: 'ausgeben?!', s: 2.32, e: 3.05}],
    ],
  },
  {
    id: 'j2b', speaker: 'J2', at: 5.78, trim: 0.44, speed: 1.25,
    chunks: [[{t: 'Nee.', s: 0.48, e: 1.16}], [{t: 'Guck!', s: 1.36, e: 1.78}]],
  },
  {
    id: 'j2c', speaker: 'J2', at: 6.68, trim: 0.04, speed: 1.2,
    chunks: [
      [{t: '300 Hz,', s: 0.08, e: 1.08, key: true}],
      [{t: '24,5 Zoll,', s: 1.2, e: 2.76}],
      [{t: 'Full', s: 2.8, e: 2.96}, {t: 'HD', s: 3.04, e: 3.44}],
      [{t: 'mit', s: 3.92, e: 4.0}, {t: 'Boxen!', s: 4.08, e: 4.57}],
    ],
  },
  {
    id: 'j1c', speaker: 'J1', at: 10.62, trim: 0.18, speed: 1.0,
    chunks: [
      [{t: 'Und', s: 0.22, e: 0.32}, {t: 'das', s: 0.32, e: 0.56}],
      [{t: 'so', s: 0.64, e: 0.96}, {t: 'günstig?!', s: 1.04, e: 1.75}],
    ],
  },
  {
    id: 'j2d', speaker: 'J2', at: 12.72, trim: 0.2, speed: 1.0,
    chunks: [
      [{t: 'Link', s: 0.24, e: 0.48}, {t: 'unten', s: 0.56, e: 0.8}],
      [{t: 'im', s: 0.88, e: 0.96}, {t: 'Shop!', s: 1.12, e: 1.38}],
    ],
  },
];

// Map an original-file word time to absolute video seconds.
export const abs = (l: Line, t: number) => l.at + (t - l.trim) / l.speed;

// Sound effects: file, start (s), volume, optional source in-point and length.
export const SFX: {f: string; at: number; v: number; in?: number; len?: number}[] = [
  {f: 'sfx/glitch.mp3', at: 0.0, v: 0.55},
  {f: 'sfx/glitch.mp3', at: 0.95, v: 0.4},
  {f: 'sfx/thump.mp3', at: 1.12, v: 1.0, in: 0.22},
  {f: 'sfx/whoosh.mp3', at: 1.82, v: 0.8, in: 0.55},
  {f: 'sfx/kaching.mp3', at: 4.45, v: 0.75},
  {f: 'sfx/trombone.mp3', at: 5.2, v: 0.5, len: 1.0},
  {f: 'sfx/whoosh.mp3', at: 5.95, v: 0.7, in: 0.55},
  {f: 'sfx/bassdrop.mp3', at: 6.3, v: 1.0},
  {f: 'sfx/scratch.mp3', at: 10.45, v: 0.8},
  {f: 'sfx/whoosh.mp3', at: 12.4, v: 0.5, in: 0.55},
];

// Product badges (facts from the shop listing only) popping on J2's words.
const j2c = LINES.find((l) => l.id === 'j2c')!;
export const BADGES = [
  {label: '300 Hz', at: abs(j2c, 0.08)},
  {label: '24,5"', at: abs(j2c, 1.2)},
  {label: 'Full HD', at: abs(j2c, 2.8)},
  {label: 'Lautsprecher', at: abs(j2c, 4.08), icon: 'speaker' as const},
];
