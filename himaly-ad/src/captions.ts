import { VO_START } from "./timing";

/** Word timings from the ElevenLabs alignment of each voice-over take (seconds, relative to the take).
 *  Each inner array is one subtitle "chunk". `e` = emphasised keyword (electric blue). */
type W = { w: string; s: number; e?: boolean };
const RAW: W[][][] = [
  [
    [{ w: "Deine", s: 0.08 }, { w: "Waage", s: 0.4 }, { w: "hat", s: 0.8 }],
    [{ w: "ein", s: 0.96 }, { w: "Gedächtnis", s: 1.08, e: true }],
    [{ w: "wie", s: 1.76 }, { w: "ein", s: 1.96 }, { w: "Goldfisch.", s: 2.16, e: true }],
  ],
  [
    [{ w: "Sie", s: 0 }, { w: "zeigt", s: 0.24 }, { w: "dir", s: 0.52 }],
    [{ w: "eine", s: 0.64 }, { w: "Zahl", s: 0.88, e: true }, { w: "an", s: 1.28 }],
    [{ w: "und", s: 1.68 }, { w: "beim", s: 1.92 }, { w: "nächsten", s: 2.16 }, { w: "Mal", s: 2.56 }],
    [{ w: "weißt", s: 2.88 }, { w: "du", s: 3.147 }, { w: "kaum", s: 3.28, e: true }, { w: "noch,", s: 3.6 }],
    [{ w: "was", s: 3.867 }, { w: "vorher", s: 4.0, e: true }, { w: "war.", s: 4.4 }],
  ],
  [
    [{ w: "Aber", s: 0.069 }, { w: "diese", s: 0.4 }],
    [{ w: "smarte", s: 0.8, e: true }, { w: "Waage", s: 1.2, e: true }],
    [{ w: "funktioniert", s: 1.68 }, { w: "anders.", s: 2.32, e: true }],
  ],
  [
    [{ w: "Sie", s: 0 }, { w: "verbindet", s: 0.24 }, { w: "sich", s: 0.6 }],
    [{ w: "per", s: 0.88 }, { w: "Bluetooth", s: 1.1, e: true }],
    [{ w: "mit", s: 1.6 }, { w: "deinem", s: 1.72 }, { w: "Handy", s: 2.0 }],
    [{ w: "und", s: 2.48 }, { w: "zeigt", s: 2.76 }, { w: "dir", s: 2.96 }],
    [{ w: "deine", s: 3.08 }, { w: "Messwerte,", s: 3.4, e: true }],
    [{ w: "Entwicklungen", s: 4.24, e: true }],
    [{ w: "und", s: 5.08 }, { w: "geschätzte", s: 5.32 }, { w: "Körperwerte", s: 5.76, e: true }],
    [{ w: "in", s: 6.56 }, { w: "einer", s: 6.72 }, { w: "App.", s: 7.0, e: true }],
  ],
  [
    [{ w: "Und", s: 0.137 }, { w: "das", s: 0.24 }, { w: "Ganze", s: 0.56 }],
    [{ w: "für", s: 0.96 }, { w: "aktuell", s: 1.24 }, { w: "nur", s: 1.56 }],
    [{ w: "17", s: 1.84, e: true }, { w: "Euro", s: 2.4, e: true }, { w: "49", s: 2.68, e: true }],
    [{ w: "im", s: 3.36 }, { w: "TikTok", s: 3.52, e: true }, { w: "Shop.", s: 4.04, e: true }],
    [{ w: "Den", s: 4.56 }, { w: "Link", s: 4.84, e: true }],
    [{ w: "findest", s: 5.08 }, { w: "du", s: 5.36 }, { w: "unten.", s: 5.52, e: true }],
  ],
];
// end of speech per take (from silence detection)
const ENDS = [2.87, 4.63, 2.83, 7.05, 5.82];

export type Chunk = { start: number; end: number; words: { w: string; s: number; e: boolean }[] };

export const CHUNKS: Chunk[] = RAW.flatMap((take, ti) => {
  const off = VO_START[ti];
  return take.map((chunk, ci) => {
    const next = take[ci + 1];
    const start = off + chunk[0].s;
    const end = next ? off + next[0].s : off + ENDS[ti] + 0.25;
    return { start, end, words: chunk.map((x) => ({ w: x.w, s: off + x.s, e: !!x.e })) };
  });
});
