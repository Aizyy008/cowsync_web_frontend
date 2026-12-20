/**
 * Two six-step stories for the How it works page, each beat animated in an endless loop.
 * A: a collared cow leaves the geofence and the farmer brings her back.
 * B: a customer orders dairy and the shop fulfils it.
 * Each beat is its own small SVG with an HTML caption, so the row reflows from 3 to 2 to 1 columns.
 */
import { f1, herd, wideFence } from "@/lib/illustration";
import { Anim, Beat, C, Cow, Person, Phone, Pill, Signal, Tween } from "./kit";
import { tk } from "@/lib/i18n";
import { getT } from "@/lib/i18n/server";

type Step = { title: string; text: string; art: React.ReactNode };

// ---------- A: geofence ----------
const fenceA = wideFence(122, 112, 98, 64);
const herdA = herd(84, 112, 9, 10, 2.8);
const HILLS_A: [number, number, number, number][] = [[60, 40, 1, 60], [250, 180, 0.8, 70]];

/** The herd drifts a little, each cow on its own slow loop. */
const Herd = ({ opacity = 0.75 }: { opacity?: number }) => (
  <g>
    {herdA.map((o, k) => (
      <circle key={k} cx={f1(o.x)} cy={f1(o.y)} r={f1(o.r)} fill={C.cream} opacity={opacity}>
        <animateTransform attributeName="transform" type="translate" values={`0 0;${(k % 3) - 1} ${(k % 2) * 2 - 1};0 0`} dur={`${5 + (k % 4)}s`} repeatCount="indefinite" />
      </circle>
    ))}
  </g>
);

