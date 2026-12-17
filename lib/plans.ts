/**
 * One plan catalogue for the pricing section and the checkout route (UX-02).
 * Prices are whole Pakistani rupees per month. Yearly billing charges 10 months
 * (two months free). Stripe takes PKR in paisa, so the route multiplies by 100.
 */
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
    desc: "Try CowSync on one cow",
    features: ["1 collar for one cow", "Temperature, humidity and movement", "Herd and milk records", "1 week of guided setup", "Email support"],
    // cta: "Start free",  // same words as the header button on the same page
    cta: "Create a free account",
  },
  {
    id: "Standard",
    monthlyRs: 20000,
    desc: "For a growing herd",
    features: ["Up to 50 cows with collars", "GPS location and live fences", "Photo skin check", "3 months of guided setup", "Priority support"],
    cta: "Choose Standard",
    popular: true,
  },
  {
    id: "Business",
    monthlyRs: 50000,
    desc: "For large and multi-farm operations",
    features: ["Up to 100 cows with collars", "Heart rate and oxygen sensors", "Unlimited history and exports", "6 months of guided setup", "A named account manager"],
    cta: "Choose Business",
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
