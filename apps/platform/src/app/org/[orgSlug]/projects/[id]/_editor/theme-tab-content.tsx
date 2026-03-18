import type { GameSchemas } from "@brandtivate/game-registry/types";
import { SchemaRenderer } from "@brandtivate/schema-renderer/renderer";
import type { Preset } from "../../../../../../lib/game-schemas";

import { NoSchemaPlaceholder } from "./content-preview";
import {
  THEME_FIELD_OVERRIDES,
  ThemePresetSelector,
  ThemePreview,
} from "./theme-tab";

export function ThemeTabContent({
  gameId,
  gameSchemas,
  hasGameSchemas,
  onPresetSelect,
  onThemeChange,
  persistEndpoint,
  theme,
  themePresets,
}: {
  gameId: string;
  gameSchemas: GameSchemas | undefined;
  hasGameSchemas: boolean;
  onPresetSelect: (values: Record<string, unknown>) => void;
  onThemeChange: (path: string, value: unknown) => void;
  persistEndpoint: string;
  theme: Record<string, unknown>;
  themePresets: Preset[] | undefined;
}) {
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
      <div>
        <h2 className="mb-4 font-medium text-lg">Theme</h2>
        {themePresets && themePresets.length > 0 && (
          <ThemePresetSelector
            currentTheme={theme}
            onSelect={onPresetSelect}
            presets={themePresets}
          />
        )}
        {gameSchemas?.theme ? (
          <SchemaRenderer
            fieldOverrides={THEME_FIELD_OVERRIDES}
            onValueChange={onThemeChange}
            persistEndpoint={`${persistEndpoint}?section=theme`}
            schema={gameSchemas.theme}
            values={theme}
          />
        ) : (
          <NoSchemaPlaceholder
            gameId={gameId}
            hasGameSchemas={hasGameSchemas}
            section="theme"
          />
        )}
      </div>
      <div className="rounded-lg border border-border bg-muted/30 p-4">
        <h3 className="mb-3 font-medium text-muted-foreground text-sm">
          Preview
        </h3>
        <ThemePreview theme={theme} />
      </div>
    </div>
  );
}
