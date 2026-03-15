import Link from "next/link";

export function Footer() {
  return (
    <footer
      className="border-[oklch(0.22_0.04_265_/_0.08)] border-t"
      style={{ background: "var(--brand-navy)" }}
    >
      <div className="mx-auto max-w-6xl px-6 py-16">
        <div className="grid gap-12 md:grid-cols-4">
          <div className="md:col-span-1">
            <Link className="flex items-center gap-2.5" href="/">
              <div
                className="flex h-8 w-8 items-center justify-center rounded-lg"
                style={{
                  background:
                    "linear-gradient(135deg, var(--brand-coral), var(--brand-amber))",
                }}
              >
                <svg
                  aria-hidden="true"
                  fill="none"
                  height="18"
                  stroke="white"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2.5"
                  viewBox="0 0 24 24"
                  width="18"
                >
                  <polygon points="12 2 22 8.5 22 15.5 12 22 2 15.5 2 8.5 12 2" />
                  <line x1="12" x2="12" y1="22" y2="15.5" />
                  <polyline points="22 8.5 12 15.5 2 8.5" />
                </svg>
              </div>
              <span
                className="text-lg text-white"
                style={{ fontFamily: "'Instrument Serif', serif" }}
              >
                Brandtivate
              </span>
            </Link>
            <p className="mt-4 text-[oklch(0.7_0_0)] text-sm leading-relaxed">
              Brandable games for trade shows, POS marketing, promotions, and
              events.
            </p>
          </div>

          <div>
            <h3 className="mb-4 font-semibold text-[oklch(0.5_0_0)] text-xs uppercase tracking-widest">
              Product
            </h3>
            <ul className="space-y-3">
              <li>
                <Link
                  className="text-[oklch(0.7_0_0)] text-sm transition-colors hover:text-white"
                  href="/#features"
                >
                  Features
                </Link>
              </li>
              <li>
                <Link
                  className="text-[oklch(0.7_0_0)] text-sm transition-colors hover:text-white"
                  href="/#games"
                >
                  Games
                </Link>
              </li>
              <li>
                <Link
                  className="text-[oklch(0.7_0_0)] text-sm transition-colors hover:text-white"
                  href="/pricing"
                >
                  Pricing
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-4 font-semibold text-[oklch(0.5_0_0)] text-xs uppercase tracking-widest">
              Use Cases
            </h3>
            <ul className="space-y-3">
              <li>
                <span className="text-[oklch(0.7_0_0)] text-sm">
                  Trade Shows
                </span>
              </li>
              <li>
                <span className="text-[oklch(0.7_0_0)] text-sm">
                  Retail & POS
                </span>
              </li>
              <li>
                <span className="text-[oklch(0.7_0_0)] text-sm">
                  Corporate Events
                </span>
              </li>
              <li>
                <span className="text-[oklch(0.7_0_0)] text-sm">
                  Promotions
                </span>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-4 font-semibold text-[oklch(0.5_0_0)] text-xs uppercase tracking-widest">
              Company
            </h3>
            <ul className="space-y-3">
              <li>
                <span className="text-[oklch(0.7_0_0)] text-sm">About</span>
              </li>
              <li>
                <span className="text-[oklch(0.7_0_0)] text-sm">Contact</span>
              </li>
              <li>
                <span className="text-[oklch(0.7_0_0)] text-sm">Privacy</span>
              </li>
              <li>
                <span className="text-[oklch(0.7_0_0)] text-sm">Terms</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 border-[oklch(1_0_0_/_0.08)] border-t pt-8">
          <p className="text-center text-[oklch(0.5_0_0)] text-xs">
            &copy; {new Date().getFullYear()} Brandtivate. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
