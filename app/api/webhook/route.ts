import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';

// Webhooks need the Node.js runtime and must never be statically cached.
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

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

export async function POST(request: NextRequest) {
  const stripe = getStripe();
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!stripe || !webhookSecret) {
    console.error('Stripe webhook is not configured (STRIPE_SECRET_KEY / STRIPE_WEBHOOK_SECRET)');
    return NextResponse.json({ error: 'Not available' }, { status: 503 });
  }

  const sig = request.headers.get('stripe-signature');
  if (!sig) {
    return NextResponse.json({ error: 'Invalid webhook' }, { status: 400 });
  }

  try {
    // Raw body is required for signature verification
    const rawBody = await request.text();

    const event = stripe.webhooks.constructEvent(rawBody, sig, webhookSecret);

    // Payment records are not stored yet: binding a payment to a user needs the
    // backend (follow-up). Events are acknowledged so Stripe stops retrying.
    if (event.type === 'checkout.session.completed') {
      const session = event.data.object as Stripe.Checkout.Session;
      console.error(`checkout.session.completed ${session.id} (not yet recorded)`);
    }

    // Acknowledge receipt of the event
    return NextResponse.json({ received: true }, { status: 200 });
  } catch (err: unknown) {
    console.error('Webhook rejected:', err instanceof Error ? err.message : err);
    return NextResponse.json({ error: 'Invalid webhook' }, { status: 400 });
  }
}
