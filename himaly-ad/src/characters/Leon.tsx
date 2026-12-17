import React from "react";
import { C } from "../theme";
import { Brow, Eye, INK, Limb, Mouth, MouthType, OW } from "./parts";

/**
 * Leon — original character (navy oversized tee, cream joggers, white sneakers, curly hair).
 * Local coordinates: origin = ground point between the feet, y up is negative. Height ≈ 1000 units.
 */
export type HandType = "pocket" | "open" | "palmUp" | "point" | "phone" | "fist" | "wave";
export type LeonPose = {
  la: [number, number]; // viewer-left arm: shoulder angle, elbow bend (deg); 0 = hanging down, + = outward
  ra: [number, number];
  lh: HandType;
  rh: HandType;
};
export type LeonExpr = {
  mouth: MouthType;
  mouthOpen?: number;
  brow?: number; // raise (px)
  worry?: number; // inner brow raise
  look?: [number, number];
  open?: number;
  blush?: number;
};

export const POSES: Record<string, LeonPose> = {
  pockets: { la: [-3, -2], ra: [-3, -2], lh: "pocket", rh: "pocket" },
  relaxed: { la: [8, 6], ra: [8, 6], lh: "fist", rh: "fist" },
  shrug: { la: [22, 78], ra: [22, 78], lh: "palmUp", rh: "palmUp" },
  phone: { la: [-14, -72], ra: [30, 138], lh: "point", rh: "phone" },
  phoneOnly: { la: [8, 6], ra: [30, 138], lh: "fist", rh: "phone" },
  wave: { la: [8, 6], ra: [120, 40], lh: "fist", rh: "wave" },
};

export const lerpPose = (a: LeonPose, b: LeonPose, t: number): LeonPose => ({
  la: [a.la[0] + (b.la[0] - a.la[0]) * t, a.la[1] + (b.la[1] - a.la[1]) * t],
  ra: [a.ra[0] + (b.ra[0] - a.ra[0]) * t, a.ra[1] + (b.ra[1] - a.ra[1]) * t],
  lh: t < 0.5 ? a.lh : b.lh,
  rh: t < 0.5 ? a.rh : b.rh,
});

const rad = (d: number) => (d * Math.PI) / 180;
const SH_Y = -735;
const UP = 150;
const LO = 135;

const armPts = (side: -1 | 1, a: number, b: number) => {
  const S: [number, number] = [side * 112, SH_Y];
  const dir = (t: number): [number, number] => [side * Math.sin(rad(t)), Math.cos(rad(t))];
  const d1 = dir(a);
  const E: [number, number] = [S[0] + d1[0] * UP, S[1] + d1[1] * UP];
  const d2 = dir(a + b);
  const H: [number, number] = [E[0] + d2[0] * LO, E[1] + d2[1] * LO];
  return { S, E, H, d1, d2 };
};

