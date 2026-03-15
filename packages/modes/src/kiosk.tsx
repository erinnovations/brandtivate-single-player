"use client";

/**
 * Kiosk mode: renders GameComponent with interactive: true on a single device.
 * After each play completes, the session can be reset for the next player.
 */

import type { GameProps } from "@brandtivate/game-registry/types";
import type { ComponentType } from "react";

export interface KioskModeProps {
  /** The game's audio configuration */
  audio: GameProps["audio"];
  /** Branding configuration */
  branding: GameProps["branding"];
  /** The game's content configuration */
  content: GameProps["content"];
  /** The game component to render */
  GameComponent: ComponentType<GameProps>;
  /** Callback when player performs an action */
  onAction: GameProps["onAction"];
  /** Current session state from the server */
  sessionState: GameProps["sessionState"];
  /** The game's settings configuration */
  settings: GameProps["settings"];
  /** The game's theme configuration */
  theme: GameProps["theme"];
}

export function KioskMode({
  audio,
  branding,
  content,
  GameComponent,
  onAction,
  sessionState,
  settings,
  theme,
}: KioskModeProps) {
  return (
    <GameComponent
      audio={audio}
      branding={branding}
      content={content}
      interactive={true}
      onAction={onAction}
      sessionState={sessionState}
      settings={settings}
      theme={theme}
    />
  );
}
