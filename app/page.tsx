import Image from "next/image";
import Link from "next/link";
import { HeartHandshake, ShieldCheck, BookOpen, Globe2 } from "lucide-react";
import GivingForm from "@/components/GivingForm";
import { GIVING_FUNDS } from "@/lib/funds";

const faqs = [
  {
    q: "Is this a live donation processor?",
    a: "No. GraceBridge Giving is a portfolio demonstration built by Ihoon Isaac using Stripe Checkout in test mode. No real payments are collected.",
  },
  {
    q: "Can I pause or change a monthly recurring gift?",
    a: "Yes. In a production deployment, donors receive a Stripe Customer Portal link to adjust amounts, update payment methods, or cancel anytime.",
  },
  {
    q: "How are designated funds handled?",
    a: "Every gift records the selected fund name in Stripe session metadata so church finance teams can reconcile General Ministry, Benevolence, Youth, Outreach, and Sanctuary giving cleanly.",
  },
  {
    q: "Why does the form include an optional fee-coverage box?",
    a: "The toggle calculates the exact gross-up amount for standard processing fees (2.9% + $0.30 USD) so the net amount received matches the donor's intended gift.",
  },
];

export default function HomePage() {
  return (
    <div className="site-wrap">
      {/* Notice Bar */}
      <div className="demo-banner" role="note">
        Portfolio Demo · Religious &amp; Community Giving powered by{" "}
        <strong>Stripe Test Mode</strong> — no real charges are made.
      </div>

      {/* Header */}
      <header className="site-header">
        <div className="shell header-inner">
          <Link href="/" className="brand">
            <span className="brand-cross" aria-hidden="true">+</span>
            <span>GraceBridge Giving</span>
          </Link>

          <nav className="site-nav" aria-label="Primary navigation">
            <a href="#give">Give</a>
            <a href="#impact">Impact</a>
            <a href="#stewardship">Stewardship</a>
            <a href="#faq">FAQ</a>
            <a href="#give" className="nav-cta">
              Give Now
            </a>
          </nav>
        </div>
      </header>

      <main>
        {/* Hero + Embedded Giving Form */}
        <section id="give" className="hero-section">
          <div className="hero-backdrop" aria-hidden="true">
            <Image
              src="/images/sanctuary-hero.webp"
              alt="Sunlit modern sanctuary interior"
              fill
              priority
              sizes="100vw"
              className="hero-bg-img"
            />
            <div className="hero-overlay" />
          </div>

          <div className="shell hero-grid">
            <div className="hero-copy">
              <p className="hero-eyebrow">Community Stewardship · Generosity</p>
              <h1>
                Giving with clarity,{" "}
                <em>purpose, and care.</em>
              </h1>
              <p className="hero-lead">
                Every tithe and offering strengthens worship gatherings, feeds
                families through local benevolence, mentors the next generation,
                and sustains a welcoming sanctuary for the neighborhood.
              </p>

              <div className="hero-pillars">
                <div>
                  <HeartHandshake size={18} />
                  <span>Direct Benevolence</span>
                </div>
                <div>
                  <BookOpen size={18} />
                  <span>Youth &amp; Mentorship</span>
                </div>
                <div>
                  <Globe2 size={18} />
                  <span>Community Outreach</span>
                </div>
                <div>
                  <ShieldCheck size={18} />
                  <span>Transparent Records</span>
                </div>
              </div>
            </div>

            <div className="hero-form-wrap">
              <GivingForm />
            </div>
          </div>
        </section>

        {/* Impact Stories */}
        <section id="impact" className="section shell">
          <div className="section-head">
            <p className="kicker">How Generosity Serves</p>
            <h2>Every gift meets a real need in our community.</h2>
            <p className="section-desc">
              Sample ministry initiatives illustrating how designated funds are
              put to work throughout the year.
            </p>
          </div>

          <div className="impact-grid">
            <article className="impact-card">
              <div className="impact-media">
                <Image
                  src="/images/community-outreach.webp"
                  alt="Prepared wooden crates of fresh produce and care boxes for community benevolence"
                  width={1152}
                  height={864}
                  sizes="(max-width: 820px) 100vw, 50vw"
                />
              </div>
              <div className="impact-body">
                <span className="impact-tag">Community Benevolence</span>
                <h3>Weekly Pantry &amp; Family Care</h3>
                <p>
                  Fresh produce crates, staple groceries, and discreet emergency
                  assistance prepared weekly for families navigating hard
                  seasons—funded directly through the Benevolence designation.
                </p>
              </div>
            </article>

            <article className="impact-card">
              <div className="impact-media">
                <Image
                  src="/images/youth-fellowship.webp"
                  alt="Sunlit community mentorship room with acoustic guitar, books, and study table"
                  width={1152}
                  height={864}
                  sizes="(max-width: 820px) 100vw, 50vw"
                />
              </div>
              <div className="impact-body">
                <span className="impact-tag">Youth &amp; Education</span>
                <h3>Mentorship, Study &amp; Music</h3>
                <p>
                  Safe after-school study tables, school-supply kits, acoustic
                  worship workshops, and small-group mentorship equipping young
                  people with confidence and practical skills.
                </p>
              </div>
            </article>
          </div>
        </section>

        {/* Stewardship Allocation */}
        <section id="stewardship" className="section section-alt">
          <div className="shell">
            <div className="section-head">
              <p className="kicker">Stewardship Transparency</p>
              <h2>Illustrative Annual Allocation</h2>
              <p className="section-desc">
                Example breakdown showing how an annual church budget stewards
                designated contributions responsibly across five ministry funds.
              </p>
            </div>

            <div className="fund-table">
              {GIVING_FUNDS.map((fund) => (
                <div key={fund.id} className="fund-row">
                  <div className="fund-meta">
                    <h3>{fund.name}</h3>
                    <p>{fund.description}</p>
                  </div>
                  <div className="fund-share">
                    <span className="share-value">{fund.allocationShare}</span>
                    <div className="share-track" aria-hidden="true">
                      <span
                        className="share-fill"
                        style={{ width: fund.allocationShare }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="section shell">
          <div className="faq-layout">
            <div>
              <p className="kicker">Questions &amp; Clarity</p>
              <h2>Common Giving Questions</h2>
              <p className="section-desc">
                Straightforward answers about fund designations, recurring
                giving, and this Stripe test-mode portfolio demonstration.
              </p>
            </div>

            <div className="faq-list">
              {faqs.map((item) => (
                <details key={item.q} className="faq-item">
                  <summary>{item.q}</summary>
                  <p>{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="shell footer-inner">
          <div>
            <p className="footer-brand">GraceBridge Giving</p>
            <p className="footer-note">
              Non-profit &amp; church giving portfolio demo by Ihoon Isaac. Built
              with Next.js 16, TypeScript &amp; Stripe Checkout (test mode).
            </p>
          </div>
          <div className="footer-links">
            <a
              href="https://isaacihoon-python.github.io/Tech_Portfolio/"
              target="_blank"
              rel="noopener noreferrer"
            >
              Tech Portfolio ↗
            </a>
            <a
              href="https://isaac-executive-portfolio.vercel.app"
              target="_blank"
              rel="noopener noreferrer"
            >
              Executive VA ↗
            </a>
            <a
              href="https://github.com/IsaacIhoon-python/Donation-Site"
              target="_blank"
              rel="noopener noreferrer"
            >
              Source Code ↗
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