const Hand: React.FC<{ type: HandType; side: -1 | 1; H: [number, number]; d2: [number, number]; phoneScreen?: React.ReactNode; glow?: number }> = ({
  type, side, H, d2, glow = 0,
}) => {
  const ang = (Math.atan2(d2[1], d2[0]) * 180) / Math.PI; // direction of forearm
  if (type === "pocket") {
    return (
      <g transform={`translate(${H[0]},${H[1] - 14}) scale(${side},1)`}>
        <path d="M-30,-10 Q0,-16 26,-4 L20,26 Q-4,30 -28,22Z" fill={C.pants} />
        <path d="M-30,-10 Q0,-16 26,-4" stroke={INK} strokeWidth={OW} fill="none" strokeLinecap="round" />
        <path d="M-22,0 Q0,-4 18,4" stroke={C.pantsShade} strokeWidth={5} fill="none" strokeLinecap="round" />
      </g>
    );
  }
  if (type === "palmUp") {
    return (
      <g transform={`translate(${H[0]},${H[1]}) scale(${side},1)`}>
        <path d="M-18,-4 Q10,-16 44,-10 Q58,-6 50,4 Q30,14 0,12 Q-20,10 -18,-4Z" fill={C.skin} stroke={INK} strokeWidth={OW} strokeLinejoin="round" />
        <path d="M8,-10 Q14,-24 24,-22" stroke={INK} strokeWidth={6} fill={C.skin} strokeLinecap="round" />
        <path d="M14,2 L40,-2" stroke={C.skinShade} strokeWidth={4} strokeLinecap="round" />
      </g>
    );
  }
  if (type === "point") {
    return (
      <g transform={`translate(${H[0]},${H[1]}) rotate(${ang})`}>
        <path d="M6,-10 L62,-10" stroke={INK} strokeWidth={14 + OW * 2} strokeLinecap="round" />
        <path d="M6,-10 L62,-10" stroke={C.skin} strokeWidth={14} strokeLinecap="round" />
        <circle cx={0} cy={0} r={27} fill={C.skin} stroke={INK} strokeWidth={OW} />
        <path d="M-6,-12 Q6,-14 14,-6" stroke={C.skinShade} strokeWidth={4} fill="none" strokeLinecap="round" />
      </g>
    );
  }
  if (type === "phone") {
    return (
      <g transform={`translate(${H[0]},${H[1]})`}>
        <g transform="rotate(8) translate(4,-70)">
          {glow > 0 && <rect x={-70} y={-110} width={140} height={220} rx={40} fill={C.blueGlow} opacity={0.25 * glow} filter="blur(18px)" />}
          <rect x={-40} y={-78} width={80} height={156} rx={16} fill="#0A0F22" stroke={INK} strokeWidth={OW} />
          <rect x={-32} y={-68} width={64} height={136} rx={10} fill={C.blue} />
          <rect x={-32} y={-68} width={64} height={136} rx={10} fill="url(#phoneShine)" />
          <rect x={-10} y={-63} width={20} height={5} rx={2.5} fill="#0A0F22" />
        </g>
        <defs>
          <linearGradient id="phoneShine" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity={0.45} />
            <stop offset="0.5" stopColor="#fff" stopOpacity={0} />
          </linearGradient>
        </defs>
        {/* fingers wrapping the phone */}
        <circle cx={0} cy={0} r={27} fill={C.skin} stroke={INK} strokeWidth={OW} />
        <path d="M-28,-30 Q-40,-20 -30,-6" stroke={INK} strokeWidth={OW} fill={C.skin} />
        <rect x={20} y={-40} width={22} height={14} rx={7} fill={C.skin} stroke={INK} strokeWidth={5} />
        <rect x={22} y={-22} width={20} height={14} rx={7} fill={C.skin} stroke={INK} strokeWidth={5} />
      </g>
    );
  }
  if (type === "wave") {
    return (
      <g transform={`translate(${H[0]},${H[1]}) rotate(${ang + 90})`}>
        {[-18, -6, 6, 18].map((x, i) => (
          <rect key={i} x={x - 6} y={-58 + Math.abs(x) * 0.4} width={13} height={36} rx={6.5} fill={C.skin} stroke={INK} strokeWidth={5} />
        ))}
        <circle cx={0} cy={-8} r={28} fill={C.skin} stroke={INK} strokeWidth={OW} />
      </g>
    );
  }
  // fist / open
  return (
    <g transform={`translate(${H[0]},${H[1]})`}>
      <circle cx={0} cy={0} r={26} fill={C.skin} stroke={INK} strokeWidth={OW} />
      <path d={`M${-side * 14},-8 Q${-side * 4},4 ${-side * 14},14`} stroke={C.skinShade} strokeWidth={4} fill="none" strokeLinecap="round" />
    </g>
  );
};

const leg = (side: -1 | 1, lift: number) => {
  const s = side;
  const pant = `M0,-500 L${s * 112},-500 C${s * 124},-390 ${s * 104},-230 ${s * 96},-122 L${s * 18},-122 C${s * 18},-230 ${s * 12},-300 ${s * 2},-345 Z`;
  const shoeX = s * 58;
  return (
    <g transform={`translate(0,${-lift}) rotate(${-s * lift * 0.04},${s * 60},-480)`}>
      <path d={pant} fill={C.pants} stroke={INK} strokeWidth={OW} strokeLinejoin="round" />
      {/* folds */}
      <path d={`M${s * 70},-300 Q${s * 60},-260 ${s * 72},-220`} stroke={C.pantsShade} strokeWidth={5} fill="none" strokeLinecap="round" />
      <path d={`M${s * 40},-200 Q${s * 52},-170 ${s * 44},-140`} stroke={C.pantsShade} strokeWidth={5} fill="none" strokeLinecap="round" />
      {/* side seam */}
      <path d={`M${s * 110},-470 C${s * 116},-380 ${s * 102},-230 ${s * 94},-130`} stroke={C.pantsShade} strokeWidth={4} fill="none" />
      {/* cuff */}
      <rect x={s * 57 - 38} y={-128} width={76} height={46} rx={18} fill={C.pants} stroke={INK} strokeWidth={OW} />
      <path d={`M${s * 57 - 26},-112 L${s * 57 - 26},-96 M${s * 57 - 8},-114 L${s * 57 - 8},-96 M${s * 57 + 10},-114 L${s * 57 + 10},-96 M${s * 57 + 26},-112 L${s * 57 + 26},-96`} stroke={C.pantsShade} strokeWidth={4} strokeLinecap="round" />
      {/* sneaker (front view) */}
      <g transform={`translate(${shoeX},0)`}>
        <path d="M-50,-2 Q-58,-70 0,-76 Q58,-70 50,-2 Q0,6 -50,-2Z" fill="#FBFBFD" stroke={INK} strokeWidth={OW} strokeLinejoin="round" />
        <path d="M-52,-18 Q0,-10 52,-18" stroke={INK} strokeWidth={5} fill="none" />
        <path d="M-50,-2 Q0,6 50,-2 L52,-18 Q0,-10 -52,-18Z" fill="#E4E6EE" />
        <path d="M-16,-62 L16,-58 M-18,-50 L18,-46" stroke="#C9CDD9" strokeWidth={5} strokeLinecap="round" />
        <path d="M-44,-40 Q-30,-34 -20,-40" stroke="#D5D8E2" strokeWidth={4} fill="none" strokeLinecap="round" />
      </g>
    </g>
  );
};

