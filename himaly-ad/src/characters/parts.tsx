import React from "react";
import { C } from "../theme";

export const INK = C.ink;
export const OW = 7; // outline width

/** a limb drawn as a thick outlined stroke between points */
export const Limb: React.FC<{ pts: [number, number][]; w: number; fill: string; outline?: boolean }> = ({ pts, w, fill, outline = true }) => {
  const d = pts.map((p, i) => `${i ? "L" : "M"}${p[0]},${p[1]}`).join(" ");
  return (
    <>
      {outline && <path d={d} stroke={INK} strokeWidth={w + OW * 2} strokeLinecap="round" strokeLinejoin="round" fill="none" />}
      <path d={d} stroke={fill} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </>
  );
};

/** cartoon eye: white, iris, pupil, highlight; open = 0..1 */
export const Eye: React.FC<{
  x: number; y: number; rx: number; ry: number; look?: [number, number]; open?: number; iris?: string; irisR?: number; lid?: number;
}> = ({ x, y, rx, ry, look = [0, 0], open = 1, iris = "#3A2416", irisR, lid = 0 }) => {
  const ir = irisR ?? Math.min(rx, ry) * 0.62;
  const lx = look[0] * (rx - ir * 0.9);
  const ly = look[1] * (ry - ir * 0.9);
  const id = `eyeclip-${Math.round(x)}-${Math.round(y)}-${Math.round(rx)}`;
  return (
    <g transform={`translate(${x},${y}) scale(1,${Math.max(0.06, open)})`}>
      <defs>
        <clipPath id={id}>
          <ellipse cx={0} cy={0} rx={rx} ry={ry} />
        </clipPath>
      </defs>
      <ellipse cx={0} cy={0} rx={rx} ry={ry} fill="#fff" stroke={INK} strokeWidth={OW * 0.8} />
      <g clipPath={`url(#${id})`}>
        <circle cx={lx} cy={ly} r={ir} fill={iris} />
        <circle cx={lx} cy={ly} r={ir * 0.5} fill="#0A0A12" />
        <circle cx={lx - ir * 0.35} cy={ly - ir * 0.4} r={ir * 0.3} fill="#fff" />
        <circle cx={lx + ir * 0.35} cy={ly + ir * 0.3} r={ir * 0.13} fill="#fff" opacity={0.8} />
        {lid > 0 && <rect x={-rx - 2} y={-ry - 2} width={rx * 2 + 4} height={ry * 2 * lid} fill={INK} opacity={0.18} />}
      </g>
    </g>
  );
};

/** brow: inner/outer ends, tilt>0 = inner end raised (worried) */
export const Brow: React.FC<{ x: number; y: number; w: number; side: -1 | 1; raise?: number; tilt?: number; thick?: number; color?: string; arch?: number }> = ({
  x, y, w, side, raise = 0, tilt = 0, thick = 9, color = INK, arch = 6,
}) => {
  const inner = [x - side * w * 0.5, y - raise - tilt];
  const outer = [x + side * w * 0.5, y - raise + tilt * 0.3];
  const mid = [(inner[0] + outer[0]) / 2, (inner[1] + outer[1]) / 2 - arch];
  return <path d={`M${inner[0]},${inner[1]} Q${mid[0]},${mid[1]} ${outer[0]},${outer[1]}`} stroke={color} strokeWidth={thick} strokeLinecap="round" fill="none" />;
};

export type MouthType = "smile" | "grin" | "o" | "worried" | "flat" | "talk" | "smirk";

export const Mouth: React.FC<{ x: number; y: number; type: MouthType; s?: number; open?: number }> = ({ x, y, type, s = 1, open = 0.5 }) => {
  const g = (children: React.ReactNode) => <g transform={`translate(${x},${y}) scale(${s})`}>{children}</g>;
  switch (type) {
    case "smile":
      return g(<path d="M-24,-4 Q0,18 24,-4" stroke={INK} strokeWidth={6} strokeLinecap="round" fill="none" />);
    case "smirk":
      return g(<path d="M-20,2 Q4,12 24,-6" stroke={INK} strokeWidth={6} strokeLinecap="round" fill="none" />);
    case "flat":
      return g(<path d="M-16,0 L16,0" stroke={INK} strokeWidth={6} strokeLinecap="round" />);
    case "worried":
      return g(<path d="M-20,2 Q-10,-6 0,0 Q10,6 20,-2" stroke={INK} strokeWidth={6} strokeLinecap="round" fill="none" />);
    case "o":
      return g(
        <>
          <ellipse cx={0} cy={0} rx={9 + open * 4} ry={11 + open * 6} fill="#5B1B22" stroke={INK} strokeWidth={5} />
          <ellipse cx={0} cy={6 + open * 3} rx={6} ry={4} fill="#E8737C" />
        </>
      );
    case "talk": {
      const h = 6 + open * 22;
      return g(
        <>
          <path d={`M-22,-4 Q0,${-4 + h * 1.4} 22,-4 Q0,2 -22,-4Z`} fill="#5B1B22" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        </>
      );
    }
    case "grin":
    default:
      return g(
        <>
          <defs>
            <clipPath id={`grin-${Math.round(x)}-${Math.round(y)}`}>
              <path d="M-36,-8 Q0,52 36,-8 Q0,0 -36,-8Z" />
            </clipPath>
          </defs>
          <path d="M-36,-8 Q0,52 36,-8 Q0,0 -36,-8Z" fill="#5B1B22" />
          <g clipPath={`url(#grin-${Math.round(x)}-${Math.round(y)})`}>
            <rect x={-40} y={-12} width={80} height={18} fill="#fff" />
            <ellipse cx={0} cy={32} rx={20} ry={12} fill="#E8737C" />
          </g>
          <path d="M-36,-8 Q0,52 36,-8 Q0,0 -36,-8Z" fill="none" stroke={INK} strokeWidth={5.5} strokeLinejoin="round" />
        </>
      );
  }
};

/** question mark / emote glyphs drawn in SVG */
export const QMark: React.FC<{ x: number; y: number; s?: number; rot?: number; color?: string; opacity?: number }> = ({ x, y, s = 1, rot = 0, color = C.blue, opacity = 1 }) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`} opacity={opacity}>
    <path d="M-22,-30 Q-22,-58 4,-58 Q30,-58 30,-34 Q30,-18 12,-10 Q2,-5 2,8" stroke={INK} strokeWidth={26} strokeLinecap="round" fill="none" />
    <path d="M-22,-30 Q-22,-58 4,-58 Q30,-58 30,-34 Q30,-18 12,-10 Q2,-5 2,8" stroke={color} strokeWidth={14} strokeLinecap="round" fill="none" />
    <circle cx={2} cy={34} r={12} fill={color} stroke={INK} strokeWidth={6} />
  </g>
);

/** motion "surprise" tick marks */
export const Ticks: React.FC<{ x: number; y: number; s?: number; rot?: number; opacity?: number }> = ({ x, y, s = 1, rot = 0, opacity = 1 }) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`} opacity={opacity} stroke={C.navy3} strokeWidth={7} strokeLinecap="round">
    <path d="M-26,-6 L-36,-30" />
    <path d="M0,-12 L0,-38" />
    <path d="M26,-6 L36,-30" />
  </g>
);
