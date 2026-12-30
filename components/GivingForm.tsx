"use client";

import { useState } from "react";
import { ArrowRight, Check, Lock, ShieldCheck, Sparkles } from "lucide-react";
import {
  calculateTotalMinor,
  CURRENCY_CONFIG,
  formatMoney,
  getImpactNote,
  GIVING_FUNDS,
  type CurrencyCode,
  type FundId,
} from "@/lib/funds";

export default function GivingForm() {
  const [frequency, setFrequency] = useState<"one-time" | "monthly">("one-time");
  const [currency, setCurrency] = useState<CurrencyCode>("USD");
  const [fundId, setFundId] = useState<FundId>("tithes-general");
  const [selectedPreset, setSelectedPreset] = useState<number | null>(
    CURRENCY_CONFIG.USD.defaultPreset
  );
  const [customAmount, setCustomAmount] = useState("");
  const [coverFees, setCoverFees] = useState(false);
  const [donorName, setDonorName] = useState("");
  const [donorEmail, setDonorEmail] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const cfg = CURRENCY_CONFIG[currency];
  const amountMajor = selectedPreset ?? (Number(customAmount) || 0);
  const isValidAmount =
    Number.isFinite(amountMajor) && amountMajor >= cfg.min && amountMajor <= cfg.max;

  const baseMinor = isValidAmount ? Math.round(amountMajor * 100) : 0;
  const totalMinor = isValidAmount ? calculateTotalMinor(amountMajor, currency, coverFees) : 0;
  const feeMinor = Math.max(0, totalMinor - baseMinor);
  const activeFund = GIVING_FUNDS.find((f) => f.id === fundId) ?? GIVING_FUNDS[0];
  const impactNote = isValidAmount ? getImpactNote(amountMajor, currency, fundId) : "";

  const handleCurrencyChange = (nextCurrency: CurrencyCode) => {
    setCurrency(nextCurrency);
    setSelectedPreset(CURRENCY_CONFIG[nextCurrency].defaultPreset);
    setCustomAmount("");
    setError("");
  };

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
      setError(
        `Please enter a gift amount between ${cfg.symbol}${cfg.min.toLocaleString()} and ${cfg.symbol}${cfg.max.toLocaleString()}.`
      );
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
          currency,
          amount: amountMajor,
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
        <div className="giving-head-row">
          <div>
            <span className="giving-kicker">Online Giving</span>
            <h2>Make a Gift</h2>
          </div>
          <div className="currency-toggle" role="group" aria-label="Currency">
            {(["USD", "NGN"] as const).map((code) => (
              <button
                key={code}
                type="button"
                className={currency === code ? "active" : ""}
                aria-pressed={currency === code}
                onClick={() => handleCurrencyChange(code)}
              >
                {code}
              </button>
            ))}
          </div>
        </div>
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
        <label htmlFor="custom-amount">Gift Amount ({cfg.label})</label>
        <div className="amount-grid" role="group" aria-label="Preset gift amounts">
          {cfg.presets.map((amt) => (
            <button
              key={amt}
              type="button"
              className={`amount-btn${selectedPreset === amt ? " active" : ""}`}
              aria-pressed={selectedPreset === amt}
              onClick={() => handlePresetClick(amt)}
            >
              {cfg.symbol}
              {amt.toLocaleString()}
            </button>
          ))}
          <div className={`custom-amount-wrap${selectedPreset === null && customAmount ? " active" : ""}`}>
            <span aria-hidden="true">{cfg.symbol}</span>
            <input
              id="custom-amount"
              type="number"
              inputMode="decimal"
              min={cfg.min}
              max={cfg.max}
              step="1"
              placeholder="Other"
              value={customAmount}
              onChange={(e) => handleCustomChange(e.target.value)}
            />
          </div>
        </div>
        {impactNote && (
          <p className="impact-hint">
            <Sparkles size={13} aria-hidden="true" />
            <span>{impactNote}</span>
          </p>
        )}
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
          <strong>
            Add{" "}
            {isValidAmount
              ? formatMoney(calculateTotalMinor(amountMajor, currency, true) - baseMinor, currency)
              : formatMoney(0, currency)}
          </strong>{" "}
          to cover estimated fees ({cfg.feeNote}) so 100% reaches the ministry.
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
          {coverFees && feeMinor > 0 && (
            <span className="summary-note">
              Includes {formatMoney(feeMinor, currency)} fee coverage
            </span>
          )}
        </div>
        <strong className="summary-total">
          {isValidAmount ? formatMoney(totalMinor, currency) : formatMoney(0, currency)}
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
