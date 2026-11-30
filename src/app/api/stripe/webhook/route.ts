import type Stripe from "stripe";
import { expireCheckout, finaliseCheckout } from "@/lib/bookings";
import { stripe } from "@/lib/stripe";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) return new Response("Webhook secret not configured", { status: 500 });

  const body = await req.text();
  let event: Stripe.Event;
  try {
    event = stripe().webhooks.constructEvent(body, req.headers.get("stripe-signature") ?? "", secret);
  } catch (e) {
    return new Response(`Invalid signature: ${(e as Error).message}`, { status: 400 });
  }

  switch (event.type) {
    case "checkout.session.completed":
      await finaliseCheckout(event.data.object.id);
      break;
    case "checkout.session.expired":
      await expireCheckout(event.data.object.id);
      break;
  }
  return Response.json({ received: true });
}
