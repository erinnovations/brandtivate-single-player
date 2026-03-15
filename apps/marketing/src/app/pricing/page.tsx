import { Badge } from "@brandtivate/ui/components/badge";
import { Button } from "@brandtivate/ui/components/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@brandtivate/ui/components/card";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Simple credit-based pricing for Brandtivate. Buy credits, activate games, and only pay for what you use.",
};

const creditPacks = [
  {
    name: "Starter",
    credits: 100,
    price: 29,
    perCredit: "0.29",
    highlight: false,
    description: "Perfect for trying out a single event",
  },
  {
    name: "Growth",
    credits: 500,
    price: 99,
    perCredit: "0.20",
    highlight: true,
    description: "Best value for regular events",
  },
  {
    name: "Scale",
    credits: 1000,
    price: 179,
    perCredit: "0.18",
    highlight: false,
    description: "For teams running multiple campaigns",
  },
];

const faqItems = [
  {
    q: "What are credits used for?",
    a: "Credits are used to activate games. Each activation includes a base fee and a set number of plays. If you exceed the included plays, you can enable overage billing at a small per-play cost.",
  },
  {
    q: "How long does an activation last?",
    a: "Each activation lasts 24 hours from the moment you activate. You can enable auto-renewal to keep your game running across multi-day events.",
  },
  {
    q: "Can I test games before paying?",
    a: "Absolutely. All projects start in draft/test mode — completely free. You can fully customize and test your game with up to 3 devices before spending any credits.",
  },
  {
    q: "Do credits expire?",
    a: "No. Credits never expire. Buy them when you need them and use them at your own pace.",
  },
  {
    q: "Can I invite my team?",
    a: "Yes. Each organization supports multiple team members with role-based access: admins, creators, and operators.",
  },
];

