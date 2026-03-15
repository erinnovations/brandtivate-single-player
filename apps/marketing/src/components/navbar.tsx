import { Button } from "@brandtivate/ui/components/button";
import Link from "next/link";

export function Navbar() {
  return (
    <nav className="fixed top-0 right-0 left-0 z-50 border-[oklch(0.22_0.04_265_/_0.06)] border-b bg-white/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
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
            className="text-lg tracking-tight"
            style={{
              fontFamily: "'Instrument Serif', serif",
              color: "var(--brand-navy)",
            }}
          >
            Brandtivate
          </span>
        </Link>

        <div className="hidden items-center gap-8 md:flex">
          <Link
            className="font-medium text-[oklch(0.45_0_0)] text-sm transition-colors hover:text-[oklch(0.22_0.04_265)]"
            href="/#features"
          >
            Features
          </Link>
          <Link
            className="font-medium text-[oklch(0.45_0_0)] text-sm transition-colors hover:text-[oklch(0.22_0.04_265)]"
            href="/#games"
          >
            Games
          </Link>
          <Link
            className="font-medium text-[oklch(0.45_0_0)] text-sm transition-colors hover:text-[oklch(0.22_0.04_265)]"
            href="/pricing"
          >
            Pricing
          </Link>
        </div>

        <div className="flex items-center gap-3">
          <Button
            asChild
            className="hidden font-medium text-sm sm:inline-flex"
            size="sm"
            variant="ghost"
          >
            <a href="https://app.brandtivate.com/sign-up">Log In</a>
          </Button>
          <Button
            asChild
            className="rounded-full px-5 font-semibold text-sm"
            size="sm"
            style={{
              background:
                "linear-gradient(135deg, var(--brand-coral), oklch(0.68 0.19 30))",
            }}
          >
            <a href="https://app.brandtivate.com/sign-up">Get Started Free</a>
          </Button>
        </div>
      </div>
    </nav>
  );
}
