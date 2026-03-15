import type Phaser from "phaser";

/**
 * Config passed from React to initialize a Phaser game.
 */
export interface PhaserGameConfig {
  /** Additional Phaser config overrides */
  config?: Partial<Phaser.Types.Core.GameConfig>;
  /** Phaser scene classes to use */
  scenes: Array<new () => Phaser.Scene>;
}

/**
 * Bridge interface for passing data from React into Phaser scenes.
 * Scenes access this via `this.game.registry`.
 */
export interface PhaserBridgeData {
  /** Game props (content, settings, theme, audio, branding, etc.) */
  gameProps: Record<string, unknown>;
  /** Callback for emitting actions from Phaser back to React */
  onAction: (action: {
    payload?: Record<string, unknown>;
    type: string;
  }) => void;
}

/**
 * Registry keys used by the Phaser-React bridge.
 */
export const BRIDGE_KEYS = {
  GAME_PROPS: "__bridge_gameProps",
  ON_ACTION: "__bridge_onAction",
} as const;
