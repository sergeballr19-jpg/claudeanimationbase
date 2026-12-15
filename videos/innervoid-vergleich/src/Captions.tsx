import React from 'react';
import {WORDS, clamp, back, prog} from './anim';
import {C} from './Kid';

export type CapPos = 'top' | 'bottom' | 'midL' | 'midR' | 'center' | 'topL' | 'topR' | 'botL' | 'botR';

const KEY = new Set([
  'weiter', 'mich', 'vergleich', 'zehn', 'sekunden', 'chaos', 'spät', 'hinter', 'geweint', 'plan', 'echt', 'automatisch', '1954',
  'tausende', 'beneidest', 'nachts', 'lautesten', 'müde', 'handy', 'dreißig', 'minuten', 'einsam', 'letztem', 'jahr', 'schritt', 'rede',
  'eigenen', 'erstens', 'zweitens', 'drittens', 'automatisch', 'niemand', 'gehirn',
]);
const norm = (w: string) => w.toLowerCase().replace(/[^a-zäöüß0-9]/g, '');
const DISPLAY: Record<string, string> = {dreißig: '30'};

export const isKey = (w: string) => KEY.has(norm(w));

const POS: Record<CapPos, {x: number; y: number; align: 'center' | 'left' | 'right'}> = {
  top: {x: 960, y: 150, align: 'center'},
  bottom: {x: 960, y: 935, align: 'center'},
  center: {x: 960, y: 540, align: 'center'},
  midL: {x: 520, y: 520, align: 'center'},
  midR: {x: 1400, y: 520, align: 'center'},
  topL: {x: 540, y: 170, align: 'center'},
  topR: {x: 1380, y: 170, align: 'center'},
  botL: {x: 540, y: 920, align: 'center'},
  botR: {x: 1380, y: 920, align: 'center'},
};

export const Captions: React.FC<{t: number; pos: CapPos}> = ({t, pos}) => {
  let idx = -1;
  for (let i = 0; i < WORDS.length; i++) {
    const w = WORDS[i];
    const next = WORDS[i + 1];
    const hold = isKey(w.w) ? 0.55 : 0.28;
    const end = Math.min(next ? next.s - 0.01 : 1e9, w.e + hold);
    if (t >= w.s - 0.03 && t < end) { idx = i; break; }
  }
  if (idx < 0) return null;
  const w = WORDS[idx];
  const key = isKey(w.w);
  const n = norm(w.w);
  const text = (DISPLAY[n] ?? w.w.replace(/[.,!?:;…"„“]/g, '')).toUpperCase();
  const fill = key ? C.yellow : w.spk === 'D' ? C.mint : C.lila;
  const fp = clamp((t - w.s) / Math.max(0.1, w.e - w.s));
  const pop = prog(t, w.s - 0.03, w.s + 0.13, back);
  const sc = (key ? 0.72 : 0.82) + (key ? 0.28 : 0.18) * pop;
  const base = key ? 148 : 124;
  const fs = Math.min(base, 1700 / (text.length * 0.7));
  const p = POS[pos];
  const style: React.CSSProperties = {
    fontFamily: 'Inter', fontWeight: 900, fontSize: fs, letterSpacing: '-0.03em', lineHeight: 1, whiteSpace: 'nowrap',
  };
  return (
    <div style={{position: 'absolute', left: p.x, top: p.y, transform: `translate(-50%, -50%) scale(${sc})`, opacity: clamp(pop * 3)}}>
      <div style={{...style, color: C.cream, textShadow: '0 6px 0 rgba(20,10,40,0.55), 0 10px 30px rgba(10,5,25,0.75), 0 0 4px rgba(10,5,25,0.6)'}}>{text}</div>
      <div style={{...style, position: 'absolute', left: 0, top: 0, color: fill, clipPath: `inset(-20% ${(1 - fp) * 100}% -20% -5%)`}}>{text}</div>
    </div>
  );
};