export default function PricingPage() {
  return (
    <main className="pt-28 pb-24 md:pt-36">
      {/* Header */}
      <div className="mx-auto max-w-6xl px-6">
        <div className="mb-16 text-center">
          <p
            className="mb-3 font-semibold text-sm uppercase tracking-wide"
            style={{ color: "var(--brand-coral)" }}
          >
            Pricing
          </p>
          <h1
            className="mb-4 text-4xl tracking-tight md:text-5xl lg:text-6xl"
            style={{
              fontFamily: "'Instrument Serif', serif",
              color: "var(--brand-navy)",
            }}
          >
            Simple, <span className="italic">credit-based</span> pricing
          </h1>
          <p className="mx-auto max-w-xl text-[oklch(0.45_0_0)] text-base leading-relaxed md:text-lg">
            No subscriptions. No monthly fees. Buy credits when you need them,
            use them to activate games. Only pay for what you use.
          </p>
        </div>

        {/* Credit packs */}
        <div className="mx-auto mb-20 grid max-w-4xl gap-6 md:grid-cols-3">
          {creditPacks.map((pack) => (
            <Card
              className={`relative overflow-hidden rounded-2xl transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${
                pack.highlight
                  ? "border-2 shadow-[oklch(0.72_0.18_25_/_0.12)] shadow-lg"
                  : "border"
              }`}
              key={pack.name}
              style={
                pack.highlight
                  ? {
                      borderColor: "var(--brand-coral)",
                    }
                  : {}
              }
            >
              {pack.highlight && (
                <div
                  className="absolute top-0 right-0 left-0 py-1.5 text-center font-semibold text-white text-xs"
                  style={{
                    background:
                      "linear-gradient(135deg, var(--brand-coral), oklch(0.68 0.19 30))",
                  }}
                >
                  Most Popular
                </div>
              )}
              <CardHeader className={pack.highlight ? "pt-10" : ""}>
                <CardTitle
                  className="text-lg"
                  style={{ color: "var(--brand-navy)" }}
                >
                  {pack.name}
                </CardTitle>
                <CardDescription>{pack.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="mb-6">
                  <div className="flex items-baseline gap-1">
                    <span
                      className="font-bold text-4xl tracking-tight"
                      style={{ color: "var(--brand-navy)" }}
                    >
                      ${pack.price}
                    </span>
                  </div>
                  <p className="mt-1 text-[oklch(0.5_0_0)] text-sm">
                    {pack.credits} credits &middot; ${pack.perCredit}/credit
                  </p>
                </div>

                <ul className="mb-6 space-y-2.5">
                  {[
                    `${pack.credits} credits included`,
                    "Credits never expire",
                    "All games & modes",
                    "Lead capture & export",
                    "Analytics dashboard",
                  ].map((item) => (
                    <li
                      className="flex items-center gap-2 text-[oklch(0.4_0_0)] text-sm"
                      key={item}
                    >
                      <svg
                        aria-hidden="true"
                        className="shrink-0"
                        fill="none"
                        height="14"
                        viewBox="0 0 16 16"
                        width="14"
                      >
                        <path
                          d="M4 8l3 3 5-5"
                          stroke="var(--brand-coral)"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="1.5"
                        />
                      </svg>
                      {item}
                    </li>
                  ))}
                </ul>

                <Button
                  asChild
                  className={`w-full rounded-full font-semibold ${
                    pack.highlight ? "" : "bg-[oklch(0.22_0.04_265)]"
                  }`}
                  style={
                    pack.highlight
                      ? {
                          background:
                            "linear-gradient(135deg, var(--brand-coral), oklch(0.68 0.19 30))",
                        }
                      : {}
                  }
                >
                  <a href="https://app.brandtivate.com/sign-up">
                    Get {pack.name}
                  </a>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* How credits work */}
        <div className="mx-auto mb-20 max-w-4xl">
          <h2
            className="mb-8 text-center text-2xl tracking-tight md:text-3xl"
            style={{
              fontFamily: "'Instrument Serif', serif",
              color: "var(--brand-navy)",
            }}
          >
            How credits work
          </h2>

          <div className="grid gap-5 md:grid-cols-3">
            {[
              {
                step: "1",
                title: "Buy Credits",
                description:
                  "Purchase a credit pack. Credits are added to your organization and never expire.",
              },
              {
                step: "2",
                title: "Activate a Game",
                description:
                  "When your game is ready, activate it. A base fee is deducted and includes a bundle of plays.",
              },
              {
                step: "3",
                title: "Go Live",
                description:
                  "Your game runs for 24 hours. Enable overage for extra plays, or auto-renew for multi-day events.",
              },
            ].map((item) => (
              <div
                className="rounded-2xl border border-[oklch(0_0_0_/_0.06)] bg-[oklch(0.99_0_0)] p-6"
                key={item.step}
              >
                <div
                  className="mb-3 flex h-8 w-8 items-center justify-center rounded-full font-bold text-sm text-white"
                  style={{
                    background:
                      "linear-gradient(135deg, var(--brand-coral), oklch(0.68 0.19 30))",
                  }}
                >
                  {item.step}
                </div>
                <h3
                  className="mb-2 font-semibold text-base"
                  style={{ color: "var(--brand-navy)" }}
                >
                  {item.title}
                </h3>
                <p className="text-[oklch(0.5_0_0)] text-sm leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* What's included */}
        <div className="mx-auto mb-20 max-w-4xl">
          <h2
            className="mb-8 text-center text-2xl tracking-tight md:text-3xl"
            style={{
              fontFamily: "'Instrument Serif', serif",
              color: "var(--brand-navy)",
            }}
          >
            Everything included with every plan
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">
            {[
              "Unlimited projects",
              "All game types",
              "All four play modes",
              "Full brand customization",
              "Lead capture forms",
              "Prize management",
              "Real-time analytics",
              "CSV data export",
              "Team collaboration",
              "Org-level branding",
              "Multi-language support",
              "Free test mode",
            ].map((item) => (
              <div
                className="flex items-center gap-2.5 rounded-xl border border-[oklch(0_0_0_/_0.05)] bg-white p-3.5"
                key={item}
              >
                <Badge
                  className="h-5 w-5 shrink-0 rounded-full border-0 p-0"
                  style={{ background: "oklch(0.72 0.18 25 / 0.12)" }}
                >
                  <svg
                    aria-hidden="true"
                    fill="none"
                    height="12"
                    viewBox="0 0 16 16"
                    width="12"
                  >
                    <path
                      d="M4 8l3 3 5-5"
                      stroke="var(--brand-coral)"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                    />
                  </svg>
                </Badge>
                <span
                  className="font-medium text-sm"
                  style={{ color: "var(--brand-navy)" }}
                >
                  {item}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* FAQ */}
        <div className="mx-auto max-w-2xl">
          <h2
            className="mb-8 text-center text-2xl tracking-tight md:text-3xl"
            style={{
              fontFamily: "'Instrument Serif', serif",
              color: "var(--brand-navy)",
            }}
          >
            Frequently asked questions
          </h2>
          <div className="space-y-4">
            {faqItems.map((item) => (
              <div
                className="rounded-2xl border border-[oklch(0_0_0_/_0.06)] bg-white p-6"
                key={item.q}
              >
                <h3
                  className="mb-2 font-semibold text-sm"
                  style={{ color: "var(--brand-navy)" }}
                >
                  {item.q}
                </h3>
                <p className="text-[oklch(0.5_0_0)] text-sm leading-relaxed">
                  {item.a}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="mt-20 text-center">
          <p className="mb-4 text-[oklch(0.5_0_0)] text-sm">
            Have questions about pricing?
          </p>
          <Button
            asChild
            className="rounded-full px-6 font-medium"
            variant="outline"
          >
            <a href="mailto:hello@brandtivate.com">Contact Us</a>
          </Button>
        </div>
      </div>
    </main>
  );
}