function A1() {
  const tr = getT();
  return (
    <Beat id="a1" hills={HILLS_A} still={1}>
      <path d={fenceA} className="fence3" />
      <Herd />
      <Cow uid="a1" x={150} y={146} s={0.78} seed={3} grazing />
      <Pill x={150} y={20} w={112} text={tr("Daisy · inside")} />
    </Beat>
  );
}
function A2() {
  const tr = getT();
  // 6 s loop: graze, walk out across the fence, alarm, fade and start again
  return (
    <Beat id="a2" hills={HILLS_A} still={4}>
      <path d={fenceA} className="fence3" />
      <Herd opacity={0.5} />
      <path d="M150 140 C 180 150, 200 160, 214 160" fill="none" stroke={C.coral} strokeWidth={1.8} strokeDasharray="3 5" strokeLinecap="round" opacity={0}>
        <Tween values="0;0;1;1;0" keyTimes="0;.4;.55;.9;1" dur={6} />
      </path>
      <g opacity={0}>
        <Tween values="0;0;1;1;0" keyTimes="0;.5;.56;.9;1" dur={6} />
        <circle className="pulse3" cx={219} cy={126} r={7} fill="none" stroke={C.coral} strokeWidth={2} />
        <circle cx={219} cy={126} r={4.5} fill={C.coral} />
        <Pill x={18} y={20} w={118} text={tr("Crossed the fence")} tone="coral" />
      </g>
      <g>
        <Anim values="-80 -10;-80 -10;0 0;0 0" keyTimes="0;.15;.6;1" dur={6} />
        <Tween values="0;1;1;1;0" keyTimes="0;.06;.5;.9;1" dur={6} />
        <Cow uid="a2" x={238} y={176} s={0.7} seed={3} walking />
      </g>
    </Beat>
  );
}
function A3() {
  const tr = getT();
  return (
    <Beat id="a3" hills={[[220, 60, 1, 60], [40, 170, 0.8, 60]]} still={0.6}>
      <g>
        <Anim type="rotate" values="-3 86 112;3 86 112;-3 86 112" dur={2.4} />
        <ellipse cx={86} cy={112} rx={46} ry={30} fill="none" stroke={C.cream} strokeWidth={7} />
        <rect x={66} y={128} width={40} height={30} rx={7} fill={C.hay} />
        <circle cx={86} cy={143} r={4} fill={C.deep}>
          <Tween attr="fill" values={`${C.deep};${C.coral};${C.deep}`} dur={1.2} />
        </circle>
      </g>
      <Signal x={118} y={104} r={12} color={C.coral} />
      <path d="M140 96 C 170 70, 190 66, 206 70" fill="none" stroke="rgba(240,138,126,.55)" strokeWidth={1.6} className="flow3" />
      {/* a data packet travels to CowSync */}
      <circle r={3.5} fill={C.coral}>
        <animateMotion path="M140 96 C 170 70, 190 66, 206 70" dur="1.6s" repeatCount="indefinite" />
      </circle>
      <circle cx={222} cy={78} r={30} fill={C.deep} stroke={C.line} />
      <circle cx={222} cy={78} r={22} fill="none" stroke="rgba(214,240,226,.22)" strokeDasharray="2 3" className="ring3" />
      <g>
        <Tween values="1;.35;1" dur={1.2} />
        <path d="M222 66v14" stroke={C.coral} strokeWidth={3.2} strokeLinecap="round" />
        <circle cx={222} cy={88} r={2.2} fill={C.coral} />
      </g>
      <text x={222} y={128} fill={C.lo} fontSize={10.5} textAnchor="middle">{tr("GPS outside fence")}</text>
    </Beat>
  );
}
function A4() {
  const tr = getT();
  return (
    <Beat id="a4" hills={[[40, 40, 1, 60], [250, 170, 0.9, 70]]} still={1.5}>
      <g>
        {/* buzz, then rest */}
        <Anim type="rotate" values="0 140 104;-4 140 104;4 140 104;-4 140 104;4 140 104;0 140 104;0 140 104" keyTimes="0;.04;.08;.12;.16;.2;1" dur={3} />
        <Phone x={94} y={18} w={92} h={172}>
          <g>
            <Anim values="0 -14;0 0;0 0" keyTimes="0;.12;1" dur={3} />
            <Tween values="0;1;1" keyTimes="0;.12;1" dur={3} />
            <rect x={0} y={4} width={78} height={40} rx={8} fill={C.coralDim} />
            <circle cx={10} cy={16} r={4} fill={C.coral} />
            <text x={18} y={19} fill="#FFD3CC" fontSize={8.5} fontWeight={700}>{tr("Fence alert")}</text>
            <text x={6} y={34} fill={C.cream} fontSize={8}>{tr("Daisy left North")}</text>
          </g>
          <rect x={0} y={52} width={78} height={62} rx={8} fill="rgba(255,255,255,.04)" />
          <path d={wideFence(32, 84, 22, 16)} fill="rgba(232,180,90,.08)" stroke={C.hay} strokeWidth={1} strokeDasharray="3 2" />
          <circle cx={66} cy={92} r={3.4} fill={C.coral} />
          <circle className="pulse3" cx={66} cy={92} r={4} fill="none" stroke={C.coral} strokeWidth={1.5} />
          <rect x={0} y={122} width={78} height={20} rx={10} fill={C.mint} />
          <text x={39} y={135} fill={C.deep} fontSize={8.5} fontWeight={700} textAnchor="middle">{tr("Show on map")}</text>
        </Phone>
      </g>
      <circle className="pulse3" cx={186} cy={22} r={7} fill="none" stroke={C.coral} strokeWidth={2} />
      <circle cx={186} cy={22} r={5} fill={C.coral} />
    </Beat>
  );
}
function A5() {
  // the farmer walks along the path towards Daisy, then the loop starts again
  return (
    <Beat id="a5" hills={[[140, 120, 1.1, 70], [20, 20, 0.6, 50]]} still={2}>
      <path d="M40 176 C 100 172, 150 154, 206 150" fill="none" stroke="rgba(243,227,195,.35)" strokeWidth={2} strokeDasharray="2 6" strokeLinecap="round" />
      <Cow uid="a5" x={226} y={152} s={0.66} seed={3} flip />
      <circle cx={214} cy={92} r={12} fill={C.coralDim} />
      <text x={214} y={96} fill={C.coral} fontSize={11} fontWeight={800} textAnchor="middle">!</text>
      <g>
        <Anim values="-30 4;100 -16" dur={5} linear />
        <Tween values="0;1;1;0" keyTimes="0;.08;.9;1" dur={5} />
        <Person x={40} y={180} s={1.05} role="farmer" pose="walk" />
      </g>
    </Beat>
  );
}
function A6() {
  const tr = getT();
  // 6 s loop: Daisy walks back in, the fence turns green, the farmer waves
  return (
    <Beat id="a6" hills={HILLS_A} still={5}>
      <path d={fenceA} className="fence3">
        <Tween values="1;1;0;0;1" keyTimes="0;.5;.58;.95;1" dur={6} />
      </path>
      <path d={fenceA} className="fence3" style={{ stroke: C.mint, fill: "rgba(61,214,140,.06)" }} opacity={0}>
        <Tween values="0;0;1;1;0" keyTimes="0;.5;.58;.95;1" dur={6} />
      </path>
      <Herd />
      <g>
        <Anim values="90 14;90 14;0 0;0 0" keyTimes="0;.08;.5;1" dur={6} />
        <Tween values="0;1;1;0" keyTimes="0;.06;.94;1" dur={6} />
        <Cow uid="a6" x={146} y={144} s={0.74} seed={3} walking />
      </g>
      <g opacity={0}>
        <Tween values="0;0;1;1;0" keyTimes="0;.52;.6;.94;1" dur={6} />
        <Pill x={18} y={20} w={120} text={tr("10 of 10 inside")} />
      </g>
      <Person x={240} y={186} s={0.92} role="farmer" pose="wave" flip />
    </Beat>
  );
}

