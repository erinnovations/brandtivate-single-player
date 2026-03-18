import type { GameSchemas } from "@brandtivate/game-registry/types";
import { SchemaRenderer } from "@brandtivate/schema-renderer/renderer";
import type { Preset } from "../../../../../../lib/game-schemas";
import {
  AUDIO_FIELD_OVERRIDES,
  AudioPresetSelector,
  AudioPreview,
} from "./audio-tab";
import { NoSchemaPlaceholder } from "./content-preview";

export function AudioTabContent({
  audio,
  audioPresets,
  gameId,
  gameSchemas,
  hasGameSchemas,
  onAudioChange,
  onAudioPresetSelect,
  persistEndpoint,
}: {
  audio: Record<string, unknown>;
  audioPresets: Preset[] | undefined;
  gameId: string;
  gameSchemas: GameSchemas | undefined;
  hasGameSchemas: boolean;
  onAudioChange: (path: string, value: unknown) => void;
  onAudioPresetSelect: (values: Record<string, unknown>) => void;
  persistEndpoint: string;
}) {
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
      <div>
        <h2 className="mb-4 font-medium text-lg">Audio</h2>
        {audioPresets && audioPresets.length > 0 && (
          <AudioPresetSelector
            currentAudio={audio}
            onSelect={onAudioPresetSelect}
            presets={audioPresets}
          />
        )}
        {gameSchemas?.audio ? (
          <SchemaRenderer
            fieldOverrides={AUDIO_FIELD_OVERRIDES}
            onValueChange={onAudioChange}
            persistEndpoint={`${persistEndpoint}?section=audio`}
            schema={gameSchemas.audio}
            values={audio}
          />
        ) : (
          <NoSchemaPlaceholder
            gameId={gameId}
            hasGameSchemas={hasGameSchemas}
            section="audio"
          />
        )}
      </div>
      <div className="rounded-lg border border-border bg-muted/30 p-4">
        <h3 className="mb-3 font-medium text-muted-foreground text-sm">
          Preview
        </h3>
        <AudioPreview audio={audio} />
      </div>
    </div>
  );
}
