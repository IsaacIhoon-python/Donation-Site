# GraceBridge Giving *(Private Draft — Not Yet Published)*

A church and community stewardship donation portal built with **Next.js 16**, **React 19**, **TypeScript**, and **Stripe Checkout** (test mode).

> **Status:** Held back as a private repository with Vercel deployments paused until you are ready to launch. No real funds are charged.

## Features

- **Multi-Currency Support (`USD` & `NGN`)** — Realistic preset amounts, localized formatting, and server-validated fee gross-up math (`2.9% + $0.30` USD, `1.5% + ₦100` NGN estimate).
- **Fund Designation** — Tithes & General Ministry, Community Benevolence, Youth & Education, Local & Global Outreach, and Sanctuary & Facility Care.
- **One-Time & Monthly Giving** — Switches Stripe Checkout cleanly between `payment` and `subscription` modes.
- **Illustrative Impact Feedback** — Updates live as donors choose a fund and amount.
- **Server-Validated Checkout (`/api/checkout`)** — Validates fund ID, currency, frequency, email, and amount bounds strictly on the server before creating a Stripe session.
- **Signature-Verified Webhook (`/api/webhook`)** — Production-ready scaffold handling `checkout.session.completed`, `invoice.paid`, and `customer.subscription.deleted`.
- **Printable Verified Receipt (`/thank-you`)** — Retrieves non-sensitive gift confirmation details server-side via `/api/session`, with clean print CSS (`@media print`) and local preview fallback.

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
STRIPE_WEBHOOK_SECRET=whsec_...
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

## Verify Build

```bash
npx tsc --noEmit
npm run build
```
