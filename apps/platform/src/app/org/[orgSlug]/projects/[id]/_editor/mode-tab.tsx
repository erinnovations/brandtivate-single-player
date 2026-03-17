import { MODE_CONFIGS } from "@brandtivate/modes/routing";
import type { Mode } from "@brandtivate/shared-types/types";
import {
  Check,
  Loader2,
  Monitor,
  QrCode,
  Smartphone,
  Tablet,
  Users,
  X,
} from "lucide-react";

const MODE_ICONS: Record<string, typeof Monitor> = {
  byod: QrCode,
  kiosk: Tablet,
  "on-demand": Smartphone,
  "single-control": Monitor,
};

const MODE_FEATURES: Record<string, string[]> = {
  byod: [
    "Big screen shows QR code and queue",
    "Players join from their own phones",
    "Turn-based queue with timeout",
    "Best for high-traffic booths",
  ],
  kiosk: [
    "Single device runs the game",
    "Direct touch interaction",
    "Auto-resets after each play",
    "Great for standalone kiosks",
  ],
  "on-demand": [
    "Each player gets their own session",
    "Players use their own devices",
    "No queue — all play simultaneously",
    "Ideal for online promotions",
  ],
  "single-control": [
    "Game displayed on big screen",
    "One player controls via phone",
    "Audience watches the action",
    "Perfect for stage events",
  ],
};

export function ModeSelectionTab({
  onModeChange,
  saveStatus,
  selectedMode,
  supportedModes,
}: {
  onModeChange: (mode: string) => void;
  saveStatus: "error" | "idle" | "saved" | "saving";
  selectedMode: string;
  supportedModes: Mode[];
}) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-medium text-lg">Play Mode</h2>
          <p className="mt-1 text-muted-foreground text-sm">
            Choose how players will interact with your game at the event.
          </p>
        </div>
        {saveStatus === "saving" && (
          <span className="flex items-center gap-1.5 text-muted-foreground text-sm">
            <Loader2 className="size-3.5 animate-spin" />
            Saving...
          </span>
        )}
        {saveStatus === "saved" && (
          <span className="flex items-center gap-1.5 text-green-600 text-sm">
            <Check className="size-3.5" />
            Saved
          </span>
        )}
        {saveStatus === "error" && (
          <span className="flex items-center gap-1.5 text-destructive text-sm">
            <X className="size-3.5" />
            Failed to save
          </span>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {supportedModes.map((mode) => {
          const config = MODE_CONFIGS[mode];
          const Icon = MODE_ICONS[mode] ?? Monitor;
          const features = MODE_FEATURES[mode] ?? [];
          const isSelected = selectedMode === mode;

          return (
            <button
              className={`group relative flex flex-col rounded-xl border-2 p-5 text-left transition-all ${
                isSelected
                  ? "border-primary bg-primary/5 shadow-sm"
                  : "border-border/60 bg-card hover:border-primary/30 hover:shadow-sm"
              }`}
              key={mode}
              onClick={() => onModeChange(mode)}
              type="button"
            >
              {/* Selected indicator */}
              {isSelected && (
                <div className="absolute top-3 right-3 flex size-6 items-center justify-center rounded-full bg-primary text-primary-foreground">
                  <Check className="size-3.5" />
                </div>
              )}

              {/* Icon + title */}
              <div className="flex items-center gap-3">
                <div
                  className={`flex size-10 items-center justify-center rounded-lg ${
                    isSelected
                      ? "bg-primary/10 text-primary"
                      : "bg-muted/60 text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary"
                  }`}
                >
                  <Icon className="size-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-sm">{config.name}</h3>
                </div>
              </div>

              {/* Description */}
              <p className="mt-3 text-muted-foreground text-sm leading-relaxed">
                {config.description}
              </p>

              {/* Features */}
              <ul className="mt-3 space-y-1.5">
                {features.map((feature) => (
                  <li
                    className="flex items-start gap-2 text-muted-foreground text-xs"
                    key={feature}
                  >
                    <span
                      className={`mt-1 size-1.5 shrink-0 rounded-full ${
                        isSelected ? "bg-primary" : "bg-muted-foreground/40"
                      }`}
                    />
                    {feature}
                  </li>
                ))}
              </ul>

              {/* Route info */}
              <div className="mt-4 flex flex-wrap gap-1.5 border-border/40 border-t pt-3">
                {config.routes.map((route) => (
                  <span
                    className="inline-flex items-center rounded bg-muted/60 px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground"
                    key={route.path || "/"}
                  >
                    {route.path || "/"}
                  </span>
                ))}
                {config.usesQueue && (
                  <span className="inline-flex items-center gap-1 rounded bg-amber-500/10 px-1.5 py-0.5 text-[10px] text-amber-600">
                    <Users className="size-2.5" />
                    Queue
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Mode-specific settings hint */}
      {selectedMode === "byod" && (
        <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-4">
          <p className="text-amber-700 text-sm">
            <strong>BYOD mode</strong> uses a player queue. You can configure
            the queue timeout in the <strong>Settings</strong> tab (how long a
            player has to act before their turn is skipped).
          </p>
        </div>
      )}

      {selectedMode === "single-control" && (
        <div className="rounded-lg border border-blue-500/20 bg-blue-500/5 p-4">
          <p className="text-blue-700 text-sm">
            <strong>Single Control mode</strong> uses a separate screen and
            control device. Share the{" "}
            <code className="rounded bg-blue-500/10 px-1 py-0.5 text-xs">
              /screen
            </code>{" "}
            URL on the big display and{" "}
            <code className="rounded bg-blue-500/10 px-1 py-0.5 text-xs">
              /control
            </code>{" "}
            URL on the operator&apos;s device.
          </p>
        </div>
      )}
    </div>
  );
}
