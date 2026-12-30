/**
 * The brand-panel scenes for sign in, sign up and password reset. Server Components: the maths runs at
 * render time and the browser receives plain SVG.
 */
import Link from "next/link";
import { circadian, ecg, f1, herd, levels, wideFence } from "@/lib/illustration";
import { ContourLines, Sparks, Topo } from "../art";
import { Icon } from "../Icon";
// import { LoginArt, SignupArt } from "../illustrations/Panels";
import { ForgotArt, LoginArt, SignupArt } from "../illustrations/Panels";
import { getT } from "@/lib/i18n/server";

export const LoginBackdrop = () => <Topo w={720} h={1000} hills={[[600, 160, 1.1, 150], [120, 860, 1, 180]]} levels={levels(12, 0.1, 0.09)} />;
export const ForgotBackdrop = () => <Topo w={720} h={1000} hills={[[180, 140, 1, 160], [600, 620, 1.1, 170], [260, 900, 0.8, 140]]} levels={levels(12, 0.1, 0.09)} />;
export const SignupBackdrop = () => <Topo w={720} h={1000} hills={[[140, 220, 1.05, 170], [620, 780, 1.1, 160], [380, 520, 0.6, 120]]} levels={levels(12, 0.1, 0.09)} />;

const CARD = { fill: "rgba(255,255,255,.04)", stroke: "rgba(214,240,226,.14)" };
const T = { lo: "rgba(214,240,226,.55)", hi: "#fff" };
const mapHills: [number, number, number, number][] = [[470, 120, 1, 70], [560, 300, 0.9, 80]];
const mapHerd = herd(508, 214, 16, 11);

/** Sign in, "your herd, live": the monitor a farmer lands on. A collar's heart rate and
 *  temperature, and the geofence map with every cow inside. */
export function LoginScene() {
  const tr = getT();
  return (
    <>
      <div className="auth-art" aria-hidden="true">
        <LoginArt />
        {/* Previous sign-in scene (vitals and fence map), switched off:
        <svg viewBox="0 0 640 400" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" fontFamily="inherit">
          {/ * heart rate * /}
          <rect x={20} y={24} width={366} height={170} rx={16} {...CARD} />
          <circle cx={44} cy={50} r={5} fill="#3DD68C" className="pulse3" />
          <circle cx={44} cy={50} r={4} fill="#3DD68C" />
          <text x={58} y={55} fill={T.lo} fontSize={13}>{tr("Daisy · Collar 0142")}</text>
          <text x={362} y={58} fill={T.hi} fontSize={26} fontWeight={700} textAnchor="end">72<tspan fontSize={13} fill={T.lo}>{tr(" bpm")}</tspan></text>
          <g transform="translate(36 78)">
            <path className="ecg3" d={ecg(334, 96, 3)} fill="none" stroke="#F08A7E" strokeWidth={2} strokeLinejoin="round" />
          </g>
          {/ * temperature * /}
          <rect x={20} y={208} width={366} height={168} rx={16} {...CARD} />
          <text x={36} y={238} fill={T.lo} fontSize={13}>{tr("Body temperature · 24 h")}</text>
          <text x={362} y={240} fill={T.hi} fontSize={26} fontWeight={700} textAnchor="end">38.6<tspan fontSize={13} fill={T.lo}> °C</tspan></text>
          <rect x={36} y={276} width={334} height={52} rx={6} fill="rgba(61,214,140,.08)" />
          <g transform="translate(36 262)">
            <path d={circadian(334, 80)} fill="none" stroke="#E8B45A" strokeWidth={2} strokeLinecap="round" />
          </g>
          <text x={36} y={362} fill={T.lo} fontSize={11}>00:00</text>
          <text x={370} y={362} fill={T.lo} fontSize={11} textAnchor="end">{tr("now")}</text>
          {/ * geofence map * /}
          <rect x={400} y={24} width={220} height={352} rx={16} {...CARD} />
          <svg x={400} y={24} width={220} height={352} viewBox="400 24 220 352">
            <ContourLines w={640} h={400} hills={mapHills} levels={levels(10, 0.1, 0.09)} step={14} strong="rgba(214,240,226,.16)" weak="rgba(214,240,226,.07)" />
          </svg>
          <text x={416} y={55} fill={T.lo} fontSize={13}>{tr("North paddock")}</text>
          <path d={wideFence(508, 214, 82, 96)} className="fence3" />
          {mapHerd.map((o, k) => <circle key={k} cx={f1(o.x)} cy={f1(o.y)} r={f1(o.r)} fill="#F3E3C3" />)}
          <rect x={416} y={334} width={188} height={28} rx={14} fill="rgba(61,214,140,.14)" />
          <circle cx={432} cy={348} r={4} fill="#3DD68C" />
          <text x={444} y={352} fill="#BFF3D8" fontSize={12} fontWeight={600}>{tr("16 of 16 inside the fence")}</text>
        </svg>
        */}
      </div>
      <div className="auth-pitch">
        <h2>{tr("Your herd’s health, records and fences in one calm place.")}</h2>
        <ul>
          {/* Repeated the who-chips and app line under the form, switched off:
          <li><Icon name="users" size={18} />Farm owners and admins sign in here. Shop owners and customers use the app.</li> */}
          <li><Icon name="phone2" size={18} />{tr("One sign-in for the web dashboard and the app")}</li>
          <li><Icon name="mail" size={18} />{tr("Password reset by a code sent to your email")}</li>
          <li><Icon name="shield" size={18} />{tr("Cash on delivery, no card needed")}</li>
        </ul>
        {/* Same link sits under the form, so it is not repeated here: <Link className="auth-cta" href="/signup">New to CowSync? Create an account<Icon name="right" size={16} /></Link> */}
      </div>
    </>
  );
}

