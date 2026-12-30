/**
 * The launching page scene: a CowSync barn being finished (a crane lowers the last roof panel), collared cows
 * grazing inside the fence, their collars reaching the farmer's phone, and the phone's live health card.
 * Drawn for this page only, from the shared kit. Loops with native SVG animation; under reduced motion the
 * public Motion script holds it at data-still (the roof in place).
 */
import { Dial } from "@/components/public/art";
import { Anim, C, Contours, Cow, Person, Phone, Signal, Tween } from "@/components/public/illustrations/kit";
import { ecg, f1, hrand, wideFence } from "@/lib/illustration";
import { getT } from "@/lib/i18n/server";

const W = 640;
const H = 470;

/** The barn, with its right roof panel on a crane hook that lowers it into place and lifts it again. */
function Barn() {
  // Barn footprint: x 70..206, ground at y 268. Roof ridge at (138, 168).
  const drop = "0 -50;0 -50;0 0;0 0;0 -50";
  const times = "0;.12;.42;.86;1";
  return (
    <g>
      {/* crane: mast, jib, counterweight */}
      <path d="M40 268 V92" stroke={C.hay} strokeWidth={4} strokeLinecap="round" />
      {[0, 1, 2, 3, 4, 5, 6].map((k) => (
        <path key={k} d={`M36 ${f1(262 - k * 24)} L44 ${f1(250 - k * 24)}`} stroke={C.hay} strokeWidth={1.4} opacity={0.7} />
      ))}
      <path d="M22 96 H196" stroke={C.hay} strokeWidth={4} strokeLinecap="round" />
      <path d="M40 92 L58 76 L196 96" fill="none" stroke={C.hay} strokeWidth={1.4} opacity={0.7} />
      <rect x={14} y={98} width={18} height={12} rx={2} fill={C.hay} opacity={0.8} />
      {/* walls */}
      <path d="M78 268 V210 L138 172 L198 210 V268 Z" fill={C.deep} stroke={C.cream} strokeWidth={2.2} strokeLinejoin="round" />
      <rect x={118} y={224} width={40} height={44} rx={2} fill="none" stroke={C.hay} strokeWidth={2} />
      <path d="M118 224 L158 268 M158 224 L118 268" stroke={C.hay} strokeWidth={1.6} />
      <circle cx={138} cy={198} r={7} fill="none" stroke={C.cream} strokeWidth={1.6} />
      {/* left roof panel: already in place */}
      <path d="M70 214 L138 166 L142 172 L76 218 Z" fill={C.cream} />
      {/* cable from the trolley, paying out as the panel goes down */}
      <line x1={168} y1={100} x2={168} y2={116} stroke={C.lo} strokeWidth={1.2}>
        <animate attributeName="y2" values="116;116;166;166;116" keyTimes={times} dur="7s" calcMode="spline" keySplines=".42 0 .58 1;.42 0 .58 1;.42 0 .58 1;.42 0 .58 1" repeatCount="indefinite" />
      </line>
      {/* right roof panel on the hook */}
      <g>
        <Anim values={drop} keyTimes={times} dur={7} />
        <path d="M164 166 h8 v4 q-4 5 -8 0 z" fill={C.lo} />
        <path d="M134 172 L138 166 L206 214 L200 218 Z" fill={C.cream} />
      </g>
      {/* trolley on the jib */}
      <rect x={160} y={92} width={16} height={8} rx={2} fill={C.cream} />
      {/* spark when the panel lands */}
      <g opacity={0}>
        <Tween values="0;0;1;0;0" keyTimes="0;.4;.45;.56;1" dur={7} />
        {[0, 1, 2, 3, 4].map((k) => {
          const a = -Math.PI / 2 + (k - 2) * 0.5;
          return <path key={k} d={`M${f1(170 + Math.cos(a) * 12)} ${f1(190 + Math.sin(a) * 12)} l${f1(Math.cos(a) * 9)} ${f1(Math.sin(a) * 9)}`} stroke={C.hay} strokeWidth={2} strokeLinecap="round" />;
        })}
      </g>
    </g>
  );
}

