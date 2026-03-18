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
 * Zod validation schemas for a game's configurable data.
 */
export interface GameSchemas<
  TContent = Record<string, unknown>,
  TSettings = Record<string, unknown>,
  TTheme = Record<string, unknown>,
  TAudio = Record<string, unknown>,
> {
  audio: z.ZodType<TAudio>;
  content: z.ZodType<TContent>;
  settings: z.ZodType<TSettings>;
  theme: z.ZodType<TTheme>;
}

/**
 * React components a game provides for different views.
 */
export interface GameComponents<
  TContent = Record<string, unknown>,
  TSettings = Record<string, unknown>,
  TTheme = Record<string, unknown>,
  TAudio = Record<string, unknown>,
  TState = Record<string, unknown>,
> {
  /** Control component for remote play (single-control, BYOD) */
  Control: ComponentType<
    GameProps<TContent, TSettings, TTheme, TAudio, TState>
  >;

  /** Main game view */
  Game: ComponentType<GameProps<TContent, TSettings, TTheme, TAudio, TState>>;

  /** Preview for project cards and editor */
  Preview: ComponentType<
    GameProps<TContent, TSettings, TTheme, TAudio, TState>
  >;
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
  /** React components for game, control, and preview views */
  components: GameComponents<TContent, TSettings, TTheme, TAudio, TState>;

  /** Brief description of the game */
  description: string;

  /** Render engine used by the game */
  engine: Engine;

  /** Gallery of screenshots/videos for the game picker */
  gallery: GalleryItem[];

  /** Unique identifier for the game */
  id: string;

  /** Display name */
  name: string;

  /** Zod validation schemas for content, settings, theme, and audio */
  schemas: GameSchemas<TContent, TSettings, TTheme, TAudio>;

  /** Server-side game logic */
  server: GameServerLogic<TContent, TSettings, TState>;

  /** Modes this game supports */
  supportedModes: Mode[];

  /** Thumbnail image URL for the game picker */
  thumbnail: string;

  /** Semantic version */
  version: string;
}
