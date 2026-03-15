import type {
  Branding,
  Engine,
  GalleryItem,
  Mode,
} from "@brandtivate/shared-types/types";
import type { ComponentType } from "react";
import type { z } from "zod";

/**
 * Props passed to all game components (game, control, preview).
 */
export interface GameProps<
  TContent = Record<string, unknown>,
  TSettings = Record<string, unknown>,
  TTheme = Record<string, unknown>,
  TAudio = Record<string, unknown>,
  TSessionState = Record<string, unknown>,
> {
  audio: TAudio;
  branding: Branding;
  content: TContent;
  interactive: boolean;
  onAction: (action: GameAction) => void;
  sessionState: TSessionState;
  settings: TSettings;
  /** Translation function for player-facing strings */
  t?: (key: string, params?: Record<string, string | number>) => string;
  theme: TTheme;
}

/**
 * Action sent from game/control components to the server.
 */
export interface GameAction {
  payload?: Record<string, unknown>;
  type: string;
}

/**
 * Result of handling an action on the server.
 */
export interface HandleActionResult<TState = Record<string, unknown>> {
  sideEffects?: SideEffect[];
  state: TState;
}

/**
 * Side effects returned by handleAction for the platform to execute.
 */
export type SideEffect =
  | { data: { body: string; subject: string; to: string }; type: "send-email" }
  | { data: { amount: number; prizeId: string }; type: "deduct-stock" }
  | {
      data: { code: string; couponId: string };
      type: "consume-coupon";
    };

/**
 * Server-side logic that each game must implement.
 */
export interface GameServerLogic<
  TContent = Record<string, unknown>,
  TSettings = Record<string, unknown>,
  TState = Record<string, unknown>,
> {
  /** Create the initial game state when a session starts */
  createInitialState(content: TContent, settings: TSettings): TState;

  /** Process a player action and return new state */
  handleAction(
    action: GameAction,
    currentState: TState,
    content: TContent,
    settings: TSettings
  ): HandleActionResult<TState>;
}

/**
 * A complete game registry entry. Each game package exports one of these.
 */
export interface GameRegistryEntry<
  TContent = Record<string, unknown>,
  TSettings = Record<string, unknown>,
  TTheme = Record<string, unknown>,
  TAudio = Record<string, unknown>,
  TState = Record<string, unknown>,
> {
  /** Zod schema for audio configuration */
  audioSchema: z.ZodType<TAudio>;

  /** Control component for remote play (single-control, BYOD) */
  ControlComponent: ComponentType<
    GameProps<TContent, TSettings, TTheme, TAudio, TState>
  >;

  /** Zod schema for game content (segments, prizes, etc.) */
  contentSchema: z.ZodType<TContent>;

  /** Brief description of the game */
  description: string;

  /** Render engine used by the game */
  engine: Engine;

  /** Game component for the main game view */
  GameComponent: ComponentType<
    GameProps<TContent, TSettings, TTheme, TAudio, TState>
  >;

  /** Gallery of screenshots/videos for the game picker */
  gallery: GalleryItem[];

  /** Unique identifier for the game */
  id: string;

  /** Display name */
  name: string;

  /** Preview component for project cards and editor */
  PreviewComponent: ComponentType<
    GameProps<TContent, TSettings, TTheme, TAudio, TState>
  >;

  /** Server-side game logic */
  server: GameServerLogic<TContent, TSettings, TState>;

  /** Zod schema for game settings */
  settingsSchema: z.ZodType<TSettings>;

  /** Modes this game supports */
  supportedModes: Mode[];

  /** Zod schema for theme configuration */
  themeSchema: z.ZodType<TTheme>;

  /** Thumbnail image URL for the game picker */
  thumbnail: string;

  /** Semantic version */
  version: string;
}
