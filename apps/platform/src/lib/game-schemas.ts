import type { GameSchemas } from "@brandtivate/game-registry/types";
import {
  audioSchema as prizeWheelAudioSchema,
  contentSchema as prizeWheelContentSchema,
  settingsSchema as prizeWheelSettingsSchema,
  themeSchema as prizeWheelThemeSchema,
} from "@brandtivate/prize-wheel/schemas";

export interface Preset {
  name: string;
  values: Record<string, unknown>;
}

interface GameSchemaEntry {
  audioPresets?: Preset[];
  schemas: GameSchemas;
  themePresets?: Preset[];
}

const registry = new Map<string, GameSchemaEntry>();

export function registerGameSchemas(
  gameId: string,
  entry: GameSchemaEntry
): void {
  registry.set(gameId, entry);
}

export function getGameSchemas(gameId: string): GameSchemas | undefined {
  return registry.get(gameId)?.schemas;
}

export function getThemePresets(gameId: string): Preset[] | undefined {
  return registry.get(gameId)?.themePresets;
}

export function getAudioPresets(gameId: string): Preset[] | undefined {
  return registry.get(gameId)?.audioPresets;
}

// --- Prize Wheel schemas (from @brandtivate/prize-wheel) ---

registerGameSchemas("prize-wheel", {
  schemas: {
    audio: prizeWheelAudioSchema,
    content: prizeWheelContentSchema,
    settings: prizeWheelSettingsSchema,
    theme: prizeWheelThemeSchema,
  },
  audioPresets: [
    {
      name: "Silent",
      values: {
        backgroundMusic: { loop: false, url: "", volume: 0 },
        spinSound: { url: "", volume: 0 },
        winSound: { url: "", volume: 0 },
      },
    },
    {
      name: "Subtle",
      values: {
        backgroundMusic: { loop: true, url: "", volume: 0.2 },
        spinSound: { url: "", volume: 0.4 },
        winSound: { url: "", volume: 0.5 },
      },
    },
    {
      name: "Energetic",
      values: {
        backgroundMusic: { loop: true, url: "", volume: 0.5 },
        spinSound: { url: "", volume: 0.7 },
        winSound: { url: "", volume: 0.8 },
      },
    },
    {
      name: "Full Volume",
      values: {
        backgroundMusic: { loop: true, url: "", volume: 0.8 },
        spinSound: { url: "", volume: 1 },
        winSound: { url: "", volume: 1 },
      },
    },
  ],
  themePresets: [
    {
      name: "Classic",
      values: {
        backgroundColor: "#ffffff",
        pointerStyle: "arrow",
        segmentFontSize: 16,
        wheelBorderColor: "#333333",
        wheelSize: 600,
      },
    },
    {
      name: "Neon",
      values: {
        backgroundColor: "#0a0a1a",
        pointerStyle: "triangle",
        segmentFontSize: 18,
        wheelBorderColor: "#00ff88",
        wheelSize: 600,
      },
    },
    {
      name: "Warm",
      values: {
        backgroundColor: "#fef3c7",
        pointerStyle: "arrow",
        segmentFontSize: 16,
        wheelBorderColor: "#b45309",
        wheelSize: 500,
      },
    },
    {
      name: "Corporate",
      values: {
        backgroundColor: "#f8fafc",
        pointerStyle: "diamond",
        segmentFontSize: 14,
        wheelBorderColor: "#1e40af",
        wheelSize: 550,
      },
    },
    {
      name: "Party",
      values: {
        backgroundColor: "#fdf2f8",
        pointerStyle: "triangle",
        segmentFontSize: 20,
        wheelBorderColor: "#db2777",
        wheelSize: 700,
      },
    },
  ],
});
