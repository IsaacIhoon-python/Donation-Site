import type { Metadata, Viewport } from "next";
import { DM_Sans, Newsreader } from "next/font/google";
import "./globals.css";

const newsreader = Newsreader({
  subsets: ["latin"],
  variable: "--font-serif",
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://v0-donation-site-dun.vercel.app"
).replace(/\/$/, "");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "GraceBridge Giving — Church & Community Stewardship",
    template: "%s | GraceBridge Giving",
  },
  description:
    "Give securely to support local worship, community benevolence, youth mentorship, and outreach. Portfolio demo powered by Next.js and Stripe Checkout (test mode).",
  openGraph: {
    title: "GraceBridge Giving — Church & Community Stewardship",
    description:
      "A calm, transparent online giving experience supporting congregation ministry and neighborhood outreach.",
    type: "website",
    images: ["/images/sanctuary-hero.webp"],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#1b3b34",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${newsreader.variable} ${dmSans.variable}`}>
      <body>{children}</body>
    </html>
  );
}
