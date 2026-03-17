import { Check, Loader2, X } from "lucide-react";

const LOCALE_OPTIONS: {
  description: string;
  flag: string;
  label: string;
  value: string;
}[] = [
  {
    description: "English (default)",
    flag: "\u{1F1EC}\u{1F1E7}",
    label: "English",
    value: "en",
  },
  {
    description: "Deutsch",
    flag: "\u{1F1E9}\u{1F1EA}",
    label: "German",
    value: "de",
  },
  {
    description: "Espa\u00F1ol",
    flag: "\u{1F1EA}\u{1F1F8}",
    label: "Spanish",
    value: "es",
  },
  {
    description: "Fran\u00E7ais",
    flag: "\u{1F1EB}\u{1F1F7}",
    label: "French",
    value: "fr",
  },
];

export function LocaleSelectionTab({
  onLocaleChange,
  saveStatus,
  selectedLocale,
}: {
  onLocaleChange: (locale: string) => void;
  saveStatus: "error" | "idle" | "saved" | "saving";
  selectedLocale: string;
}) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-medium text-lg">Player Language</h2>
          <p className="mt-1 text-muted-foreground text-sm">
            Set the language for player-facing content like forms, buttons, and
            queue messages.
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

      <div className="grid gap-3 sm:grid-cols-2">
        {LOCALE_OPTIONS.map((option) => {
          const isSelected = selectedLocale === option.value;
          return (
            <button
              className={`group relative flex items-center gap-4 rounded-xl border-2 p-4 text-left transition-all ${
                isSelected
                  ? "border-primary bg-primary/5 shadow-sm"
                  : "border-border hover:border-muted-foreground/30 hover:bg-muted/50"
              }`}
              key={option.value}
              onClick={() => onLocaleChange(option.value)}
              type="button"
            >
              <span className="text-3xl">{option.flag}</span>
              <div>
                <div className="font-medium text-sm">{option.label}</div>
                <div className="text-muted-foreground text-xs">
                  {option.description}
                </div>
              </div>
              {isSelected && (
                <Check className="absolute top-3 right-3 size-4 text-primary" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
