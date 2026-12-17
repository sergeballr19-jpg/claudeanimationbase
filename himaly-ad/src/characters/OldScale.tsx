import React from "react";
import { C, FONT } from "../theme";
import { Brow, Eye, INK, Limb, Mouth, MouthType, OW } from "./parts";

/** "Alte Waage" — original character: an old white bathroom scale with a face, little arms & legs.
 *  Local origin = centre of the body. Body ≈ 360 × 340. */
export const OldScale: React.FC<{
  display?: string;
  displayGlitch?: number;
  look?: [number, number];
  open?: number;
  mouth?: MouthType;
  worry?: number;
  brow?: number;
  scratch?: number; // 0..1 arm up scratching
  scratchPhase?: number;
  squash?: number;
  legs?: boolean;
  arms?: boolean;
  face?: boolean;
}> = ({
  display = "", displayGlitch = 0, look = [0.3, -0.6], open = 1, mouth = "o", worry = 10, brow = 0, scratch = 1, scratchPhase = 0, squash = 1, legs = true, arms = true, face = true,
}) => {
  const sx = 1 + (squash - 1) * 0.6;
  const sy = 1 / squash;
  const scr = Math.sin(scratchPhase) * 10;
  return (
    <g>
      {legs && (
        <g>
          <Limb pts={[[-70, 150], [-78, 250]]} w={30} fill="#F7F8FB" />
          <Limb pts={[[70, 150], [78, 250]]} w={30} fill="#F7F8FB" />
          <path d="M-120,262 Q-120,228 -80,228 Q-44,228 -44,262Z" fill="#fff" stroke={INK} strokeWidth={OW} strokeLinejoin="round" />
          <path d="M120,262 Q120,228 80,228 Q44,228 44,262Z" fill="#fff" stroke={INK} strokeWidth={OW} strokeLinejoin="round" />
        </g>
      )}
      {arms && (
        <g>
          {/* left arm resting */}
          <Limb pts={[[-170, 20], [-220, 90], [-196, 150]]} w={24} fill="#F7F8FB" />
          <circle cx={-196} cy={156} r={22} fill="#fff" stroke={INK} strokeWidth={OW} />
          {/* right arm scratching head */}
          <Limb
            pts={[
              [172, 0],
              [240 - scratch * 10, -40 - scratch * 40],
              [200 - scratch * 20 + scr * 0.3, -120 - scratch * 70 + scr],
            ]}
            w={24}
            fill="#F7F8FB"
          />
          <circle cx={200 - scratch * 20 + scr * 0.3} cy={-126 - scratch * 70 + scr} r={24} fill="#fff" stroke={INK} strokeWidth={OW} />
        </g>
      )}
      <g transform={`scale(${sx},${sy})`}>
        {/* body: slightly trapezoid, like a tilted bathroom scale */}
        <path
          d="M-150,-170 Q-150,-190 -128,-190 L128,-190 Q150,-190 152,-170 L184,140 Q188,172 156,172 L-156,172 Q-188,172 -184,140 Z"
          fill="#EEF0F5" stroke={INK} strokeWidth={OW} strokeLinejoin="round"
        />
        <path d="M-132,-168 L132,-168 L160,136 L-160,136 Z" fill="#FBFCFE" stroke="#C9CEDB" strokeWidth={5} strokeLinejoin="round" />
        <path d="M-120,-150 L-60,-150 L-150,100 Z" fill="#fff" opacity={0.7} />
        {/* LCD */}
        <rect x={-92} y={-150} width={184} height={70} rx={12} fill="#26304E" stroke={INK} strokeWidth={OW} />
        <rect x={-82} y={-140} width={164} height={50} rx={8} fill={display ? "#B9D3FF" : "#2E3A5E"} opacity={display ? 0.18 : 1} />
        {display && (
          <text
            x={displayGlitch ? Math.sin(displayGlitch * 40) * 6 : 0}
            y={-102}
            textAnchor="middle"
            fontFamily={FONT}
            fontWeight={800}
            fontSize={44}
            fill="#CFE0FF"
            style={{ letterSpacing: 2 }}
          >
            {display}
          </text>
        )}
        {face && (
          <>
            <Eye x={-50} y={20} rx={34} ry={38} look={look} open={open} irisR={20} />
            <Eye x={50} y={20} rx={34} ry={38} look={look} open={open} irisR={20} />
            <Brow x={-50} y={-38} w={46} side={-1} raise={brow} tilt={worry} thick={10} />
            <Brow x={50} y={-38} w={46} side={1} raise={brow} tilt={-worry * 0.3} thick={10} />
            <Mouth x={0} y={96} type={mouth} s={0.9} open={0.3} />
          </>
        )}
      </g>
    </g>
  );
};

export const OLD_SCALE_COLOR = C.white;
