import { Button } from "@brandtivate/ui/components/button";

export function CtaSection() {
  return (
    <section className="relative overflow-hidden py-24 md:py-32">
      <div
        className="absolute inset-0"
        style={{ background: "var(--brand-navy)" }}
      />
      <div className="grain-overlay pointer-events-none absolute inset-0 opacity-30" />

      {/* Decorative shapes */}
      <div
        className="pointer-events-none absolute top-10 right-[10%] h-32 w-32 rounded-full opacity-10"
        style={{
          background: "var(--brand-coral)",
          animation: "float 10s ease-in-out infinite",
        }}
      />
      <div
        className="pointer-events-none absolute bottom-10 left-[8%] h-24 w-24 rounded-2xl opacity-8"
        style={{
          background: "var(--brand-amber)",
          animation: "float-delayed 8s ease-in-out infinite",
          transform: "rotate(15deg)",
        }}
      />

      <div className="relative mx-auto max-w-3xl px-6 text-center">
        <h2
          className="mb-6 text-3xl text-white tracking-tight md:text-4xl lg:text-5xl"
          style={{ fontFamily: "'Instrument Serif', serif" }}
        >
          Ready to make your next event{" "}
          <span className="italic" style={{ color: "var(--brand-coral)" }}>
            unforgettable
          </span>
          ?
        </h2>
        <p className="mx-auto mb-10 max-w-lg text-[oklch(0.7_0_0)] text-base leading-relaxed md:text-lg">
          Start for free. Create your first branded game in minutes. No credit
          card required.
        </p>
        <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Button
            asChild
            className="rounded-full px-8 font-semibold text-base shadow-[oklch(0.72_0.18_25_/_0.3)] shadow-lg"
            size="lg"
            style={{
              background:
                "linear-gradient(135deg, var(--brand-coral), oklch(0.68 0.19 30))",
            }}
          >
            <a href="https://app.brandtivate.com/sign-up">Get Started Free</a>
          </Button>
          <Button
            asChild
            className="rounded-full border-[oklch(1_0_0_/_0.15)] px-8 font-medium text-base text-white hover:bg-[oklch(1_0_0_/_0.05)] hover:text-white"
            size="lg"
            variant="outline"
          >
            <a href="/pricing">View Pricing</a>
          </Button>
        </div>
      </div>
    </section>
  );
}
