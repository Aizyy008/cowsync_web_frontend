import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';

const stripe = new Stripe(`${process.env.STRIPE_SECRET_KEY}`, {
  apiVersion: '2024-11-20.acacia',
});

export async function POST (req: NextRequest, res: NextResponse) {
    console.log(req.body)
  // if (req.method === 'POST') {
    try { 
      const { priceId } = await req.json(); // Use .json() method

      const pricingMap: Record<string, number> = {
        Basic: 0,
        Standard: 2000,
        Business: 5000,
      };

      const unitAmount = pricingMap[priceId];

      if (unitAmount === undefined) {
        return new NextResponse(
          JSON.stringify({ error: 'Invalid priceId' }),
          { status: 400}
        )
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
        success_url: `${"https://cowsync-web-v1.vercel.app"}/Signup`,
        cancel_url: `${"https://cowsync-web-v1.vercel.app"}/`,
        metadata: { priceId },
      });
      return new NextResponse(
        JSON.stringify({  id: session.id }),
        { status: 200}
      )
    } catch (error) {
      console.error('Error creating checkout session:', error);
      return new NextResponse(
        JSON.stringify({ message :"Internal server"}),
        { status: 500}
      )
    }
  // } else {
  //   res.status(405).send('Method Not Allowed');
  // }
}