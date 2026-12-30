import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import {
  calculateTotalMinor,
  CURRENCY_CONFIG,
  getFundById,
  isValidCurrency,
  type CurrencyCode,
} from "@/lib/funds";

type CheckoutBody = {
  fundId?: string;
  frequency?: "one-time" | "monthly";
  currency?: string;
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

  const rawCurrency = String(body.currency || "USD").toUpperCase();
  if (!isValidCurrency(rawCurrency)) {
    return NextResponse.json({ error: "Unsupported currency selected." }, { status: 400 });
  }
  const currency: CurrencyCode = rawCurrency;
  const config = CURRENCY_CONFIG[currency];

  const frequency = body.frequency === "monthly" ? "monthly" : "one-time";
  const amount = Number(body.amount);
  if (!Number.isFinite(amount) || amount < config.min || amount > config.max) {
    return NextResponse.json(
      {
        error: `Gift amount must be between ${config.symbol}${config.min.toLocaleString()} and ${config.symbol}${config.max.toLocaleString()}.`,
      },
      { status: 400 }
    );
  }

  const coverFees = Boolean(body.coverFees);
  const totalMinor = calculateTotalMinor(amount, currency, coverFees);
  const donorName = String(body.donorName || "").trim().slice(0, 100);
  const donorEmail = String(body.donorEmail || "").trim().slice(0, 120);
  const note = String(body.note || "").trim().slice(0, 240);

  if (donorEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(donorEmail)) {
    return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  }

  const origin = resolveOrigin(req);
  const secretKey = process.env.STRIPE_SECRET_KEY?.trim();

  if (!secretKey) {
    const params = new URLSearchParams({
      demo: "true",
      fund: fund.id,
      frequency,
      currency,
      amount: String(totalMinor),
      ...(donorName ? { name: donorName } : {}),
      ...(note ? { note } : {}),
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
      currency,
      base_amount_minor: String(Math.round(amount * 100)),
      cover_fees: coverFees ? "yes" : "no",
      demo_mode: secretKey.startsWith("sk_test_") ? "true" : "false",
    };
    if (donorName) metadata.donor_name = donorName;
    if (note) metadata.dedication_note = note;

    const session = await stripe.checkout.sessions.create({
      mode: frequency === "monthly" ? "subscription" : "payment",
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: currency.toLowerCase(),
            unit_amount: totalMinor,
            product_data: {
              name: `${fund.name} (${frequency === "monthly" ? "Monthly" : "One-Time"} Gift)`,
              description: note || fund.description,
            },
            ...(frequency === "monthly" ? { recurring: { interval: "month" } } : {}),
          },
        },
      ],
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
