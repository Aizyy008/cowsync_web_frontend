import Link from "next/link";
import type { Blog, Stats } from "@/lib/api/public";
import { readMinutes } from "@/lib/api/public";
import { contours, ecg, f1, hrand, levels, terrain, walk, wood } from "@/lib/illustration";
import { ContourLines, Dial, Fence, Herd, Topo } from "../art";
import { Icon } from "../Icon";
import Faq from "./Faq";
import Pricing from "./Pricing";

const MUT = "#A9C3B7";
const HAIR = "rgba(214,240,226,.12)";

function SectionHead({ kicker, title, right }: { kicker: string; title: React.ReactNode; right?: React.ReactNode }) {
  return (
    <div className="sh">
      <div>
        <span className="kicker">{kicker}</span>
        <h2 className="h2-3">{title}</h2>
      </div>
      {right}
    </div>
  );
}

// ---------- stats (live from the API; a figure is hidden if the API can't answer) ----------
export function StatsRow({ stats }: { stats: Stats }) {
  const fmt = (n: number) => n.toLocaleString("en-PK");
  const items: [string, string, number | null][] = [];
  if (stats.farms !== null) items.push([fmt(stats.farms), "farms registered on CowSync", stats.farms]);
  if (stats.cows !== null) items.push([fmt(stats.cows), "cows with digital records", stats.cows]);
  if (stats.farmers !== null) items.push([fmt(stats.farmers), "farmers joined in the last 6 months", stats.farmers]);
  items.push(["5 s", "between collar readings", null]);
  return (
    <section className="wrap stats-sec" aria-label="CowSync in numbers">
      <p className="stats-lead">Built in Islamabad for dairy farms across Pakistan</p>
      <div className="stats3" style={{ gridTemplateColumns: `repeat(${items.length},minmax(0,1fr))` }}>
        {items.map(([v, k, n], i) => (
          <div key={k}>
            <b className="num" data-count={n ?? undefined}>{v}</b>
            <span className="stat-k">{k}</span>
            <svg viewBox="0 0 150 34" width="150" height="34" aria-hidden="true" className="stat-spark">
              <path className="mdraw" pathLength={1} d={walk(i + 3)} fill="none" stroke="#E8B45A" strokeWidth={1.6} strokeLinejoin="round" />
            </svg>
          </div>
        ))}
      </div>
    </section>
  );
}

// ---------- bento ----------
function Tile({ span, kicker, title, text, cls = "", children }: { span: number; kicker: string; title: string; text: string; cls?: string; children: React.ReactNode }) {
  return (
    <div className={`tile ${cls} span${span}`}>
      <div className="tx">
        <span className="kicker">{kicker}</span>
        <h3>{title}</h3>
        <p>{text}</p>
      </div>
      <div className="viz">{children}</div>
    </div>
  );
}