// Three setup steps along one path: farm, collars, alerts.
const STEPS: { x: number; label: string; sub: string }[] = [
  { x: 110, label: "Add your farm", sub: "Drop a pin, draw the fence" },
  { x: 320, label: "Pair collars", sub: "Scan each cow’s collar" },
  { x: 530, label: "Get alerts", sub: "Health and fence, on your phone" },
];
const ROUTE = "M110 150 C 180 90, 250 210, 320 150 S 460 90, 530 150";

/** Sign up, "set up in three steps": what a new farm actually does after creating an account. */
export function SignupScene() {
  const tr = getT();
  return (
    <>
      <div className="auth-art auth-art-new" aria-hidden="true">
        <Sparks n={12} seed={7} />
        <SignupArt />
        {/* Previous sign-up scene (three setup steps), switched off:
        <svg viewBox="0 0 640 400" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" fontFamily="inherit">
          <path d={ROUTE} fill="none" stroke="rgba(214,240,226,.14)" strokeWidth={2} strokeDasharray="4 6" />
          <path className="draw-in" d={ROUTE} pathLength={1} fill="none" stroke="#E8B45A" strokeWidth={2} strokeLinecap="round" />
          {STEPS.map((st, k) => (
            <g key={k} className="grow" style={{ animationDelay: `${0.7 + k * 0.45}s` }}>
              <circle cx={st.x} cy={150} r={62} fill="#032A1E" stroke="rgba(214,240,226,.18)" />
              <circle cx={st.x - 44} cy={106} r={13} fill="#E8B45A" />
              <text x={st.x - 44} y={111} fill="#022C20" fontSize={13} fontWeight={800} textAnchor="middle">{k + 1}</text>
              <text x={st.x} y={252} fill="#fff" fontSize={16} fontWeight={700} textAnchor="middle">{st.label}</text>
              <text x={st.x} y={274} fill="rgba(214,240,226,.6)" fontSize={12} textAnchor="middle">{st.sub}</text>
            </g>
          ))}
          {/ * 1: map pin inside a small fenced field * /}
          <path d={wideFence(110, 160, 36, 24)} fill="rgba(232,180,90,.08)" stroke="#E8B45A" strokeWidth={1.4} strokeDasharray="5 4" />
          <path d="M110 160c0 0-15-15-15-26a15 15 0 0 1 30 0c0 11-15 26-15 26z" fill="#F08A7E" />
          <circle cx={110} cy={134} r={5.5} fill="#022C20" />
          {/ * 2: collar with signal * /}
          <ellipse cx={320} cy={152} rx={30} ry={20} fill="none" stroke="#F3E3C3" strokeWidth={5} />
          <rect x={306} y={162} width={28} height={20} rx={5} fill="#E8B45A" />
          <circle cx={320} cy={172} r={3} fill="#022C20" />
          <path className="pulse-arc" d="M342 128a16 16 0 0 1 0 22M350 120a28 28 0 0 1 0 38" fill="none" stroke="#3DD68C" strokeWidth={2.5} strokeLinecap="round" />
          {/ * 3: phone with an alert * /}
          <rect x={508} y={112} width={44} height={78} rx={9} fill="none" stroke="#F3E3C3" strokeWidth={3} />
          <rect x={516} y={130} width={28} height={14} rx={4} fill="#F08A7E" />
          <rect x={516} y={150} width={28} height={6} rx={3} fill="rgba(243,227,195,.4)" />
          <rect x={516} y={160} width={20} height={6} rx={3} fill="rgba(243,227,195,.25)" />
          <circle className="pulse3" cx={552} cy={112} r={7} fill="none" stroke="#F08A7E" strokeWidth={2} />
          <circle cx={552} cy={112} r={5} fill="#F08A7E" />
          {/ * footer chip * /}
          <rect x={204} y={318} width={232} height={34} rx={17} fill="rgba(61,214,140,.14)" />
          <text x={320} y={340} fill="#BFF3D8" fontSize={13} fontWeight={600} textAnchor="middle">{tr("Free to start · about 10 minutes")}</text>
        </svg>
        */}
      </div>
      <div className="auth-pitch">
        <h2>{tr("Set up your farm in minutes.")}</h2>
        <ul>
          <li><Icon name="leaf" size={18} />{tr("Start free and upgrade when your herd grows")}</li>
          <li><Icon name="phone2" size={18} />{tr("Works on the web dashboard and the CowSync app")}</li>
          <li><Icon name="shield" size={18} />{tr("Your farm data stays yours")}</li>
        </ul>
        {/* Same link sits under the form, so it is not repeated here: <Link className="auth-cta" href="/login">Already have an account? Sign in<Icon name="right" size={16} /></Link> */}
      </div>
    </>
  );
}

/** Password reset: the code arrives, the key turns the padlock (same art and line the old reset page used). */
export function ForgotScene() {
  const tr = getT();
  return (
    <>
      <div className="auth-art fp-art" aria-hidden="true"><ForgotArt /></div>
      <div className="auth-pitch">
        <h2>{tr("Locked out? You’ll be back on your farm in a few minutes.")}</h2>
      </div>
    </>
  );
}
