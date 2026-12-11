/**
 * Drawing kit for the animated CowSync illustrations (login, signup, reset, contact, and the two
 * six-step stories). Server Components: the browser receives plain SVG.
 *
 * - Every figure is built from the same primitives, so people, cows and devices keep their proportions.
 * - Motion is native SVG animation (animateTransform / animate / animateMotion) that loops forever with no
 *   JavaScript. Each animated <svg> carries data-smil and data-still (seconds): under reduced motion,
 *   components/public/Motion.tsx jumps it to that moment and pauses it; it also pauses SVGs off screen.
 */
import type { ReactNode } from "react";
import { contours, hrand, levels as lv, terrain, type Hill } from "@/lib/illustration";

export const C = {
  bg: "#022C20",
  deep: "#032A1E",
  card: "rgba(255,255,255,.04)",
  line: "rgba(214,240,226,.14)",
  lo: "rgba(214,240,226,.6)",
  cream: "#F3E3C3",
  hay: "#E8B45A",
  hayDim: "rgba(232,180,90,.14)",
  mint: "#3DD68C",
  mintT: "#BFF3D8",
  mintDim: "rgba(61,214,140,.14)",
  coral: "#F08A7E",
  coralDim: "rgba(240,138,126,.16)",
  skin: "#C68A5E",
  skinShade: "#A56F49",
  hair: "#2B1C14",
  shirt: "#2F7A5B",
  denim: "#3E5F8A",
  spot: "#13392C",
} as const;

export const n1 = (v: number) => Math.round(v * 10) / 10;

const even = (n: number) => Array.from({ length: n }, (_, i) => n1(i / (n - 1)).toString()).join(";");
const ease = (n: number) => Array(n - 1).fill(".42 0 .58 1").join(";");

/** Looping transform on the parent <g>. values like "0 0;10 0" (translate) or "0 30 40;8 30 40" (rotate a cx cy). */
export function Anim({ type = "translate", values, dur, keyTimes, begin, linear = false }: { type?: "translate" | "rotate" | "scale"; values: string; dur: number; keyTimes?: string; begin?: string; linear?: boolean }) {
  const n = values.split(";").length;
  const kt = keyTimes ?? even(n);
  return (
    <animateTransform
      attributeName="transform"
      type={type}
      values={values}
      dur={`${dur}s`}
      begin={begin}
      repeatCount="indefinite"
      additive="sum"
      keyTimes={kt}
      calcMode={linear ? "linear" : "spline"}
      keySplines={linear ? undefined : ease(n)}
    />
  );
}

/** Looping attribute animation (opacity by default). */
export function Tween({ attr = "opacity", values, dur, keyTimes, begin, discrete = false }: { attr?: string; values: string; dur: number; keyTimes?: string; begin?: string; discrete?: boolean }) {
  const n = values.split(";").length;
  return <animate attributeName={attr} values={values} dur={`${dur}s`} begin={begin} repeatCount="indefinite" keyTimes={keyTimes ?? even(n)} calcMode={discrete ? "discrete" : "linear"} />;
}

/** Soft contour field. */
export function Contours({ w, h, hills, step = 12, n = 10, strong = "rgba(214,240,226,.13)", weak = "rgba(214,240,226,.06)" }: { w: number; h: number; hills: Hill[]; step?: number; n?: number; strong?: string; weak?: string }) {
  return (
    <g>
      {contours(terrain(hills), w, h, lv(n, 0.1, 0.09), step).map((p, k) => (
        <path key={k} d={p.d} fill="none" stroke={k % 4 === 0 ? strong : weak} strokeWidth={1} />
      ))}
    </g>
  );
}

type Role = "farmer" | "shop" | "customer" | "support";
type Pose = "stand" | "walk" | "phone" | "wave" | "type" | "carry";

/** An arm or leg stroke. */
const Limb = ({ d, color, w }: { d: string; color: string; w: number }) => <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" />;

/**
 * A person, feet at (x, y), about 100 units tall at s = 1, facing the viewer.
 * The role changes clothes and one accessory; the pose changes arms and legs. `move` animates the pose.
 */
