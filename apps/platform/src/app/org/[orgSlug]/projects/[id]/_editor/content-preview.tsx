export function NoSchemaPlaceholder({
  gameId,
  hasGameSchemas,
  section,
}: {
  gameId: string;
  hasGameSchemas: boolean;
  section: string;
}) {
  if (!hasGameSchemas) {
    return (
      <div className="rounded-lg border border-border border-dashed p-8 text-center">
        <p className="text-muted-foreground">
          The game &ldquo;{gameId}&rdquo; is not yet registered in the game
          registry. {section} editing will be available once the game is
          implemented.
        </p>
      </div>
    );
  }
  return (
    <div className="rounded-lg border border-border border-dashed p-8 text-center">
      <p className="text-muted-foreground">
        No {section} schema defined for this game.
      </p>
    </div>
  );
}

export function ContentPreview({
  content,
  gameId: _gameId,
}: {
  content: Record<string, unknown>;
  gameId: string;
}) {
  // When a game's PreviewComponent is available, render it here.
  // For now, show a JSON preview of the content data.
  const segments = content.segments as Record<string, unknown>[] | undefined;

  if (segments && segments.length > 0) {
    return (
      <div className="grid gap-2">
        {segments.map((seg, i) => (
          <div
            className="flex items-center gap-2 rounded-md border border-border p-2"
            key={`seg-${String(i)}`}
          >
            <div
              className="size-6 shrink-0 rounded"
              style={{
                backgroundColor: (seg.color as string) || "#e5e7eb",
              }}
            />
            <span className="truncate text-sm">
              {(seg.label as string) || `Segment ${String(i + 1)}`}
            </span>
            {seg.probability !== undefined && (
              <span className="ml-auto text-muted-foreground text-xs">
                {String(seg.probability)}%
              </span>
            )}
          </div>
        ))}
      </div>
    );
  }

  if (Object.keys(content).length === 0) {
    return (
      <p className="text-center text-muted-foreground text-sm">
        No content configured yet.
      </p>
    );
  }

  return (
    <pre className="overflow-auto rounded-md bg-muted p-3 text-xs">
      {JSON.stringify(content, null, 2)}
    </pre>
  );
}
