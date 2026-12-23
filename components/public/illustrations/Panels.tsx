/**
 * Animated scenes for the sign-in, sign-up, password reset and contact panels. Each loops forever;
 * under reduced motion the page shows the moment in data-still and holds it (see kit.tsx).
 */
import { dial, ecg, f1, herd, hrand, wideFence, wood } from "@/lib/illustration";
import { Anim, C, Contours, Cow, Person, Phone, Signal, Tween } from "./kit";
import { tk } from "@/lib/i18n";
import { getT } from "@/lib/i18n/server";

const svgProps = (vb: string, still: number, aspect = "xMidYMid meet") =>
  ({ viewBox: vb, width: "100%", height: "100%", preserveAspectRatio: aspect, "aria-hidden": true, fontFamily: "inherit", "data-smil": "", "data-still": still }) as const;

// ---------- sign in: farmer at the laptop, herd live on screen ----------
export function LoginArt() {
  const tr = getT();
  const fx = 517, fy = 176;
  const h = herd(fx, fy, 12, 8.5, 2.6);
  return (
    <svg {...svgProps("0 0 640 400", 2)}>
      <Contours w={640} h={400} hills={[[90, 70, 1, 110], [600, 360, 1, 120]]} step={14} />
      <rect x={300} y={78} width={300} height={196} rx={14} fill="#0B1813" stroke={C.cream} strokeWidth={2.6} />
      <rect x={314} y={92} width={272} height={168} rx={6} fill={C.deep} />
      <path d="M276 274 h348 l-14 22 h-320 z" fill={C.cream} />
      <rect x={430} y={276} width={40} height={5} rx={2.5} fill="rgba(2,44,32,.35)" />
      <text x={326} y={112} fill={C.lo} fontSize={10}>{tr("Collar 0142")}</text>
      <path d={ecg(120, 60, 2.4)} transform="translate(326 124)" fill="none" stroke={C.coral} strokeWidth={1.8} className="ecg3" />
      {/* heart rate changes every few seconds */}
      {["72", "74", "71"].map((v, k) => (
        <text key={v} x={326} y={204} fill={C.cream} fontSize={20} fontWeight={700} opacity={k === 0 ? 1 : 0}>
          <Tween values={[0, 1, 2].map((j) => (j === k ? 1 : 0)).join(";") + ";" + (k === 0 ? 1 : 0)} keyTimes="0;.33;.66;1" dur={6} discrete />
          {v}<tspan fontSize={10} fill={C.lo}> bpm</tspan>
        </text>
      ))}
      <rect x={326} y={220} width={120} height={26} rx={13} fill={C.mintDim} />
      <circle cx={340} cy={233} r={4} fill={C.mint}>
        <Tween values="1;.3;1" dur={1.6} />
      </circle>
      <text x={350} y={237} fill={C.mintT} fontSize={10} fontWeight={600}>{tr("All 12 healthy")}</text>
      <rect x={460} y={104} width={114} height={144} rx={8} fill="rgba(255,255,255,.04)" />
      <path d={wideFence(fx, fy, 44, 50)} className="fence3" />
      {h.map((o, k) => (
        <circle key={k} cx={f1(o.x)} cy={f1(o.y)} r={f1(o.r)} fill={C.cream}>
          <animateTransform attributeName="transform" type="translate" dur={`${4 + hrand(k, 3) * 4}s`} repeatCount="indefinite"
            values={`0 0;${f1((hrand(k, 1) - 0.5) * 8)} ${f1((hrand(k, 2) - 0.5) * 8)};0 0`} />
        </circle>
      ))}
      {/* padlock closes as the farmer signs in, then opens again */}
      <g transform="translate(300 78)">
        <circle cx={0} cy={0} r={30} fill={C.bg} stroke={C.line} />
        <path d="M-9 -2 v-7 a9 9 0 0 1 18 0 v7" fill="none" stroke={C.cream} strokeWidth={3.4} strokeLinecap="round">
          <Anim values="0 -6;0 -6;0 0;0 0;0 -6" keyTimes="0;.3;.4;.85;1" dur={5} />
        </path>
        <rect x={-14} y={-3} width={28} height={22} rx={5} fill={C.hay} />
        <circle cx={0} cy={6} r={3} fill={C.deep} />
        <rect x={-1.2} y={7} width={2.4} height={6} rx={1.2} fill={C.deep} />
      </g>
      <Person x={170} y={330} s={2.3} role="farmer" pose="type" />
      <path d="M40 330 h560" stroke="rgba(214,240,226,.12)" />
      <Cow uid="login" x={72} y={200} s={0.9} seed={5} grazing />
    </svg>
  );
}