export function Person({ x, y, s = 1, role, pose = "stand", flip = false, move = true }: { x: number; y: number; s?: number; role: Role; pose?: Pose; flip?: boolean; move?: boolean }) {
  const top = { farmer: C.shirt, shop: "#2E6A8E", customer: "#8E4B6B", support: "#2F7A5B" }[role];
  const legs = role === "customer" ? "#2C3E57" : C.denim;
  const walking = pose === "walk" && move;
  const armL: [number, number] = pose === "wave" ? [-24, -96] : pose === "type" ? [-14, -50] : [-19, -40];
  const armR: [number, number] = pose === "phone" ? [8, -62] : pose === "type" ? [14, -50] : pose === "carry" ? [22, -46] : [19, -40];
  const arm = (side: -1 | 1, end: [number, number]) => `M${14 * side} -70 Q${(end[0] + 14 * side) / 2 + 4 * side} ${(end[1] - 70) / 2} ${end[0]} ${end[1]}`;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <ellipse cx={0} cy={0} rx={18} ry={3.5} fill="rgba(0,0,0,.22)" />
      <g>
        {walking && <Anim values="0 0;0 -2;0 0" dur={0.45} />}
        {/* legs + shoes swing from the hip */}
        <g>
          {walking && <Anim type="rotate" values="-14 -6 -38;14 -6 -38;-14 -6 -38" dur={0.9} />}
          <path d="M-6 -38 L-6 -2" stroke={legs} strokeWidth={8.5} strokeLinecap="round" />
          <path d="M-10 0 h8" stroke="#1C1410" strokeWidth={4} strokeLinecap="round" />
        </g>
        <g>
          {walking && <Anim type="rotate" values="14 6 -38;-14 6 -38;14 6 -38" dur={0.9} />}
          <path d="M6 -38 L6 -2" stroke={legs} strokeWidth={8.5} strokeLinecap="round" />
          <path d="M4 0 h8" stroke="#1C1410" strokeWidth={4} strokeLinecap="round" />
        </g>
        {/* torso */}
        <path d="M-15 -72 Q0 -78 15 -72 L13 -36 Q0 -33 -13 -36 Z" fill={top} />
        {role === "shop" && <path d="M-9 -64 h18 v30 q-9 3 -18 0 Z" fill={C.cream} opacity={0.92} />}
        {role === "shop" && <path d="M-9 -64 L-12 -72 M9 -64 L12 -72" stroke={C.cream} strokeWidth={1.6} />}
        {role === "farmer" && <path d="M-15 -60 h30" stroke="rgba(0,0,0,.18)" strokeWidth={1.5} />}
        {role === "customer" && <path d="M-8 -74 q8 10 16 0" fill="none" stroke={C.hay} strokeWidth={4} strokeLinecap="round" />}
        {/* arms */}
        <g>
          {walking && <Anim type="rotate" values="12 -14 -70;-12 -14 -70;12 -14 -70" dur={0.9} />}
          {pose === "wave" && move && <Anim type="rotate" values="0 -14 -70;-16 -14 -70;0 -14 -70;-16 -14 -70;0 -14 -70;0 -14 -70" keyTimes="0;.12;.24;.36;.48;1" dur={2.6} />}
          {pose === "type" && move && <Anim values="0 0;0 1.6;0 0;0 1.2;0 0" dur={0.7} />}
          <Limb d={arm(-1, armL)} color={top} w={7} />
          <circle cx={armL[0]} cy={armL[1]} r={3.6} fill={C.skin} />
        </g>
        <g>
          {walking && <Anim type="rotate" values="-12 14 -70;12 14 -70;-12 14 -70" dur={0.9} />}
          {pose === "type" && move && <Anim values="0 1.4;0 0;0 1.4" dur={0.6} />}
          <Limb d={arm(1, armR)} color={top} w={7} />
          <circle cx={armR[0]} cy={armR[1]} r={3.6} fill={C.skin} />
          {pose === "phone" && <rect x={4} y={-74} width={10} height={16} rx={2.5} fill="#0E1A15" stroke={C.mintT} strokeWidth={1} />}
          {pose === "carry" && (
            <g>
              {move && <Anim type="rotate" values="-4 22 -50;4 22 -50;-4 22 -50" dur={1.6} />}
              <path d="M16 -50 h16 l-2 22 h-12 z" fill={C.hay} />
              <path d="M19 -50 q5 -8 10 0" fill="none" stroke={C.hay} strokeWidth={2} />
            </g>
          )}
        </g>
        {/* neck + head (a slow nod keeps standing people alive) */}
        <g>
          {move && !walking && <Anim type="rotate" values="0 0 -80;3 0 -80;0 0 -80;-2 0 -80;0 0 -80" dur={5.2} />}
          <rect x={-3.5} y={-80} width={7} height={8} fill={C.skinShade} />
          <circle cx={0} cy={-88} r={11} fill={C.skin} />
          {role === "farmer" && (
            <g>
              <ellipse cx={0} cy={-95} rx={20} ry={4.2} fill={C.hay} />
              <path d="M-10 -95 Q-9 -109 0 -109 Q9 -109 10 -95 Z" fill={C.hay} />
              <path d="M-10 -97 h20" stroke="#B27F2A" strokeWidth={2} />
            </g>
          )}
          {role === "shop" && <path d="M-11 -92 Q0 -104 11 -92 L12 -95 Q0 -107 -12 -95 Z" fill={C.cream} />}
          {role === "shop" && <path d="M-9 -90 Q0 -95 9 -90" fill="none" stroke={C.hair} strokeWidth={2} />}
          {role === "customer" && <path d="M-12 -86 Q-13 -102 0 -101 Q13 -102 12 -86 Q12 -74 15 -70 Q8 -78 8 -90 Q0 -96 -8 -90 Q-8 -78 -15 -70 Q-12 -74 -12 -86 Z" fill={C.hair} />}
          {role === "support" && (
            <g>
              <path d="M-11 -92 Q0 -102 11 -92 Q0 -98 -11 -92 Z" fill={C.hair} />
              <path d="M-12 -88 a12 12 0 0 1 24 0" fill="none" stroke={C.cream} strokeWidth={2.4} />
              <rect x={-14.5} y={-91} width={5} height={9} rx={2} fill={C.cream} />
              <path d="M-12 -84 q2 8 9 8" fill="none" stroke={C.cream} strokeWidth={1.6} />
              <circle cx={-3} cy={-76} r={1.8} fill={C.mint} />
            </g>
          )}
          {/* face; eyes blink */}
          <g>
            {move && <Tween attr="opacity" values="1;1;0;1;1" keyTimes="0;.9;.93;.96;1" dur={4.3} />}
            <circle cx={-3.8} cy={-88} r={1.2} fill="#2A1A10" />
            <circle cx={3.8} cy={-88} r={1.2} fill="#2A1A10" />
          </g>
          <path d="M-3 -83.5 q3 2.4 6 0" fill="none" stroke="#2A1A10" strokeWidth={1.1} strokeLinecap="round" />
        </g>
      </g>
    </g>
  );
}

