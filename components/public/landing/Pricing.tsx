"use client";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { PAYMENTS_ENABLED } from "@/lib/env";
import { PLANS, PRICES_ANNOUNCED, rs, shownMonthlyRs, type Period, type Plan } from "@/lib/plans";
import { Dial } from "../art";
import { Icon } from "../Icon";

function PlanCard({ plan, period, busy, onBuy }: { plan: Plan; period: Period; busy: boolean; onBuy: (p: Plan) => void }) {
  const hi = !!plan.popular;
  const free = plan.monthlyRs === 0;
  return (
    <div className={`tile plan${hi ? " paper plan-hi" : ""}`}>
      {hi && (
        <svg className="topo" viewBox="0 0 380 560" preserveAspectRatio="xMaxYMin slice" aria-hidden="true">
          <Dial cx={380} cy={0} r={130} ticks={90} major={9} color="rgba(3,71,51,.16)" />
        </svg>
      )}
      <div className="plan-head">
        <h3>{plan.id}</h3>
        {hi && <span className="chip plain plan-badge">Most popular</span>}
      </div>
      <p className="plan-desc">{plan.desc}</p>
      {PRICES_ANNOUNCED && (
        <div>
          <span key={period} className="num plan-price m-flip">{rs(shownMonthlyRs(plan, period))}</span>
          <span className="plan-per">{free || period === "monthly" ? "/ month" : "/ month, billed yearly"}</span>
        </div>
      )}
      {free ? (
        <Link className="btn btn-secondary btn-lg btn-block" href="/signup">{plan.cta}</Link>
      ) : !PRICES_ANNOUNCED || !PAYMENTS_ENABLED ? (
        <Link className={`btn ${hi ? "btn-primary" : "btn-secondary"} btn-lg btn-block`} href={`/contact?topic=pricing&plan=${plan.id}${PRICES_ANNOUNCED ? `&period=${period}` : ""}`}>
          {/* Was "Contact us to subscribe" on every paid card; naming the plan keeps each button distinct. */}
          <Icon name="mail" size={16} />Ask about {plan.id}
        </Link>
      ) : (
        <button className={`btn ${hi ? "btn-primary" : "btn-secondary"} btn-lg btn-block`} onClick={() => onBuy(plan)} disabled={busy} aria-busy={busy}>
          {busy ? "Opening secure checkout…" : plan.cta}
        </button>
      )}
      <ul className="plan-list">
        {plan.features.map((t) => (
          <li key={t}><span className="plan-check"><Icon name="check" size={16} /></span>{t}</li>
        ))}
      </ul>
    </div>
  );
}

export default function Pricing() {
  const [period, setPeriod] = useState<Period>("monthly");
  const [busy, setBusy] = useState<string | null>(null);

  const buy = async (plan: Plan) => {
    setBusy(plan.id);
    try {
      const res = await fetch("/api/create-checkout-session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan: plan.id, period }),
      });
      const data = (await res.json().catch(() => ({}))) as { url?: string };
      if (!res.ok || !data.url) throw new Error();
      window.location.assign(data.url); // leaving the site for Stripe's hosted page
    } catch {
      toast.error("We couldn't open checkout. Try again, or contact us to subscribe.");
      setBusy(null);
    }
  };

  return (
    <section id="pricing" className="wrap sec">
      <div className="sh">
        <div>
          <span className="kicker">{PRICES_ANNOUNCED ? "Pricing" : "Plans"}</span>
          <h2 className="h2-3">Start with one cow.<br />Grow from there.</h2>
        </div>
        <div className="sh-right">
          <p className="lead3 lead-sm">
            {PRICES_ANNOUNCED ? "App and dashboard included. Collars priced per device." : "App and dashboard included. We’ll publish prices before paid plans open."}
          </p>
          {PRICES_ANNOUNCED && <div className="seg3" role="group" aria-label="Billing period">
            <button className={period === "monthly" ? "on" : ""} aria-pressed={period === "monthly"} onClick={() => setPeriod("monthly")}>Monthly</button>
            <button className={period === "yearly" ? "on" : ""} aria-pressed={period === "yearly"} onClick={() => setPeriod("yearly")}>
              Yearly <span className="gold">· 2 months free</span>
            </button>
          </div>}
        </div>
      </div>
      <div className="bento plans">
        {PLANS.map((p) => (
          <div key={p.id} className="span4">
            <PlanCard plan={p} period={period} busy={busy === p.id} onBuy={buy} />
          </div>
        ))}
      </div>
      {PRICES_ANNOUNCED && <p className="plan-note"><Icon name="shield" size={14} />No card needed for Basic. Payments run on Stripe&apos;s secure checkout.</p>}
    </section>
  );
}
