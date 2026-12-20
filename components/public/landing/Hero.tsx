import Link from "next/link";
import { circadian, ecg, fencePath, levels } from "@/lib/illustration";
import { Dial, Fence, Herd, Horizon, Sparks, Topo, Underline } from "../art";
import { Icon } from "../Icon";
import SiteHeader from "../SiteHeader";
import { getHref, getLang, getT } from "@/lib/i18n/server";

const HH = 1510;
const HILLS: [number, number, number, number][] = [[200, 420, 1.0, 150], [1250, 330, 1.15, 165], [720, 1300, 0.95, 300], [980, 120, 0.5, 120], [420, 90, 0.45, 110]];

function Phone() {
  const tr = getT();
  const small = ecg(206, 56, 2.4);
  return (
    <div className="phone3">
      <div className="scr">
        <div className="ph-sbar"><span>9:41</span><span><Icon name="radio" size={12} /></span></div>
        <div className="ph-cow">
          <span className="thumb tone-land ph-avatar"><Icon name="cow" size={20} /></span>
          <div className="grow"><b>{tr("Gori")}</b><span>{tr("CS-0042 · collar G2")}</span></div>
          <span className="chip chip-ok ph-chip">{tr("Healthy")}</span>
        </div>
        <div className="ph-live">
          <div className="ph-live-top"><span>{tr("Heart rate · live")}</span><span>{tr("every 5 s")}</span></div>
          {/* Units stay as symbols in both languages, like °C and % on the same card ("دھڑکن فی منٹ" wrapped on phones). */}
          <b className="ph-bpm ltr">72 <small>bpm</small></b>
          <svg viewBox="0 0 206 56" width="100%" height="56" aria-hidden="true">
            <path d="M0 34H206" stroke="rgba(255,255,255,.08)" />
            <path d={small} fill="none" stroke="rgba(127,209,174,.22)" strokeWidth={2} />
            <path className="ecg3" d={small} fill="none" stroke="#7FD1AE" strokeWidth={2} strokeLinejoin="round" />
          </svg>
        </div>
        <div className="ph-grid">
          <div><span>{tr("Temperature")}</span><b className="ltr">38.6°C</b></div>
          <div><span>{tr("Oxygen")}</span><b className="ltr">97%</b></div>
        </div>
        <div className="ph-map">
          <svg viewBox="0 0 206 92" width="100%" aria-hidden="true">
            <path d={fencePath(103, 46, 62, 3)} fill="rgba(15,122,85,.12)" stroke="#0F7A55" strokeWidth={1.5} strokeDasharray="4 3" />
            <Herd cx={103} cy={46} n={10} c={9} color="#0F7A55" r={2.2} />
            <circle cx={120} cy={40} r={5} fill="#E8B45A" stroke="#fff" strokeWidth={2} />
          </svg>
          <div><span>{tr("Inside South field")}</span><b>{tr("GPS ok")}</b></div>
        </div>
        <div className="ph-tabs">
          <Icon name="dashboard" size={20} />
          <span className="on"><Icon name="cow" size={20} /></span>
          <Icon name="milk" size={20} />
          <Icon name="bell" size={20} />
        </div>
      </div>
    </div>
  );
}

