import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import {
  calculateTotalCents,
  getFundById,
  MAX_GIFT_USD,
  MIN_GIFT_USD,
} from "@/lib/funds";

type CheckoutBody = {
  fundId?: string;
  frequency?: "one-time" | "monthly";
  amount?: number;
  coverFees?: boolean;
  donorName?: string;
  donorEmail?: string;
  note?: string;
};

function resolveOrigin(req: NextRequest): string {
  const envUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (envUrl) return envUrl.replace(/\/$/, "");
  const proto = req.headers.get("x-forwarded-proto") || "https";
  const host = req.headers.get("x-forwarded-host") || req.headers.get("host");
  if (host) return `${proto}://${host}`;
  return "http://localhost:3000";
}

export async function POST(req: NextRequest) {
  let body: CheckoutBody;
  try {
    body = (await req.json()) as CheckoutBody;
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const fund = getFundById(String(body.fundId || ""));
  if (!fund) {
    return NextResponse.json({ error: "Please select a valid giving fund." }, { status: 400 });
  }

  const frequency = body.frequency === "monthly" ? "monthly" : "one-time";
  const amount = Number(body.amount);
  if (!Number.isFinite(amount) || amount < MIN_GIFT_USD || amount > MAX_GIFT_USD) {
    return NextResponse.json(
      { error: `Gift amount must be between $${MIN_GIFT_USD} and $${MAX_GIFT_USD.toLocaleString()}.` },
      { status: 400 }
    );
  }

  const coverFees = Boolean(body.coverFees);
  const totalCents = calculateTotalCents(amount, coverFees);
  const donorName = String(body.donorName || "").trim().slice(0, 100);
  const donorEmail = String(body.donorEmail || "").trim().slice(0, 120);
  const note = String(body.note || "").trim().slice(0, 240);

  if (donorEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(donorEmail)) {
    return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  }

  const origin = resolveOrigin(req);
  const secretKey = process.env.STRIPE_SECRET_KEY?.trim();

  // Safe local preview fallback when STRIPE_SECRET_KEY is not configured
  if (!secretKey) {
    const params = new URLSearchParams({
      demo: "true",
      fund: fund.id,
      frequency,
      amount: String(totalCents),
    });
    return NextResponse.json({
      url: `${origin}/thank-you?${params.toString()}`,
      demo: true,
    });
  }

  try {
    const stripe = new Stripe(secretKey);

    const metadata: Record<string, string> = {
      fund_id: fund.id,
      fund_name: fund.name,
      frequency,
      base_amount_cents: String(Math.round(amount * 100)),
      cover_fees: coverFees ? "yes" : "no",
      demo_mode: secretKey.startsWith("sk_test_") ? "true" : "false",
    };
    if (donorName) metadata.donor_name = donorName;
    if (note) metadata.dedication_note = note;

    const lineItem: Stripe.Checkout.SessionCreateParams.LineItem = {
      quantity: 1,
      price_data: {
        currency: "usd",
        unit_amount: totalCents,
        product_data: {
          name: `${fund.name} (${frequency === "monthly" ? "Monthly" : "One-Time"} Gift)`,
          description: note || fund.description,
        },
        ...(frequency === "monthly" ? { recurring: { interval: "month" } } : {}),
      },
    };

    const session = await stripe.checkout.sessions.create({
      mode: frequency === "monthly" ? "subscription" : "payment",
      line_items: [lineItem],
      ...(donorEmail ? { customer_email: donorEmail } : {}),
      metadata,
      success_url: `${origin}/thank-you?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/#give`,
      submit_type: frequency === "one-time" ? "donate" : undefined,
    });

    if (!session.url) {
      return NextResponse.json(
        { error: "Unable to create Stripe Checkout session." },
        { status: 500 }
      );
    }

    return NextResponse.json({ url: session.url, demo: false });
  } catch (err) {
    console.error("Stripe checkout error:", err);
    return NextResponse.json(
      { error: "Unable to start checkout right now. Please try again shortly." },
      { status: 500 }
    );
  }
}
