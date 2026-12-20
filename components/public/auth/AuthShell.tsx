// i18n-ignore-file: retired; only app/(public)/forgot-password/page.retired.txt used it. No live page reaches it.
import Link from "next/link";
import { levels } from "@/lib/illustration";
import { Dial, Topo } from "../art";
import { ForgotArt } from "../illustrations/Panels";
// import { Fence, Herd } from "../art"; (old panel art, kept for reference)
// import { Icon } from "../Icon"; (old panel bullets)

/** Split auth layout: drawn brand panel on the left, the form on the right. */
export default function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="auth">
      <aside className="authside">
        <Topo w={720} h={1000} hills={[[180, 140, 1, 160], [600, 620, 1.1, 170], [260, 900, 0.8, 140]]} levels={levels(12, 0.1, 0.09)} />
        <Link href="/" className="auth-brand">
          <img src="/brand/logo.svg" alt="" width={44} height={44} />
          <b>CowSync</b>
        </Link>
        {/* Previous reset scene (code card, timer, step rail), kept below and switched off: <ResetArt /> */}
        <div className="auth-art fp-art" aria-hidden="true"><ForgotArt /></div>
        <div className="auth-pitch">
          <h2>Locked out? You’ll be back on your farm in a few minutes.</h2>
        </div>
        {/* Old panel, same as sign in (herd in a fence), switched off for a reset-specific scene:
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
        </div>
        */}
        <p className="auth-legal">
          © {new Date().getFullYear()} CowSync · <Link href="/privacy">Privacy</Link> · <Link href="/terms">Terms</Link>
        </p>
      </aside>
      <main id="main" className="auth-main">
        <div className="auth-box">{children}</div>
      </main>
    </div>
  );
}

/* ---------- reset scene ----------
 * The real flow, drawn: an email carries a 6-digit code (the backend code lives 5 minutes),
 * the digits fill in one by one, the padlock inside a slow vault dial opens, and the rail
 * below draws through the three steps the form walks through. */
const CODE = ["4", "8", "1", "6", "0", "3"];
const RAIL_X = [95, 315, 535];
const RAIL_Y = 322;
/** Gentle sine rail through the three step nodes (zero crossings land on the nodes). */
const rail = (() => {
  const pts: string[] = [];
  for (let x = RAIL_X[0]; x <= RAIL_X[2]; x += 5) {
    const y = RAIL_Y + 9 * Math.sin((2 * Math.PI * (x - RAIL_X[0])) / 440);
    pts.push(`${x} ${y.toFixed(1)}`);
  }
  return "M" + pts.join("L");
})();
/** Timer ring: 5 minutes as 5 majors with 4 minor ticks each. */
const timerTicks = Array.from({ length: 25 }, (_, k) => {
  const a = (k / 25) * 2 * Math.PI - Math.PI / 2;
  const r0 = k % 5 === 0 ? 11 : 13;
  return `M${(310 + r0 * Math.cos(a)).toFixed(1)} ${(250 + r0 * Math.sin(a)).toFixed(1)}L${(310 + 16 * Math.cos(a)).toFixed(1)} ${(250 + 16 * Math.sin(a)).toFixed(1)}`;
}).join("");
const STEPS = ["Your username", "6-digit code", "New password"];

// Kept for reference, replaced by ForgotArt.
function ResetArt() {
  const L = "rgba(214,240,226,.55)";
  return (
    <div className="auth-art fp-art" aria-hidden="true">
      <svg viewBox="0 100 640 276" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" fontFamily="inherit">
        {/* email */}
        <g className="fp-in" style={{ animationDelay: ".2s" }}>
          <rect x={42} y={146} width={106} height={72} rx={10} fill="rgba(255,255,255,.05)" stroke="#F3E3C3" strokeWidth={2.5} />
          <path d="M44 150L95 190L146 150" fill="none" stroke="#F3E3C3" strokeWidth={2.5} strokeLinejoin="round" />
          <circle className="pulse3" cx={146} cy={146} r={8} fill="none" stroke="#3DD68C" strokeWidth={2} />
          <circle cx={146} cy={146} r={5} fill="#3DD68C" />
        </g>
        {/* the code travels from the email to the card */}
        <path d="M150 182C170 182 176 176 198 176" fill="none" stroke="rgba(214,240,226,.25)" strokeWidth={2} strokeDasharray="3 6" className="flow3" />
        {/* code card */}
        <rect x={198} y={134} width={224} height={84} rx={16} fill="rgba(255,255,255,.04)" stroke="rgba(214,240,226,.14)" />
        <text x={212} y={154} fill={L} fontSize={12}>Your CowSync code</text>
        {CODE.map((d, k) => (
          <g key={k} className="fp-digit" style={{ animationDelay: `${0.7 + k * 0.22}s` }}>
            <rect x={210 + k * 34} y={164} width={28} height={40} rx={7} fill="#032A1E" stroke="rgba(232,180,90,.55)" />
            <text x={224 + k * 34} y={191} fill="#fff" fontSize={20} fontWeight={700} textAnchor="middle">{d}</text>
          </g>
        ))}
        {/* 5-minute timer */}
        <g className="fp-in" style={{ animationDelay: "1.2s" }}>
          <rect x={282} y={232} width={116} height={36} rx={18} fill="rgba(232,180,90,.1)" />
          <path d={timerTicks} stroke="rgba(232,180,90,.6)" strokeWidth={1.2} />
          <path className="fp-hand" d="M310 250L310 240" stroke="#E8B45A" strokeWidth={2} strokeLinecap="round" />
          <text x={334} y={255} fill="#F3E3C3" fontSize={12} fontWeight={600}>Valid 5 min</text>
        </g>
        {/* padlock in a vault dial */}
        <Dial cx={535} cy={186} r={74} ticks={72} major={6} color="rgba(214,240,226,.16)" nodes={2} />
        <Dial cx={535} cy={186} r={56} ticks={48} major={4} color="rgba(214,240,226,.10)" className="ring3 rev" />
        <g>
          <path className="fp-shackle" d="M517 182V164a18 18 0 0 1 36 0V182" fill="none" stroke="#F3E3C3" strokeWidth={6} strokeLinecap="round" />
          <rect x={503} y={178} width={64} height={50} rx={11} fill="#E8B45A" />
          <circle cx={535} cy={198} r={6} fill="#022C20" />
          <rect x={532.5} y={200} width={5} height={14} rx={2.5} fill="#022C20" />
          <g className="fp-ok">
            <circle cx={572} cy={150} r={13} fill="#3DD68C" />
            <path d="M566 150l4 4 8-8" fill="none" stroke="#022C20" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </g>
        {/* rail through the three steps */}
        <path d={rail} fill="none" stroke="rgba(214,240,226,.14)" strokeWidth={2} strokeDasharray="4 6" />
        <path className="fp-draw" d={rail} pathLength={1} fill="none" stroke="#E8B45A" strokeWidth={2} strokeLinecap="round" />
        {RAIL_X.map((x, k) => (
          <g key={k} className="fp-in" style={{ animationDelay: `${0.5 + k * 0.7}s` }}>
            <circle cx={x} cy={RAIL_Y} r={12} fill="#E8B45A" />
            <text x={x} y={RAIL_Y + 4.5} fill="#022C20" fontSize={12} fontWeight={800} textAnchor="middle">{k + 1}</text>
            <text x={x} y={RAIL_Y + 34} fill={k === 2 ? "#fff" : L} fontSize={13} fontWeight={k === 2 ? 700 : 500} textAnchor="middle">{STEPS[k]}</text>
          </g>
        ))}
      </svg>
    </div>
  );
}
