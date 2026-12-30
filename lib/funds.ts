export type FundId =
  | "tithes-general"
  | "community-benevolence"
  | "youth-education"
  | "missions-outreach"
  | "sanctuary-building";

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

export const PRESET_AMOUNTS = [10, 25, 50, 100, 250] as const;

export const MIN_GIFT_USD = 1;
export const MAX_GIFT_USD = 50000;

export function getFundById(id: string): GivingFund | undefined {
  return GIVING_FUNDS.find((fund) => fund.id === id);
}

/**
 * Computes total charge in cents when a donor elects to cover standard Stripe
 * processing fees (2.9% + $0.30 USD). Uses the gross-up formula so the net
 * gift received by the congregation equals the chosen amount.
 */
export function calculateTotalCents(amountDollars: number, coverFees: boolean): number {
  const baseCents = Math.round(amountDollars * 100);
  if (!coverFees) return baseCents;
  return Math.ceil((baseCents + 30) / (1 - 0.029));
}

export function formatUsd(cents: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(cents / 100);
}
