import { Badge } from "@brandtivate/ui/components/badge";
import { Button } from "@brandtivate/ui/components/button";

export function GamesSection() {
  return (
    <section className="relative py-24 md:py-32" id="games">
      <div className="mx-auto max-w-6xl px-6">
        <div className="mb-16 text-center">
          <p
            className="mb-3 font-semibold text-sm uppercase tracking-wide"
            style={{ color: "var(--brand-coral)" }}
          >
            Game Library
          </p>
          <h2
            className="mb-4 text-3xl tracking-tight md:text-4xl lg:text-5xl"
            style={{
              fontFamily: "'Instrument Serif', serif",
              color: "var(--brand-navy)",
            }}
          >
            Games that <span className="italic">delight</span>
          </h2>
          <p className="mx-auto max-w-xl text-[oklch(0.45_0_0)] text-base leading-relaxed md:text-lg">
            Start with our Prize Wheel — more games coming soon. Each one is
            fully customizable and supports all play modes.
          </p>
        </div>

        {/* Prize Wheel showcase */}
        <div className="overflow-hidden rounded-3xl border border-[oklch(0_0_0_/_0.06)] bg-white shadow-[oklch(0_0_0_/_0.04)] shadow-xl">
          <div className="grid gap-0 lg:grid-cols-2">
            {/* Visual side */}
            <div
              className="relative flex items-center justify-center p-12 lg:p-16"
              style={{
                background:
                  "linear-gradient(135deg, oklch(0.97 0.01 90), oklch(0.98 0.005 60))",
              }}
            >
              <svg
                aria-hidden="true"
                className="max-w-full"
                height="320"
                viewBox="0 0 320 320"
                width="320"
              >
                {/* Outer ring */}
                <circle
                  cx="160"
                  cy="160"
                  fill="none"
                  opacity="0.1"
                  r="155"
                  stroke="oklch(0.22 0.04 265)"
                  strokeWidth="3"
                />
                {/* Segments */}
                {[
                  { color: "#e8725a", label: "Prize 1", angle: 0 },
                  { color: "#f0a84c", label: "Try Again", angle: 51.4 },
                  { color: "#7dd4a8", label: "Prize 2", angle: 102.8 },
                  { color: "#b8a4e0", label: "10% Off", angle: 154.3 },
                  { color: "#e8725a", label: "Free Item", angle: 205.7 },
                  { color: "#f0a84c", label: "Try Again", angle: 257.1 },
                  { color: "#7dd4a8", label: "Prize 3", angle: 308.6 },
                ].map(({ angle, color, label }) => {
                  const segAngle = 360 / 7;
                  const rad1 = ((angle - 90) * Math.PI) / 180;
                  const rad2 = ((angle + segAngle - 90) * Math.PI) / 180;
                  const r = 145;
                  const x1 = 160 + r * Math.cos(rad1);
                  const y1 = 160 + r * Math.sin(rad1);
                  const x2 = 160 + r * Math.cos(rad2);
                  const y2 = 160 + r * Math.sin(rad2);
                  const midAngle = angle + segAngle / 2 - 90;
                  const midRad = (midAngle * Math.PI) / 180;
                  const textR = 95;
                  const tx = 160 + textR * Math.cos(midRad);
                  const ty = 160 + textR * Math.sin(midRad);
                  return (
                    <g key={label + String(angle)}>
                      <path
                        d={`M160,160 L${x1},${y1} A${r},${r} 0 0,1 ${x2},${y2} Z`}
                        fill={color}
                        opacity={0.85}
                        stroke="white"
                        strokeWidth="2"
                      />
                      <text
                        dominantBaseline="central"
                        fill="white"
                        fontSize="11"
                        fontWeight="600"
                        textAnchor="middle"
                        transform={`rotate(${angle + segAngle / 2}, ${tx}, ${ty})`}
                        x={tx}
                        y={ty}
                      >
                        {label}
                      </text>
                    </g>
                  );
                })}
                {/* Center */}
                <circle cx="160" cy="160" fill="white" r="30" />
                <circle
                  cx="160"
                  cy="160"
                  fill="none"
                  r="28"
                  stroke="oklch(0.92 0 0)"
                  strokeWidth="2"
                />
                <text
                  dominantBaseline="central"
                  fill="oklch(0.22 0.04 265)"
                  fontSize="10"
                  fontWeight="700"
                  letterSpacing="0.05em"
                  textAnchor="middle"
                  x="160"
                  y="160"
                >
                  SPIN
                </text>
              </svg>
              {/* Pointer */}
              <div className="absolute top-6 left-1/2 -translate-x-1/2 lg:top-10">
                <svg
                  aria-hidden="true"
                  fill="oklch(0.22 0.04 265)"
                  height="36"
                  viewBox="0 0 24 32"
                  width="28"
                >
                  <path d="M12 32L2 8 12 0l10 8z" />
                </svg>
              </div>
            </div>

            {/* Info side */}
            <div className="flex flex-col justify-center p-10 lg:p-16">
              <div className="mb-4 flex items-center gap-3">
                <Badge
                  className="rounded-full border-0 px-3 py-1 font-semibold text-white text-xs"
                  style={{
                    background: "var(--brand-coral)",
                  }}
                >
                  Available Now
                </Badge>
                <Badge
                  className="rounded-full px-3 py-1 text-xs"
                  variant="outline"
                >
                  Phaser.js 4
                </Badge>
              </div>

              <h3
                className="mb-3 text-2xl tracking-tight md:text-3xl"
                style={{
                  fontFamily: "'Instrument Serif', serif",
                  color: "var(--brand-navy)",
                }}
              >
                Prize Wheel
              </h3>

              <p className="mb-6 text-[oklch(0.45_0_0)] text-sm leading-relaxed">
                The classic crowd favorite, reinvented. Fully customizable
                segments with weighted probabilities, stock-tracked prizes, and
                celebration animations. Works beautifully on phone screens and
                giant displays alike.
              </p>

              <ul className="mb-8 space-y-2.5">
                {[
                  "Custom segments with your branding",
                  "Weighted probability engine",
                  "Physical & virtual prize tracking",
                  "Confetti celebration animations",
                  "All four play modes supported",
                ].map((item) => (
                  <li
                    className="flex items-start gap-2.5 text-[oklch(0.4_0_0)] text-sm"
                    key={item}
                  >
                    <svg
                      aria-hidden="true"
                      className="mt-0.5 shrink-0"
                      fill="none"
                      height="16"
                      viewBox="0 0 16 16"
                      width="16"
                    >
                      <circle
                        cx="8"
                        cy="8"
                        fill="oklch(0.72 0.18 25 / 0.12)"
                        r="8"
                      />
                      <path
                        d="M5 8l2 2 4-4"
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
                className="w-fit rounded-full px-6 font-semibold shadow-[oklch(0.72_0.18_25_/_0.2)] shadow-lg"
                style={{
                  background:
                    "linear-gradient(135deg, var(--brand-coral), oklch(0.68 0.19 30))",
                }}
              >
                <a href="https://app.brandtivate.com/sign-up">
                  Try Prize Wheel
                </a>
              </Button>

              <div className="mt-8 flex gap-6 border-[oklch(0_0_0_/_0.06)] border-t pt-6">
                <div>
                  <p
                    className="font-bold text-2xl"
                    style={{ color: "var(--brand-navy)" }}
                  >
                    4
                  </p>
                  <p className="text-[oklch(0.5_0_0)] text-xs">Play modes</p>
                </div>
                <div>
                  <p
                    className="font-bold text-2xl"
                    style={{ color: "var(--brand-navy)" }}
                  >
                    &infin;
                  </p>
                  <p className="text-[oklch(0.5_0_0)] text-xs">
                    Customizations
                  </p>
                </div>
                <div>
                  <p
                    className="font-bold text-2xl"
                    style={{ color: "var(--brand-navy)" }}
                  >
                    &lt;5m
                  </p>
                  <p className="text-[oklch(0.5_0_0)] text-xs">Setup time</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Coming soon teaser */}
        <div className="mt-8 grid gap-5 sm:grid-cols-3">
          {[
            { name: "Trivia Challenge", status: "Coming Soon" },
            { name: "Scratch Card", status: "Coming Soon" },
            { name: "Slot Machine", status: "Coming Soon" },
          ].map((game) => (
            <div
              className="flex items-center gap-4 rounded-2xl border border-[oklch(0_0_0_/_0.1)] border-dashed bg-[oklch(0.98_0_0)] p-5"
              key={game.name}
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[oklch(0.95_0_0)]">
                <svg
                  aria-hidden="true"
                  fill="none"
                  height="20"
                  stroke="oklch(0.6 0 0)"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.5"
                  viewBox="0 0 24 24"
                  width="20"
                >
                  <circle cx="12" cy="12" r="10" />
                  <path d="M12 8v8" />
                  <path d="M8 12h8" />
                </svg>
              </div>
              <div>
                <p
                  className="font-semibold text-sm"
                  style={{ color: "var(--brand-navy)" }}
                >
                  {game.name}
                </p>
                <p className="text-[oklch(0.55_0_0)] text-xs">{game.status}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
