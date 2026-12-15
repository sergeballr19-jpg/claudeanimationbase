import React from 'react';
import {Kid, C, Pal, KID_PAL} from './Kid';
import {Ghost} from './Ghost';
import {Space, Island, Room, W, H} from './World';
import {
  HighlightCard, BigPhone, Hand, Scale, Clock, Board, BrainPanel, Book, House, Tiny, Timer, Calendar, Badge, Steps, Bench, Bubble,
} from './Props';
import {wt, segS, mouth, prog, back, softBack, eo, eio, ei, lerp, clamp, hash, TOTAL} from './anim';
import type {CapPos} from './Captions';

export type Tr = 'cut' | 'pop' | 'whip' | 'zoom' | 'whipL' | 'fade';
export type Shot = {s: number; cap: CapPos; tr: Tr; cam: [number, number, number, number, number, number]; r: (t: number, lt: number) => React.ReactNode};

const SV: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0, overflow: 'visible', ...style}}>{children}</svg>
);
const kidM = (t: number) => mouth('D', t);
const ghM = (t: number) => mouth('M', t);

// palettes for other people
const PALS: Pal[] = [
  {hoodie: '#FE6E7D', hoodieD: '#D9505F', hair: '#2A1E3D', skin: '#D9A27E', skinD: '#B9805E', pants: '#2B3A67', clip: null},
  {hoodie: '#8A9BD8', hoodieD: '#6C7CBC', hair: '#6B3A2A', skin: '#F6C9A6', skinD: '#E0A985', pants: '#3A2E5E', clip: null},
  {hoodie: '#FCCC6C', hoodieD: '#DFAE4E', hair: '#1E1830', skin: '#A8714F', skinD: '#8A5638', pants: '#2B3A67', clip: null},
  {hoodie: '#C6B4FC', hoodieD: '#A592E0', hair: '#C77B3A', skin: '#F6D2B6', skinD: '#E0B090', pants: '#30285A', clip: null},
  {hoodie: '#FF9A5A', hoodieD: '#E07A3A', hair: '#3D2A5C', skin: '#E8B58E', skinD: '#C8956E', pants: '#2B3A67', clip: null},
];
const HAIRS: ('long' | 'buzz' | 'bun' | 'kid')[] = ['long', 'buzz', 'bun', 'long', 'buzz'];

// soft dark gradient behind captions for readability on busy shots
const CapShade: React.FC<{y: 'top' | 'bottom'}> = ({y}) => (
  <div style={{position: 'absolute', left: 0, right: 0, height: 300, [y]: 0, background: `linear-gradient(${y === 'top' ? '180deg' : '0deg'}, rgba(12,8,28,0.55), rgba(12,8,28,0))`}} />
);

// sparkle burst (name entrance)
const Rays: React.FC<{x: number; y: number; t: number; k: number; col?: string}> = ({x, y, t, k, col = '#C6B4FC'}) => (
  <g transform={`translate(${x} ${y}) rotate(${t * 12}) scale(${k})`} opacity={0.55}>
    {Array.from({length: 14}, (_, i) => (
      <path key={i} d="M0 0 L-60 -900 L60 -900 Z" fill={col} opacity={i % 2 ? 0.25 : 0.45} transform={`rotate(${(i / 14) * 360})`} />
    ))}
  </g>
);
const Burst: React.FC<{x: number; y: number; p: number; n?: number; col?: string}> = ({x, y, p, n = 16, col = '#F4EEFF'}) => (
  <g transform={`translate(${x} ${y})`} opacity={1 - p}>
    {Array.from({length: n}, (_, i) => {
      const a = (i / n) * Math.PI * 2 + hash(i) * 0.3;
      const r = 80 + p * (380 + hash(i + 5) * 200);
      const z = 10 + hash(i + 2) * 16;
      const sx = Math.cos(a) * r, sy = Math.sin(a) * r;
      return <path key={i} d={`M${sx} ${sy - z} Q${sx} ${sy} ${sx + z} ${sy} Q${sx} ${sy} ${sx} ${sy + z} Q${sx} ${sy} ${sx - z} ${sy} Q${sx} ${sy} ${sx} ${sy - z} Z`} fill={i % 3 === 0 ? C.yellow : col} />;
    })}
  </g>
);
const Heart: React.FC<{x: number; y: number; s?: number; c?: string; o?: number}> = ({x, y, s = 1, c = C.coral, o = 1}) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} opacity={o} d="M0 -20 C-20 -50 -60 -30 -40 4 L0 40 L40 4 C60 -30 20 -50 0 -20Z" fill={c} />
);

