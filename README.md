# GraceBridge Giving

A church and community stewardship donation portal built with **Next.js 16**, **React 19**, **TypeScript**, and **Stripe Checkout** (test mode).

> **Portfolio Demo Notice:** GraceBridge Giving is a demonstration project showcasing a calm, transparent online giving workflow using Stripe test mode. No real funds are charged.

## Features

- **Fund Designation** — Tithes & General Ministry, Community Benevolence, Youth & Education, Local & Global Outreach, and Sanctuary & Facility Care.
- **One-Time & Monthly Giving** — Switches Stripe Checkout cleanly between `payment` and `subscription` modes.
- **Fee Coverage Gross-Up** — Optional toggle calculates standard processing fees (`2.9% + $0.30 USD`) so the net gift received equals the donor's selected amount.
- **Server-Validated Checkout (`/api/checkout`)** — Validates fund ID, frequency, email, and `$1–$50,000` amount bounds strictly on the server before creating a Stripe session.
- **Verified Receipt Page (`/thank-you`)** — Retrieves non-sensitive gift confirmation details server-side via `/api/session` (and includes a clean preview fallback when no `STRIPE_SECRET_KEY` is configured locally).
- **Editorial Warm Design** — Responsive sunlit alabaster, sanctuary green, and brass theme using `Newsreader` + `DM Sans` and optimized WebP imagery.

## Local Setup

```bash
npm install
cp .env.example .env.local
# Add your Stripe test-mode keys to .env.local (optional for UI preview)
npm run dev
```

Open `http://localhost:3000`.

## Environment Variables

```env
STRIPE_SECRET_KEY=sk_test_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
NEXT_PUBLIC_SITE_URL=https://your-deployment.vercel.app
```

## Build

```bash
npx tsc --noEmit
npm run build
```
