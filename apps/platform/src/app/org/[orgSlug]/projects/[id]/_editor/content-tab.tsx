import type { GameSchemas } from "@brandtivate/game-registry/types";
import { SchemaRenderer } from "@brandtivate/schema-renderer/renderer";
import type { FieldOverride } from "@brandtivate/schema-renderer/types";

import { ContentPreview, NoSchemaPlaceholder } from "./content-preview";

export function ContentTab({
  content,
  contentFieldOverrides,
  gameId,
  gameSchemas,
  hasGameSchemas,
  onContentChange,
  persistEndpoint,
}: {
  content: Record<string, unknown>;
  contentFieldOverrides: Record<string, FieldOverride>;
  gameId: string;
  gameSchemas: GameSchemas | undefined;
  hasGameSchemas: boolean;
  onContentChange: (path: string, value: unknown) => void;
  persistEndpoint: string;
}) {
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_400px]">
      <div>
        <h2 className="mb-4 font-medium text-lg">Game Content</h2>
        {gameSchemas?.content ? (
          <SchemaRenderer
            fieldOverrides={contentFieldOverrides}
            onValueChange={onContentChange}
            persistEndpoint={`${persistEndpoint}?section=content`}
            schema={gameSchemas.content}
            values={content}
          />
        ) : (
          <NoSchemaPlaceholder
            gameId={gameId}
            hasGameSchemas={hasGameSchemas}
            section="content"
          />
        )}
      </div>
      {/* Preview panel */}
      <div className="rounded-lg border border-border bg-muted/30 p-4">
        <h3 className="mb-3 font-medium text-muted-foreground text-sm">
          Preview
        </h3>
        <ContentPreview content={content} gameId={gameId} />
      </div>
    </div>
  );
}
