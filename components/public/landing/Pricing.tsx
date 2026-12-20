"use client";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { PAYMENTS_ENABLED } from "@/lib/env";
import { PLANS, PRICES_ANNOUNCED, rs, shownMonthlyRs, type Period, type Plan } from "@/lib/plans";
import { Dial } from "../art";
import { Icon } from "../Icon";
import { tk } from "@/lib/i18n";
import { useHref, useT } from "@/lib/i18n/client";

function PlanCard({ plan, period, busy, onBuy }: { plan: Plan; period: Period; busy: boolean; onBuy: (p: Plan) => void }) {
  const t = useT();
  const href = useHref();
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
        <h3>{t(PLAN_NAME[plan.id])}</h3>
        {hi && <span className="chip plain plan-badge">{t("Most popular")}</span>}
      </div>
      <p className="plan-desc">{t(plan.desc)}</p>
      {PRICES_ANNOUNCED && (
        <div>
          <span key={period} className="num plan-price m-flip ltr">{rs(shownMonthlyRs(plan, period))}</span>
          <span className="plan-per">{free || period === "monthly" ? t("/ month") : t("/ month, billed yearly")}</span>
        </div>
      )}
      {free ? (
        <Link className="btn btn-secondary btn-lg btn-block" href={href("/signup")}>{t(plan.cta)}</Link>
      ) : !PRICES_ANNOUNCED || !PAYMENTS_ENABLED ? (
        <Link className={`btn ${hi ? "btn-primary" : "btn-secondary"} btn-lg btn-block`} href={href(`/contact?topic=pricing&plan=${plan.id}${PRICES_ANNOUNCED ? `&period=${period}` : ""}`)}>
          {/* Was "Contact us to subscribe" on every paid card; naming the plan keeps each button distinct. */}
          <Icon name="mail" size={16} />{t("Ask about {plan}", { plan: t(PLAN_NAME[plan.id]) })}
        </Link>
      ) : (
        <button className={`btn ${hi ? "btn-primary" : "btn-secondary"} btn-lg btn-block`} onClick={() => onBuy(plan)} disabled={busy} aria-busy={busy}>
          {busy ? t("Opening secure checkout…") : t(plan.cta)}
        </button>
      )}
      <ul className="plan-list">
        {plan.features.map((x) => (
          <li key={x}><span className="plan-check"><Icon name="check" size={16} /></span>{t(x)}</li>
        ))}
      </ul>
    </div>
  );
}

/** Plan names as shown; the ids stay English in links and at checkout. */
const PLAN_NAME: Record<Plan["id"], string> = { Basic: tk("Basic"), Standard: tk("Standard"), Business: tk("Business") };

export default function Pricing() {
  const t = useT();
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
      toast.error(t("We couldn't open checkout. Try again, or contact us to subscribe."));
      setBusy(null);
    }
  };

  return (
    <section id="pricing" className="wrap sec">
      <div className="sh">
        <div>
          <span className="kicker">{PRICES_ANNOUNCED ? t("Pricing") : t("Plans")}</span>
          <h2 className="h2-3">{t("Start with one cow.")}<br />{t("Grow from there.")}</h2>
        </div>
        <div className="sh-right">
          <p className="lead3 lead-sm">
            {PRICES_ANNOUNCED ? t("App and dashboard included. Collars priced per device.") : t("App and dashboard included. We’ll publish prices before paid plans open.")}
          </p>
          {PRICES_ANNOUNCED && <div className="seg3" role="group" aria-label={t("Billing period")}>
            <button className={period === "monthly" ? "on" : ""} aria-pressed={period === "monthly"} onClick={() => setPeriod("monthly")}>{t("Monthly")}</button>
            <button className={period === "yearly" ? "on" : ""} aria-pressed={period === "yearly"} onClick={() => setPeriod("yearly")}>
              {t("Yearly")} <span className="gold">{t("· 2 months free")}</span>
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
      {PRICES_ANNOUNCED && <p className="plan-note"><Icon name="shield" size={14} />{t("No card needed for Basic. Payments run on Stripe’s secure checkout.")}</p>}
    </section>
  );
}