// a stage-set version of the room: scaled, desaturated, with cardboard edges and a stand
const Kulisse: React.FC<{t: number; k: number; desat: number; purple: number; lampOff?: number; kid: React.ReactNode; dy?: number}> = ({t, k, desat, purple, lampOff = 0, kid, dy = -110}) => {
  const ty = dy * clamp((1 - k) / 0.58);
  return (
    <div style={{position: 'absolute', inset: 0, transform: `translate(0px, ${ty}px) scale(${k})`, transformOrigin: '960px 540px'}}>
      <div style={{position: 'absolute', inset: 0, filter: `saturate(${1 - desat * 0.8}) brightness(${1 - desat * 0.12})`, borderRadius: 24 * (1 - k) / 0.58, overflow: 'hidden',
        boxShadow: k < 0.98 ? `0 0 0 ${18 * (1 - k)}px #B99A72, 0 40px 120px rgba(0,0,0,0.6)` : 'none'}}>
        <Room t={t} purple={purple} lampOff={lampOff} />
        {kid}
      </div>
    </div>
  );
};

// kid sitting on the bed in the room, in an SVG layer
const BedKid: React.FC<{t: number; expr: any; pose?: any; pose2?: any; poseK?: number; look?: [number, number]; phone?: boolean; glow?: string; tilt?: number}> = ({t, expr, pose = 'phone', pose2, poseK = 0, look = [0, 0.4], phone = true, glow = '#9FD8FF', tilt = 0}) => (
  <SV>
    <Kid x={1150} y={955} s={0.95} t={t} sit pose={pose} pose2={pose2} poseK={poseK} expr={expr} mouthOpen={kidM(t)} look={look} phone={phone} phoneGlow={glow} headTilt={tilt} />
  </SV>
);

const s = segS;