// ---------- sign up: a new farm joins the network ----------
export function SignupArt() {
  const tr = getT();
  const cx = 300, cy = 176;
  const nodes: { a: number; r: number; label: string; kind: "farm" | "cow" | "shop" }[] = [
    { a: -150, r: 128, label: tk("Farms"), kind: "farm" },
    { a: -30, r: 128, label: tk("Herds"), kind: "cow" },
    { a: 90, r: 100, label: tk("Shops"), kind: "shop" },
  ];
  const pos = (a: number, r: number): [number, number] => [cx + r * Math.cos((a * Math.PI) / 180), cy + r * 0.82 * Math.sin((a * Math.PI) / 180)];
  const nf: [number, number] = [548, 108];
  // growth: the rising part of Wood's lactation curve, as the farm's first weeks
  const w = wood().slice(0, 70);
  const maxY = Math.max(...w.map((p) => p[1]));
  const minY = w[0][1];
  const grow = "M" + w.map(([, y], i) => `${f1(60 + (i / 69) * 520)} ${f1(384 - ((y - minY) / (maxY - minY)) * 52)}`).join("L");
  const join = `M${nf[0] - 34} ${nf[1]} C 480 96, 430 90, ${cx + 60} ${cy - 30}`;
  const { d: ticks } = dial(cx, cy, 70, 72, 6, 0);
  return (
    <svg {...svgProps("0 0 640 400", 3)}>
      <Contours w={640} h={400} hills={[[560, 60, 1, 110], [80, 330, 1, 120]]} step={14} />
      {nodes.map((n, k) => {
        const [x, y] = pos(n.a, n.r);
        const d = `M${f1(x)} ${f1(y)} L${cx} ${cy}`;
        return (
          <g key={k}>
            <path d={d} stroke="rgba(214,240,226,.22)" strokeWidth={1.6} strokeDasharray="3 5" />
            {/* data flows into CowSync along every link */}
            <circle r={3} fill={C.mint}>
              <animateMotion path={d} dur={`${2.2 + k * 0.5}s`} repeatCount="indefinite" />
            </circle>
          </g>
        );
      })}
      <path d={join} fill="none" stroke={C.hay} strokeWidth={2} className="flow3" />
      <circle r={4} fill={C.hay}>
        <animateMotion path={join} dur="2.6s" repeatCount="indefinite" />
      </circle>
      <circle cx={cx} cy={cy} r={70} fill={C.deep} stroke={C.line} />
      <g>
        <Anim type="rotate" values={`0 ${cx} ${cy};360 ${cx} ${cy}`} dur={60} linear />
        <path d={ticks} stroke="rgba(214,240,226,.25)" />
      </g>
      <circle cx={cx} cy={cy} r={44} fill="rgba(61,214,140,.08)" stroke="rgba(61,214,140,.35)">
        <Tween attr="r" values="44;47;44" dur={3} />
      </circle>
      <text x={cx} y={cy + 6} fill={C.cream} fontSize={16} fontWeight={800} textAnchor="middle">CowSync</text>
      {nodes.map((n, k) => {
        const [x, y] = pos(n.a, n.r);
        return (
          <g key={k} transform={`translate(${f1(x)} ${f1(y)})`}>
            <circle r={30} fill={C.bg} stroke={C.line} />
            {n.kind === "farm" && <path d="M-14 10 v-14 l14 -11 l14 11 v14 z M-5 10 v-9 h10 v9" fill="none" stroke={C.cream} strokeWidth={2.4} strokeLinejoin="round" />}
            {n.kind === "cow" && <g transform="scale(.5) translate(-6 26)"><Cow uid="signup" x={0} y={0} seed={9} move={false} /></g>}
            {n.kind === "shop" && <g><path d="M-15 -6 h30 l-4 -9 h-22 z" fill={C.hay} /><rect x={-13} y={-6} width={26} height={18} rx={2} fill="none" stroke={C.cream} strokeWidth={2.2} /><rect x={-4} y={2} width={8} height={10} fill={C.cream} /></g>}
            <text x={0} y={48} fill={C.lo} fontSize={11.5} textAnchor="middle">{tr(n.label)}</text>
          </g>
        );
      })}
      <g transform={`translate(${nf[0]} ${nf[1]})`}>
        <circle className="pulse3" r={34} fill="none" stroke={C.hay} strokeWidth={2} />
        <circle r={34} fill={C.deep} stroke={C.hay} strokeWidth={2} />
        <path d="M-15 11 v-15 l15 -12 l15 12 v15 z" fill={C.hay} />
        <rect x={-5} y={0} width={10} height={11} fill={C.deep} />
        <g>
          <Anim type="rotate" values="0 24 -24;90 24 -24;90 24 -24" keyTimes="0;.2;1" dur={3} />
          <circle cx={24} cy={-24} r={11} fill={C.mint} />
          <path d="M24 -30 v12 M18 -24 h12" stroke={C.deep} strokeWidth={2.6} strokeLinecap="round" />
        </g>
        <text x={0} y={54} fill={C.cream} fontSize={12} fontWeight={700} textAnchor="middle">{tr("Your farm")}</text>
      </g>
      <path d="M60 384 H580" stroke="rgba(214,240,226,.14)" />
      {/* the growth curve draws itself, holds, and draws again */}
      <path d={grow} pathLength={1} fill="none" stroke={C.hay} strokeWidth={2.4} strokeLinecap="round" strokeDasharray="1 1">
        <Tween attr="stroke-dashoffset" values="1;0;0;1" keyTimes="0;.45;.9;1" dur={7} />
      </path>
      <g transform="translate(60 384)">
        <Anim type="rotate" values="-6 0 0;6 0 0;-6 0 0" dur={3.2} />
        <path d="M0 0 v-18" stroke={C.mint} strokeWidth={2.2} strokeLinecap="round" />
        <path d="M0 -12 q-12 -2 -14 -12 q11 0 14 12 M0 -16 q10 -3 13 -12 q-11 1 -13 12" fill={C.mint} />
      </g>
    </svg>
  );
}

