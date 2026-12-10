/**
 * The two brand-panel scenes for sign-in and sign-up. Server Components: the maths runs at
 * render time and the browser receives plain SVG.
 */
import Link from "next/link";
import { f1, herd, levels, wood } from "@/lib/illustration";
import { Dial, Fence, Herd, Sparks, Topo } from "../art";
import { Icon } from "../Icon";

export const LoginBackdrop = () => <Topo w={720} h={1000} hills={[[600, 160, 1.1, 150], [120, 860, 1, 180]]} levels={levels(12, 0.1, 0.09)} />;
export const SignupBackdrop = () => <Topo w={720} h={1000} hills={[[140, 220, 1.05, 170], [620, 780, 1.1, 160], [380, 520, 0.6, 120]]} levels={levels(12, 0.1, 0.09)} />;

/** Sign in, "welcome back": a settled herd inside its fence, watched by the collar dial. */
export function LoginScene() {
  return (
    <>
      <div className="auth-art" aria-hidden="true">
        <svg viewBox="0 0 640 400" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
          <Dial cx={330} cy={200} r={170} ticks={120} major={10} color="rgba(214,240,226,.18)" nodes={3} />
          <Dial cx={330} cy={200} r={120} ticks={90} major={9} color="rgba(214,240,226,.10)" className="ring3 rev" />
          <Fence cx={330} cy={200} R={130} seed={13} />
          <Herd cx={330} cy={200} n={22} c={18} />
          <circle className="pulse3" cx={520} cy={120} r={8} fill="none" stroke="#F08A7E" strokeWidth={2} />
          <circle cx={520} cy={120} r={5} fill="#F08A7E" />
        </svg>
      </div>
      <div className="auth-pitch">
        <h2>Your herd’s health, records and fences in one calm place.</h2>
        <ul>
          <li><Icon name="phone2" size={18} />One sign-in for the web dashboard and the app</li>
          <li><Icon name="mail" size={18} />Password reset by a code sent to your email</li>
          <li><Icon name="shield" size={18} />Payments handled by Stripe</li>
        </ul>
        <Link className="auth-cta" href="/signup">New to CowSync? Create an account<Icon name="right" size={16} /></Link>
      </div>
    </>
  );
}

// Wood's lactation curve, mapped into the lower band of the scene.
const X0 = 70, X1 = 590, BASE = 350, TOP = 236;
const milk = wood();
const peak = Math.max(...milk.map(([, v]) => v));
const at = ([t, v]: [number, number]) => [X0 + ((t - 1) / (milk.length - 1)) * (X1 - X0), BASE - (v / peak) * (BASE - TOP)] as const;
const curve = milk.filter((_, i) => i % 3 === 0 || i === milk.length - 1).map((p, i) => `${i ? "L" : "M"}${f1(at(p)[0])} ${f1(at(p)[1])}`).join("");
const [peakX, peakY] = at(milk.reduce((a, b) => (b[1] > a[1] ? b : a)));

// The new paddock: six cows already in, the rest of the places still open.
const PAD = { cx: 420, cy: 140, R: 92 };
const spots = herd(PAD.cx, PAD.cy, 18, 15);
const arriving: [number, number][] = [[262, 214], [292, 200], [322, 188]];

/** Sign up, "start your farm": a new paddock, the first cows walking in, and the season ahead. */
export function SignupScene() {
  return (
    <>
      <div className="auth-art auth-art-new" aria-hidden="true">
        <Sparks n={14} seed={7} />
        <svg viewBox="0 0 640 400" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
          <g className="grow">
            <Fence cx={PAD.cx} cy={PAD.cy} R={PAD.R} seed={29} className="fence3" />
            {spots.map((o, k) =>
              k < 6 ? (
                <circle key={k} cx={f1(o.x)} cy={f1(o.y)} r={f1(o.r)} fill="#F3E3C3" />
              ) : (
                <circle key={k} cx={f1(o.x)} cy={f1(o.y)} r={f1(o.r)} fill="none" stroke="rgba(243,227,195,.35)" strokeDasharray="2 2" />
              ),
            )}
          </g>
          {arriving.map(([x, y], k) => (
            <circle key={k} className="walk-in" style={{ animationDelay: `${1 + k * 0.25}s` }} cx={x} cy={y} r={4} fill="#F3E3C3" />
          ))}
          <path d={`M${X0} ${BASE}H${X1}`} stroke="rgba(214,240,226,.18)" strokeWidth={1} />
          <path d={`${curve}L${X1} ${BASE}L${X0} ${BASE}Z`} fill="rgba(232,180,90,.08)" />
          <path className="draw-in" d={curve} pathLength={1} fill="none" stroke="#E8B45A" strokeWidth={2} strokeLinecap="round" />
          <circle className="pulse3" cx={f1(peakX)} cy={f1(peakY)} r={7} fill="none" stroke="#E8B45A" strokeWidth={2} />
          <circle cx={f1(peakX)} cy={f1(peakY)} r={4.5} fill="#E8B45A" />
          <text x={X0} y={BASE + 22} fill="rgba(214,240,226,.55)" fontSize={12}>Day 1</text>
          <text x={X1} y={BASE + 22} fill="rgba(214,240,226,.55)" fontSize={12} textAnchor="end">Day 305</text>
        </svg>
      </div>
      <div className="auth-pitch">
        <h2>Set up your farm in minutes.</h2>
        <ul>
          <li><Icon name="leaf" size={18} />Start free and upgrade when your herd grows</li>
          <li><Icon name="phone2" size={18} />Works on the web dashboard and the CowSync app</li>
          <li><Icon name="shield" size={18} />Your farm data stays yours</li>
        </ul>
        <Link className="auth-cta" href="/login">Already have an account? Sign in<Icon name="right" size={16} /></Link>
      </div>
    </>
  );
}
