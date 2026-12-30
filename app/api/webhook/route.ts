import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";

/**
 * Stripe webhook endpoint for recording completed gifts and recurring status
 * changes. Configure STRIPE_WEBHOOK_SECRET in your deployment environment
 * before enabling live webhook delivery.
 */
export async function POST(req: NextRequest) {
  const secretKey = process.env.STRIPE_SECRET_KEY?.trim();
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET?.trim();
  const signature = req.headers.get("stripe-signature");

  if (!secretKey || !webhookSecret || !signature) {
    return NextResponse.json(
      { error: "Webhook handler is not configured." },
      { status: 503 }
    );
  }

  const rawBody = await req.text();
  const stripe = new Stripe(secretKey);

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
  } catch {
    return NextResponse.json({ error: "Invalid webhook signature." }, { status: 400 });
  }

  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object as Stripe.Checkout.Session;
      console.info("Gift completed:", {
        id: session.id,
        fund: session.metadata?.fund_name,
        amountTotal: session.amount_total,
        currency: session.currency,
      });
      break;
    }
    case "invoice.paid": {
      const invoice = event.data.object as Stripe.Invoice;
      console.info("Recurring gift paid:", {
        id: invoice.id,
        amountPaid: invoice.amount_paid,
        currency: invoice.currency,
      });
      break;
    }
    case "customer.subscription.deleted": {
      const subscription = event.data.object as Stripe.Subscription;
      console.info("Recurring gift cancelled:", { id: subscription.id });
      break;
    }
    default:
      break;
  }

  return NextResponse.json({ received: true });
}