// ---------- forgot password: the emailed code is the key (640 x 300) ----------
export function ForgotArt() {
  const tr = getT();
  const digits = ["4", "8", "1", "9", "0", "6"];
  // const keyPath = "M252 150 C 300 112, 360 120, 420 150"; (ended beside the lock, not at the keyhole)
  // Padlock: shackle top y 130 (open), body y 168-224, keyhole (472, 190). Its centre is (472, 177).
  const LOCK = { x: 472, y: 177 };
  const keyPath = "M252 150 C 300 112, 372 130, 432 186";
  return (
    <svg {...svgProps("0 0 640 300", 3.2)}>
      {/* glow was centred at y 210, 33 px below the padlock:
      <circle cx={472} cy={210} r={92} fill="rgba(232,180,90,.07)"><Tween attr="r" values="88;98;88" dur={6} /></circle>
      <circle cx={472} cy={210} r={62} fill="rgba(232,180,90,.09)" /> */}
      <circle cx={LOCK.x} cy={LOCK.y} r={92} fill="rgba(232,180,90,.07)">
        <Tween attr="r" values="88;98;88" dur={6} />
      </circle>
      <circle cx={LOCK.x} cy={LOCK.y} r={62} fill="rgba(232,180,90,.09)" />
      <Contours w={640} h={300} hills={[[120, 260, 1, 110], [600, 30, 0.8, 90]]} step={14} />
      <path d="M0 262 Q320 226 640 262" fill="none" stroke="rgba(214,240,226,.16)" />
      <Phone x={88} y={28} w={150} h={244}>
        <rect x={0} y={6} width={136} height={30} rx={8} fill="rgba(255,255,255,.05)" />
        <rect x={8} y={14} width={20} height={14} rx={2} fill="none" stroke={C.cream} strokeWidth={1.6} />
        <path d="M8 15 l10 7 l10 -7" fill="none" stroke={C.cream} strokeWidth={1.4} />
        <text x={36} y={25} fill={C.cream} fontSize={10} fontWeight={700}>CowSync</text>
        <circle cx={126} cy={21} r={3.5} fill={C.mint}>
          <Tween values="1;.3;1" dur={1.4} />
        </circle>
        <text x={2} y={62} fill={C.lo} fontSize={10}>{tr("Your code")}</text>
        {digits.map((d, k) => (
          <g key={k}>
            <rect x={k * 23} y={72} width={19} height={28} rx={5} fill={C.deep} stroke="rgba(232,180,90,.6)" />
            <text x={k * 23 + 9.5} y={91} fill="#fff" fontSize={14} fontWeight={700} textAnchor="middle" opacity={0}>
              <Tween values="0;0;1;1;0" keyTimes={`0;${0.04 + k * 0.06};${0.06 + k * 0.06};.94;1`} dur={5} />
              {d}
            </text>
          </g>
        ))}
        <text x={2} y={124} fill={C.lo} fontSize={9.5}>{tr("Works for 5 minutes")}</text>
        <rect x={0} y={170} width={136} height={30} rx={15} fill={C.hay} />
        <text x={68} y={189} fill={C.deep} fontSize={11} fontWeight={800} textAnchor="middle">{tr("Enter code")}</text>
      </Phone>
      <path d={keyPath} fill="none" stroke="rgba(232,180,90,.45)" strokeWidth={1.8} className="flow3" />
      {/* the key travels from the code to the lock */}
      <g>
        <animateMotion path={keyPath} dur="5s" repeatCount="indefinite" keyPoints="0;0;1;1" keyTimes="0;.38;.62;1" calcMode="linear" />
        <Tween values="0;0;1;1;0;0" keyTimes="0;.36;.4;.62;.66;1" dur={5} />
        <g transform="rotate(-12)">
          <circle cx={-26} cy={0} r={11} fill="none" stroke={C.hay} strokeWidth={4.5} />
          <path d="M-15 0 h30 M6 0 v8 M13 0 v6" stroke={C.hay} strokeWidth={4.5} strokeLinecap="round" />
        </g>
      </g>
      <g transform="translate(472 176)">
        <path d="M-20 -6 v-20 a20 20 0 0 1 40 0 v-2" fill="none" stroke={C.cream} strokeWidth={7} strokeLinecap="round">
          <Anim values="0 8;0 8;0 0;0 0;0 8" keyTimes="0;.6;.68;.94;1" dur={5} />
        </path>
        <rect x={-34} y={-8} width={68} height={56} rx={12} fill={C.hay} />
        <circle cx={0} cy={14} r={6.5} fill={C.deep} />
        <rect x={-2.7} y={16} width={5.4} height={14} rx={2.7} fill={C.deep} />
        <g opacity={0}>
          <Tween values="0;0;1;1;0" keyTimes="0;.66;.7;.94;1" dur={5} />
          <circle cx={38} cy={-36} r={13} fill={C.mint} />
          <path d="M32 -36 l4 4 l8 -8" fill="none" stroke={C.deep} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </g>
    </svg>
  );
}