export const GEOFENCE_STEPS: Step[] = [
  { title: tk("Grazing inside"), text: tk("Daisy wears a collar and grazes inside the fence you drew."), art: <A1 /> },
  { title: tk("She wanders out"), text: tk("Her position crosses the fence line."), art: <A2 /> },
  { title: tk("The collar reports it"), text: tk("CowSync sees the GPS point outside the fence."), art: <A3 /> },
  { title: tk("Your phone buzzes"), text: tk("A fence alert names the cow and shows where she is."), art: <A4 /> },
  { title: tk("You walk out"), text: tk("Follow the map straight to her."), art: <A5 /> },
  { title: tk("Back inside"), text: tk("The alert clears when she is inside again."), art: <A6 /> },
];

// ---------- B: ordering ----------
const Bottle = ({ x, y, s = 1, fill = C.cream }: { x: number; y: number; s?: number; fill?: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-5 -26 h10 v5 q7 4 7 12 v18 q0 4 -4 4 h-16 q-4 0 -4 -4 v-18 q0 -8 7 -12 z" fill={fill} />
    <rect x={-5} y={-30} width={10} height={5} rx={1.5} fill={C.mint} />
    <rect x={-8} y={-6} width={16} height={7} rx={1.5} fill={C.mint} opacity={0.8} />
  </g>
);
const Cup = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-10 -18 h20 l-3 20 h-14 z" fill={C.cream} />
    <rect x={-11} y={-21} width={22} height={4} rx={1.5} fill={C.hay} />
  </g>
);
const Jar = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-10} y={-20} width={20} height={22} rx={5} fill={C.hay} />
    <rect x={-8} y={-24} width={16} height={5} rx={1.5} fill={C.cream} />
  </g>
);
const HILLS_B: [number, number, number, number][] = [[230, 40, 1, 60], [30, 190, 0.8, 70]];

