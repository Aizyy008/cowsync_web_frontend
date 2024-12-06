import { NextApiRequest, NextApiResponse } from 'next';
import Stripe from 'stripe';

const stripe = new Stripe("***REMOVED***",{
  apiVersion: "2024-11-20.acacia",
});

export const config = {
  api: {
    bodyParser: false, // Keep bodyParser as false to manually handle the raw body
  },
};

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Log the request headers
  console.log('Request Headers:', req.headers);

  const sig = req.headers['stripe-signature'] as string;
  let event: Stripe.Event;

  try {
    // Read raw body from req
    const rawBody = await new Promise((resolve, reject) => {
      let data = '';
      req.on('data', (chunk) => {
        data += chunk;
      });
      req.on('end', () => {
        resolve(data);
      });
      req.on('error', (err) => {
        reject(err);
      });
    });

    console.log('Raw Body:', rawBody);  // Log raw body for debugging

    // Now use the raw body to verify the Stripe event
    event = stripe.webhooks.constructEvent(rawBody as string | Buffer, sig, "***REMOVED***");

    switch (event.type) {
      case 'checkout.session.completed':
        const session = event.data.object as Stripe.Checkout.Session;
        console.log(`Payment successful for session: ${session.id}`);
        // Perform your business logic (e.g., updating DB, sending email, etc.)
        break;

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    res.json({ received: true });
  } catch (err: any) {
    console.error(`Webhook Error: ${err.message}`);
    res.status(400).send(`Webhook Error: ${err.message}`);
  }
}
