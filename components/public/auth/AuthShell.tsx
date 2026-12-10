import Link from "next/link";
import { levels } from "@/lib/illustration";
import { Dial, Fence, Herd, Topo } from "../art";
import { Icon } from "../Icon";

/** Split auth layout: drawn brand panel on the left, the form on the right. */
export default function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="auth">
      <aside className="authside">
        <Topo w={720} h={1000} hills={[[600, 160, 1.1, 150], [120, 860, 1, 180]]} levels={levels(12, 0.1, 0.09)} />
        <Link href="/" className="auth-brand">
          <img src="/brand/logo.svg" alt="" width={44} height={44} />
          <b>CowSync</b>
        </Link>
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
