const modes = [
  {
    name: "Kiosk",
    description:
      "Single touchscreen. Players walk up, tap to play, and the game resets for the next person.",
    icon: (
      <svg
        aria-hidden="true"
        fill="none"
        height="32"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
        viewBox="0 0 24 24"
        width="32"
      >
        <rect height="20" rx="2" width="14" x="5" y="2" />
        <path d="M12 18h.01" />
      </svg>
    ),
    useCase: "Retail stores, lobby displays",
  },
  {
    name: "Single Control",
    description:
      "Big screen for the audience, one controller device for the player. Great for stage presentations.",
    icon: (
      <svg
        aria-hidden="true"
        fill="none"
        height="32"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
        viewBox="0 0 24 24"
        width="32"
      >
        <rect height="14" rx="2" width="20" x="2" y="3" />
        <path d="M8 21h8" />
        <path d="M12 17v4" />
      </svg>
    ),
    useCase: "Conference stages, keynotes",
  },
  {
    name: "BYOD",
    description:
      "Scan a QR code, join the queue, and play from your own phone. The big screen shows the action live.",
    icon: (
      <svg
        aria-hidden="true"
        fill="none"
        height="32"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
        viewBox="0 0 24 24"
        width="32"
      >
        <rect height="6" rx="1" width="6" x="4" y="4" />
        <rect height="6" rx="1" width="6" x="14" y="4" />
        <rect height="6" rx="1" width="6" x="4" y="14" />
        <path d="M14 14h6v6h-6z" />
        <path d="M17 17h.01" />
      </svg>
    ),
    useCase: "Trade show booths, expos",
  },
  {
    name: "On-Demand",
    description:
      "Share a link or embed on your website. Each visitor gets their own independent game session.",
    icon: (
      <svg
        aria-hidden="true"
        fill="none"
        height="32"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
        viewBox="0 0 24 24"
        width="32"
      >
        <circle cx="12" cy="12" r="10" />
        <path d="M2 12h20" />
        <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
      </svg>
    ),
    useCase: "Email campaigns, websites",
  },
];

export function ModesSection() {
  return (
    <section
      className="relative py-24 md:py-32"
      style={{ background: "var(--brand-cream)" }}
    >
      <div className="grain-overlay pointer-events-none absolute inset-0 opacity-50" />
      <div className="relative mx-auto max-w-6xl px-6">
        <div className="mb-16 text-center">
          <p
            className="mb-3 font-semibold text-sm uppercase tracking-wide"
            style={{ color: "var(--brand-coral)" }}
          >
            Play Modes
          </p>
          <h2
            className="mb-4 text-3xl tracking-tight md:text-4xl lg:text-5xl"
            style={{
              fontFamily: "'Instrument Serif', serif",
              color: "var(--brand-navy)",
            }}
          >
            One game, <span className="italic">four</span> ways to play
          </h2>
          <p className="mx-auto max-w-xl text-[oklch(0.45_0_0)] text-base leading-relaxed md:text-lg">
            Every game supports all four modes out of the box. Choose the setup
            that fits your venue.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {modes.map((mode, i) => (
            <div
              className="group relative overflow-hidden rounded-2xl border border-[oklch(0_0_0_/_0.06)] bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-[oklch(0_0_0_/_0.06)] hover:shadow-xl"
              key={mode.name}
              style={{
                animationDelay: `${i * 0.1}s`,
              }}
            >
              <div className="mb-5 text-[oklch(0.4_0_0)] transition-colors duration-300 group-hover:text-[var(--brand-coral)]">
                {mode.icon}
              </div>
              <h3
                className="mb-2 font-semibold text-lg"
                style={{ color: "var(--brand-navy)" }}
              >
                {mode.name}
              </h3>
              <p className="mb-4 text-[oklch(0.5_0_0)] text-sm leading-relaxed">
                {mode.description}
              </p>
              <p
                className="font-medium text-xs"
                style={{ color: "var(--brand-coral)" }}
              >
                {mode.useCase}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