export default function Hero() {
  const tr = getT();
  const ur = getLang() === "ur";
  const href = getHref();
  return (
    <section className="hero3 land-hero">
      <Topo w={1440} h={HH} hills={HILLS} levels={levels(14)} px={0.1} />
      <svg className="topo" viewBox={`0 0 1440 ${HH}`} preserveAspectRatio="xMidYMin slice" aria-hidden="true" style={{ zIndex: 1 }} data-px="0.18">
        <Dial cx={720} cy={1080} r={560} ticks={180} major={15} color="rgba(214,240,226,.14)" nodes={5} />
        <Dial cx={720} cy={1080} r={700} ticks={240} major={20} color="rgba(214,240,226,.08)" className="ring3 rev" nodes={3} nodeColor="#9FD3BC" />
      </svg>
      <svg className="topo" viewBox={`0 0 1440 ${HH}`} preserveAspectRatio="xMidYMin slice" aria-hidden="true" style={{ zIndex: 1 }} data-px="0.06">
        <Fence cx={1250} cy={330} R={112} seed={3} />
        <Herd cx={1250} cy={330} n={14} c={17} />
        <Fence cx={205} cy={420} R={92} seed={7} style={{ animationDuration: "30s" }} />
        <Herd cx={205} cy={420} n={9} c={17} />
        <circle className="pulse3" cx={1112} cy={468} r={9} fill="none" stroke="#F08A7E" strokeWidth={2} />
        <circle cx={1112} cy={468} r={5} fill="#F08A7E" />
        <g>
          <rect x={1188} y={208} width={124} height={24} rx={12} fill="rgba(1,26,18,.75)" stroke="rgba(232,180,90,.45)" />
          <text x={1250} y={224} textAnchor="middle" fontSize={11.5} fontWeight={600} fill="#F3D9A4">{tr("South field · 14 cows")}</text>
        </g>
        <g>
          <rect x={149} y={312} width={112} height={24} rx={12} fill="rgba(1,26,18,.75)" stroke="rgba(232,180,90,.45)" />
          <text x={205} y={328} textAnchor="middle" fontSize={11.5} fontWeight={600} fill="#F3D9A4">{tr("North pasture · 9")}</text>
        </g>
      </svg>
      <Sparks n={30} />
      <Horizon w={1440} h={340} />
      <div className="hero-in">
        <SiteHeader />
        <div id="main" className="wrap hero-copy">
          <Link className="pill3" href={href("/#features")}>
            <b>{tr("New")}</b>{tr("Geofence alerts and the photo skin check")}
            <Icon name="right" size={14} />
          </Link>
          {/* The underlined words differ by language, so each language has its own heading. */}
          {ur ? (
            <h1 className="display3 hero-title">
              آپ کا پورا ریوڑ،
              <br />
              <span className="hl">
                ہم آہنگ۔
                <Underline w={220} />
              </span>
            </h1>
          ) : (
            <h1 className="display3 hero-title">
              Your whole herd,{/* i18n-ignore: English heading */}
              <br />
              <span className="hl">
                in sync.{/* i18n-ignore: English heading */}
                <Underline w={300} />
              </span>
            </h1>
          )}
          <p className="lead3 hero-lead">
            {tr("Collars read temperature, heart rate and location every five seconds. CowSync turns that into early warnings, milk records and fences you draw with a finger.")}
          </p>
          <div className="actions hero-actions">
            <Link className="btn btn-hay btn-lg" href={href("/signup")}>{tr("Start free with one cow")}</Link>
            <Link className="btn btn-ghostdark btn-lg" href={href("/contact")}>
              <Icon name="calendar" size={18} />
              {tr("Book a farm visit")}
            </Link>
          </div>
          <ul className="trust">
            <li><Icon name="wifioff" size={16} />{tr("Works on weak signal")}</li>
            <li><Icon name="phone2" size={16} />{tr("Android, iOS and web")}</li>
            <li><Icon name="lock" size={16} />{tr("Your farm records stay yours")}</li>
          </ul>
          <div className="showcase">
            <div className="float3 fl-temp">
              <div className="fl-row">
                <span className="thumb tone-health fl-ic"><Icon name="thermo" size={17} /></span>
                <div>
                  <span className="fl-sub">{tr("Herd temperature · 24 h")}</span>
                  <b className="fl-val"><span className="ltr">38.6°C</span> <span>{tr("normal")}</span></b>
                </div>
              </div>
              <svg viewBox="0 0 204 44" width="100%" height="44" aria-hidden="true" className="fl-chart">
                <rect x={0} y={9} width={204} height={26} fill="#EAF2FB" rx={4} />
                <path d={circadian(204, 44)} fill="none" stroke="#2E6DB4" strokeWidth={2} />
              </svg>
            </div>
            <div className="float3 fl-alert">
              <span className="thumb tone-alert fl-ic2"><Icon name="fence" size={18} /></span>
              <div className="grow">
                <b>{tr("CS-0117 left South field")}</b>
                <span>{tr("42 m outside · push alert 09:12")}</span>
              </div>
            </div>
            <div className="frame3">
              <div className="bar">
                <i /><i /><i />
                <span className="url ltr"><Icon name="lock" size={12} />app.cowsync.pk/farm/dashboard</span>{/* i18n-ignore: an address */}
              </div>
              <img src="/brand/dashboard.webp" width={1440} height={880} alt={tr("The CowSync farmer dashboard: alerts, milk this month, herd health and recent entries")} />
            </div>
            <div className="phone-pos"><Phone /></div>
          </div>
        </div>
        <div className="hero-spacer" />
      </div>
    </section>
  );
}
