import type { FieldOverride } from "@brandtivate/schema-renderer/types";

export const THEME_FIELD_OVERRIDES: Record<string, FieldOverride> = {
  backgroundColor: { type: "color" },
  segmentFontSize: { max: 48, min: 8, step: 1, type: "slider" },
  wheelBorderColor: { type: "color" },
  wheelSize: { max: 1200, min: 200, step: 10, type: "slider" },
};

interface ThemePreset {
  name: string;
  values: Record<string, unknown>;
}

export function ThemePresetSelector({
  currentTheme,
  onSelect,
  presets,
}: {
  currentTheme: Record<string, unknown>;
  onSelect: (values: Record<string, unknown>) => void;
  presets: ThemePreset[];
}) {
  return (
    <div className="mb-6">
      <h3 className="mb-2 font-medium text-sm">Theme Presets</h3>
      <div className="flex flex-wrap gap-2">
        {presets.map((preset) => {
          const isActive =
            JSON.stringify(currentTheme) === JSON.stringify(preset.values);
          return (
            <button
              className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm transition-colors ${
                isActive
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border hover:border-primary/50 hover:bg-muted"
              }`}
              key={preset.name}
              onClick={() => onSelect(preset.values)}
              type="button"
            >
              <div className="flex gap-0.5">
                <div
                  className="size-3 rounded-full"
                  style={{
                    backgroundColor:
                      (preset.values.backgroundColor as string) || "#fff",
                  }}
                />
                <div
                  className="size-3 rounded-full"
                  style={{
                    backgroundColor:
                      (preset.values.wheelBorderColor as string) || "#000",
                  }}
                />
              </div>
              {preset.name}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function ThemePreview({ theme }: { theme: Record<string, unknown> }) {
  const bgColor = (theme.backgroundColor as string) || "#ffffff";
  const borderColor = (theme.wheelBorderColor as string) || "#333333";
  const wheelSize = (theme.wheelSize as number) || 400;
  const fontSize = (theme.segmentFontSize as number) || 16;
  const pointer = (theme.pointerStyle as string) || "arrow";

  const displaySize = Math.min(wheelSize, 280);

  return (
    <div
      className="flex flex-col items-center gap-3 rounded-lg p-4"
      style={{ backgroundColor: bgColor }}
    >
      <div className="relative">
        {/* Wheel circle */}
        <div
          className="rounded-full"
          style={{
            border: `4px solid ${borderColor}`,
            height: displaySize,
            width: displaySize,
          }}
        >
          <div className="flex size-full items-center justify-center">
            <span
              className="text-center font-medium opacity-60"
              style={{
                color: borderColor,
                fontSize: `${fontSize}px`,
              }}
            >
              Wheel
            </span>
          </div>
        </div>
        {/* Pointer indicator */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-2">
          {pointer === "diamond" ? (
            <div
              className="size-4 rotate-45"
              style={{ backgroundColor: borderColor }}
            />
          ) : (
            <div
              style={{
                borderLeft: "8px solid transparent",
                borderRight: "8px solid transparent",
                borderTop: `12px solid ${borderColor}`,
                height: 0,
                width: 0,
              }}
            />
          )}
        </div>
      </div>
      <div className="flex flex-wrap justify-center gap-2 text-xs">
        <span className="rounded bg-black/10 px-2 py-0.5">
          {String(wheelSize)}px
        </span>
        <span className="rounded bg-black/10 px-2 py-0.5">
          {String(fontSize)}px font
        </span>
        <span className="rounded bg-black/10 px-2 py-0.5">{pointer}</span>
      </div>
    </div>
  );
}
