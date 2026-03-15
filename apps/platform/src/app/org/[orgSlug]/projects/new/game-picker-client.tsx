"use client";

import type {
  Engine,
  GalleryItem,
  Mode,
} from "@brandtivate/shared-types/types";
import { Badge } from "@brandtivate/ui/components/badge";
import { Button } from "@brandtivate/ui/components/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@brandtivate/ui/components/dialog";
import { Input } from "@brandtivate/ui/components/input";
import { Label } from "@brandtivate/ui/components/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@brandtivate/ui/components/select";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useRef, useState } from "react";

interface SerializedGame {
  description: string;
  engine: Engine;
  gallery: GalleryItem[];
  id: string;
  name: string;
  supportedModes: Mode[];
  thumbnail: string;
  version: string;
}

interface GamePickerClientProps {
  games: SerializedGame[];
  orgId: string;
  orgSlug: string;
}

const MODE_LABELS: Record<string, string> = {
  byod: "BYOD",
  kiosk: "Kiosk",
  "on-demand": "On-Demand",
  "single-control": "Single Control",
};

const MODE_DESCRIPTIONS: Record<string, string> = {
  byod: "Players scan a QR code and play on their own device",
  kiosk: "Single device with the game running full-screen",
  "on-demand": "Each player gets their own independent game session",
  "single-control": "Big screen display with a separate control device",
};

const ENGINE_LABELS: Record<string, string> = {
  phaser: "Phaser.js",
  react: "React",
};

function getModeLabel(mode: string): string {
  return MODE_LABELS[mode] ?? mode;
}

