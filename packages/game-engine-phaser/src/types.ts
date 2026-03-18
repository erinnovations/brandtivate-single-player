import type Phaser from "phaser";

/**
 * Action emitted from a Phaser scene back to React.
 */
export interface BridgeAction {
  payload?: Record<string, unknown>;
  type: string;
}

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
  onAction: (action: BridgeAction) => void;
}

/**
 * Registry keys and event names used by the Phaser-React bridge.
 */
export const BRIDGE_KEYS = {
  BRIDGE_UPDATE: "__bridge_update",
  GAME_PROPS: "__bridge_gameProps",
  ON_ACTION: "__bridge_onAction",
} as const;