/** A cow in side profile, facing right, standing on (x, y). About 90 x 58 at s = 1. `uid` keeps clip ids unique. */
export function Cow({ x, y, s = 1, uid, seed = 1, collar = true, flip = false, grazing = false, walking = false, move = true }: {
  x: number; y: number; s?: number; uid: string; seed?: number; collar?: boolean; flip?: boolean; grazing?: boolean; walking?: boolean; move?: boolean;
}) {
  const spots = [0, 1, 2].map((i) => ({
    cx: -24 + hrand(i, seed) * 44,
    cy: -42 + hrand(i, seed + 7) * 16,
    rx: 6 + hrand(i, seed + 3) * 6,
    ry: 4 + hrand(i, seed + 5) * 4,
  }));
  const hy = grazing ? -24 : -44;
  const legX = [-26, -16, 16, 25];
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <ellipse cx={0} cy={0} rx={36} ry={4.5} fill="rgba(0,0,0,.22)" />
      {legX.map((lx, i) => (
        <g key={i}>
          {walking && move && <Anim type="rotate" values={`${i % 2 ? 10 : -10} ${lx} -22;${i % 2 ? -10 : 10} ${lx} -22;${i % 2 ? 10 : -10} ${lx} -22`} dur={0.8} />}
          <rect x={lx - 3} y={-24} width={6.5} height={24} rx={2.5} fill={i % 2 ? "#E4D3B1" : C.cream} />
          <rect x={lx - 3} y={-4} width={6.5} height={4} rx={1.5} fill="#3A2A20" />
        </g>
      ))}
      <g>
        {walking && move && <Anim values="0 0;0 -1.4;0 0" dur={0.4} />}
        {/* tail swish */}
        <g>
          {move && <Anim type="rotate" values="0 -34 -42;14 -34 -42;0 -34 -42;-6 -34 -42;0 -34 -42" dur={2.2} />}
          <path d="M-34 -42 Q-44 -34 -40 -16" fill="none" stroke={C.cream} strokeWidth={2.4} strokeLinecap="round" />
          <circle cx={-40} cy={-15} r={3} fill="#3A2A20" />
        </g>
        <rect x={-36} y={-50} width={68} height={30} rx={13} fill={C.cream} />
        <clipPath id={`cow-${uid}`}><rect x={-36} y={-50} width={68} height={30} rx={13} /></clipPath>
        <g clipPath={`url(#cow-${uid})`}>
          {spots.map((p, i) => <ellipse key={i} cx={n1(p.cx)} cy={n1(p.cy)} rx={n1(p.rx)} ry={n1(p.ry)} fill={C.spot} />)}
        </g>
        <ellipse cx={2} cy={-21} rx={6} ry={3.2} fill="#E9B9A0" />
        {/* head: grazing cows nibble, standing cows look around */}
        <g>
          {move && grazing && <Anim type="rotate" values="0 26 -44;7 26 -44;0 26 -44;5 26 -44;0 26 -44" dur={2.4} />}
          {move && !grazing && <Anim type="rotate" values="0 26 -44;-6 26 -44;-6 26 -44;0 26 -44;0 26 -44" keyTimes="0;.2;.5;.7;1" dur={4.6} />}
          <path d={`M24 -46 Q34 -50 38 ${hy + 2} L36 ${hy + 12} Q28 -26 22 -28 Z`} fill={C.cream} />
          <ellipse cx={40} cy={hy} rx={10.5} ry={9} fill={C.cream} />
          <ellipse cx={48} cy={hy + 4} rx={6.5} ry={5.2} fill="#E9B9A0" />
          <circle cx={47} cy={hy + 4} r={0.9} fill="#3A2A20" />
          <circle cx={50.5} cy={hy + 4} r={0.9} fill="#3A2A20" />
          <circle cx={41} cy={hy - 3} r={1.4} fill="#1C1410" />
          <g>
            {move && <Anim type="rotate" values={`0 34 ${hy - 5};-18 34 ${hy - 5};0 34 ${hy - 5};0 34 ${hy - 5}`} keyTimes="0;.06;.12;1" dur={3.1} />}
            <ellipse cx={32} cy={hy - 6} rx={5} ry={2.4} fill={C.cream} transform={`rotate(-25 32 ${hy - 6})`} />
          </g>
          <path d={`M37 ${hy - 8} q-1 -6 3 -8 M43 ${hy - 8} q1 -6 -2 -8`} fill="none" stroke={C.hay} strokeWidth={2} strokeLinecap="round" />
          {collar && (
            <g>
              <path d={`M29 -47 Q33 ${hy + 8} 31 ${hy + 13}`} fill="none" stroke={C.hay} strokeWidth={4} strokeLinecap="round" />
              <rect x={28} y={hy + 12} width={8} height={8} rx={2} fill={C.hay} />
              <circle cx={32} cy={hy + 16} r={1.6} fill={C.mint}>
                {move && <Tween values="1;.25;1" dur={1.2} />}
              </circle>
            </g>
          )}
        </g>
      </g>
    </g>
  );
}

