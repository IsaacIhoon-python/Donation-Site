import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";

export async function GET(req: NextRequest) {
  const sessionId = req.nextUrl.searchParams.get("session_id")?.trim();
  if (!sessionId || !/^cs_(test|live)_[A-Za-z0-9]+$/.test(sessionId)) {
    return NextResponse.json({ error: "Invalid session ID." }, { status: 400 });
  }

  const secretKey = process.env.STRIPE_SECRET_KEY?.trim();
  if (!secretKey) {
    return NextResponse.json({ error: "Stripe is not configured." }, { status: 503 });
  }

  try {
    const stripe = new Stripe(secretKey);
    const session = await stripe.checkout.sessions.retrieve(sessionId);

    return NextResponse.json({
      status: session.payment_status,
      amountTotal: session.amount_total ?? 0,
      currency: (session.currency || "usd").toUpperCase(),
      fundName: session.metadata?.fund_name || "General Ministry",
      frequency: session.metadata?.frequency === "monthly" ? "monthly" : "one-time",
      donorName: session.metadata?.donor_name || session.customer_details?.name || "",
      note: session.metadata?.dedication_note || "",
      testMode: !session.livemode,
    });
  } catch {
    return NextResponse.json({ error: "Receipt not found." }, { status: 404 });
  }
}