export const SHOTS: Shot[] = [
  // S01 hook: POV phone, perfect feed scrolling
  {
    s: 0, cap: 'midL', tr: 'cut', cam: [1.04, 0, 0, 1.0, -10, 0],
    r: (t) => {
      const shake = t < 0.45 ? Math.sin(t * 90) * 10 * (1 - t / 0.45) : 0;
      const scroll = 340 * eio(clamp(t / 0.9)) + 340 * eio(clamp((t - 0.7) / 0.6));
      return (
        <>
          <div style={{position: 'absolute', inset: -40, filter: 'blur(10px)', transform: 'scale(1.25)'}}><Room t={t} /></div>
          <div style={{position: 'absolute', inset: 0, background: 'rgba(20,10,40,0.35)'}} />
          <SV>
            <Hand x={1280 + shake} y={900} s={1.35} rot={-4} />
            <BigPhone x={1280 + shake} y={540} s={1.18} t={t} scroll={scroll} />
            <rect x={1500 + shake} y={560 - Math.sin(t * 6) * 40} width={70} height={150} rx={35} fill={C.skin} transform={`rotate(-20 ${1535 + shake} 640)`} />
            {t < 0.6 && [0, 1].map((k) => <path key={k} d={`M${1550 + k * 40} 160 q 30 30 0 60 q -30 30 0 60`} stroke={C.cream} strokeWidth={8} fill="none" opacity={(1 - t / 0.6) * 0.8} strokeLinecap="round" />)}
          </SV>
        </>
      );
    },
  },
  // S02 medium: kid on the bed, frowning at phone
  {
    s: wt(0, 'warum'), cap: 'midL', tr: 'cut', cam: [1.0, 0, 0, 1.07, -60, 20],
    r: (t) => (
      <>
        <Room t={t} />
        <BedKid t={t} expr="worried" tilt={-4} />
      </>
    ),
  },
  // S03 phenomenon answers: phone turns purple, room becomes a stage set in space
  {
    s: s(1), cap: 'bottom', tr: 'cut', cam: [1.04, -40, 0, 1.0, 0, 0],
    r: (t) => {
      const pu = prog(t, s(1), s(1) + 0.5);
      const k = lerp(1, 0.46, prog(t, s(1) + 0.75, s(1) + 1.75, softBack));
      const isl = prog(t, s(1) + 1.0, s(1) + 1.8, eo);
      return (
        <>
          <Space t={t} />
          <SV>
            <g opacity={isl} transform={`translate(0 ${(1 - isl) * 200})`}>
              <Island x={960} y={700} w={1180} t={t} id="s3" />
              <rect x={600} y={640} width={20} height={70} fill="#8E6F4E" /><rect x={1300} y={640} width={20} height={70} fill="#8E6F4E" />
            </g>
          </SV>
          <Kulisse t={t} k={k} desat={prog(t, s(1) + 0.3, s(1) + 1.2)} purple={pu} kid={<BedKid t={t} expr={pu > 0.5 ? 'surprised' : 'worried'} glow={pu > 0.4 ? '#B48CFF' : '#9FD8FF'} look={[0.2, 0.3]} />} />
          <SV>
            <Ghost x={1640} y={430} s={0.62 * prog(t, s(1) + 1.5, s(1) + 2.0, back)} t={t} mouthOpen={ghM(t)} mood="smile" id="g3" look={[-1, 0.2]} opacity={prog(t, s(1) + 1.5, s(1) + 1.8)} />
          </SV>
        </>
      );
    },
  },
  // S04 close-up: "Wer bist du?"
  {
    s: s(2), cap: 'midR', tr: 'whip', cam: [1.0, 0, 0, 1.06, 30, 10],
    r: (t) => (
      <>
        <Space t={t} hue={0.4} />
        <div style={{position: 'absolute', right: -200, top: 100, width: 900, height: 900, borderRadius: '50%', background: 'radial-gradient(circle, rgba(198,180,252,0.45), rgba(198,180,252,0))'}} />
        <SV>
          <Kid x={700} y={1830} s={1.55} t={t} expr="surprised" pose="shrug" mouthOpen={kidM(t)} look={[1, -0.2]} headTilt={4} />
        </SV>
      </>
    ),
  },
  // S05 name entrance: big ghost bursts in
  {
    s: s(3), cap: 'midL', tr: 'cut', cam: [1.1, 40, 0, 1.0, 0, 0],
    r: (t) => {
      const p = prog(t, s(3), s(3) + 0.45, back);
      return (
        <>
          <Space t={t} hue={1} />
          <SV>
            <Rays x={1240} y={560} t={t} k={prog(t, s(3), s(3) + 0.5, eo)} />
            <Island x={1240} y={930} w={1000} t={t} id="s5" />
            <Ghost x={1240} y={560} s={1.55 * p} t={t} mouthOpen={ghM(t)} mood={t < s(3) + 0.4 ? 'wow' : 'smile'} id="g5" hands={[[-215, -60 - Math.sin(t * 5) * 10], [215, -60 + Math.sin(t * 5) * 10]]} />
            <Burst x={1240} y={540} p={prog(t, s(3) + 0.05, s(3) + 1.2, eo)} />
          </SV>
        </>
      );
    },
  },
  // S06 the 3 highlight cards
  {
    s: s(4), cap: 'top', tr: 'whip', cam: [1.0, 0, 0, 1.05, -50, 0],
    r: (t) => {
      const cards = [0, 1, 2].map((i) => prog(t, wt(4, 'zeige') + i * 0.18, wt(4, 'zeige') + i * 0.18 + 0.55, back));
      const pulse = prog(t, wt(4, 'zehn'), wt(4, 'zehn') + 0.25) * (1 - prog(t, wt(4, 'sekunden') + 0.4, wt(4, 'sekunden') + 0.8));
      return (
        <>
          <Space t={t} hue={0.6} />
          <CapShade y="top" />
          <SV>
            <Island x={1250} y={860} w={1200} t={t} id="s6a" />
            <Island x={380} y={900} w={560} t={t} id="s6b" />
            <Ghost x={380} y={590} s={1.05} t={t} mouthOpen={ghM(t)} mood="smug" id="g6" look={[1, 0]} hands={[[-200, 50], [250, -50 + Math.sin(t * 3) * 10]]} />
            {cards.map((p, i) => (
              <HighlightCard key={i} x={[900, 1250, 1600][i]} y={590 + (1 - p) * 500 + Math.sin(t * 2 + i) * 8} s={0.98 * (1 + pulse * 0.08)} kind={i} rot={[-7, 0, 7][i] * p} glow={1 + pulse * 1.5} />
            ))}
          </SV>
        </>
      );
    },
  },
  // S07 the scale: 10 seconds vs a whole life with chaos
  {
    s: wt(4, 'und'), cap: 'top', tr: 'cut', cam: [1.06, 0, 30, 1.0, 0, 0],
    r: (t) => {
      const pile = prog(t, wt(4, 'dein'), wt(4, 'chaos') + 0.3, eio);
      const tilt = 17 * prog(t, wt(4, 'leben'), wt(4, 'chaos') + 0.4, softBack);
      return (
        <>
          <Space t={t} hue={0.2} />
          <CapShade y="top" />
          <SV>
            <Island x={960} y={900} w={1500} t={0} id="s7" />
            <Scale x={960} y={520} s={1.0} tilt={tilt} t={t} pile={pile} />
            <Ghost x={190} y={420} s={0.6} t={t} mouthOpen={ghM(t)} mood="smug" id="g7" look={[1, 0.3]} />
          </SV>
        </>
      );
    },
  },
  // S08 "Heißt das, ich bin zu spät dran?" kid holds head + huge clock
  {
    s: s(5), cap: 'bottom', tr: 'whip', cam: [1.0, 0, 0, 1.06, 0, -10],
    r: (t) => {
      const shake = Math.sin(t * 40) * 4 * prog(t, wt(5, 'spät'), wt(5, 'spät') + 0.2);
      return (
        <>
          <Space t={t} hue={0.8} />
          <SV>
            <Island x={620} y={1060} w={900} t={0} id="s8" />
            <Clock x={1380 + shake} y={500} r={250} t={t} speed={2 + 4 * prog(t, wt(5, 'zu'), wt(5, 'spät'))} />
            <Kid x={620} y={1170} s={0.95} t={t} pose="head" expr="worried" mouthOpen={kidM(t)} look={[0.6, -0.3]} headTilt={-6 + Math.sin(t * 3) * 2} />
          </SV>
        </>
      );
    },
  },
  // S09 "schau mal hinter die Bilder": cards flip to cardboard on sticks
  {
    s: s(6), cap: 'top', tr: 'cut', cam: [1.05, 0, 0, 1.0, 0, 20],
    r: (t) => (
      <>
        <Space t={t} hue={0.3} />
        <CapShade y="top" />
        <SV>
          <Island x={1060} y={960} w={1500} t={0} id="s9" />
          {[0, 1, 2].map((i) => {
            const f = prog(t, wt(6, 'hinter') + i * 0.12, wt(6, 'hinter') + i * 0.12 + 0.5, softBack);
            return <HighlightCard key={i} x={[640, 1000, 1360][i]} y={470 + Math.sin(t * 2 + i) * 6} s={0.95} kind={i} flip={f} rot={[-4, 0, 4][i]} />;
          })}
          <Ghost x={1720} y={560} s={0.85} t={t} mouthOpen={ghM(t)} mood="kind" id="g9" look={[-1, 0]} hands={[[-260, -40 + Math.sin(t * 3) * 8], [200, 40]]} />
        </SV>
      </>
    ),
  },
  // S10 checklist: nights cried
  {
    s: s(7), cap: 'top', tr: 'pop', cam: [1.0, 0, 0, 1.04, -20, 0],
    r: (t) => (
      <>
        <Space t={t} hue={0.5} />
        <SV>
          <Island x={1150} y={990} w={1200} t={0} id="s10" />
          <Board x={1150} y={570} s={0.92} reveal={[prog(t, s(7) - 0.05, s(7) + 0.35, eo), 0.25]} checks={[prog(t, wt(7, 'geweint'), wt(7, 'geweint') + 0.35, eo), 0]} />
          <Ghost x={320} y={600} s={0.85} t={t} mouthOpen={ghM(t)} mood="kind" id="g10" look={[1, 0]} hands={[[-200, 40], [260, -60]]} />
          <Burst x={1145 + 245} y={570 - 140} p={prog(t, wt(7, 'geweint') + 0.25, wt(7, 'geweint') + 0.9, eo)} n={10} col={C.mint} />
        </SV>
      </>
    ),
  },
  // S11 checklist close: failed plan
  {
    s: s(8), cap: 'bottom', tr: 'cut', cam: [1.0, 0, 0, 1.05, 0, -15],
    r: (t) => (
      <>
        <Space t={t} hue={0.5} />
        <SV>
          <Board x={960} y={330} s={1.3} reveal={[1, prog(t, s(8) - 0.05, s(8) + 0.35, eo)]} checks={[1, prog(t, wt(8, 'geklappt'), wt(8, 'geklappt') + 0.35, eo)]} />
          <Burst x={960 + 270 * 1.3} y={330 + 110 * 1.3} p={prog(t, wt(8, 'geklappt') + 0.25, wt(8, 'geklappt') + 0.9, eo)} n={10} col={C.mint} />
        </SV>
      </>
    ),
  },
  // S12 "Aber warum fühlt sich das so echt an?" arms crossed
  {
    s: s(9), cap: 'topL', tr: 'whip', cam: [1.0, 0, 0, 1.05, 30, 0],
    r: (t) => (
      <>
        <Space t={t} hue={0.1} />
        <SV>
          <Island x={1250} y={1060} w={1000} t={0} id="s12a" />
          <Island x={420} y={880} w={520} t={t} id="s12b" />
          <Ghost x={420} y={600} s={0.9} t={t} mood="kind" id="g12" look={[1, 0]} />
          <Kid x={1250} y={1160} s={1.0} t={t} pose="cross" expr="skeptical" mouthOpen={kidM(t)} look={[-0.9, 0]} headTilt={5} />
        </SV>
      </>
    ),
  },
  // S13 brain control panel, lever flips by itself
  {
    s: s(10), cap: 'bottom', tr: 'zoom', cam: [1.08, 0, 30, 1.0, 0, 0],
    r: (t) => (
      <>
        <Space t={t} hue={0.7} />
        <SV>
          <BrainPanel x={960} y={630} s={0.86} t={t} lever={prog(t, wt(10, 'automatisch'), wt(10, 'automatisch') + 0.3, back)} />
          <Ghost x={1730} y={420} s={0.5} t={t} mouthOpen={ghM(t)} mood="smile" id="g13" look={[-1, 0.4]} />
        </SV>
      </>
    ),
  },
  // S14 1954 book
  {
    s: s(11), cap: 'bottom', tr: 'cut', cam: [1.0, 0, 0, 1.06, 0, 10],
    r: (t) => (
      <>
        <Space t={t} hue={0.9} />
        <SV>
          <Book x={960} y={600} s={0.95} open={prog(t, s(11) + 0.05, s(11) + 0.6, eo)} t={t} />
          <g opacity={prog(t, wt(11, '1954') - 0.05, wt(11, '1954') + 0.2)} transform={`translate(960 ${290}) scale(${0.6 + 0.4 * prog(t, wt(11, '1954') - 0.05, wt(11, '1954') + 0.35, back)}) translate(-960 -290)`}>
            <Burst x={960} y={290} p={prog(t, wt(11, '1954'), wt(11, '1954') + 0.9, eo)} n={12} />
          </g>
        </SV>
      </>
    ),
  },
  // S15 village: a few people
  {
    s: s(12), cap: 'top', tr: 'whip', cam: [1.0, 0, 0, 1.05, 0, 20],
    r: (t) => (
      <>
        <Space t={t} hue={0.4} />
        <CapShade y="top" />
        <SV>
          <Island x={960} y={760} w={1500} t={0} id="s15">
            <g>
              {[[-520, '#F2C7A0'], [-260, '#C6B4FC'], [300, '#7FD6C8'], [540, '#FFB3C2']].map(([hx, c], i) => (
                <House key={i} x={hx as number} y={-10} s={1.4} c={c as string} t={t} k={i} />
              ))}
              <circle cx={0} cy={-120} r={70} fill="#2E7C59" /><rect x={-12} y={-60} width={24} height={60} fill="#5A3626" />
              {[[-380, 0], [-120, 1], [130, 2], [420, 3]].map(([px, k]) => (
                <Tiny key={k} x={px} y={20} s={1.7} c={PALS[k].hoodie} hair={PALS[k].hair} t={t} k={k} />
              ))}
            </g>
          </Island>
        </SV>
      </>
    ),
  },
  // S16 today: thousands every evening (zoom out)
  {
    s: wt(12, 'heute'), cap: 'top', tr: 'cut', cam: [2.0, 0, 120, 1.0, 0, 0],
    r: (t) => {
      const items = [];
      for (let r = 0; r < 9; r++) for (let c = 0; c < 18; c++) {
        const k = r * 18 + c;
        const x = 60 + c * 106 + (r % 2) * 53 + (hash(k) - 0.5) * 20;
        const y = 330 + r * 88;
        const on = prog(t, wt(12, 'heute') + hash(k + 3) * 0.9, wt(12, 'heute') + hash(k + 3) * 0.9 + 0.3);
        items.push(<Tiny key={k} x={x} y={y} s={0.62 + r * 0.04} c={PALS[k % 5].hoodie} hair={PALS[(k + 2) % 5].hair} glow={on} t={t} k={k} sad />);
      }
      return (
        <>
          <Space t={t} hue={0.2} />
          <SV>{items}</SV>
          <CapShade y="top" />
        </>
      );
    },
  },
  // S17 almost everyone feels it: crowd with phones
  {
    s: s(13), cap: 'top', tr: 'pop', cam: [1.0, 0, 0, 1.05, 0, 20],
    r: (t) => (
      <>
        <Space t={t} hue={0.6} />
        <CapShade y="top" />
        <SV>
          {[0, 1, 2, 3, 4].map((i) => (
            <Kid key={i} x={220 + i * 370} y={1150 - (i % 2) * 30} s={0.66} t={t} pose="phone" phone phoneGlow="#B48CFF" expr="sad" pal={PALS[i]} hairStyle={HAIRS[i]} seed={i} look={[0, 0.5]} headTilt={(i - 2) * 3} />
          ))}
        </SV>
      </>
    ),
  },
  // S18 even the ones you envy
  {
    s: s(14), cap: 'topL', tr: 'whip', cam: [1.0, 0, 0, 1.06, -30, 0],
    r: (t) => (
      <>
        <Space t={t} hue={1} />
        <div style={{position: 'absolute', left: 900, top: 100, width: 800, height: 800, borderRadius: '50%', background: 'radial-gradient(circle, rgba(252,204,108,0.35), rgba(252,204,108,0))'}} />
        <SV>
          <Island x={1250} y={1060} w={1000} t={0} id="s18" />
          <HighlightCard x={420} y={660} s={0.85} kind={0} rot={-6} />
          <HighlightCard x={600} y={760} s={0.6} kind={2} rot={8} />
          <Kid x={1250} y={1150} s={0.98} t={t} pose="phone" phone phoneGlow="#B48CFF" expr="sad" pal={PALS[2]} hairStyle="bun" shades seed={3} look={[0, 0.4]} />
        </SV>
      </>
    ),
  },
  // S19 at night I'm the loudest: huge ghost with megaphone
  {
    s: s(15), cap: 'bottom', tr: 'cut', cam: [1.06, 0, 0, 1.0, 20, 0],
    r: (t) => (
      <>
        <Room t={t} lampOff={1} purple={0.7} />
        <BedKid t={t} expr="tired" glow="#B48CFF" look={[-0.4, 0.4]} />
        <SV>
          <Ghost x={480} y={430} s={1.3} t={t} mouthOpen={ghM(t)} mood="smug" id="g19" megaphone look={[1, 0.2]} tilt={-6} />
        </SV>
      </>
    ),
  },
  // S20 tired: you believe me more
  {
    s: s(16), cap: 'topR', tr: 'cut', cam: [1.0, 0, 0, 1.07, -20, 10],
    r: (t) => (
      <>
        <Space t={t} hue={0.6} />
        <div style={{position: 'absolute', left: 350, top: 600, width: 700, height: 600, borderRadius: '50%', background: 'radial-gradient(circle, rgba(180,140,255,0.4), rgba(180,140,255,0))'}} />
        <SV>
          <Kid x={700} y={1960} s={1.7} t={t} pose="phone" phone phoneGlow="#B48CFF" expr="tired" look={[0, 0.5]} headTilt={-5} />
          <Ghost x={1420} y={640} s={0.8} t={t} mouthOpen={ghM(t)} mood="smug" id="g20" look={[-1, 0]} tilt={-10} hands={[[-230, -20], [200, 40]]} />
        </SV>
      </>
    ),
  },
  // S21 what helps?
  {
    s: s(17), cap: 'botR', tr: 'whip', cam: [1.0, 0, 0, 1.05, 0, -20],
    r: (t) => (
      <>
        <Space t={t} hue={0.9} />
        <SV>
          <Island x={760} y={1050} w={900} t={0} id="s21" />
          <Kid x={760} y={1150} s={1.0} t={t} pose="down" pose2="chin" poseK={prog(t, s(17), s(17) + 0.4, softBack)} expr="surprised" mouthOpen={kidM(t)} look={[0.7, -0.6]} headTilt={6} />
          <Ghost x={1480} y={330} s={0.72} t={t} mouthOpen={ghM(t)} mood="kind" id="g21" look={[-1, 0.5]} />
        </SV>
      </>
    ),
  },
  // S22 #1 phone away before sleep
  {
    s: s(18), cap: 'top', tr: 'pop', cam: [1.0, 0, 0, 1.04, 0, 0],
    r: (t) => {
      const w = wt(19, 'weg');
      const down = prog(t, w - 0.1, w + 0.55, eio);
      const flip = prog(t, w - 0.15, w + 0.2, eio);
      const close = prog(t, wt(19, 'gehst') - 0.2, wt(19, 'gehst') + 0.3, softBack);
      const py = lerp(470, 780, down);
      const sx = Math.cos(flip * Math.PI);
      return (
        <>
          <Space t={t} hue={0.3} />
          <SV>
            <circle cx={1650} cy={230} r={70} fill="#FFF2C8" opacity={0.9} /><circle cx={1680} cy={210} r={62} fill="#1A1238" />
            <text x={1500} y={300} fontFamily="Inter" fontWeight={900} fontSize={60} fill={C.lila} opacity={0.5 + 0.5 * Math.sin(t * 3)}>z</text>
            {/* nightstand with drawer */}
            <rect x={460} y={620} width={1000} height={520} rx={30} fill="#8A5640" />
            <rect x={460} y={620} width={1000} height={40} rx={20} fill="#A0684D" />
            <g clipPath="url(#drw)">
              <defs><clipPath id="drw"><rect x={420} y={0} width={1080} height={760} /></clipPath></defs>
              <g transform={`translate(${(1 - down) * 0} 0) scale(1)`}>
                <g transform={`translate(960 ${py}) scale(${Math.max(0.05, Math.abs(sx)) * 0.55} 0.55)`}>
                  {sx > 0 ? <BigPhone x={0} y={0} t={t} scroll={0} purple={0.6} /> : <rect x={-214} y={-400} width={428} height={800} rx={64} fill="#2A2245" stroke="#4A4070" strokeWidth={8} />}
                </g>
              </g>
            </g>
            {/* drawer front slides closed */}
            <g transform={`translate(0 ${(1 - close) * 120})`}>
              <rect x={520} y={700} width={880} height={230} rx={22} fill="#7A4B3A" />
              <rect x={870} y={790} width={180} height={34} rx={17} fill={C.yellow} />
            </g>
            <Hand x={960} y={py - 520 * (1 - close)} s={0.9} rot={180} />
            <Badge x={300} y={280} n="1" s={prog(t, s(18) - 0.05, s(18) + 0.35, back)} />
          </SV>
        </>
      );
    },
  },
  // S23 study: 30 minutes a day
  {
    s: s(20), cap: 'top', tr: 'whip', cam: [1.0, 0, 0, 1.04, -40, 0],
    r: (t) => {
      const d = wt(20, 'dreißig');
      const tp = prog(t, d - 0.15, d + 0.3, back);
      return (
        <>
          <Space t={t} hue={0.5} />
          <CapShade y="top" />
          <SV>
            <Island x={700} y={1050} w={1200} t={0} id="s23" />
            {[0, 1, 3].map((p, i) => (
              <Kid key={i} x={330 + i * 360} y={1130} s={0.74} t={t} pose="phone" phone phoneGlow="#9FD8FF" expr={t > d + 0.6 ? 'smile' : 'neutral'} pal={PALS[p]} hairStyle={HAIRS[p]} seed={i + 2} look={[0, 0.5]} />
            ))}
            {[0, 1, 2, 3, 4, 5].map((k) => {
              const ph = ((t - s(20)) * 0.6 + k / 6) % 1;
              return <Heart key={k} x={330 + (k % 3) * 360 + Math.sin(ph * 6 + k) * 30} y={400 - ph * 240} s={0.7} o={(1 - ph) * 0.8 * (1 - tp)} c={k % 2 ? C.coral : C.lila} />;
            })}
            <g transform={`translate(1520 540) scale(${tp}) translate(-1520 -540)`}>
              <Timer x={1520} y={540} r={240} fill={0.5 * prog(t, d, d + 1.2, eio)} t={t} />
            </g>
          </SV>
        </>
      );
    },
  },
  // S24 after three weeks: less lonely
  {
    s: s(21), cap: 'top', tr: 'cut', cam: [1.05, 0, 0, 1.0, 0, 0],
    r: (t) => (
      <>
        <Space t={t} hue={1} />
        <CapShade y="top" />
        <SV>
          <Island x={1280} y={1050} w={1100} t={0} id="s24" />
          <Calendar x={400} y={600} s={1.0} page={2.99 * prog(t, wt(21, 'drei'), wt(21, 'wochen') + 0.5, eio)} />
          {[0, 1, 3].map((p, i) => (
            <Kid key={i} x={1000 + i * 290} y={1130} s={0.7} t={t} pose="hug" expr="happy" pal={PALS[p]} hairStyle={HAIRS[p]} seed={i} look={[i === 0 ? 1 : -1, 0]} />
          ))}
          {[0, 1, 2, 3].map((k) => {
            const ph = ((t - s(21)) * 0.5 + k / 4) % 1;
            return <Heart key={k} x={1050 + k * 180 + Math.sin(ph * 5 + k) * 25} y={500 - ph * 200} s={0.9} o={(1 - ph) * prog(t, wt(21, 'weniger'), wt(21, 'weniger') + 0.3)} />;
          })}
        </SV>
      </>
    ),
  },
  // S25 #2 compare with last-year you
  {
    s: s(22), cap: 'topL', tr: 'pop', cam: [1.0, 0, 0, 1.05, 0, 0],
    r: (t) => {
      const ar = prog(t, wt(23, 'letztem'), wt(23, 'jahr') + 0.3, eo);
      return (
        <>
          <Space t={t} hue={0.2} />
          <SV>
            <Island x={700} y={1050} w={700} t={0} id="s25a" />
            <Island x={1360} y={1050} w={800} t={0} id="s25b" />
          </SV>
          <SV style={{filter: 'saturate(0.35)', opacity: 0.8}}>
            <Kid x={700} y={1120} s={0.8} t={t} pose="phone" phone expr="worried" seed={5} look={[0, 0.5]} />
          </SV>
          <SV>
            <path d={`M880 640 L${880 + 260 * ar} 640`} stroke={C.yellow} strokeWidth={22} strokeLinecap="round" />
            {ar > 0.9 && <path d="M1150 600 L1196 640 L1150 680" stroke={C.yellow} strokeWidth={22} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
            <Kid x={1380} y={1130} s={0.95} t={t} pose="down" pose2="wave" poseK={prog(t, wt(23, 'jahr'), wt(23, 'jahr') + 0.4, softBack)} expr="happy" seed={1} look={[-0.6, 0]} />
            <Badge x={1730} y={230} n="2" s={prog(t, s(22) - 0.05, s(22) + 0.35, back)} />
          </SV>
        </>
      );
    },
  },
  // S26 #3 one small step today
  {
    s: s(24), cap: 'midR', tr: 'whip', cam: [1.0, 0, 0, 1.06, 0, 20],
    r: (t) => {
      const st = prog(t, wt(25, 'schritt') - 0.1, wt(25, 'schritt') + 0.45, eio);
      const hop = Math.sin(st * Math.PI) * 90;
      const glow = prog(t, wt(25, 'schritt') + 0.3, wt(25, 'schritt') + 0.7);
      return (
        <>
          <Space t={t} hue={0.8} />
          <SV>
            <Steps x={600} y={1080} s={1.25} glowStep={glow} />
            <Kid x={lerp(470, 760, st)} y={lerp(942, 805, st) - hop} s={0.72} t={t} pose="down" pose2="wave" poseK={prog(t, wt(26, 'nur'), wt(26, 'nur') + 0.3, softBack)} expr={st > 0.8 ? 'happy' : 'neutral'} look={[0.6, -0.2]} />
            <Burst x={760} y={800} p={prog(t, wt(25, 'schritt') + 0.4, wt(25, 'schritt') + 1.2, eo)} n={12} col={C.yellow} />
            <Badge x={1730} y={230} n="3" s={prog(t, s(24) - 0.05, s(24) + 0.35, back)} />
          </SV>
        </>
      );
    },
  },
  // S27 talk to someone
  {
    s: s(27), cap: 'top', tr: 'cut', cam: [1.0, 0, 0, 1.05, 0, 0],
    r: (t) => {
      const b = prog(t, wt(27, 'rede') - 0.05, wt(27, 'rede') + 0.35, back);
      return (
        <>
          <Space t={t} hue={1} />
          <div style={{position: 'absolute', left: 460, top: 200, width: 1000, height: 900, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,154,90,0.35), rgba(255,154,90,0))'}} />
          <CapShade y="top" />
          <SV>
            <Island x={960} y={1060} w={1300} t={0} id="s27" />
            <Bench x={960} y={1070} s={1.05} />
            <Kid x={760} y={1150} s={0.9} t={t} sit pose="knees" expr={b > 0.5 ? 'smile' : 'sad'} look={[1, 0]} seed={1} />
            <Kid x={1170} y={1150} s={0.9} t={t} sit pose="knees" expr="smile" pal={PALS[3]} hairStyle="long" flip look={[-1, 0]} seed={4} />
            <g transform={`translate(960 330) scale(${b}) translate(-960 -330)`}>
              <Bubble x={960} y={330} s={1.1} heart />
            </g>
          </SV>
        </>
      );
    },
  },
  // S28 back in the warm room
  {
    s: s(28), cap: 'midL', tr: 'cut', cam: [1.0, 0, 0, 1.05, -40, 10],
    r: (t) => {
      const g = prog(t, s(28), s(28) + 0.9, softBack);
      return (
        <>
          <Space t={t} />
          <Kulisse t={t} k={lerp(0.46, 1, g)} desat={1 - prog(t, s(28) + 0.4, s(28) + 1.2)} purple={0} kid={
            <>
              <SV><rect x={1430} y={612} width={130} height={62} rx={14} fill="#2A2245" transform="rotate(-8 1495 640)" /></SV>
              <BedKid t={t} expr={t > s(28) + 0.6 ? 'smile' : 'neutral'} pose="knees" phone={false} look={[-0.3, 0]} />
            </>
          } />
        </>
      );
    },
  },
  // S29 your own path
  {
    s: s(30), cap: 'top', tr: 'fade', cam: [1.08, 0, 40, 1.0, 0, 0],
    r: (t) => {
      const lt = t - s(30);
      const pathP = prog(t, s(30), wt(30, 'weg') + 0.3, eio);
      return (
        <>
          <Space t={t} hue={0.9} />
          <CapShade y="top" />
          <SV>
            <defs>
              <radialGradient id="starG"><stop offset="0" stopColor="#FFF4CF" stopOpacity={0.9} /><stop offset="1" stopColor="#FCCC6C" stopOpacity={0} /></radialGradient>
            </defs>
            <circle cx={1560} cy={360} r={260} fill="url(#starG)" />
            <circle cx={1560} cy={360} r={40} fill="#FFF4CF" />
            <path d="M560 1100 C 640 900, 1000 880, 1100 720 S 1450 460, 1560 380" stroke={C.yellow} strokeWidth={70} fill="none" strokeLinecap="round" opacity={0.25} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - pathP} />
            <path d="M560 1100 C 640 900, 1000 880, 1100 720 S 1450 460, 1560 380" stroke="#FFE7A8" strokeWidth={22} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - pathP} />
            <Kid x={640 + lt * 30} y={1080 - Math.abs(Math.sin(lt * 5)) * 10} s={0.82} t={t} pose="down" expr="smile" look={[0.8, -0.5]} lean={4} />
            <Ghost x={930 + lt * 30} y={360} s={0.38} t={t} mouthOpen={ghM(t)} mood="kind" id="g29" look={[-0.5, 0.3]} />
          </SV>
        </>
      );
    },
  },
  // S30 good night
  {
    s: s(31) - 0.35, cap: 'midL', tr: 'cut', cam: [1.0, 0, 0, 1.05, -30, 0],
    r: (t) => {
      const off = prog(t, s(31) + 0.95, s(31) + 1.15);
      const gf = 1 - prog(t, s(31) + 1.3, s(31) + 2.2);
      return (
        <>
          <Room t={t} lampOff={off} />
          <BedKid t={t} expr="smile" pose="knees" phone={false} look={[-0.7, -0.3]} />
          <SV>
            <Ghost x={430} y={290 - (1 - gf) * 60} s={0.5} t={t} mouthOpen={ghM(t)} mood="kind" id="g30" opacity={gf} hands={[[-205, 40], [210, -90 + Math.sin(t * 9) * 25]]} look={[1, 0.3]} />
          </SV>
        </>
      );
    },
  },
];

export const shotAt = (t: number) => {
  let i = 0;
  for (let k = 0; k < SHOTS.length; k++) if (t >= SHOTS[k].s) i = k;
  return i;
};
export const shotEnd = (i: number) => (i + 1 < SHOTS.length ? SHOTS[i + 1].s : TOTAL);
