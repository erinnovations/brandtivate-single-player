interface SectionHeaderProps {
  centered?: boolean;
  description: string;
  heading: React.ReactNode;
  label: string;
}

export function SectionHeader({
  label,
  heading,
  description,
  centered = false,
}: SectionHeaderProps) {
  return (
    <div className={`mb-16 ${centered ? "text-center" : "max-w-2xl"}`}>
      <p
        className="mb-3 font-semibold text-sm uppercase tracking-wide"
        style={{ color: "var(--brand-coral)" }}
      >
        {label}
      </p>
      <h2
        className="mb-4 text-3xl tracking-tight md:text-4xl lg:text-5xl"
        style={{
          fontFamily: "'Instrument Serif', serif",
          color: "var(--brand-navy)",
        }}
      >
        {heading}
      </h2>
      <p
        className={`text-[oklch(0.45_0_0)] text-base leading-relaxed md:text-lg ${centered ? "mx-auto max-w-xl" : ""}`}
      >
        {description}
      </p>
    </div>
  );
}