// ---------- contact: a farmer asks, support answers (500 x 360) ----------
export function ContactArt() {
  let route = "M";
  for (let x = 150; x <= 350; x += 5) route += `${x === 150 ? "" : "L"}${x} ${f1(74 - 46 * Math.sin(((x - 150) / 200) * Math.PI))}`;
  const back = "M" + route.slice(1).split("L").reverse().join("L");
  const dots = Array.from({ length: 16 }, (_, i) => ({ x: 30 + hrand(i, 4) * 440, y: 300 + hrand(i, 9) * 40, r: 1.2 + hrand(i, 2) * 1.4 }));
  return (
    <svg {...svgProps("0 0 500 360", 1.2, "xMidYMid slice")}>
      <rect width={500} height={360} fill="#032A1F" />
      <Contours w={500} h={360} hills={[[330, 150, 1.1, 110], [80, 320, 0.8, 120]]} step={10} n={12} />
      {dots.map((d, k) => <circle key={k} cx={f1(d.x)} cy={f1(d.y)} r={f1(d.r)} fill="rgba(243,227,195,.25)" />)}
      <Person x={104} y={326} s={1.5} role="farmer" pose="phone" />
      {/* 8 s loop: question goes out, envelope flies over, answer comes back */}
      <g transform="translate(28 62)">
        <g opacity={0}>
          <Tween values="0;1;1;0" keyTimes="0;.06;.9;1" dur={8} />
          <path d="M0 12 a12 12 0 0 1 12 -12 h96 a12 12 0 0 1 12 12 v34 a12 12 0 0 1 -12 12 h-62 l-14 12 v-12 h-20 a12 12 0 0 1 -12 -12 z" fill={C.cream} />
          <rect x={14} y={16} width={74} height={6} rx={3} fill="rgba(2,44,32,.4)" />
          <rect x={14} y={30} width={52} height={6} rx={3} fill="rgba(2,44,32,.25)" />
          <circle cx={100} cy={29} r={9} fill={C.hay} />
          <text x={100} y={33.5} fill={C.deep} fontSize={12} fontWeight={800} textAnchor="middle">?</text>
        </g>
      </g>
      <Person x={396} y={326} s={1.5} role="support" pose="type" flip />
      <path d="M346 296 h100 l-8 12 h-84 z" fill={C.cream} />
      <rect x={354} y={246} width={84} height={52} rx={6} fill="#0B1813" stroke={C.cream} strokeWidth={2} />
      <path d={ecg(64, 26, 1.6)} transform="translate(364 258)" fill="none" stroke={C.mint} strokeWidth={1.4} className="ecg3" />
      <g transform="translate(344 62)">
        {/* typing dots, then the answer */}
        <g opacity={0}>
          <Tween values="0;0;1;1;0;0" keyTimes="0;.36;.4;.5;.52;1" dur={8} />
          <rect x={0} y={10} width={64} height={36} rx={18} fill={C.mintDim} />
          {[0, 1, 2].map((i) => (
            <circle key={i} cx={18 + i * 14} cy={28} r={4} fill={C.mint}>
              <Tween attr="cy" values="28;23;28;28" keyTimes="0;.2;.4;1" dur={1} begin={`${i * 0.15}s`} />
            </circle>
          ))}
        </g>
        <g opacity={0}>
          <Tween values="0;0;1;1;0" keyTimes="0;.52;.56;.9;1" dur={8} />
          <path d="M0 12 a12 12 0 0 1 12 -12 h104 a12 12 0 0 1 12 12 v34 a12 12 0 0 1 -12 12 h-20 v12 l-14 -12 h-70 a12 12 0 0 1 -12 -12 z" fill={C.mint} />
          <rect x={14} y={16} width={84} height={6} rx={3} fill="rgba(2,44,32,.45)" />
          <rect x={14} y={30} width={60} height={6} rx={3} fill="rgba(2,44,32,.3)" />
          <path d="M100 26 l4 4 l8 -8" fill="none" stroke={C.deep} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </g>
      <path d={route} fill="none" stroke="rgba(232,180,90,.5)" strokeWidth={1.8} className="flow3" />
      {/* the envelope goes to support, and the reply comes back */}
      <g>
        <animateMotion path={`${route}${back.replace(/^M/, "L")}`} dur="8s" repeatCount="indefinite" keyPoints="0;0;.5;.5;1;1" keyTimes="0;.08;.3;.6;.82;1" calcMode="linear" />
        <rect x={-22} y={-15} width={44} height={30} rx={5} fill={C.cream} />
        <path d="M-21 -13 l21 15 l21 -15" fill="none" stroke={C.deep} strokeWidth={2} strokeLinejoin="round" />
        <circle cx={18} cy={-13} r={6} fill={C.hay} />
      </g>
      <Signal x={130} y={222} r={7} color={C.mint} />
    </svg>
  );
}

