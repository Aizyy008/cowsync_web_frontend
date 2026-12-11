/**
 * SVG building blocks for the public site. Server Components only: the maths runs at
 * render time on the server, and the browser receives plain SVG.
 */
import type { CSSProperties } from "react";
import {
  contours,
  dial,
  fencePath,
  fieldHills,
  herd,
  levels as lv,
  sparks,
  terrain,
  underline,
  f1,
  type Hill,
} from "@/lib/illustration";

type Box = { w: number; h: number };

/** Topographic contour field. Every fourth line is a major line. */
export function Topo({ w, h, hills, levels, step = 18, majorEvery = 4, className = "topo", style, aspect = "xMidYMid slice", px, children }: Box & {
  hills: Hill[];
  levels: number[];
  step?: number;
  majorEvery?: number;
  className?: string;
  style?: CSSProperties;
  aspect?: string;
  /** Parallax speed (large screens only), e.g. 0.12. */
  px?: number;
  children?: React.ReactNode;
}) {
  const paths = contours(terrain(hills), w, h, levels, step);
  return (
    <svg className={className} viewBox={`0 0 ${w} ${h}`} preserveAspectRatio={aspect} aria-hidden="true" style={style} data-px={px}>
      {paths.map((p, k) => (
        <path key={k} className={k % majorEvery === 0 ? "c major" : "c"} d={p.d} />
      ))}
      {children}
    </svg>
  );
}

/** Contour lines with explicit stroke colours (for small inline maps). */
export function ContourLines({ w, h, hills, levels, step, strong, weak, every = 4 }: Box & { hills: Hill[]; levels: number[]; step: number; strong: string; weak: string; every?: number }) {
  return (
    <>
      {contours(terrain(hills), w, h, levels, step).map((p, k) => (
        <path key={k} d={p.d} fill="none" stroke={k % every === 0 ? strong : weak} />
      ))}
    </>
  );
}

/** A long field behind dark sections, so every section sits on the same land. */
export function FieldBg({ w = 1440, h, seed = 1, every = 620 }: { w?: number; h: number; seed?: number; every?: number }) {
  return <Topo w={w} h={h} hills={fieldHills(w, h, seed, every)} levels={lv(13)} step={22} aspect="xMidYMin slice" />;
}

export function Dial({ cx, cy, r, ticks = 120, major = 10, color = "rgba(255,255,255,.22)", className = "ring3", nodes = 0, nodeColor = "#E8B45A" }: {
  cx: number; cy: number; r: number; ticks?: number; major?: number; color?: string; className?: string; nodes?: number; nodeColor?: string;
}) {
  const { d, dots } = dial(cx, cy, r, ticks, major, nodes);
  return (
    <g className={className}>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeWidth={1} />
      <path d={d} stroke={color} strokeWidth={1} />
      {dots.map((o, k) => (
        <circle key={k} cx={f1(o.x)} cy={f1(o.y)} r={f1(o.r)} fill={nodeColor} />
      ))}
    </g>
  );
}

export function Herd({ cx, cy, n, c, color = "#F3E3C3", r = 3.2 }: { cx: number; cy: number; n: number; c: number; color?: string; r?: number }) {
  return (
    <>
      {herd(cx, cy, n, c, r).map((o, k) => (
        <circle key={k} cx={f1(o.x)} cy={f1(o.y)} r={f1(o.r)} fill={color} />
      ))}
    </>
  );
}

export function Fence({ cx, cy, R, seed = 1, className = "fence3", style, ...rest }: { cx: number; cy: number; R: number; seed?: number; className?: string; style?: CSSProperties } & React.SVGProps<SVGPathElement>) {
  return <path className={className} d={fencePath(cx, cy, R, seed)} style={style} {...rest} />;
}

/** Rising light motes (pure CSS animation). */
export function Sparks({ n = 28, seed = 0 }: { n?: number; seed?: number }) {
  return (
    <div className="spk-wrap" aria-hidden="true">
      {sparks(n, seed).map((s, i) => (
        <i
          key={i}
          className="spk"
          style={{ left: `${s.left.toFixed(2)}%`, width: `${s.size.toFixed(1)}px`, height: `${s.size.toFixed(1)}px`, background: s.color, animationDuration: `${s.dur.toFixed(1)}s`, animationDelay: `${s.delay.toFixed(1)}s` }}
        />
      ))}
    </div>
  );
}

export function Underline({ w, h = 14, waves = 2.5 }: { w: number; h?: number; waves?: number }) {
  return (
    <svg className="uline" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" aria-hidden="true">
      <path d={underline(w, h, waves)} pathLength={1} fill="none" stroke="#E8B45A" strokeWidth={3} strokeLinecap="round" />
    </svg>
  );
}

export function Horizon({ w = 1440, h = 220, fill = "rgba(0,0,0,0)" }: { w?: number; h?: number; fill?: string }) {
  const a = Math.round(h * 0.55);
  const q = Math.round(-h * 0.45);
  return (
    <svg className="horizon" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" aria-hidden="true">
      <path d={`M0 ${h} L0 ${a} Q${w / 2} ${q} ${w} ${a} L${w} ${h}Z`} fill={fill} />
      <path d={`M0 ${a} Q${w / 2} ${q} ${w} ${a}`} fill="none" stroke="rgba(255,255,255,.18)" />
    </svg>
  );
}