/** The phone the herd reports to: one collar's live card. */
function LiveCard() {
  const tr = getT();
  const sw = 108;
  return (
    <Phone x={470} y={34} w={122} h={226}>
      <text x={4} y={14} fill={C.lo} fontSize={9}>{tr("Collar 0142 · Noori")}</text>
      <text x={4} y={44} fill={C.cream} fontSize={24} fontWeight={700}>
        38.6<tspan fontSize={11} fill={C.lo}> °C</tspan>
      </text>
      <path d={ecg(sw - 4, 34, 2.2)} transform="translate(2 56)" fill="none" stroke={C.coral} strokeWidth={1.6} className="ecg3" />
      {["72", "74", "71"].map((v, k) => (
        <text key={v} x={4} y={116} fill={C.cream} fontSize={15} fontWeight={700} opacity={k === 0 ? 1 : 0}>
          <Tween values={[0, 1, 2].map((j) => (j === k ? 1 : 0)).join(";") + ";" + (k === 0 ? 1 : 0)} keyTimes="0;.33;.66;1" dur={6} discrete />
          {v}
          <tspan fontSize={9} fill={C.lo}> bpm</tspan>
        </text>
      ))}
      <rect x={2} y={130} width={sw - 4} height={24} rx={12} fill={C.mintDim} />
      <circle cx={15} cy={142} r={3.6} fill={C.mint}>
        <Tween values="1;.3;1" dur={1.6} />
      </circle>
      {/* 8.5, not 9.5: at 9.5 the English words touched the end of the chip. */}
      <text x={24} y={145.5} fill={C.mintT} fontSize={8.5} fontWeight={600}>{tr("Healthy · in fence")}</text>
      {/* mini map: the fence and three dots */}
      <rect x={2} y={162} width={sw - 4} height={34} rx={6} fill="rgba(255,255,255,.05)" />
      <path d={wideFence(54, 179, 36, 11)} fill="rgba(232,180,90,.1)" stroke={C.hay} strokeWidth={1} strokeDasharray="3 3" />
      {[0, 1, 2].map((k) => (
        <circle key={k} cx={f1(36 + k * 17)} cy={f1(176 + hrand(k, 4) * 6)} r={2.4} fill={C.cream}>
          <Anim values={`0 0;${f1((hrand(k, 1) - 0.5) * 6)} ${f1((hrand(k, 2) - 0.5) * 4)};0 0`} dur={4 + k} />
        </circle>
      ))}
    </Phone>
  );
}

export default function LaunchArt() {
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" preserveAspectRatio="xMidYMid meet" aria-hidden="true" fontFamily="inherit" data-smil="" data-still={3.4}>
      <Contours w={W} h={H} hills={[[120, 80, 1, 120], [560, 420, 1, 140], [330, 250, 0.6, 90]]} step={14} />
      <Dial cx={330} cy={250} r={214} ticks={144} major={12} color="rgba(214,240,226,.09)" />
      {/* pasture */}
      <path d={wideFence(268, 352, 214, 72)} className="fence3" />
      <Barn />
      <Cow uid="lx1" x={196} y={378} s={1} seed={3} grazing />
      <Cow uid="lx2" x={316} y={344} s={0.82} seed={9} flip />
      <Cow uid="lx3" x={366} y={406} s={0.92} seed={14} walking />
      {/* collars reach the phone */}
      <g opacity={0.9}>
        <Signal x={352} y={298} r={9} />
        <path d="M360 292 Q420 240 466 214" fill="none" stroke={C.mint} strokeWidth={1.4} strokeDasharray="4 6" opacity={0.6}>
          <animate attributeName="stroke-dashoffset" values="20;0" dur="1.2s" repeatCount="indefinite" />
        </path>
      </g>
      <path d="M24 444 H616" stroke="rgba(214,240,226,.12)" />
      <LiveCard />
      <Person x={540} y={442} s={1.45} role="farmer" pose="phone" />
    </svg>
  );
}