function WoodChart() {
  const w = 340, h = 190, L = 28, T = 10, B = 24, R = 16, ymax = 40;
  const data = wood();
  const X = (t: number) => L + ((w - L - R) * (t - 1)) / 304;
  const Y = (v: number) => T + (h - T - B) * (1 - v / ymax);
  const curve = "M" + data.filter((_, i) => i % 4 === 0).map(([t, v]) => `${f1(X(t))} ${f1(Y(v))}`).join("L");
  const area = curve + `L${f1(X(305))} ${f1(Y(0))}L${f1(X(1))} ${f1(Y(0))}Z`;
  const peak = data.reduce((a, b) => (b[1] > a[1] ? b : a));
  const obs = data.filter((_, i) => i >= 8 && (i - 8) % 24 === 0);
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width="100%" role="img" aria-label="Lactation curve: expected litres per day over 305 days, with recorded milkings">
      {[0, 10, 20, 30, 40].map((g) => (
        <g key={g}>
          <path d={`M${L} ${f1(Y(g))}H${w - R}`} stroke="rgba(214,240,226,.10)" />
          <text x={L - 6} y={f1(Y(g) + 4)} textAnchor="end" fontSize={10} fill="#93B0A3">{g}</text>
        </g>
      ))}
      {([[1, "Day 1", "start"], [100, "100", "middle"], [200, "200", "middle"], [305, "305", "end"]] as const).map(([d, lab, a]) => (
        <text key={d} x={f1(X(d))} y={h - 6} textAnchor={a} fontSize={10} fill="#93B0A3">{lab}</text>
      ))}
      <path d={area} fill="#7FD1AE" opacity={0.08} />
      <path className="mdraw" pathLength={1} d={curve} fill="none" stroke="#7FD1AE" strokeWidth={2.5} />
      {obs.map(([t, v]) => (
        <circle key={t} cx={f1(X(t))} cy={f1(Y(v * (0.93 + 0.14 * hrand(t, 7))))} r={3.2} fill="#E8B45A" stroke="#032A1F" strokeWidth={1.5} />
      ))}
      <path d={`M${f1(X(peak[0]))} ${f1(Y(peak[1]))}V${f1(Y(0))}`} stroke="#DDEBE4" strokeDasharray="3 3" opacity={0.35} />
      <circle cx={f1(X(peak[0]))} cy={f1(Y(peak[1]))} r={5} fill="#032A1F" stroke="#7FD1AE" strokeWidth={2.5} />
      <rect x={f1(X(peak[0]) + 8)} y={f1(Y(peak[1]) - 26)} width={118} height={22} rx={6} fill="#E8B45A" />
      <text x={f1(X(peak[0]) + 16)} y={f1(Y(peak[1]) - 11)} fontSize={11} fontWeight={700} fill="#1E1405">Peak {peak[1].toFixed(1)} L · day {peak[0]}</text>
    </svg>
  );
}

function ScanArt() {
  // A computed "photo": a contour field with a cow mark and scan brackets.
  const hills: [number, number, number, number][] = [[150, 110, 1.1, 70], [40, 30, 0.6, 50], [260, 190, 0.7, 60]];
  return (
    <div className="scan">
      <svg viewBox="0 0 300 210" width="100%" height="210" role="img" aria-label="Photo skin check: a cow flagged for lumpy skin disease">
        <rect width={300} height={210} fill="#0A3527" />
        <ContourLines w={300} h={210} hills={hills} levels={levels(12, 0.1, 0.09)} step={8} strong="rgba(214,240,226,.20)" weak="rgba(214,240,226,.08)" />
        {Array.from({ length: 14 }, (_, k) => (
          <path key={k} d={`M0 ${k * 15}H300`} stroke="rgba(255,255,255,.06)" />
        ))}
        <g transform="translate(108 62) scale(3.5)" fill="none" stroke="#F3E3C3" strokeWidth={1.1} strokeLinecap="round" strokeLinejoin="round">
          <path d="M8.2 6.5h7.6l1.2 5.5c0 1.6-.6 2.7-1.6 3.4V18a3 3 0 0 1-3 3h-.8a3 3 0 0 1-3-3v-2.6C7.6 14.7 7 13.6 7 12z" />
          <path d="M8 8L3.5 7c.4 1.8 1.7 3 4 3M16 8l4.5-1c-.4 1.8-1.7 3-4 3" />
        </g>
        <circle cx={172} cy={96} r={5} fill="#E8B45A" />
        <circle className="pulse3" cx={172} cy={96} r={7} fill="none" stroke="#E8B45A" strokeWidth={2} />
        <path d="M96 52h-14v14M204 52h14v14M96 168h-14v-14M204 168h14v-14" stroke="#E8B45A" strokeWidth={3} fill="none" strokeLinecap="round" />
      </svg>
      <span className="chip scan-chip"><span className="livedot" style={{ background: "#C98416" }} />Lumpy skin · flagged</span>
    </div>
  );
}

