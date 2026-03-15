import { Button } from "@brandtivate/ui/components/button";

export function HeroSection() {
  return (
    <section className="relative overflow-hidden pt-32 pb-24 md:pt-44 md:pb-32">
      {/* Background effects */}
      <div className="hero-glow grain-overlay pointer-events-none absolute inset-0" />

      {/* Floating geometric shapes */}
      <div
        className="pointer-events-none absolute top-28 left-[8%] h-16 w-16 rounded-2xl opacity-20 md:h-24 md:w-24"
        style={{
          background: "var(--brand-coral)",
          animation: "float 8s ease-in-out infinite",
          transform: "rotate(12deg)",
        }}
      />
      <div
        className="pointer-events-none absolute top-48 right-[12%] h-12 w-12 rounded-full opacity-15 md:h-20 md:w-20"
        style={{
          background: "var(--brand-amber)",
          animation: "float-delayed 7s ease-in-out infinite",
        }}
      />
      <div
        className="pointer-events-none absolute bottom-20 left-[15%] h-10 w-10 rounded-xl opacity-10 md:h-16 md:w-16"
        style={{
          background: "var(--brand-mint)",
          animation: "float 9s ease-in-out infinite 1s",
          transform: "rotate(-8deg)",
        }}
      />
      <div
        className="pointer-events-none absolute right-[20%] bottom-32 h-8 w-8 rounded-lg opacity-15 md:h-14 md:w-14"
        style={{
          background: "var(--brand-lavender)",
          animation: "float-delayed 6s ease-in-out infinite 0.5s",
          transform: "rotate(20deg)",
        }}
      />

      <div className="relative mx-auto max-w-6xl px-6">
        <div
          className="mx-auto max-w-3xl text-center"
          style={{ animation: "fade-up 0.8s ease-out" }}
        >
          <div
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-[oklch(0.72_0.18_25_/_0.2)] px-4 py-1.5"
            style={{
              background: "oklch(0.72 0.18 25 / 0.06)",
            }}
          >
            <div
              className="h-1.5 w-1.5 rounded-full"
              style={{ background: "var(--brand-coral)" }}
            />
            <span
              className="font-semibold text-xs tracking-wide"
              style={{ color: "var(--brand-coral)" }}
            >
              Now in Beta
            </span>
          </div>

          <h1
            className="mb-6 text-balance text-4xl leading-[1.1] tracking-tight sm:text-5xl md:text-6xl lg:text-7xl"
            style={{
              fontFamily: "'Instrument Serif', serif",
              color: "var(--brand-navy)",
            }}
          >
            Games that make your{" "}
            <span className="gradient-text italic">brand</span> unforgettable
          </h1>

          <p className="mx-auto mb-10 max-w-xl text-balance text-[oklch(0.45_0_0)] text-base leading-relaxed md:text-lg">
            Create custom-branded interactive games for trade shows, retail, and
            events. Set up a prize wheel in minutes — your logo, your colors,
            your prizes.
          </p>

          <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Button
              asChild
              className="rounded-full px-8 font-semibold text-base shadow-[oklch(0.72_0.18_25_/_0.25)] shadow-lg"
              size="lg"
              style={{
                background:
                  "linear-gradient(135deg, var(--brand-coral), oklch(0.68 0.19 30))",
              }}
            >
              <a href="https://app.brandtivate.com/sign-up">
                Start Creating — It&apos;s Free
              </a>
            </Button>
            <Button
              asChild
              className="rounded-full border-[oklch(0.22_0.04_265_/_0.15)] px-8 font-medium text-base"
              size="lg"
              variant="outline"
            >
              <a href="#games">See It In Action</a>
            </Button>
          </div>
        </div>

        {/* Hero visual: stylized wheel illustration */}
        <div
          className="relative mx-auto mt-20 max-w-2xl"
          style={{ animation: "fade-up 0.8s ease-out 0.3s both" }}
        >
          <div className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-[oklch(0_0_0_/_0.06)] bg-white shadow-2xl shadow-[oklch(0_0_0_/_0.08)]">
            <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-[oklch(0.97_0.01_90)] to-white">
              {/* Prize wheel illustration */}
              <div className="relative">
                <svg
                  aria-hidden="true"
                  height="280"
                  style={{ animation: "spin-slow 20s linear infinite" }}
                  viewBox="0 0 280 280"
                  width="280"
                >
                  {[
                    { color: "var(--brand-coral)", angle: 0 },
                    { color: "var(--brand-amber)", angle: 45 },
                    { color: "var(--brand-mint)", angle: 90 },
                    { color: "var(--brand-lavender)", angle: 135 },
                    { color: "var(--brand-coral)", angle: 180 },
                    { color: "var(--brand-amber)", angle: 225 },
                    { color: "var(--brand-mint)", angle: 270 },
                    { color: "var(--brand-lavender)", angle: 315 },
                  ].map(({ angle, color }) => {
                    const rad1 = ((angle - 90) * Math.PI) / 180;
                    const rad2 = ((angle + 45 - 90) * Math.PI) / 180;
                    const x1 = 140 + 130 * Math.cos(rad1);
                    const y1 = 140 + 130 * Math.sin(rad1);
                    const x2 = 140 + 130 * Math.cos(rad2);
                    const y2 = 140 + 130 * Math.sin(rad2);
                    return (
                      <path
                        d={`M140,140 L${x1},${y1} A130,130 0 0,1 ${x2},${y2} Z`}
                        fill={color}
                        key={angle}
                        opacity={0.85}
                        stroke="white"
                        strokeWidth="2"
                      />
                    );
                  })}
                  <circle
                    cx="140"
                    cy="140"
                    fill="white"
                    r="24"
                    stroke="oklch(0.9 0 0)"
                    strokeWidth="3"
                  />
                  <circle cx="140" cy="140" fill="var(--brand-coral)" r="8" />
                </svg>
                {/* Pointer */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-2">
                  <svg
                    aria-hidden="true"
                    fill="var(--brand-navy)"
                    height="32"
                    viewBox="0 0 24 32"
                    width="24"
                  >
                    <path d="M12 32L2 8 12 0l10 8z" />
                  </svg>
                </div>
              </div>
            </div>
            {/* UI overlay elements */}
            <div className="absolute top-4 left-4 flex gap-1.5">
              <div className="h-3 w-3 rounded-full bg-[oklch(0.72_0.18_25_/_0.6)]" />
              <div className="h-3 w-3 rounded-full bg-[oklch(0.82_0.16_75_/_0.6)]" />
              <div className="h-3 w-3 rounded-full bg-[oklch(0.85_0.12_165_/_0.6)]" />
            </div>
            <div className="absolute right-4 bottom-4 rounded-full bg-[oklch(0.22_0.04_265)] px-4 py-1.5 font-semibold text-white text-xs">
              Tap to Spin
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