// ---------- delete account: the request goes out, records clear within 30 days, what the law needs stays (500 x 360) ----------
export function DeleteArt() {
  const tr = getT();
  const RING = { x: 360, y: 168, r: 70 };
  const circ = 2 * Math.PI * RING.r;
  const flight = "M160 92 C 206 50, 262 52, 306 104";
  // Three records (profile, farm or shop, address) leave one by one while the 30-day ring fills.
  const cards = [0, 1, 2].map((k) => ({ x: 168, y: 196 + k * 38, s: 0.26 + k * 0.15 }));
  const ticks = Array.from({ length: 30 }, (_, i) => (i / 30) * Math.PI * 2 - Math.PI / 2);
  const dots = Array.from({ length: 14 }, (_, i) => ({ x: 20 + hrand(i, 5) * 460, y: 316 + hrand(i, 11) * 30, r: 1.1 + hrand(i, 3) * 1.3 }));
  return (
    <svg {...svgProps("0 0 500 360", 6.6, "xMidYMid slice")}>
      <rect width={500} height={360} fill="#032A1F" />
      <Contours w={500} h={360} hills={[[390, 120, 1.05, 120], [60, 300, 0.85, 110]]} step={10} n={12} />
      {dots.map((d, k) => <circle key={k} cx={f1(d.x)} cy={f1(d.y)} r={f1(d.r)} fill="rgba(243,227,195,.22)" />)}
      <Person x={92} y={326} s={1.5} role="customer" pose="phone" />
      {/* the request, said once at the start of each loop */}
      <g transform="translate(24 54)">
        <g opacity={0}>
          <Tween values="0;1;1;0;0" keyTimes="0;.04;.2;.24;1" dur={8} />
          <path d="M0 12 a12 12 0 0 1 12 -12 h112 a12 12 0 0 1 12 12 v22 a12 12 0 0 1 -12 12 h-80 l-14 12 v-12 h-18 a12 12 0 0 1 -12 -12 z" fill={C.cream} />
          <text x={68} y={27} fill={C.deep} fontSize={11} fontWeight={700} textAnchor="middle">{tr("Delete my account")}</text>
        </g>
      </g>
      <path d={flight} fill="none" stroke="rgba(232,180,90,.45)" strokeWidth={1.8} className="flow3" />
      <g>
        <animateMotion path={flight} dur="8s" repeatCount="indefinite" keyPoints="0;0;1;1" keyTimes="0;.08;.22;1" calcMode="linear" />
        <Tween values="0;0;1;1;0;0" keyTimes="0;.06;.09;.21;.24;1" dur={8} />
        <rect x={-20} y={-14} width={40} height={28} rx={5} fill={C.cream} />
        <path d="M-19 -12 l19 14 l19 -14" fill="none" stroke={C.deep} strokeWidth={2} strokeLinejoin="round" />
      </g>
      {/* 30 days as a dial: the ring fills, then a check */}
      {ticks.map((a, i) => (
        <line key={i} x1={f1(RING.x + Math.cos(a) * (RING.r + 14))} y1={f1(RING.y + Math.sin(a) * (RING.r + 14))} x2={f1(RING.x + Math.cos(a) * (RING.r + (i % 5 ? 18 : 22)))} y2={f1(RING.y + Math.sin(a) * (RING.r + (i % 5 ? 18 : 22)))} stroke="rgba(214,240,226,.28)" strokeWidth={i % 5 ? 1.2 : 2} strokeLinecap="round" />
      ))}
      <circle cx={RING.x} cy={RING.y} r={RING.r} fill="rgba(255,255,255,.03)" stroke="rgba(214,240,226,.14)" strokeWidth={10} />
      <circle cx={RING.x} cy={RING.y} r={RING.r} fill="none" stroke={C.mint} strokeWidth={10} strokeLinecap="round" strokeDasharray={f1(circ)} strokeDashoffset={f1(circ)} transform={`rotate(-90 ${RING.x} ${RING.y})`}>
        <Tween attr="stroke-dashoffset" values={`${f1(circ)};${f1(circ)};0;0;${f1(circ)}`} keyTimes="0;.24;.78;.97;1" dur={8} />
      </circle>
      <text x={RING.x} y={RING.y + 8} fill={C.cream} fontSize={36} fontWeight={800} textAnchor="middle">30</text>
      <text x={RING.x} y={RING.y + 28} fill={C.lo} fontSize={11} textAnchor="middle">{tr("days")}</text>
      <g opacity={0}>
        <Tween values="0;0;1;1;0" keyTimes="0;.78;.82;.96;1" dur={8} />
        <circle cx={RING.x + 52} cy={RING.y - 56} r={15} fill={C.mint} />
        <path d={`M${RING.x + 45} ${RING.y - 56} l5 5 l9 -9`} fill="none" stroke={C.deep} strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round" />
      </g>
      {cards.map((c, k) => {
        const dx = f1(RING.x - (c.x + 44));
        const dy = f1(RING.y - (c.y + 14));
        return (
          <g key={k} transform={`translate(${c.x} ${c.y})`}>
            <g>
              <Anim values={`0 0;0 0;${dx} ${dy};${dx} ${dy};0 0`} keyTimes={`0;${f1(c.s)};${f1(c.s + 0.12)};.98;1`} dur={8} />
              <Tween values="1;1;0;0;1" keyTimes={`0;${f1(c.s + 0.06)};${f1(c.s + 0.12)};.98;1`} dur={8} />
              <rect x={0} y={0} width={88} height={28} rx={8} fill="rgba(243,227,195,.1)" stroke="rgba(243,227,195,.35)" />
              <rect x={7} y={6} width={16} height={16} rx={4} fill={C.mintDim} />
              {k === 0 && <path d="M15 10.5 a2.6 2.6 0 1 1 0.01 0 M10.5 19 a4.5 4.5 0 0 1 9 0" fill="none" stroke={C.mint} strokeWidth={1.5} strokeLinecap="round" />}
              {k === 1 && <path d="M10 19 v-6 l5 -4 l5 4 v6 z" fill="none" stroke={C.mint} strokeWidth={1.5} strokeLinejoin="round" />}
              {k === 2 && <path d="M15 20 s-4 -3.6 -4 -6.6 a4 4 0 0 1 8 0 c0 3 -4 6.6 -4 6.6 z" fill="none" stroke={C.mint} strokeWidth={1.5} strokeLinejoin="round" />}
              <rect x={30} y={8} width={46} height={5} rx={2.5} fill="rgba(243,227,195,.45)" />
              <rect x={30} y={17} width={30} height={4} rx={2} fill="rgba(243,227,195,.25)" />
            </g>
          </g>
        );
      })}
      {/* what the law needs stays, without contact details */}
      <g transform="translate(356 272)">
        <rect x={0} y={0} width={128} height={32} rx={10} fill={C.hayDim} stroke="rgba(232,180,90,.55)" />
        <rect x={10} y={13} width={14} height={11} rx={2.5} fill={C.hay} />
        <path d="M13 13 v-3 a4 4 0 0 1 8 0 v3" fill="none" stroke={C.hay} strokeWidth={1.8} />
        <text x={32} y={20.5} fill="#F6DDA6" fontSize={10.5} fontWeight={600}>{tr("Kept by law")}</text>
      </g>
    </svg>
  );
}
