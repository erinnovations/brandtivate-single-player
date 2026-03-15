"use client";

/**
 * Control mode: renders ControlComponent for remote play.
 * Used by single-control and BYOD modes.
 * In BYOD mode, only renders when it's the player's turn.
 */

import type { GameProps } from "@brandtivate/game-registry/types";
import type { ComponentType } from "react";

export interface ControlModeProps {
  /** The game's audio configuration */
  audio: GameProps["audio"];
  /** Branding configuration */
  branding: GameProps["branding"];
  /** The control component to render */
  ControlComponent: ComponentType<GameProps>;
  /** The game's content configuration */
  content: GameProps["content"];
  /** Callback when player performs an action */
  onAction: GameProps["onAction"];
  /** Player name (for BYOD queue info display) */
  playerName?: string;
  /** Current session state from the server */
  sessionState: GameProps["sessionState"];
  /** The game's settings configuration */
  settings: GameProps["settings"];
  /** Translation function for player-facing strings */
  t?: GameProps["t"];
  /** The game's theme configuration */
  theme: GameProps["theme"];
}

export function ControlMode({
  audio,
  branding,
  content,
  ControlComponent,
  onAction,
  sessionState,
  settings,
  t,
  theme,
}: ControlModeProps) {
  return (
    <ControlComponent
      audio={audio}
      branding={branding}
      content={content}
      interactive={true}
      onAction={onAction}
      sessionState={sessionState}
      settings={settings}
      t={t}
      theme={theme}
    />
  );
}