function MapArt() {
  const hills: [number, number, number, number][] = [[120, 90, 1.0, 70], [330, 160, 1.1, 90], [240, 300, 0.7, 110]];
  return (
    <svg viewBox="0 0 460 240" width="100%" role="img" aria-label="Map: a fence around 16 cows, one cow outside" className="map-art">
      {contours(terrain(hills), 460, 240, levels(12, 0.1, 0.1), 12).map((p, k) => (
        <path key={k} d={p.d} fill="none" stroke={`rgba(214,240,226,${k % 4 === 0 ? 0.16 : 0.07})`} />
      ))}
      <Fence cx={210} cy={120} R={96} seed={5} />
      <Herd cx={210} cy={120} n={16} c={13} r={2.8} />
      <circle className="pulse3" cx={360} cy={74} r={8} fill="none" stroke="#F08A7E" strokeWidth={2} />
      <circle cx={360} cy={74} r={5} fill="#F08A7E" />
      <rect x={298} y={90} width={124} height={22} rx={11} fill="#3A1712" stroke="rgba(240,138,126,.5)" />
      <text x={360} y={105} textAnchor="middle" fontSize={11} fontWeight={600} fill="#FBD3CD">CS-0117 · 42 m out</text>
      <text x={14} y={226} fontSize={10} fill="#93B0A3">Area 6.9 ha · perimeter 1,077 m</text>
    </svg>
  );
}

const Row = ({ children }: { children: React.ReactNode }) => <div className="drow">{children}</div>;

export function Bento() {
  const big = ecg(640, 150, 4.2, 100, 78);
  return (
    <section id="features" className="wrap sec">
      <SectionHead
        kicker="The platform"
        title={<>One collar. One app.<br />Everything your herd tells you.</>}
        right={<p className="lead3 lead-sm sh-note">Records, health, land and sales were four notebooks. Now they are one place that warns you first.</p>}
      />
      <div className="bento">
        <Tile span={7} cls="glow" kicker="Live vitals" title="Every heartbeat, every five seconds" text="Fever, stress and low oxygen raise an alert on your phone, often before a cow looks unwell.">
          <svg viewBox="0 0 640 150" width="100%" aria-hidden="true">
            {[10, 38, 66, 94, 122].map((y) => <path key={y} d={`M0 ${y}H640`} stroke="rgba(255,255,255,.06)" />)}
            <path className="mdraw" pathLength={1} d={big} fill="none" stroke="rgba(127,209,174,.22)" strokeWidth={2} />
            <path className="ecg3" d={big} fill="none" stroke="#7FD1AE" strokeWidth={2.5} strokeLinejoin="round" style={{ strokeDasharray: 1600, animationDuration: "8s" }} />
          </svg>
          <div className="vitals">
            {[["Heart rate", "72 bpm"], ["Temperature", "38.6°C"], ["Oxygen", "97%"], ["Activity", "Grazing"]].map(([k, v]) => (
              <div key={k}><span>{k}</span><b>{v}</b></div>
            ))}
          </div>
        </Tile>
        <Tile span={5} kicker="Geofencing" title="Fences you draw with a finger" text="Tap the corners on the map. If a cow walks out, you know within seconds, with distance and direction.">
          <MapArt />
        </Tile>
        <Tile span={4} kicker="AI skin check" title="Point, shoot, know" text="Photograph a cow. The app flags lumpy skin disease with a confidence score.">
          <ScanArt />
        </Tile>
        <Tile span={4} kicker="Milk records" title="Your herd’s lactation, modelled" text="Each milking is compared with the expected curve, so a drop stands out in days, not weeks.">
          <WoodChart />
          <div className="legend">
            <span><i className="lg-line" />Expected (Wood’s model)</span>
            <span><i className="lg-dot" />Recorded</span>
          </div>
        </Tile>
        <Tile span={4} kicker="Prevention and vets" title="The right medicine, a vet nearby" text="Treatments by disease and severity, and vets near your farm.">
          <div className="dlist">
            <Row>
              <span className="thumb tone-alert th32"><Icon name="pill" size={16} /></span>
              <div className="grow"><b>Oxytetracycline</b><span className="dsub">Mastitis · once your vet confirms it</span></div>
            </Row>
            <Row>
              <span className="thumb tone-land th32"><Icon name="steth" size={16} /></span>
              <div className="grow"><b>Vets near you</b><span className="dsub">Sorted by distance from your farm</span></div>
            </Row>
          </div>
        </Tile>
        <Tile span={6} kicker="Marketplace" title="Sell milk to the families nearby" text="Dairy shops list products. Customers order fresh milk, ghee and yoghurt from the CowSync app.">
          <div>
            {[["milk", "Fresh milk", "From a dairy shop near you"], ["store", "Desi ghee", "Listed by local shops"], ["milk", "Yoghurt", "Order in the app"]].map(([i, n, s]) => (
              <div key={n} className="shoprow">
                <span className="thumb tone-land th36"><Icon name={i} size={17} /></span>
                <div className="grow"><b>{n}</b><span className="dsub">{s}</span></div>
              </div>
            ))}
          </div>
        </Tile>
        <Tile span={6} cls="glow" kicker="Your data" title="Your farm, your records" text="Your herd, milk and health records belong to you. Download them as reports whenever you need them.">
          <div>
            {([["lock", "Signed-in access to your farm records"], ["download", "Reports you can download any time"], ["shield", "Payments handled by Stripe"]] as const).map(([i, t]) => (
              <div key={t} className="privrow">
                <span className="priv-ic"><Icon name={i} size={18} /></span>
                <span className="grow">{t}</span>
              </div>
            ))}
          </div>
        </Tile>
      </div>
    </section>
  );
}

