"use client";

import { useState } from "react";
import { ArrowRight, Check, Lock, ShieldCheck } from "lucide-react";
import {
  calculateTotalCents,
  formatUsd,
  GIVING_FUNDS,
  MAX_GIFT_USD,
  MIN_GIFT_USD,
  PRESET_AMOUNTS,
  type FundId,
} from "@/lib/funds";

export default function GivingForm() {
  const [frequency, setFrequency] = useState<"one-time" | "monthly">("one-time");
  const [fundId, setFundId] = useState<FundId>("tithes-general");
  const [selectedPreset, setSelectedPreset] = useState<number | null>(50);
  const [customAmount, setCustomAmount] = useState("");
  const [coverFees, setCoverFees] = useState(false);
  const [donorName, setDonorName] = useState("");
  const [donorEmail, setDonorEmail] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const amountDollars = selectedPreset ?? (Number(customAmount) || 0);
  const isValidAmount =
    Number.isFinite(amountDollars) &&
    amountDollars >= MIN_GIFT_USD &&
    amountDollars <= MAX_GIFT_USD;

  const baseCents = isValidAmount ? Math.round(amountDollars * 100) : 0;
  const totalCents = isValidAmount ? calculateTotalCents(amountDollars, coverFees) : 0;
  const feeCents = Math.max(0, totalCents - baseCents);
  const activeFund = GIVING_FUNDS.find((f) => f.id === fundId) ?? GIVING_FUNDS[0];

  const handlePresetClick = (amt: number) => {
    setSelectedPreset(amt);
    setCustomAmount("");
    setError("");
  };

  const handleCustomChange = (value: string) => {
    setCustomAmount(value);
    setSelectedPreset(null);
    setError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!isValidAmount) {
      setError(`Please enter a gift amount between $${MIN_GIFT_USD} and $${MAX_GIFT_USD.toLocaleString()}.`);
      return;
    }

    if (donorEmail.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(donorEmail.trim())) {
      setError("Please enter a valid email address for your receipt.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fundId,
          frequency,
          amount: amountDollars,
          coverFees,
          donorName: donorName.trim(),
          donorEmail: donorEmail.trim(),
          note: note.trim(),
        }),
      });

      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        setError(data.error || "Unable to initiate checkout. Please try again.");
        setSubmitting(false);
        return;
      }

      window.location.href = data.url;
    } catch {
      setError("Network error while starting checkout. Please try again.");
      setSubmitting(false);
    }
  };

  return (
    <form className="giving-card" onSubmit={handleSubmit} noValidate>
      <div className="giving-card-head">
        <span className="giving-kicker">Online Giving</span>
        <h2>Make a Gift</h2>
        <p className="giving-sub">
          Stripe Test Mode demo — no real cards are charged.
        </p>
      </div>

      {/* Frequency toggle */}
      <div className="segmented" role="group" aria-label="Gift frequency">
        <button
          type="button"
          className={frequency === "one-time" ? "active" : ""}
          aria-pressed={frequency === "one-time"}
          onClick={() => setFrequency("one-time")}
        >
          Give Once
        </button>
        <button
          type="button"
          className={frequency === "monthly" ? "active" : ""}
          aria-pressed={frequency === "monthly"}
          onClick={() => setFrequency("monthly")}
        >
          Give Monthly
        </button>
      </div>

      {/* Fund selector */}
      <div className="field">
        <label htmlFor="giving-fund">Designate Fund</label>
        <select
          id="giving-fund"
          value={fundId}
          onChange={(e) => setFundId(e.target.value as FundId)}
        >
          {GIVING_FUNDS.map((fund) => (
            <option key={fund.id} value={fund.id}>
              {fund.name}
            </option>
          ))}
        </select>
        <p className="field-hint">{activeFund.description}</p>
      </div>

      {/* Amount presets */}
      <div className="field">
        <label htmlFor="custom-amount">Gift Amount (USD)</label>
        <div className="amount-grid" role="group" aria-label="Preset gift amounts">
          {PRESET_AMOUNTS.map((amt) => (
            <button
              key={amt}
              type="button"
              className={`amount-btn${selectedPreset === amt ? " active" : ""}`}
              aria-pressed={selectedPreset === amt}
              onClick={() => handlePresetClick(amt)}
            >
              ${amt}
            </button>
          ))}
          <div className={`custom-amount-wrap${selectedPreset === null && customAmount ? " active" : ""}`}>
            <span aria-hidden="true">$</span>
            <input
              id="custom-amount"
              type="number"
              inputMode="decimal"
              min={MIN_GIFT_USD}
              max={MAX_GIFT_USD}
              step="1"
              placeholder="Other"
              value={customAmount}
              onChange={(e) => handleCustomChange(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Fee coverage */}
      <label className="fee-toggle" htmlFor="cover-fees">
        <input
          id="cover-fees"
          type="checkbox"
          checked={coverFees}
          onChange={(e) => setCoverFees(e.target.checked)}
        />
        <span className="fee-box" aria-hidden="true">
          {coverFees && <Check size={13} strokeWidth={3} />}
        </span>
        <span className="fee-copy">
          <strong>Add {isValidAmount ? formatUsd(calculateTotalCents(amountDollars, true) - baseCents) : "$0.00"}</strong>{" "}
          to cover processing fees so 100% reaches the ministry.
        </span>
      </label>

      {/* Optional donor details */}
      <div className="donor-grid">
        <div className="field">
          <label htmlFor="donor-name">Name (optional)</label>
          <input
            id="donor-name"
            type="text"
            placeholder="Grace Okafor"
            maxLength={100}
            value={donorName}
            onChange={(e) => setDonorName(e.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="donor-email">Email for receipt (optional)</label>
          <input
            id="donor-email"
            type="email"
            placeholder="you@example.com"
            maxLength={120}
            value={donorEmail}
            onChange={(e) => setDonorEmail(e.target.value)}
          />
        </div>
      </div>

      <div className="field">
        <label htmlFor="donor-note">Prayer or Dedication Note (optional)</label>
        <input
          id="donor-note"
          type="text"
          placeholder="In thanksgiving for..."
          maxLength={240}
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
      </div>

      {/* Summary & Submit */}
      <div className="summary-bar">
        <div>
          <span className="summary-label">
            {frequency === "monthly" ? "Monthly Total" : "Total Gift"}
          </span>
          {coverFees && feeCents > 0 && (
            <span className="summary-note">
              Includes {formatUsd(feeCents)} fee coverage
            </span>
          )}
        </div>
        <strong className="summary-total">
          {isValidAmount ? formatUsd(totalCents) : "$0.00"}
        </strong>
      </div>

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      <button type="submit" className="btn-submit" disabled={submitting}>
        {submitting ? (
          "Preparing secure checkout..."
        ) : (
          <>
            Continue to Stripe Checkout
            <ArrowRight size={17} />
          </>
        )}
      </button>

      <div className="trust-row">
        <span>
          <Lock size={13} /> Encrypted via Stripe
        </span>
        <span>
          <ShieldCheck size={13} /> Test-mode portfolio demo
        </span>
      </div>
    </form>
  );
}
