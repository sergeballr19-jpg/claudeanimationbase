import React from "react";
import { C } from "../theme";
import { Brow, Eye, INK, Mouth, MouthType, OW } from "./parts";

/** Goldi — original goldfish character. Local origin = body centre, faces right. Width ≈ 520. */
export const Goldi: React.FC<{
  f: number; // frame for idle motion
  look?: [number, number];
  open?: number;
  mouth?: MouthType;
  worry?: number;
  brow?: number;
  finSpeed?: number;
  happy?: boolean;
}> = ({ f, look = [0.3, -0.7], open = 1, mouth = "o", worry = 8, brow = 0, finSpeed = 1, happy = false }) => {
  const tail = Math.sin(f * 0.22 * finSpeed) * 9;
  const fin = Math.sin(f * 0.3 * finSpeed + 1) * 12;
  const dors = Math.sin(f * 0.18 * finSpeed + 2) * 4;
  return (
    <g>
      <defs>
        <radialGradient id="goldiBody" cx="0.62" cy="0.38" r="0.75">
          <stop offset="0" stopColor={C.orange2} />
          <stop offset="0.65" stopColor={C.orange} />
          <stop offset="1" stopColor={C.orangeDark} />
        </radialGradient>
        <linearGradient id="goldiFin" x1="1" y1="0" x2="0" y2="0">
          <stop offset="0" stopColor="#FF9A2E" />
          <stop offset="1" stopColor="#FFB85C" />
        </linearGradient>
      </defs>
      {/* tail */}
      <g transform={`rotate(${tail},-120,0)`}>
        <path
          d="M-110,0 C-170,-40 -230,-150 -300,-150 C-330,-150 -300,-80 -270,-50 C-250,-28 -250,-10 -262,0 C-250,10 -250,28 -270,50 C-300,80 -330,150 -300,150 C-230,150 -170,40 -110,0Z"
          fill="url(#goldiFin)" stroke={INK} strokeWidth={OW} strokeLinejoin="round"
        />
        <path d="M-150,-14 Q-210,-70 -270,-118 M-150,14 Q-210,70 -270,118 M-160,0 Q-220,-20 -258,-50 M-160,0 Q-220,20 -258,50" stroke="#F07A10" strokeWidth={5} fill="none" strokeLinecap="round" />
      </g>
      {/* dorsal fin */}
      <g transform={`rotate(${dors},0,-130)`}>
        <path d="M-60,-120 C-60,-200 0,-250 40,-240 C20,-220 30,-180 70,-140 Z" fill="url(#goldiFin)" stroke={INK} strokeWidth={OW} strokeLinejoin="round" />
        <path d="M-30,-140 Q-10,-190 20,-226 M0,-140 Q20,-180 40,-200" stroke="#F07A10" strokeWidth={5} fill="none" strokeLinecap="round" />
      </g>
      {/* bottom fin */}
      <path d="M-20,118 C-40,170 -10,200 30,190 C20,170 30,150 50,128Z" fill="url(#goldiFin)" stroke={INK} strokeWidth={OW} strokeLinejoin="round" />
      {/* body */}
      <ellipse cx={20} cy={0} rx={160} ry={142} fill="url(#goldiBody)" stroke={INK} strokeWidth={OW} />
      <path d="M-100,70 Q20,150 160,60 Q120,128 20,140 Q-60,136 -100,70Z" fill="#FFD7A0" opacity={0.75} />
      {/* scales */}
      {[
        [-70, -40], [-40, 10], [-80, 30], [-30, -70], [-10, 60],
      ].map(([x, y], i) => (
        <path key={i} d={`M${x - 16},${y} Q${x},${y + 18} ${x + 16},${y}`} stroke="#E8710A" strokeWidth={5} fill="none" strokeLinecap="round" />
      ))}
      {/* gill line */}
      <path d="M40,-80 Q10,0 40,80" stroke="#E8710A" strokeWidth={6} fill="none" strokeLinecap="round" />
      {/* face */}
      <Eye x={78} y={-28} rx={38} ry={44} look={look} open={open} irisR={22} />
      <Eye x={150} y={-34} rx={34} ry={40} look={look} open={open} irisR={20} />
      <Brow x={74} y={-92} w={44} side={-1} raise={brow} tilt={worry} thick={10} />
      <Brow x={152} y={-94} w={40} side={1} raise={brow} tilt={worry * 0.5} thick={10} />
      <Mouth x={136} y={52} type={happy ? "grin" : mouth} s={happy ? 0.75 : 0.9} open={0.4} />
      {/* side fin */}
      <g transform={`rotate(${fin},60,70)`}>
        <path d="M60,70 C40,110 70,140 110,130 C100,110 100,90 90,70Z" fill="url(#goldiFin)" stroke={INK} strokeWidth={OW} strokeLinejoin="round" />
      </g>
      {/* body shine */}
      <ellipse cx={100} cy={-100} rx={30} ry={12} fill="#fff" opacity={0.45} transform="rotate(-20,100,-100)" />
    </g>
  );
};
