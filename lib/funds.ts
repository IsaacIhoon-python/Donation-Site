export type FundId =
  | "tithes-general"
  | "community-benevolence"
  | "youth-education"
  | "missions-outreach"
  | "sanctuary-building";

export type CurrencyCode = "USD" | "NGN";

export interface GivingFund {
  id: FundId;
  name: string;
  shortName: string;
  description: string;
  allocationShare: string;
}

export const GIVING_FUNDS: GivingFund[] = [
  {
    id: "tithes-general",
    name: "Tithes & General Ministry",
    shortName: "General Ministry",
    description: "Supports weekly worship gatherings, pastoral care, and day-to-day congregation operations.",
    allocationShare: "42%",
  },
  {
    id: "community-benevolence",
    name: "Community Benevolence",
    shortName: "Benevolence",
    description: "Provides groceries, emergency rent assistance, and family care parcels for neighbors in need.",
    allocationShare: "24%",
  },
  {
    id: "youth-education",
    name: "Youth & Education Fund",
    shortName: "Youth & Education",
    description: "Funds after-school mentorship, study supplies, music training, and scholarship grants.",
    allocationShare: "14%",
  },
  {
    id: "missions-outreach",
    name: "Local & Global Outreach",
    shortName: "Outreach",
    description: "Partners with community shelters, rural clinics, and regional humanitarian relief efforts.",
    allocationShare: "12%",
  },
  {
    id: "sanctuary-building",
    name: "Sanctuary & Facility Care",
    shortName: "Sanctuary Care",
    description: "Maintains accessible gathering rooms, audio-visual ministry, and energy-efficient upgrades.",
    allocationShare: "8%",
  },
];

export const CURRENCY_CONFIG: Record<
  CurrencyCode,
  {
    symbol: string;
    label: string;
    presets: readonly number[];
    defaultPreset: number;
    min: number;
    max: number;
    feeRate: number;
    feeFixedMinor: number;
    feeNote: string;
  }
> = {
  USD: {
    symbol: "$",
    label: "USD ($)",
    presets: [10, 25, 50, 100, 250],
    defaultPreset: 50,
    min: 1,
    max: 50000,
    feeRate: 0.029,
    feeFixedMinor: 30,
    feeNote: "2.9% + $0.30",
  },
  NGN: {
    symbol: "₦",
    label: "NGN (₦)",
    presets: [5000, 10000, 25000, 50000, 100000],
    defaultPreset: 25000,
    min: 500,
    max: 50000000,
    feeRate: 0.015,
    feeFixedMinor: 10000,
    feeNote: "1.5% + ₦100",
  },
};

export function getFundById(id: string): GivingFund | undefined {
  return GIVING_FUNDS.find((fund) => fund.id === id);
}

export function isValidCurrency(code: string): code is CurrencyCode {
  return code === "USD" || code === "NGN";
}

/**
 * Computes total charge in minor currency units (cents / kobo) when a donor
 * elects to cover processing fees via the gross-up formula.
 */
export function calculateTotalMinor(
  amountMajor: number,
  currency: CurrencyCode,
  coverFees: boolean
): number {
  const baseMinor = Math.round(amountMajor * 100);
  if (!coverFees) return baseMinor;
  const { feeRate, feeFixedMinor } = CURRENCY_CONFIG[currency];
  return Math.ceil((baseMinor + feeFixedMinor) / (1 - feeRate));
}

export function formatMoney(amountMinor: number, currency: CurrencyCode = "USD"): string {
  return new Intl.NumberFormat(currency === "NGN" ? "en-NG" : "en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: currency === "NGN" && amountMinor % 100 === 0 ? 0 : 2,
  }).format(amountMinor / 100);
}

/** Illustrative demo impact hint displayed beneath the selected amount. */
export function getImpactNote(amountMajor: number, currency: CurrencyCode, fundId: FundId): string {
  const usdEquivalent = currency === "NGN" ? amountMajor / 1500 : amountMajor;
  if (usdEquivalent < 1) return "";
  if (fundId === "community-benevolence") {
    const boxes = Math.max(1, Math.floor(usdEquivalent / 25));
    return `Illustrative impact: helps supply ~${boxes} family pantry ${boxes === 1 ? "box" : "boxes"}.`;
  }
  if (fundId === "youth-education") {
    const kits = Math.max(1, Math.floor(usdEquivalent / 15));
    return `Illustrative impact: helps equip ~${kits} student study ${kits === 1 ? "kit" : "kits"}.`;
  }
  if (fundId === "missions-outreach") {
    const meals = Math.max(2, Math.floor(usdEquivalent / 5));
    return `Illustrative impact: helps support ~${meals} community outreach meals.`;
  }
  return "Every gift is tracked by fund designation for clear stewardship reporting.";
}
