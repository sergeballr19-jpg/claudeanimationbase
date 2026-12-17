import React from "react";
import { AbsoluteFill } from "remotion";
import { C, FONT } from "../theme";
import { blink, EOUT, hash, keys, pop, pr, shake, tw, wob, useSceneFrame } from "../anim";
import { Leon, lerpPose, POSES } from "../characters/Leon";
import { INK, OW, QMark, Ticks } from "../characters/parts";
import { Sparkle } from "../fx";

const GROUND = 1500;

const FloorScale: React.FC<{ display: string; squash: number; glitch: number }> = ({ display, squash, glitch }) => (
  <g transform={`translate(540,1515) scale(${1 + (squash - 1) * 0.5},${1 / squash}) translate(-540,-1515)`}>
    <ellipse cx={540} cy={1600} rx={250} ry={24} fill="#000" opacity={0.2} />
    <path d="M318,1562 L762,1562 L762,1592 Q762,1602 750,1602 L330,1602 Q318,1602 318,1592 Z" fill="#C9CFDD" stroke={INK} strokeWidth={OW} strokeLinejoin="round" />
    <path d="M372,1438 L708,1438 Q722,1438 726,1450 L762,1562 L318,1562 L354,1450 Q358,1438 372,1438 Z" fill="#F2F4F9" stroke={INK} strokeWidth={OW} strokeLinejoin="round" />
    <path d="M384,1452 L696,1452 L728,1548 L352,1548 Z" fill="#FBFCFE" stroke="#D3D8E4" strokeWidth={4} />
    <rect x={466} y={1514} width={148} height={40} rx={8} fill="#26304E" stroke={INK} strokeWidth={5} />
    <text x={540 + (glitch ? Math.sin(glitch * 37) * 5 : 0)} y={1545} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={30} fill="#CFE0FF">
      {display}
    </text>
  </g>
);