const hairCurls: [number, number, number][] = (() => {
  const out: [number, number, number][] = [];
  const n = 13;
  for (let i = 0; i < n; i++) {
    const t = Math.PI * (1.02 + (0.96 * i) / (n - 1));
    const r = 84 + (i % 2) * 6;
    out.push([Math.cos(t) * r, -888 + Math.sin(t) * r * 0.78, 26 + (i % 3) * 3]);
  }
  for (let i = 0; i < 6; i++) {
    const t = Math.PI * (1.15 + (0.7 * i) / 5);
    out.push([Math.cos(t) * 46, -900 + Math.sin(t) * 52, 28]);
  }
  return out;
})();

export const Leon: React.FC<{
  pose?: LeonPose;
  expr?: LeonExpr;
  legL?: number;
  legR?: number;
  headTilt?: number;
  bodyTilt?: number;
  squash?: number; // >1 = squashed
  phoneGlow?: number;
  breathe?: number;
}> = ({ pose = POSES.pockets, expr = { mouth: "smile" }, legL = 0, legR = 0, headTilt = 0, bodyTilt = 0, squash = 1, phoneGlow = 0, breathe = 0 }) => {
  const L = armPts(-1, pose.la[0], pose.la[1]);
  const R = armPts(1, pose.ra[0], pose.ra[1]);
  const open = expr.open ?? 1;
  const look = expr.look ?? [0, 0];
  const brow = expr.brow ?? 0;
  const worry = expr.worry ?? 0;
  const sx = 1 / Math.sqrt(squash);
  const sy = squash === 1 ? 1 : 1 / squash;
  const breatheY = breathe;

  const sleeve = (A: typeof L) => {
    const n = [-A.d1[1], A.d1[0]];
    const p0 = [A.S[0] - A.d1[0] * 26, A.S[1] - A.d1[1] * 26];
    const p1 = [A.S[0] + A.d1[0] * 88, A.S[1] + A.d1[1] * 88];
    const w0 = 40, w1 = 45;
    const d = `M${p0[0] + n[0] * w0},${p0[1] + n[1] * w0} L${p1[0] + n[0] * w1},${p1[1] + n[1] * w1} Q${p1[0] + A.d1[0] * 8},${p1[1] + A.d1[1] * 8} ${p1[0] - n[0] * w1},${p1[1] - n[1] * w1} L${p0[0] - n[0] * w0},${p0[1] - n[1] * w0} Z`;
    return <path d={d} fill={C.tee} stroke={INK} strokeWidth={OW} strokeLinejoin="round" />;
  };
  const front = (t: HandType) => t !== "pocket" && t !== "fist";

  return (
    <g transform={`scale(${sx},${sy}) rotate(${bodyTilt},0,-500)`}>
      {/* ground shadow */}
      <ellipse cx={0} cy={4} rx={150} ry={20} fill="#000" opacity={0.18} />
      {leg(-1, legL)}
      {leg(1, legR)}
      <g transform={`translate(0,${breatheY})`}>
        {/* waistband + drawstring */}
        <rect x={-116} y={-512} width={232} height={34} rx={14} fill={C.pants} stroke={INK} strokeWidth={OW} />
        {/* arms + sleeves (behind the tee) */}
        <Limb pts={[L.S, L.E, L.H]} w={44} fill={C.skin} />
        <Limb pts={[R.S, R.E, R.H]} w={44} fill={C.skin} />
        {sleeve(L)}
        {sleeve(R)}
        {/* neck */}
        <rect x={-25} y={-805} width={50} height={56} rx={12} fill={C.skinShade} stroke={INK} strokeWidth={OW} />
        {/* tee */}
        <path d="M-128,-742 Q0,-772 128,-742 L124,-488 Q0,-476 -124,-488 Z" fill={C.tee} stroke={INK} strokeWidth={OW} strokeLinejoin="round" />
        <path d="M-60,-560 Q-40,-540 -50,-510" stroke="#152048" strokeWidth={6} fill="none" strokeLinecap="round" />
        <path d="M70,-620 Q56,-590 66,-560" stroke="#152048" strokeWidth={6} fill="none" strokeLinecap="round" />
        <path d="M-34,-770 Q0,-748 34,-770" stroke={INK} strokeWidth={OW} fill="#16224D" />
        {/* drawstrings peeking below hem */}
        <path d="M-12,-480 L-16,-430 M12,-480 L16,-436" stroke={INK} strokeWidth={5} strokeLinecap="round" />
        <circle cx={-16} cy={-428} r={5} fill={C.pants} stroke={INK} strokeWidth={4} />
        <circle cx={16} cy={-434} r={5} fill={C.pants} stroke={INK} strokeWidth={4} />

        {/* forearms in front of the body */}
        {front(pose.lh) && <Limb pts={[L.E, L.H]} w={42} fill={C.skin} />}
        {front(pose.rh) && <Limb pts={[R.E, R.H]} w={42} fill={C.skin} />}
        <Hand type={pose.lh} side={-1} H={L.H} d2={L.d2} />
        <Hand type={pose.rh} side={1} H={R.H} d2={R.d2} glow={phoneGlow} />

        {/* head */}
        <g transform={`rotate(${headTilt},0,-790) translate(0,-790) scale(1.13) translate(0,790)`}>
          <circle cx={-82} cy={-850} r={19} fill={C.skin} stroke={INK} strokeWidth={OW} />
          <circle cx={82} cy={-850} r={19} fill={C.skin} stroke={INK} strokeWidth={OW} />
          <ellipse cx={0} cy={-858} rx={82} ry={96} fill={C.skin} stroke={INK} strokeWidth={OW} />
          {/* hair: outlined union of curls */}
          <g>
            {hairCurls.map(([x, y, r], i) => (
              <circle key={`o${i}`} cx={x} cy={y} r={r + OW} fill={INK} />
            ))}
            <ellipse cx={0} cy={-912} rx={84 + OW} ry={46 + OW} fill={INK} />
            {hairCurls.map(([x, y, r], i) => (
              <circle key={`f${i}`} cx={x} cy={y} r={r} fill={C.hair} />
            ))}
            <ellipse cx={0} cy={-912} rx={84} ry={46} fill={C.hair} />
            {hairCurls.map(([x, y, r], i) =>
              i % 2 ? <path key={`c${i}`} d={`M${x - r * 0.5},${y} q${r * 0.5},${-r * 0.6} ${r * 0.8},0`} stroke="#3B2A24" strokeWidth={5} fill="none" strokeLinecap="round" /> : null
            )}
          </g>
          {/* face */}
          {(expr.blush ?? 0.5) > 0 && (
            <>
              <ellipse cx={-50} cy={-812} rx={16} ry={9} fill="#C9714C" opacity={0.45 * (expr.blush ?? 0.5) * 2} />
              <ellipse cx={50} cy={-812} rx={16} ry={9} fill="#C9714C" opacity={0.45 * (expr.blush ?? 0.5) * 2} />
            </>
          )}
          <Eye x={-32} y={-848} rx={20} ry={23} look={look} open={open} />
          <Eye x={32} y={-848} rx={20} ry={23} look={look} open={open} />
          <Brow x={-32} y={-886} w={40} side={-1} raise={brow} tilt={worry} />
          <Brow x={32} y={-886} w={40} side={1} raise={brow * (expr.mouth === "o" ? 1.15 : 1)} tilt={worry} />
          <path d="M-4,-830 Q6,-816 -2,-808" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
          <Mouth x={0} y={-786} type={expr.mouth} open={expr.mouthOpen ?? 0.5} s={0.95} />
        </g>
      </g>
    </g>
  );
};