function GalleryCarousel({ gallery }: { gallery: GalleryItem[] }) {
  const [current, setCurrent] = useState(0);
  const videoRef = useRef<HTMLVideoElement>(null);

  if (gallery.length === 0) {
    return null;
  }

  const item = gallery[current];
  if (!item) {
    return null;
  }

  const hasPrev = current > 0;
  const hasNext = current < gallery.length - 1;

  return (
    <div className="relative overflow-hidden rounded-lg bg-muted/30">
      {/* Media */}
      <div className="relative aspect-video">
        {item.type === "video" ? (
          <video
            className="size-full object-cover"
            controls
            key={item.url}
            ref={videoRef}
            src={item.url}
          >
            <track kind="captions" label="Captions" />
          </video>
        ) : (
          // biome-ignore lint/performance/noImgElement: external CDN URLs
          // biome-ignore lint/correctness/useImageSize: sized by parent
          <img
            alt={item.alt ?? "Game screenshot"}
            className="size-full object-cover"
            key={item.url}
            src={item.url}
          />
        )}
      </div>

      {/* Navigation arrows */}
      {gallery.length > 1 && (
        <>
          <button
            className="absolute top-1/2 left-2 flex size-8 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-sm transition-opacity hover:bg-black/70 disabled:opacity-30"
            disabled={!hasPrev}
            onClick={() => setCurrent((c) => c - 1)}
            type="button"
          >
            <svg
              className="size-4"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <title>Previous</title>
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>
          <button
            className="absolute top-1/2 right-2 flex size-8 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-sm transition-opacity hover:bg-black/70 disabled:opacity-30"
            disabled={!hasNext}
            onClick={() => setCurrent((c) => c + 1)}
            type="button"
          >
            <svg
              className="size-4"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <title>Next</title>
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>
        </>
      )}

      {/* Dot indicators */}
      {gallery.length > 1 && (
        <div className="absolute bottom-2 left-1/2 flex -translate-x-1/2 gap-1.5">
          {gallery.map((g, i) => (
            <button
              className={`size-1.5 rounded-full transition-all ${
                i === current
                  ? "scale-125 bg-white"
                  : "bg-white/50 hover:bg-white/70"
              }`}
              key={g.url}
              onClick={() => setCurrent(i)}
              type="button"
            >
              <span className="sr-only">Slide {String(i + 1)}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function GameThumbnail({ game }: { game: SerializedGame }) {
  if (game.thumbnail) {
    return (
      // biome-ignore lint/performance/noImgElement: external CDN URLs
      // biome-ignore lint/correctness/useImageSize: sized by parent
      <img
        alt={`${game.name} thumbnail`}
        className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
        src={game.thumbnail}
      />
    );
  }

  // Fallback gradient with game icon
  const gradients: Record<string, string> = {
    "prize-wheel": "from-violet-500/30 via-fuchsia-500/20 to-pink-500/30",
  };
  const gradient =
    gradients[game.id] ?? "from-sky-500/20 via-blue-500/20 to-indigo-500/30";

  return (
    <div
      className={`flex size-full items-center justify-center bg-gradient-to-br ${gradient}`}
    >
      <svg
        className="size-20 text-foreground/15"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1"
        viewBox="0 0 48 48"
      >
        <title>{game.name}</title>
        <circle cx="24" cy="24" r="18" />
        <circle cx="24" cy="24" r="3" />
        <line x1="24" x2="24" y1="6" y2="21" />
        <line x1="24" x2="24" y1="27" y2="42" />
        <line x1="6" x2="21" y1="24" y2="24" />
        <line x1="27" x2="42" y1="24" y2="24" />
      </svg>
    </div>
  );
}

function GameCard({
  game,
  onSelect,
}: {
  game: SerializedGame;
  onSelect: (game: SerializedGame) => void;
}) {
  return (
    <button
      className="group flex flex-col overflow-hidden rounded-xl border border-border/60 bg-card text-left shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-primary/30 hover:shadow-lg"
      onClick={() => onSelect(game)}
      type="button"
    >
      {/* Thumbnail */}
      <div className="relative aspect-[16/10] overflow-hidden border-border/40 border-b bg-muted/30">
        <GameThumbnail game={game} />
        {/* Engine badge */}
        <div className="absolute top-2.5 right-2.5">
          <Badge
            className="border-white/20 bg-black/40 text-[10px] text-white backdrop-blur-sm"
            variant="outline"
          >
            {ENGINE_LABELS[game.engine] ?? game.engine}
          </Badge>
        </div>
      </div>

      {/* Card body */}
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div>
          <h3 className="font-semibold text-base text-foreground leading-tight transition-colors group-hover:text-primary">
            {game.name}
          </h3>
          <p className="mt-1.5 line-clamp-2 text-muted-foreground text-sm leading-relaxed">
            {game.description}
          </p>
        </div>

        {/* Supported modes */}
        <div className="mt-auto flex flex-wrap gap-1.5 pt-1">
          {game.supportedModes.map((mode) => (
            <span
              className="inline-flex items-center rounded-md bg-muted/60 px-2 py-0.5 font-medium text-[11px] text-muted-foreground"
              key={mode}
            >
              {getModeLabel(mode)}
            </span>
          ))}
        </div>

        {/* Version */}
        <div className="text-[11px] text-muted-foreground/60">
          v{game.version}
        </div>
      </div>
    </button>
  );
}

function CreateProjectDialog({
  game,
  onClose,
  onCreated,
  orgId,
}: {
  game: SerializedGame;
  onClose: () => void;
  onCreated: (projectId: string) => void;
  orgId: string;
}) {
  const [name, setName] = useState(`My ${game.name}`);
  const [mode, setMode] = useState<string>(game.supportedModes[0] ?? "kiosk");
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");
  const [galleryOpen, setGalleryOpen] = useState(false);

  const handleCreate = useCallback(async () => {
    if (!name.trim()) {
      setError("Project name is required");
      return;
    }
    setCreating(true);
    setError("");

    try {
      const res = await fetch(`/api/orgs/${orgId}/projects`, {
        body: JSON.stringify({
          gameId: game.id,
          mode,
          name: name.trim(),
        }),
        headers: { "Content-Type": "application/json" },
        method: "POST",
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error ?? "Failed to create project");
        setCreating(false);
        return;
      }

      const data = await res.json();
      onCreated(data._id);
    } catch {
      setError("Something went wrong. Please try again.");
      setCreating(false);
    }
  }, [name, mode, orgId, game.id, onCreated]);

  const availableModes = game.supportedModes;

  return (
    <Dialog
      onOpenChange={(open) => {
        if (!open) {
          onClose();
        }
      }}
      open
    >
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Create {game.name} Project</DialogTitle>
          <DialogDescription>
            Set up your game project. You can customize everything after
            creation.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-5 py-2">
          {/* Gallery toggle */}
          {game.gallery.length > 0 && (
            <div>
              {galleryOpen ? (
                <div className="space-y-2">
                  <GalleryCarousel gallery={game.gallery} />
                  <button
                    className="text-muted-foreground text-xs hover:text-foreground"
                    onClick={() => setGalleryOpen(false)}
                    type="button"
                  >
                    Hide gallery
                  </button>
                </div>
              ) : (
                <button
                  className="flex items-center gap-1.5 text-primary text-sm hover:underline"
                  onClick={() => setGalleryOpen(true)}
                  type="button"
                >
                  <svg
                    className="size-4"
                    fill="none"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                  >
                    <title>Gallery</title>
                    <rect height="18" rx="2" ry="2" width="18" x="3" y="3" />
                    <circle cx="9" cy="9" r="2" />
                    <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
                  </svg>
                  View gallery ({String(game.gallery.length)} items)
                </button>
              )}
            </div>
          )}

          {/* Project name */}
          <div className="grid gap-2">
            <Label htmlFor="project-name">Project name</Label>
            <Input
              id="project-name"
              onChange={(e) => {
                setName(e.target.value);
                setError("");
              }}
              placeholder="e.g. ACME Trade Show 2026"
              value={name}
            />
          </div>

          {/* Mode selector */}
          <div className="grid gap-2">
            <Label htmlFor="project-mode">Play mode</Label>
            <Select onValueChange={(v) => setMode(v)} value={mode}>
              <SelectTrigger className="w-full" id="project-mode">
                <SelectValue placeholder="Select a mode" />
              </SelectTrigger>
              <SelectContent>
                {availableModes.map((m) => (
                  <SelectItem key={m} value={m}>
                    {getModeLabel(m)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {MODE_DESCRIPTIONS[mode] && (
              <p className="text-muted-foreground text-xs">
                {MODE_DESCRIPTIONS[mode]}
              </p>
            )}
          </div>

          {/* Error */}
          {error && <p className="text-destructive text-sm">{error}</p>}
        </div>

        <DialogFooter>
          <Button
            disabled={creating}
            onClick={onClose}
            type="button"
            variant="outline"
          >
            Cancel
          </Button>
          <Button
            disabled={creating || !name.trim()}
            onClick={handleCreate}
            type="button"
          >
            {creating ? "Creating..." : "Create Project"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-border/50 border-dashed bg-muted/20 px-8 py-20">
      <div className="flex size-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <svg
          className="size-8"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.5"
          viewBox="0 0 24 24"
        >
          <title>No games available</title>
          <rect height="18" rx="2" width="18" x="3" y="3" />
          <path d="M3 9h18" />
          <path d="M9 21V9" />
        </svg>
      </div>
      <h3 className="mt-5 font-semibold text-foreground text-lg">
        No games available
      </h3>
      <p className="mt-1.5 max-w-sm text-center text-muted-foreground text-sm">
        There are no games registered in the platform yet. Games will appear
        here once they are installed and configured.
      </p>
    </div>
  );
}

export function GamePickerClient({
  games,
  orgId,
  orgSlug,
}: GamePickerClientProps) {
  const router = useRouter();
  const [selectedGame, setSelectedGame] = useState<SerializedGame | null>(null);

  const handleCreated = useCallback(
    (projectId: string) => {
      router.push(`/org/${orgSlug}/projects/${projectId}`);
    },
    [router, orgSlug]
  );

  return (
    <div>
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button asChild size="icon-sm" variant="ghost">
          <Link href={`/org/${orgSlug}/projects`}>
            <svg
              className="size-4"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <title>Back</title>
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </Link>
        </Button>
        <div>
          <h1 className="font-semibold text-2xl tracking-tight">
            Choose a Game
          </h1>
          <p className="mt-1 text-muted-foreground text-sm">
            Select a game to create a new project. You can customize everything
            after.
          </p>
        </div>
      </div>

      {/* Game grid */}
      {games.length === 0 ? (
        <div className="mt-8">
          <EmptyState />
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {games.map((game) => (
            <GameCard game={game} key={game.id} onSelect={setSelectedGame} />
          ))}
        </div>
      )}

      {/* Create dialog */}
      {selectedGame && (
        <CreateProjectDialog
          game={selectedGame}
          onClose={() => setSelectedGame(null)}
          onCreated={handleCreated}
          orgId={orgId}
        />
      )}
    </div>
  );
}