// ---------- how it works: nodes on one sine path, centred over the 4-column cells ----------
export function How() {
  const W3 = 1184, G = 16, COLW = (1184 - 11 * G) / 12;
  const colx = (c: number) => c * (COLW + G);
  const xs = [0, 1, 2].map((k) => colx(4 * k) + (4 * COLW + 3 * G) / 2);
  const yv = (x: number) => 40 + 18 * Math.sin(((2 * Math.PI * x) / W3) * 1.5 - 0.6);
  let wave = "M";
  for (let x = 0; x <= W3; x += 8) wave += `${x === 0 ? "" : "L"}${x} ${f1(yv(x))}`;
  const v1 = (
    <svg viewBox="0 0 300 140" width="100%" aria-hidden="true">
      <ContourLines w={300} h={140} hills={[[150, 80, 1.1, 60], [40, 20, 0.6, 50]]} levels={levels(11, 0.1, 0.1)} step={8} strong="rgba(214,240,226,.18)" weak="rgba(214,240,226,.08)" every={3} />
      <path d="M150 74c-12-14-18-22-18-31a18 18 0 0 1 36 0c0 9-6 17-18 31z" fill="#E8B45A" />
      <circle cx={150} cy={43} r={6} fill="#022C20" />
      <ellipse cx={150} cy={80} rx={16} ry={4} fill="rgba(232,180,90,.25)" />
    </svg>
  );
  const v2 = (
    <svg viewBox="0 0 300 140" width="100%" aria-hidden="true">
      <Dial cx={150} cy={70} r={56} ticks={72} major={6} color="rgba(214,240,226,.3)" nodes={2} />
      <Dial cx={150} cy={70} r={38} ticks={48} major={4} color="rgba(214,240,226,.16)" className="ring3 rev" />
      <text x={150} y={76} textAnchor="middle" fontSize={18} fontWeight={800} fill="#fff" className="svg-display">5 s</text>
    </svg>
  );
  const v3 = (
    <svg viewBox="0 0 300 140" width="100%" aria-hidden="true">
      <path d={ecg(300, 140, 2.2, 92, 60)} fill="none" stroke="#7FD1AE" strokeWidth={2} />
      <circle className="pulse3" cx={242} cy={40} r={9} fill="none" stroke="#F08A7E" strokeWidth={2} />
      <circle cx={242} cy={40} r={5} fill="#F08A7E" />
    </svg>
  );
  const steps: [string, string, React.ReactNode][] = [
    ["Register your farm", "Sign up, pin your farm on the map and add your cows.", v1],
    ["Clip on the collars", "Readings appear in the app within a minute. No wiring to install.", v2],
    ["Get alerts, act early", "Abnormal vital signs and strays reach your phone, with vets close by.", v3],
  ];
  return (
    <section id="how" className="wrap sec">
      <SectionHead kicker="How it works" title="Up and running in an afternoon" right={<Link className="sh-link" href="/how-it-works">See the full walkthrough<Icon name="right" size={16} /></Link>} />
      <svg viewBox={`0 0 ${W3} 80`} width="100%" height="80" aria-hidden="true" className="how-wave" data-m="fade">
        <path className="mfade" d={wave} fill="none" stroke="rgba(232,180,90,.5)" strokeWidth={2} strokeDasharray="2 7" strokeLinecap="round" />
        {xs.map((x, k) => (
          <g key={k} className="mpop" style={{ "--gi": k } as React.CSSProperties}>
            <circle cx={f1(x)} cy={f1(yv(x))} r={31} fill="none" stroke="#E8B45A" strokeWidth={1.5} />
            <circle cx={f1(x)} cy={f1(yv(x))} r={24} fill="#E8B45A" />
            <text x={f1(x)} y={f1(yv(x) + 6)} textAnchor="middle" fontSize={17} fontWeight={800} fill="#1E1405" className="svg-display">{k + 1}</text>
          </g>
        ))}
      </svg>
      <ol className="bento how-steps">
        {steps.map(([t, d, v], k) => (
          <li key={t} className="tile span4 how-tile">
            {v}
            <h3><span className="sr">Step {k + 1}: </span>{t}</h3>
            <p>{d}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

// ---------- on the farm (scenarios, not testimonials) ----------
export function OnTheFarm() {
  const small = (icon: string, tone: string, title: string, text: string) => (
    <figure className="tile scen">
      <span className={`thumb tone-${tone} th40`}><Icon name={icon} size={18} /></span>
      <h3>{title}</h3>
      <p>{text}</p>
    </figure>
  );
  return (
    <section className="wrap sec">
      <SectionHead kicker="On the farm" title="What changes on day one" />
      <div className="bento">
        <figure className="tile scen-big span7">
          <svg className="topo" viewBox="0 0 680 420" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
            <Dial cx={640} cy={400} r={150} ticks={90} major={9} color="rgba(232,180,90,.25)" />
            <Dial cx={640} cy={400} r={210} ticks={120} major={12} color="rgba(232,180,90,.14)" className="ring3 rev" />
          </svg>
          <span className="scen-time">02:14</span>
          <p className="scen-quote">A fever at night reaches your phone before the morning milking, so the vet can come early.</p>
          <figcaption><Icon name="thermo" size={16} />Live vitals · alerts in seconds</figcaption>
        </figure>
        <div className="span5 scen-col">
          {small("camera", "health", "Lumpy skin, caught early", "A photo flags the disease before nodules spread, so the cow is separated the same day.")}
          {small("fence", "land", "The fence counts the herd", "No more evening head counts. A stray is reported with distance and direction.")}
        </div>
      </div>
    </section>
  );
}

// ---------- FAQ ----------
const FAQ: [string, string][] = [
  ["Do I need collars to use CowSync?", "No. Herd and milk records, prevention guides and the vet directory work without collars. Live vitals and fences need them."],
  ["Which phones does it work on?", "CowSync has an Android and iOS app, and a web dashboard for farm owners and admins."],
  ["Who can see my farm data?", "Your farm records are for you. Our support team only opens an account to help you. Read the privacy policy for the details."],
  // ["How do I pay?", "Basic is free. Paid plans use Stripe's secure checkout, monthly or yearly."], (back once prices are announced)
  ["Do I have to pay now?", "No. Creating an account is free, and you pay nothing until you choose a paid plan."],
  ["Can I talk to someone before I sign up?", "Yes. Send us a message from the contact page and we reply within one working day."],
];

export function FaqSection() {
  return (
    <section className="wrap sec">
      <div className="bento faq-grid">
        <div className="span5 faq-intro">
          <span className="kicker">Questions</span>
          <h2 className="h2-3 faq-title">Asked on every farm visit</h2>
          <p className="lead3 lead-sm">Can’t find yours? We reply within one working day.</p>
          <Link className="btn btn-secondary btn-lg self-start" href="/contact"><Icon name="mail" size={18} />Ask us</Link>
        </div>
        <div className="faq-col">
          <Faq items={FAQ} />
        </div>
      </div>
    </section>
  );
}

// ---------- blog teaser ----------
export function BlogTeaser({ blogs }: { blogs: Blog[] | null }) {
  if (!blogs || blogs.length === 0) return null;
  return (
    <section className="wrap sec">
      <SectionHead kicker="Field notes" title="Guides from vets and farmers" right={<Link className="btn btn-secondary" href="/blog">All articles<Icon name="right" size={16} /></Link>} />
      <div className="bento">
        {blogs.slice(0, 3).map((b, i) => (
          <Link key={b.sr_no} href={`/blog/${b.sr_no}`} className="tile span4 post-card">
            <BlogCover blog={b} seed={i} />
            <span className="post-meta">{readMinutes(b)} min read</span>
            <h3>{b.title}</h3>
          </Link>
        ))}
      </div>
    </section>
  );
}

/** Cover image from the API, or a computed contour cover when there is none. */
export function BlogCover({ blog, seed = 0, className = "post-img" }: { blog: Blog; seed?: number; className?: string }) {
  if (blog.cover_image_url) return <img className={className} src={blog.cover_image_url} alt="" loading="lazy" />;
  // No cover uploaded: draw one from the post id, so each post gets its own land.
  const s = blog.sr_no * 7 + seed;
  const fx = 90 + 220 * hrand(s, 1), fy = 90 + 120 * hrand(s, 2);
  const hills: [number, number, number, number][] = [[fx, fy, 1.1, 70 + 40 * hrand(s, 3)], [400 * hrand(s, 4), 300 * hrand(s, 5), 0.9, 60 + 50 * hrand(s, 6)], [400 * hrand(s, 7), 300 * hrand(s, 8), 0.7, 90]];
  return (
    <div className={`${className} post-gen`} aria-hidden="true">
      <Topo w={400} h={300} hills={hills} levels={levels(12, 0.1, 0.09)} step={10}>
        <Fence cx={fx} cy={fy} R={46 + 30 * hrand(s, 9)} seed={s} />
        <Herd cx={fx} cy={fy} n={6 + Math.floor(8 * hrand(s, 10))} c={9} />
      </Topo>
    </div>
  );
}

// ---------- CTA ----------
export function Cta() {
  return (
    <section className="wrap sec cta-sec">
      <div className="cta-box">
        <Topo w={1184} h={420} hills={[[980, 200, 1.1, 150], [200, 500, 0.8, 200]]} levels={levels(10, 0.1, 0.1)} />
        <svg className="topo" viewBox="0 0 1184 420" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <Dial cx={960} cy={205} r={170} ticks={120} major={10} color="rgba(214,240,226,.18)" nodes={3} />
          <Fence cx={960} cy={205} R={120} seed={11} />
          <Herd cx={960} cy={205} n={18} c={17} />
        </svg>
        <div className="cta-copy">
          <h2 className="h2-3">Bring your herd online this week</h2>
          <p className="lead3 lead-sm">Free for your first cow. Set up in an afternoon, with a person on the phone if you want one.</p>
          <div className="actions">
            <Link className="btn btn-hay btn-lg" href="/signup">Create a farm account</Link>
            <Link className="btn btn-ghostdark btn-lg" href="/contact"><Icon name="phone2" size={18} />Talk to us</Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export { Pricing };