function B1() {
  const tr = getT();
  const items: [number, number, React.ReactNode, string][] = [
    [0, 0, <Bottle key="b" x={19} y={30} s={0.72} />, tk("Milk")],
    [40, 0, <Cup key="c" x={19} y={30} s={0.85} />, tk("Yoghurt")],
    [0, 52, <Jar key="j" x={19} y={30} s={0.8} />, tk("Ghee")],
    [40, 52, <Bottle key="b2" x={19} y={30} s={0.72} fill="#FFF7E6" />, tk("Lassi")],
  ];
  return (
    <Beat id="b1" hills={HILLS_B} still={0.5}>
      <Person x={70} y={186} s={1.1} role="customer" pose="phone" />
      <Phone x={140} y={18} w={96} h={172}>
        <text x={2} y={10} fill={C.lo} fontSize={8}>{tr("Al Noor Dairy · 0.8 km")}</text>
        <g transform="translate(2 18)">
          {/* the customer's eye moves from product to product */}
          <rect x={0} y={0} width={38} height={48} rx={7} fill="none" stroke={C.hay} strokeWidth={1.6}>
            <animateTransform attributeName="transform" type="translate" values="0 0;40 0;0 52;40 52" dur="4.8s" calcMode="discrete" repeatCount="indefinite" />
          </rect>
          {items.map(([x, y, art, label]) => (
            <g key={label} transform={`translate(${x} ${y})`}>
              <rect x={0} y={0} width={38} height={48} rx={7} fill="rgba(255,255,255,.05)" />
              {art}
              <text x={19} y={45} fill={C.cream} fontSize={7} textAnchor="middle">{tr(label)}</text>
            </g>
          ))}
        </g>
        <rect x={2} y={126} width={78} height={18} rx={9} fill="rgba(255,255,255,.06)" />
        <text x={41} y={138} fill={C.lo} fontSize={7.5} textAnchor="middle">{tr("Search products")}</text>
      </Phone>
    </Beat>
  );
}
function B2() {
  const tr = getT();
  // 3 s loop: tap, the button turns green and says Placed
  return (
    <Beat id="b2" hills={HILLS_B} still={2}>
      <Phone x={94} y={18} w={92} h={172}>
        <text x={2} y={10} fill={C.cream} fontSize={9} fontWeight={700}>{tr("Your cart")}</text>
        {[[tk("Milk"), "2", "440"], [tk("Yoghurt"), "1", "180"]].map(([n, q, p], k) => (
          <g key={n} transform={`translate(0 ${20 + k * 28})`}>
            <rect x={0} y={0} width={78} height={22} rx={6} fill="rgba(255,255,255,.05)" />
            <text x={6} y={14} fill={C.cream} fontSize={7.5}>{tr(n)} ×{q}</text>
            <text x={72} y={14} fill={C.lo} fontSize={7.5} textAnchor="end">{p}</text>
          </g>
        ))}
        <path d="M0 82 h78" stroke={C.line} />
        <text x={2} y={98} fill={C.lo} fontSize={8}>{tr("Total")}</text>
        <text x={76} y={98} fill={C.cream} fontSize={10} fontWeight={700} textAnchor="end">{tr("Rs 620")}</text>
        <rect x={0} y={116} width={78} height={22} rx={11} fill={C.hay} />
        <text x={39} y={130} fill={C.deep} fontSize={8.5} fontWeight={800} textAnchor="middle">{tr("Place order")}</text>
        <g opacity={0}>
          <Tween values="0;0;1;1;0" keyTimes="0;.4;.45;.92;1" dur={3} />
          <rect x={0} y={116} width={78} height={22} rx={11} fill={C.mint} />
          <path d="M14 127 l3 3 l6 -6" fill="none" stroke={C.deep} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
          <text x={47} y={130} fill={C.deep} fontSize={8.5} fontWeight={800} textAnchor="middle">{tr("Placed")}</text>
        </g>
        {/* fingertip */}
        <g>
          <Anim values="24 30;0 0;0 0;24 30" keyTimes="0;.3;.5;1" dur={3} />
          <circle cx={60} cy={128} r={6} fill="rgba(243,227,195,.85)" />
        </g>
      </Phone>
    </Beat>
  );
}
function Shopfront({ x, y }: { x: number; y: number }) {
  const stripes = Array.from({ length: 8 }, (_, i) => i);
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={0} y={20} width={128} height={96} rx={6} fill={C.deep} stroke={C.line} />
      <path d="M-6 20 h140 l-8 -20 h-124 z" fill={C.cream} />
      {stripes.map((i) => <path key={i} d={`M${-6 + i * 17.5} 20 l${8 - i * 0.2} -20 h8.7 l${-8 + i * 0.2} 20 z`} fill={i % 2 ? C.hay : C.cream} />)}
      {stripes.map((i) => <path key={`s${i}`} d={`M${-6 + i * 17.5} 20 a8.75 6 0 0 0 17.5 0`} fill={i % 2 ? C.hay : C.cream} />)}
      <rect x={12} y={40} width={58} height={44} rx={4} fill="rgba(191,243,216,.08)" stroke={C.line} />
      <Bottle x={28} y={78} s={0.6} />
      <Jar x={46} y={79} s={0.55} />
      <Cup x={61} y={80} s={0.55} />
      <rect x={82} y={44} width={32} height={72} rx={3} fill="rgba(243,227,195,.12)" stroke={C.line} />
      <circle cx={108} cy={82} r={2} fill={C.hay} />
    </g>
  );
}
function B3() {
  const tr = getT();
  return (
    <Beat id="b3" hills={[[50, 40, 1, 60], [250, 190, 0.8, 70]]} still={0.3}>
      <Shopfront x={60} y={56} />
      <g transform="translate(214 46)">
        <g>
          <Anim type="rotate" values="0 0 -10;16 0 -10;-14 0 -10;10 0 -10;-6 0 -10;0 0 -10;0 0 -10" keyTimes="0;.06;.12;.18;.24;.3;1" dur={2.6} />
          <path d="M-11 6 q0 -16 11 -16 q11 0 11 16 l3 5 h-28 z" fill={C.hay} />
          <circle cx={0} cy={14} r={3} fill={C.hay} />
        </g>
        <circle cx={10} cy={-10} r={7.5} fill={C.coral} />
        <text x={10} y={-6.6} fill="#fff" fontSize={9} fontWeight={800} textAnchor="middle">1</text>
      </g>
      <Pill x={18} y={14} w={104} text={tr("New order #1042")} tone="hay" />
    </Beat>
  );
}
function B4() {
  // bottles drop into the box, one after the other
  return (
    <Beat id="b4" hills={[[250, 40, 1, 60], [40, 180, 0.8, 70]]} still={2.6}>
      <Person x={88} y={160} s={1.05} role="shop" pose="type" />
      <rect x={20} y={132} width={240} height={14} rx={4} fill="#5B4632" />
      <rect x={28} y={146} width={224} height={54} fill="#3E2F22" />
      <g transform="translate(176 132)">
        <g>
          <Anim values="0 -34;0 -34;0 0;0 0" keyTimes="0;.1;.3;1" dur={3} />
          <Tween values="0;1;1;0" keyTimes="0;.12;.92;1" dur={3} />
          <Bottle x={-10} y={-22} s={0.62} />
        </g>
        <g>
          <Anim values="0 -34;0 -34;0 0;0 0" keyTimes="0;.35;.55;1" dur={3} />
          <Tween values="0;0;1;1;0" keyTimes="0;.35;.4;.92;1" dur={3} />
          <Bottle x={6} y={-24} s={0.62} fill="#FFF7E6" />
        </g>
        <path d="M-30 -26 h60 v26 h-60 z" fill="#B88A4A" />
        <path d="M-30 -26 l-8 -10 h22 l8 10 z M30 -26 l8 -10 h-22 l-8 10 z" fill="#CFA060" />
        <path d="M0 -26 v26" stroke="#E8D3A8" strokeWidth={4} />
        <text x={0} y={-8} fill="#3E2F22" fontSize={8} fontWeight={800} textAnchor="middle">#1042</text>
      </g>
    </Beat>
  );
}
function B5() {
  const tr = getT();
  // 8 s loop: the order moves through each status
  const steps = [tk("Pending"), tk("Processing"), tk("Shipped"), tk("Delivered")];
  return (
    <Beat id="b5" hills={[[140, 30, 1, 70], [20, 190, 0.7, 60]]} still={5}>
      <rect x={18} y={40} width={244} height={112} rx={12} fill="rgba(255,255,255,.04)" stroke={C.line} />
      <text x={32} y={64} fill={C.cream} fontSize={11} fontWeight={700}>{tr("Order #1042")}</text>
      <text x={248} y={64} fill={C.lo} fontSize={9.5} textAnchor="end">{tr("2 items · Rs 620")}</text>
      <rect x={44} y={102.5} width={192} height={3} rx={1.5} fill={C.line} />
      <rect x={44} y={102.5} width={0} height={3} rx={1.5} fill={C.mint}>
        <Tween attr="width" values="0;0;64;64;128;128;192;192" keyTimes="0;.1;.22;.35;.47;.6;.72;1" dur={8} />
      </rect>
      {steps.map((t, k) => {
        const x = 44 + k * 64;
        const on = [0.02, 0.22, 0.47, 0.72][k];
        return (
          <g key={t}>
            <circle cx={x} cy={104} r={8} fill={C.deep} stroke={C.line} strokeWidth={2} />
            <g opacity={0}>
              <Tween values="0;0;1;1" keyTimes={`0;${on};${on + 0.02};1`} dur={8} discrete />
              <circle cx={x} cy={104} r={8} fill={C.mint} />
              <path d={`M${x - 3.5} 104 l2.5 2.5 l5 -5`} fill="none" stroke={C.deep} strokeWidth={2} strokeLinecap="round" />
            </g>
            <text x={x} y={132} fill={C.cream} fontSize={9} textAnchor="middle">{tr(t)}</text>
          </g>
        );
      })}
    </Beat>
  );
}
function B6() {
  const tr = getT();
  // 6 s loop: she arrives with the bag, the delivered card pops up, the stars fill in
  return (
    <Beat id="b6" hills={HILLS_B} still={5}>
      <g>
        <Anim values="-70 0;0 0;0 0" keyTimes="0;.3;1" dur={6} />
        <Tween values="0;1;1;0" keyTimes="0;.08;.94;1" dur={6} />
        <Person x={84} y={186} s={1.12} role="customer" pose="carry" />
      </g>
      <g opacity={0}>
        <Tween values="0;0;1;1;0" keyTimes="0;.32;.38;.94;1" dur={6} />
        <g transform="translate(140 48)">
          <rect x={0} y={0} width={124} height={54} rx={12} fill={C.deep} stroke={C.line} />
          <circle cx={22} cy={27} r={11} fill={C.mint} />
          <path d="M17 27 l3.5 3.5 l7 -7" fill="none" stroke={C.deep} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
          <text x={40} y={24} fill={C.cream} fontSize={10} fontWeight={700}>{tr("Delivered")}</text>
          <text x={40} y={38} fill={C.lo} fontSize={8.5}>{tr("Order #1042")}</text>
        </g>
      </g>
      <g transform="translate(150 124)">
        {[0, 1, 2, 3, 4].map((i) => (
          <g key={i} transform={`translate(${i * 21} 0)`}>
            <path d="M8 0 l2.4 5 5.4 .7 -4 3.8 1 5.4 -4.8 -2.6 -4.8 2.6 1 -5.4 -4 -3.8 5.4 -.7z" fill="rgba(232,180,90,.25)" />
            {i < 4 && (
              <path d="M8 0 l2.4 5 5.4 .7 -4 3.8 1 5.4 -4.8 -2.6 -4.8 2.6 1 -5.4 -4 -3.8 5.4 -.7z" fill={C.hay} opacity={0}>
                <Tween values={`0;0;1;1;0`} keyTimes={`0;${0.45 + i * 0.07};${0.47 + i * 0.07};.94;1`} dur={6} />
              </path>
            )}
          </g>
        ))}
      </g>
    </Beat>
  );
}

