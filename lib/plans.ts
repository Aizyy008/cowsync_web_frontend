/**
 * One plan catalogue for the pricing section and the checkout route (UX-02).
 * Prices are whole Pakistani rupees per month. Yearly billing charges 10 months
 * (two months free). Stripe takes PKR in paisa, so the route multiplies by 100.
 */
import { tk } from "@/lib/i18n";

export type PlanId = "Basic" | "Standard" | "Business";
export type Period = "monthly" | "yearly";

export type Plan = {
  id: PlanId;
  monthlyRs: number;
  desc: string;
  features: string[];
  cta: string;
  popular?: boolean;
};

export const PLANS: Plan[] = [
  {
    id: "Basic",
    monthlyRs: 0,
    desc: tk("Try CowSync on one cow"),
    features: [tk("1 collar for one cow"), tk("Temperature, humidity and movement"), tk("Herd and milk records"), tk("1 week of guided setup"), tk("Email support")],
    // cta: tk("Start free"),  // same words as the header button on the same page
    cta: tk("Create a free account"),
  },
  {
    id: "Standard",
    monthlyRs: 20000,
    desc: tk("For a growing herd"),
    features: [tk("Up to 50 cows with collars"), tk("GPS location and live fences"), tk("Photo skin check (returning soon)"), tk("3 months of guided setup"), tk("Priority support")],
    cta: tk("Choose Standard"),
    popular: true,
  },
  {
    id: "Business",
    monthlyRs: 50000,
    desc: tk("For large and multi-farm operations"),
    features: [tk("Up to 100 cows with collars"), tk("Heart rate and oxygen sensors"), tk("Unlimited history and exports"), tk("6 months of guided setup"), tk("A named account manager")],
    cta: tk("Choose Business"),
  },
];

/**
 * Prices are not decided yet (owner, 2026-12-17). While this is false no amount or billing period is shown
 * and the checkout route refuses every request. Set the real monthlyRs values above, then turn this on.
 */
export const PRICES_ANNOUNCED: boolean = false;

export const YEARLY_MONTHS_CHARGED = 10;

export const findPlan = (id: unknown) => PLANS.find((p) => p.id === id);

/** Amount charged at checkout, in rupees. */
export const chargeRs = (plan: Plan, period: Period) => (period === "yearly" ? plan.monthlyRs * YEARLY_MONTHS_CHARGED : plan.monthlyRs);

/** Effective monthly price shown on the card, in rupees. */
export const shownMonthlyRs = (plan: Plan, period: Period) => (period === "yearly" ? Math.round((plan.monthlyRs * YEARLY_MONTHS_CHARGED) / 12) : plan.monthlyRs);

export const rs = (n: number) => `Rs ${n.toLocaleString("en-PK")}`;