export const Scene2: React.FC = () => {
  const f = useSceneFrame();

  // ---- Leon walk + hop onto the scale
  const walkT = pr(f, -4, 28, (t) => t);
  const lx = tw(f, -4, 30, -260, 540, EOUT);
  const walking = f < 27;
  const ph = f * 0.42;
  const hop = f >= 26 && f <= 36 ? Math.sin(((f - 26) / 10) * Math.PI) * 95 : 0;
  const land = f >= 36 && f < 46 ? Math.sin(((f - 36) / 10) * Math.PI) * 0.12 : 0;
  const bob = walking ? -Math.abs(Math.sin(ph)) * 18 : 0;
  const legL = walking ? Math.max(0, Math.sin(ph)) * 34 : 0;
  const legR = walking ? Math.max(0, -Math.sin(ph)) * 34 : 0;
  void walkT;

  // ---- display
  let display = "";
  if (f >= 38 && f < 52) display = `${(60 + Math.floor(hash(Math.floor(f / 2)) * 30)).toString()},${Math.floor(hash(f) * 9)}`;
  else if (f >= 52 && f < 98) display = "78,4";
  else if (f >= 98 && f < 112) display = "";
  else if (f >= 112) display = "--,-";
  const scaleSquash = 1 + land * 1.4;

  // ---- camera (focus point + zoom)
  const [cx, cy, zm] = keys(f, [
    [0, 540, 1050, 1],
    [36, 540, 1050, 1],
    [52, 540, 1420, 1.55],
    [58, 540, 1420, 1.55],
    [70, 800, 760, 1.45],
    [88, 800, 760, 1.45],
    [100, 540, 1050, 1],
  ]);
  const sh = shake(f, 36, 8, 10);
  const sh2 = shake(f, 110, 10, 12);

  // ---- calendar flip
  const flip = pr(f, 66, 74);
  const night = f >= 62 && f <= 82 ? Math.sin(((f - 62) / 20) * Math.PI) : 0;

  // ---- Leon pose / expression
  const shrugT = pr(f, 108, 116, EOUT);
  const pose = lerpPose(POSES.pockets, POSES.shrug, shrugT);
  let expr: React.ComponentProps<typeof Leon>["expr"] = { mouth: "smile", look: [0, 0], open: blink(f, [14, 84, 136]) };
  if (f >= 40 && f < 60) expr = { mouth: "smile", look: [0, 0.9], open: 1, blush: 0.6 };
  else if (f >= 60 && f < 96) expr = { mouth: "o", look: [0.85, -0.6], open: blink(f, [84]), brow: 6 };
  else if (f >= 96 && f < 112) expr = { mouth: "o", look: [0, -0.2], open: 1, brow: 10, mouthOpen: 0.8 };
  else if (f >= 112) expr = { mouth: "worried", look: f < 126 ? [0.3, -0.7] : [0, 0], open: blink(f, [136]), worry: 12, brow: 4 };
  const headTilt = f >= 112 ? -7 + wob(f, 0.1, 2) : f >= 60 && f < 96 ? 5 : 0;

  // ---- file card (the deleted measurement)
  const cardIn = pr(f, 96, 108, EOUT);
  const glitch = f >= 110 && f < 118 ? f : 0;
  const dissolve = pr(f, 116, 132, (t) => t);
  const cardX = 540, cardY = tw(f, 96, 108, 1540, 1060, EOUT);
  const cardS = 0.15 + cardIn * 0.85;

  return (
    <AbsoluteFill style={{ background: C.cream }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <defs>
          <pattern id="tiles" width={120} height={120} patternUnits="userSpaceOnUse">
            <rect width={120} height={120} fill={C.cream} />
            <path d="M120,0 L0,0 L0,120" fill="none" stroke="#E6DAC2" strokeWidth={5} />
          </pattern>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={night > 0.5 ? "#0B1533" : "#7FB6FF"} />
            <stop offset="1" stopColor={night > 0.5 ? "#1C2E66" : "#CFE3FF"} />
          </linearGradient>
        </defs>
        <g transform={`translate(${540 + sh.x + sh2.x},${960 + sh.y + sh2.y}) scale(${zm}) translate(${-cx},${-cy})`}>
          {/* wall + floor */}
          <rect x={-600} y={-400} width={2280} height={1760} fill="url(#tiles)" />
          <rect x={-600} y={1350} width={2280} height={900} fill={C.navy2} />
          <rect x={-600} y={1340} width={2280} height={22} fill={C.navy3} />
          {Array.from({ length: 12 }).map((_, i) => (
            <path key={i} d={`M${-300 + i * 160},1362 L${-700 + i * 240},2300`} stroke={C.navy3} strokeWidth={4} opacity={0.6} />
          ))}
          {/* window with day → night → day */}
          <g>
            <rect x={90} y={470} width={290} height={330} rx={22} fill="url(#sky)" stroke={INK} strokeWidth={OW} />
            <rect x={90} y={470} width={290} height={330} rx={22} fill={C.navy} opacity={night * 0.85} />
            {night < 0.5 ? (
              <circle cx={290} cy={570} r={42} fill="#FFF3C9" stroke={INK} strokeWidth={5} opacity={1 - night * 2} />
            ) : (
              <path d="M300,540 a44,44 0 1,0 30,70 a36,36 0 1,1 -30,-70Z" fill="#F6EEDD" opacity={night} />
            )}
            {night > 0.4 && [0, 1, 2, 3].map((i) => <Sparkle key={i} x={130 + i * 60} y={520 + (i % 2) * 60} s={0.25} opacity={night} />)}
            <path d="M235,470 L235,800 M90,635 L380,635" stroke={INK} strokeWidth={OW} />
            <rect x={76} y={796} width={318} height={22} rx={8} fill="#fff" stroke={INK} strokeWidth={5} />
          </g>
          {/* towel hook */}
          <g transform="translate(980,980)">
            <rect x={-60} y={0} width={120} height={230} rx={16} fill={C.blue} stroke={INK} strokeWidth={OW} />
            <path d="M-60,180 L60,180 M-60,196 L60,196" stroke="#fff" strokeWidth={8} />
            <circle cx={0} cy={-6} r={14} fill="#B8C0D6" stroke={INK} strokeWidth={5} />
          </g>
          {/* calendar */}
          <g transform="translate(800,760)">
            <rect x={-130} y={-150} width={260} height={290} rx={22} fill="#fff" stroke={INK} strokeWidth={OW} />
            <rect x={-130} y={-150} width={260} height={80} rx={22} fill={C.blue} stroke={INK} strokeWidth={OW} />
            <rect x={-123} y={-100} width={246} height={28} fill={C.blue} />
            {[-70, 70].map((x) => (
              <rect key={x} x={x - 9} y={-172} width={18} height={44} rx={9} fill="#B8C0D6" stroke={INK} strokeWidth={5} />
            ))}
            {/* next day (underneath) */}
            <text x={0} y={-90} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={40} fill="#fff">
              {flip > 0.5 ? "DIENSTAG" : "MONTAG"}
            </text>
            <text x={0} y={70} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={150} fill={C.navy}>
              13
            </text>
            {/* page being flipped (squash around top edge) */}
            {flip < 1 && (
              <g transform={`translate(0,-66) scale(1,${Math.cos(flip * Math.PI * 0.5)}) translate(0,66)`}>
                <rect x={-123} y={-66} width={246} height={200} fill="#fff" stroke={flip > 0 ? "#CAD2E6" : "none"} strokeWidth={4} />
                <text x={0} y={70} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={150} fill={C.navy}>
                  12
                </text>
              </g>
            )}
            {flip > 0 && flip < 1 && <rect x={-123} y={-66 + 200 * Math.cos(flip * Math.PI * 0.5)} width={246} height={10} fill="#000" opacity={0.12} />}
          </g>
          {f >= 74 && f < 100 && <Ticks x={800} y={560} s={pop(f, 74) * 1.4} />}

          {/* scale */}
          <FloorScale display={display} squash={scaleSquash} glitch={glitch} />
          {f >= 52 && f < 70 && (
            <g opacity={tw(f, 60, 70, 1, 0)}>
              {[0, 1, 2].map((i) => (
                <Sparkle key={i} x={460 + i * 80} y={1490 - pop(f, 52 + i * 2) * 40} s={0.35 * pop(f, 52 + i * 2)} color={C.blue} />
              ))}
            </g>
          )}

          {/* Leon */}
          <g transform={`translate(${lx},${GROUND + bob - hop}) scale(0.95)`}>
            <Leon pose={pose} expr={expr} legL={legL + (f >= 26 && f < 36 ? 18 : 0)} legR={legR + (f >= 26 && f < 36 ? 18 : 0)} headTilt={headTilt} squash={1 + land} breathe={wob(f, 0.12, 3)} />
          </g>
          {f >= 122 && <QMark x={735} y={500 + wob(f, 0.15, 8)} s={pop(f, 122) * 1.2} rot={14} />}
          {f >= 126 && <QMark x={350} y={530 + wob(f, 0.15, 8, 1)} s={pop(f, 126) * 0.9} rot={-16} />}
        </g>

        {/* the measurement becomes a file … and gets deleted */}
        {f >= 96 && f < 150 && (
          <g>
            <g
              transform={`translate(${cardX + (glitch ? Math.sin(glitch * 13) * 14 : 0)},${cardY}) scale(${cardS})`}
              opacity={1 - dissolve}
            >
              {glitch > 0 && (
                <>
                  <rect x={-226} y={-96} width={460} height={190} rx={30} fill={C.blue} opacity={0.6} transform="translate(-12,0)" />
                  <rect x={-226} y={-96} width={460} height={190} rx={30} fill={C.cream2} opacity={0.6} transform="translate(12,4)" />
                </>
              )}
              <rect x={-230} y={-95} width={460} height={190} rx={30} fill="#fff" stroke={INK} strokeWidth={OW} />
              {/* document icon */}
              <g transform="translate(-160,0)">
                <path d="M-40,-60 L18,-60 L42,-36 L42,60 L-40,60 Z" fill={C.blue} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
                <path d="M18,-60 L18,-36 L42,-36" fill="#BFD4FF" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
                <path d="M-24,-10 L26,-10 M-24,12 L26,12 M-24,34 L10,34" stroke="#fff" strokeWidth={7} strokeLinecap="round" />
              </g>
              <text x={-90} y={-6} fontFamily={FONT} fontWeight={900} fontSize={66} fill={C.navy}>
                78,4 kg
              </text>
              <text x={-88} y={46} fontFamily={FONT} fontWeight={700} fontSize={30} fill="#7A86A8">
                Montag · messung.dat
              </text>
              {glitch > 0 &&
                [0, 1, 2].map((i) => (
                  <rect key={i} x={-240 + hash(glitch + i) * 100} y={-95 + hash(glitch * 3 + i) * 170} width={300 + hash(i + glitch) * 160} height={10 + hash(i * 7 + glitch) * 22} fill={i % 2 ? C.blue : C.navy} opacity={0.85} />
                ))}
            </g>
            {/* pixels flying away */}
            {dissolve > 0 &&
              dissolve < 1 &&
              Array.from({ length: 48 }).map((_, i) => {
                const gx = (i % 8) - 3.5, gy = Math.floor(i / 8) - 2.5;
                const vx = gx * 40 + (hash(i) - 0.5) * 200, vy = gy * 30 - 160 * hash(i * 3) - 60;
                const t = dissolve;
                return (
                  <rect
                    key={i}
                    x={cardX + gx * 56 + vx * t * 2}
                    y={cardY + gy * 32 + vy * t * 2 + 400 * t * t}
                    width={26 * (1 - t)}
                    height={26 * (1 - t)}
                    fill={i % 3 === 0 ? C.blue : i % 3 === 1 ? "#fff" : C.navy}
                    stroke={INK}
                    strokeWidth={2}
                    opacity={1 - t}
                  />
                );
              })}
            {/* toast */}
            {f >= 118 && (
              <g transform={`translate(540,${1240}) scale(${pop(f, 118)})`} opacity={tw(f, 140, 148, 1, 0)}>
                <rect x={-250} y={-52} width={500} height={104} rx={52} fill={C.navy} stroke={INK} strokeWidth={5} />
                <g transform="translate(-180,0)">
                  <path d="M-20,-14 L20,-14 L16,30 L-16,30 Z" fill="#fff" />
                  <rect x={-26} y={-26} width={52} height={9} rx={4} fill="#fff" />
                  <rect x={-8} y={-34} width={16} height={8} rx={3} fill="#fff" />
                </g>
                <text x={30} y={14} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={40} fill="#fff">
                  Messung gelöscht
                </text>
              </g>
            )}
          </g>
        )}
      </svg>
    </AbsoluteFill>
  );
};
