const features = [
  {
    icon: (
      <svg
        aria-hidden="true"
        fill="none"
        height="24"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
        viewBox="0 0 24 24"
        width="24"
      >
        <path d="M12 2L2 7l10 5 10-5-10-5z" />
        <path d="M2 17l10 5 10-5" />
        <path d="M2 12l10 5 10-5" />
      </svg>
    ),
    title: "Your Brand, Your Game",
    description:
      "Upload your logo, set your colors, add your background. Every pixel reflects your brand identity.",
    accent: "var(--brand-coral)",
  },
  {
    icon: (
      <svg
        aria-hidden="true"
        fill="none"
        height="24"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
        viewBox="0 0 24 24"
        width="24"
      >
        <rect height="14" rx="2" width="20" x="2" y="3" />
        <path d="M8 21h8" />
        <path d="M12 17v4" />
        <path d="M7 8h2m2 0h2" />
      </svg>
    ),
    title: "Four Play Modes",
    description:
      "Kiosk, big screen + controller, BYOD with QR codes, or on-demand links. Perfect for any venue.",
    accent: "var(--brand-amber)",
  },
  {
    icon: (
      <svg
        aria-hidden="true"
        fill="none"
        height="24"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
        viewBox="0 0 24 24"
        width="24"
      >
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    ),
    title: "Capture Every Lead",
    description:
      "Built-in lead forms collect names, emails, and companies before gameplay. Export to CSV anytime.",
    accent: "var(--brand-mint)",
  },
  {
    icon: (
      <svg
        aria-hidden="true"
        fill="none"
        height="24"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
        viewBox="0 0 24 24"
        width="24"
      >
        <path d="M12 20V10" />
        <path d="M18 20V4" />
        <path d="M6 20v-4" />
      </svg>
    ),
    title: "Real-Time Analytics",
    description:
      "Track plays, conversions, and prize distribution live. Know exactly how your event is performing.",
    accent: "var(--brand-lavender)",
  },
  {
    icon: (
      <svg
        aria-hidden="true"
        fill="none"
        height="24"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
        viewBox="0 0 24 24"
        width="24"
      >
        <path d="M20 7h-9" />
        <path d="M14 17H5" />
        <circle cx="17" cy="17" r="3" />
        <circle cx="7" cy="7" r="3" />
      </svg>
    ),
    title: "Visual Customization",
    description:
      "Tweak colors, fonts, sounds, and animations through an intuitive editor. No code required.",
    accent: "var(--brand-coral)",
  },
  {
    icon: (
      <svg
        aria-hidden="true"
        fill="none"
        height="24"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
        viewBox="0 0 24 24"
        width="24"
      >
        <path d="M12 2v6l3-3" />
        <path d="M12 8l-3-3" />
        <circle cx="12" cy="16" r="6" />
        <path d="M12 14v4" />
        <path d="M14 16h-4" />
      </svg>
    ),
    title: "Prize Management",
    description:
      "Physical prizes with stock tracking, virtual coupons with auto-delivery. Full prize library built in.",
    accent: "var(--brand-amber)",
  },
];

export function FeaturesSection() {
  return (
    <section className="relative py-24 md:py-32" id="features">
      <div className="mx-auto max-w-6xl px-6">
        <div className="mb-16 max-w-2xl">
          <p
            className="mb-3 font-semibold text-sm uppercase tracking-wide"
            style={{ color: "var(--brand-coral)" }}
          >
            Features
          </p>
          <h2
            className="mb-4 text-3xl tracking-tight md:text-4xl lg:text-5xl"
            style={{
              fontFamily: "'Instrument Serif', serif",
              color: "var(--brand-navy)",
            }}
          >
            Everything you need to <span className="italic">engage</span>
          </h2>
          <p className="text-[oklch(0.45_0_0)] text-base leading-relaxed md:text-lg">
            From branding to analytics, Brandtivate handles the complexity so
            you can focus on creating memorable experiences.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <div
              className="group relative rounded-2xl border border-[oklch(0_0_0_/_0.05)] bg-white p-7 transition-all duration-300 hover:border-[oklch(0_0_0_/_0.1)] hover:shadow-[oklch(0_0_0_/_0.04)] hover:shadow-lg"
              key={feature.title}
            >
              <div
                className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-110"
                style={{
                  background: `color-mix(in oklch, ${feature.accent}, transparent 88%)`,
                  color: feature.accent,
                }}
              >
                {feature.icon}
              </div>
              <h3
                className="mb-2 font-semibold text-base"
                style={{ color: "var(--brand-navy)" }}
              >
                {feature.title}
              </h3>
              <p className="text-[oklch(0.5_0_0)] text-sm leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
