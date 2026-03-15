import {
  audioSchema as prizeWheelAudioSchema,
  contentSchema as prizeWheelContentSchema,
  settingsSchema as prizeWheelSettingsSchema,
  themeSchema as prizeWheelThemeSchema,
} from "@brandtivate/prize-wheel/schemas";
import type { z } from "zod";

/**
 * Client-side registry of game schemas for use with SchemaRenderer.
 * When a new game is implemented, register its schemas here.
 *
 * Game server logic and components are registered separately
 * in game-registry.ts (server-side).
 */
interface GameSchemas {
  audioSchema: z.ZodType;
  contentSchema: z.ZodType;
  settingsSchema: z.ZodType;
  themeSchema: z.ZodType;
}

interface ThemePreset {
  name: string;
  values: Record<string, unknown>;
}

interface AudioPreset {
  name: string;
  values: Record<string, unknown>;
}

const schemas = new Map<string, GameSchemas>();
const presets = new Map<string, ThemePreset[]>();
const audioPresets = new Map<string, AudioPreset[]>();

export function registerGameSchemas(gameId: string, gameSchemas: GameSchemas) {
  schemas.set(gameId, gameSchemas);
}

export function registerThemePresets(
  gameId: string,
  gamePresets: ThemePreset[]
) {
  presets.set(gameId, gamePresets);
}

export function getGameSchemas(gameId: string): GameSchemas | undefined {
  return schemas.get(gameId);
}

export function getThemePresets(gameId: string): ThemePreset[] | undefined {
  return presets.get(gameId);
}

export function registerAudioPresets(
  gameId: string,
  gamePresets: AudioPreset[]
) {
  audioPresets.set(gameId, gamePresets);
}

export function getAudioPresets(gameId: string): AudioPreset[] | undefined {
  return audioPresets.get(gameId);
}

// --- Prize Wheel schemas (from @brandtivate/prize-wheel) ---

registerGameSchemas("prize-wheel", {
  audioSchema: prizeWheelAudioSchema,
  contentSchema: prizeWheelContentSchema,
  settingsSchema: prizeWheelSettingsSchema,
  themeSchema: prizeWheelThemeSchema,
});

registerAudioPresets("prize-wheel", [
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
]);

registerThemePresets("prize-wheel", [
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
]);
