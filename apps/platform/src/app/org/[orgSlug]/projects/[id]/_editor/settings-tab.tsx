import type { GameSchemas } from "@brandtivate/game-registry/types";
import { SchemaRenderer } from "@brandtivate/schema-renderer/renderer";

import { NoSchemaPlaceholder } from "./content-preview";

export function SettingsTab({
  gameId,
  gameSchemas,
  hasGameSchemas,
  onSettingsChange,
  persistEndpoint,
  settings,
}: {
  gameId: string;
  gameSchemas: GameSchemas | undefined;
  hasGameSchemas: boolean;
  onSettingsChange: (path: string, value: unknown) => void;
  persistEndpoint: string;
  settings: Record<string, unknown>;
}) {
  return (
    <div>
      <h2 className="mb-4 font-medium text-lg">Game Settings</h2>
      {gameSchemas?.settings ? (
        <SchemaRenderer
          onValueChange={onSettingsChange}
          persistEndpoint={`${persistEndpoint}?section=settings`}
          schema={gameSchemas.settings}
          values={settings}
        />
      ) : (
        <NoSchemaPlaceholder
          gameId={gameId}
          hasGameSchemas={hasGameSchemas}
          section="settings"
        />
      )}
    </div>
  );
}