/** A phone outline; children are drawn in screen coordinates (0,0 = screen top-left). */
export function Phone({ x, y, w = 92, h = 168, children }: { x: number; y: number; w?: number; h?: number; children?: ReactNode }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={0} y={0} width={w} height={h} rx={14} fill="#0B1813" stroke={C.cream} strokeWidth={2.4} />
      <rect x={w / 2 - 12} y={6} width={24} height={4} rx={2} fill="rgba(243,227,195,.35)" />
      <g transform="translate(7 16)">{children}</g>
    </g>
  );
}

/** Signal arcs, e.g. from a collar. */
export const Signal = ({ x, y, r = 10, color = C.mint }: { x: number; y: number; r?: number; color?: string }) => (
  <path className="pulse-arc" d={`M${x} ${y - r * 0.8}a${r} ${r} 0 0 1 0 ${r * 1.6}M${x + r * 0.55} ${y - r * 1.45}a${r * 1.75} ${r * 1.75} 0 0 1 0 ${r * 2.9}`} fill="none" stroke={color} strokeWidth={2.2} strokeLinecap="round" />
);

/** Pill label. */
export function Pill({ x, y, w, text, tone = "mint" }: { x: number; y: number; w: number; text: string; tone?: "mint" | "coral" | "hay" }) {
  const bg = { mint: C.mintDim, coral: C.coralDim, hay: C.hayDim }[tone];
  const fg = { mint: C.mintT, coral: "#FFD3CC", hay: "#F6DDA6" }[tone];
  const dot = { mint: C.mint, coral: C.coral, hay: C.hay }[tone];
  return (
    <g>
      <rect x={x} y={y} width={w} height={22} rx={11} fill={bg} />
      <circle cx={x + 12} cy={y + 11} r={3.5} fill={dot} />
      <text x={x + 21} y={y + 15} fill={fg} fontSize={10.5} fontWeight={600}>{text}</text>
    </g>
  );
}

/** One story beat: a 280 x 200 panel. `still` is the moment shown when motion is reduced. */
export function Beat({ id, hills, still = 0, children }: { id: string; hills: Hill[]; still?: number; children: ReactNode }) {
  return (
    <svg viewBox="0 0 280 200" width="100%" aria-hidden="true" className="beat-svg" fontFamily="inherit" data-smil="" data-still={still}>
      <rect x={0.5} y={0.5} width={279} height={199} rx={16} fill={C.card} stroke={C.line} />
      <clipPath id={`beat-${id}`}><rect x={1} y={1} width={278} height={198} rx={16} /></clipPath>
      <g clipPath={`url(#beat-${id})`}>
        <Contours w={280} h={200} hills={hills} step={10} />
        {children}
      </g>
    </svg>
  );
}