export const ORDER_STEPS: Step[] = [
  { title: tk("Browse nearby"), text: tk("A customer opens a dairy shop close to home."), art: <B1 /> },
  { title: tk("Place the order"), text: tk("Milk and yoghurt go in the cart, then one tap."), art: <B2 /> },
  { title: tk("The shop is told"), text: tk("The new order appears in the shop’s app."), art: <B3 /> },
  { title: tk("Packed at the counter"), text: tk("The shop owner gets the items ready."), art: <B4 /> },
  { title: tk("Status moves on"), text: tk("Each change reaches the customer straight away."), art: <B5 /> },
  { title: tk("At the door"), text: tk("Delivered, then rated."), art: <B6 /> },
];

/** A numbered six-step story. The art is decorative; the captions carry the meaning. */
export function Story({ steps, label }: { steps: Step[]; label: string }) {
  const tr = getT();
  return (
    <ol className="flow6" aria-label={label}>
      {steps.map((s, k) => (
        <li key={s.title} className="flow6-step">
          <div className="flow6-art">{s.art}</div>
          <div className="flow6-cap">
            <span className="flow6-n" aria-hidden="true">{k + 1}</span>
            <div><h3><span className="sr">{tr("Step {n}:", { n: k + 1 })} </span>{tr(s.title)}</h3><p>{tr(s.text)}</p></div>
          </div>
        </li>
      ))}
    </ol>
  );
}
