import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { chargeRs, findPlan, PRICES_ANNOUNCED, type Period } from '@/lib/plans';

// Initialise Stripe lazily so the build doesn't require STRIPE_SECRET_KEY
// to be present at module-load time.
let stripe: Stripe | null = null;
function getStripe(): Stripe | null {
  if (!stripe && process.env.STRIPE_SECRET_KEY) {
    stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
      apiVersion: '2024-11-20.acacia',
    });
  }
  return stripe;
}

/** The site origin for return URLs: the configured site URL, else the request's own origin. */
function siteOrigin(request: NextRequest): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, '');
  return configured || request.nextUrl.origin;
}

export async function POST(request: NextRequest) {
  // Checked here as well as in the page: nobody can be charged an amount that isn't final.
  if (!PRICES_ANNOUNCED) {
    return NextResponse.json({ error: 'Paid plans are not open yet.' }, { status: 503 });
  }

  const stripe = getStripe();
  if (!stripe) {
    console.error('STRIPE_SECRET_KEY is not configured');
    return NextResponse.json({ error: 'Payments are not available right now.' }, { status: 503 });
  }

  let body: { plan?: unknown; period?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }

  const plan = findPlan(body.plan);
  const period: Period | null = body.period === 'yearly' ? 'yearly' : body.period === 'monthly' ? 'monthly' : null;
  if (!plan || !period) {
    return NextResponse.json({ error: 'Choose a valid plan.' }, { status: 400 });
  }
  const amountRs = chargeRs(plan, period);
  if (amountRs <= 0) {
    // The free plan needs no payment.
    return NextResponse.json({ error: 'The Basic plan is free. Create an account to start.' }, { status: 400 });
  }

  try {
    const origin = siteOrigin(request);
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'pkr',
            product_data: { name: `CowSync ${plan.id} plan (${period})` },
            // Stripe takes PKR in paisa: rupees x 100.
            unit_amount: amountRs * 100,
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `${origin}/signup?checkout=success`,
      cancel_url: `${origin}/#pricing`,
      metadata: { plan: plan.id, period },
    });
    if (!session.url) throw new Error('Stripe returned no checkout URL');
    return NextResponse.json({ url: session.url }, { status: 200 });
  } catch (error) {
    console.error('Checkout session failed:', error instanceof Error ? error.message : error);
    return NextResponse.json({ error: 'We couldn’t start the payment. Please try again.' }, { status: 502 });
  }
}
