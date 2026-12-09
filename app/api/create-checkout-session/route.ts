import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';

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
  try {
    const stripe = getStripe();
    if (!stripe) {
      console.error('STRIPE_SECRET_KEY is not configured');
      return NextResponse.json({ error: 'Payment service not configured' }, { status: 500 });
    }

    const body = await request.json();
    const { priceId } = body;

    const pricingMap: Record<string, number> = {
      Basic: 0,
      Standard: 2000,
      Business: 5000,
    };

    const unitAmount = pricingMap[priceId];

    if (unitAmount === undefined) {
      return NextResponse.json({ error: 'Invalid priceId' }, { status: 400 });
    }

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'pkr',
            product_data: { name: `Subscription Plan - ${priceId}`},
            unit_amount: unitAmount * 1000,
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `https://cowsync-web-v1.vercel.app/Signup`,
      cancel_url: `https://cowsync-web-v1.vercel.app/`,
      metadata: { priceId },
    });

    return NextResponse.json({ id: session.id }, { status: 200 });
  } catch (error) {
    console.error('Error creating checkout session:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}