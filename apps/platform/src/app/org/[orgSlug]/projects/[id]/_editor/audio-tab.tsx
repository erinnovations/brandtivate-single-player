import type { FieldOverride } from "@brandtivate/schema-renderer/types";
import { Pause, Play, Volume2 } from "lucide-react";
import { useCallback, useRef, useState } from "react";

export const AUDIO_FIELD_OVERRIDES: Record<string, FieldOverride> = {
  "backgroundMusic.url": {
    accept: "audio/*",
    label: "Audio File",
    type: "file",
  },
  "backgroundMusic.volume": {
    label: "Volume",
    max: 1,
    min: 0,
    step: 0.05,
    type: "slider",
  },
  "spinSound.url": { accept: "audio/*", label: "Audio File", type: "file" },
  "spinSound.volume": {
    label: "Volume",
    max: 1,
    min: 0,
    step: 0.05,
    type: "slider",
  },
  "winSound.url": { accept: "audio/*", label: "Audio File", type: "file" },
  "winSound.volume": {
    label: "Volume",
    max: 1,
    min: 0,
    step: 0.05,
    type: "slider",
  },
};

interface AudioPreset {
  name: string;
  values: Record<string, unknown>;
}

export function AudioPresetSelector({
  currentAudio,
  onSelect,
  presets,
}: {
  currentAudio: Record<string, unknown>;
  onSelect: (values: Record<string, unknown>) => void;
  presets: AudioPreset[];
}) {
  return (
    <div className="mb-6">
      <h3 className="mb-2 font-medium text-sm">Audio Presets</h3>
      <div className="flex flex-wrap gap-2">
        {presets.map((preset) => {
          const isActive =
            JSON.stringify(currentAudio) === JSON.stringify(preset.values);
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
              <Volume2 className="size-3.5" />
              {preset.name}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function AudioSlotPreview({
  label,
  slot,
}: {
  label: string;
  slot: Record<string, unknown> | undefined;
}) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const url = slot?.url as string | undefined;
  const volume = (slot?.volume as number) ?? 0.5;

  const togglePlay = useCallback(() => {
    if (!(url && audioRef.current)) {
      return;
    }
    if (playing) {
      audioRef.current.pause();
      setPlaying(false);
    } else {
      audioRef.current.volume = volume;
      audioRef.current.play().catch(() => undefined);
      setPlaying(true);
    }
  }, [playing, url, volume]);

  const handleEnded = useCallback(() => {
    setPlaying(false);
  }, []);

  return (
    <div className="flex items-center gap-3 rounded-md border border-border p-3">
      <button
        className={`flex size-8 shrink-0 items-center justify-center rounded-full transition-colors ${
          url
            ? "bg-primary text-primary-foreground hover:bg-primary/90"
            : "cursor-not-allowed bg-muted text-muted-foreground"
        }`}
        disabled={!url}
        onClick={togglePlay}
        type="button"
      >
        {playing ? (
          <Pause className="size-3.5" />
        ) : (
          <Play className="ml-0.5 size-3.5" />
        )}
      </button>
      <div className="min-w-0 flex-1">
        <p className="font-medium text-sm">{label}</p>
        <p className="truncate text-muted-foreground text-xs">
          {url || "No audio set"}
        </p>
      </div>
      <span className="text-muted-foreground text-xs">
        {Math.round(volume * 100)}%
      </span>
      {url && (
        // biome-ignore lint/a11y/useMediaCaption: preview audio player, no captions needed
        <audio onEnded={handleEnded} ref={audioRef} src={url} />
      )}
    </div>
  );
}

export function AudioPreview({ audio }: { audio: Record<string, unknown> }) {
  const spinSound = audio.spinSound as Record<string, unknown> | undefined;
  const winSound = audio.winSound as Record<string, unknown> | undefined;
  const backgroundMusic = audio.backgroundMusic as
    | Record<string, unknown>
    | undefined;

  return (
    <div className="grid gap-3">
      <AudioSlotPreview label="Spin Sound" slot={spinSound} />
      <AudioSlotPreview label="Win Sound" slot={winSound} />
      <AudioSlotPreview label="Background Music" slot={backgroundMusic} />
      {Boolean(backgroundMusic?.loop) && (
        <p className="text-center text-muted-foreground text-xs">
          Background music will loop
        </p>
      )}
    </div>
  );
}
