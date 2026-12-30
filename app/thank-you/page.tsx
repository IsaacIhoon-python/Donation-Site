"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, CheckCircle2, Info, Printer } from "lucide-react";
import { formatMoney, getFundById, isValidCurrency, type CurrencyCode } from "@/lib/funds";

type ReceiptData = {
  status: string;
  amountTotal: number;
  currency: CurrencyCode;
  fundName: string;
  frequency: "one-time" | "monthly";
  donorName?: string;
  note?: string;
  testMode: boolean;
  isDemoPreview?: boolean;
};

function ThankYouContent() {
  const params = useSearchParams();
  const sessionId = params.get("session_id");
  const isDemo = params.get("demo") === "true";

  const [receipt, setReceipt] = useState<ReceiptData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isDemo) {
      const fund = getFundById(params.get("fund") || "");
      const amount = Number(params.get("amount")) || 0;
      const frequency = params.get("frequency") === "monthly" ? "monthly" : "one-time";
      const rawCur = (params.get("currency") || "USD").toUpperCase();
      const currency: CurrencyCode = isValidCurrency(rawCur) ? rawCur : "USD";
      setReceipt({
        status: "paid (preview)",
        amountTotal: Math.max(0, amount),
        currency,
        fundName: fund?.name || "Tithes & General Ministry",
        frequency,
        donorName: (params.get("name") || "").slice(0, 100),
        note: (params.get("note") || "").slice(0, 240),
        testMode: true,
        isDemoPreview: true,
      });
      setLoading(false);
      return;
    }

    if (!sessionId) {
      setError("No checkout session reference was found.");
      setLoading(false);
      return;
    }

    fetch(`/api/session?session_id=${encodeURIComponent(sessionId)}`)
      .then(async (res) => {
        const data = (await res.json()) as ReceiptData & { error?: string };
        if (!res.ok) throw new Error(data.error || "Unable to verify receipt.");
        setReceipt({
          ...data,
          currency: isValidCurrency(String(data.currency).toUpperCase())
            ? (String(data.currency).toUpperCase() as CurrencyCode)
            : "USD",
        });
      })
      .catch((err: Error) => {
        setError(err.message || "Unable to load receipt details.");
      })
      .finally(() => setLoading(false));
  }, [isDemo, params, sessionId]);

  return (
    <main className="receipt-page">
      <div className="receipt-card">
        <Link href="/" className="receipt-back no-print">
          <ArrowLeft size={16} /> Back to GraceBridge Giving
        </Link>

        {loading ? (
          <p className="receipt-loading">Confirming gift summary...</p>
        ) : error ? (
          <>
            <Info size={38} className="receipt-icon muted" />
            <h1>Gift Status Unavailable</h1>
            <p className="receipt-lead">{error}</p>
            <Link href="/#give" className="btn-submit receipt-cta no-print">
              Return to Giving Form
            </Link>
          </>
        ) : (
          receipt && (
            <>
              <CheckCircle2 size={44} className="receipt-icon" />
              <p className="giving-kicker">
                {receipt.testMode ? "Test-Mode Confirmation" : "Gift Confirmed"}
              </p>
              <h1>Thank you for your generosity.</h1>
              <p className="receipt-lead">
                {receipt.donorName ? `Dear ${receipt.donorName}, y` : "Y"}our{" "}
                {receipt.frequency === "monthly" ? "monthly " : ""}contribution to{" "}
                <strong>{receipt.fundName}</strong> has been recorded.
              </p>

              <dl className="receipt-details">
                <div>
                  <dt>Amount</dt>
                  <dd>
                    {formatMoney(receipt.amountTotal, receipt.currency)} {receipt.currency}
                  </dd>
                </div>
                <div>
                  <dt>Frequency</dt>
                  <dd>{receipt.frequency === "monthly" ? "Monthly Recurring" : "One-Time Gift"}</dd>
                </div>
                <div>
                  <dt>Designated Fund</dt>
                  <dd>{receipt.fundName}</dd>
                </div>
                <div>
                  <dt>Status</dt>
                  <dd className="status-pill">{receipt.status}</dd>
                </div>
                {receipt.note && (
                  <div className="full-row">
                    <dt>Dedication / Prayer Note</dt>
                    <dd>{receipt.note}</dd>
                  </div>
                )}
              </dl>

              {receipt.isDemoPreview && (
                <p className="receipt-note">
                  Preview mode: no Stripe secret key was configured in this local
                  environment, so this summary is a simulated confirmation.
                </p>
              )}

              <div className="receipt-actions no-print">
                <button
                  type="button"
                  className="btn-outline"
                  onClick={() => window.print()}
                >
                  <Printer size={16} /> Print Receipt
                </button>
                <Link href="/" className="btn-submit receipt-cta">
                  Return Home
                </Link>
              </div>
            </>
          )
        )}
      </div>
    </main>
  );
}

export default function ThankYouPage() {
  return (
    <Suspense
      fallback={
        <main className="receipt-page">
          <div className="receipt-card">
            <p className="receipt-loading">Loading confirmation...</p>
          </div>
        </main>
      }
    >
      <ThankYouContent />
    </Suspense>
  );
}
