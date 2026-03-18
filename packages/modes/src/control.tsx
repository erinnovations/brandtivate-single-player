"use client";

/**
 * Control mode: renders ControlComponent for remote play.
 * Used by single-control and BYOD modes.
 * In BYOD mode, only renders when it's the player's turn.
 */

import type { GameProps } from "@brandtivate/game-registry/types";
import type { ComponentType } from "react";
import type { GameData } from "./types";

export interface ControlModeProps {
  /** The control component to render */
  ControlComponent: ComponentType<GameProps>;
  /** Common game data (audio, branding, content, etc.) */
  gameData: GameData;
  /** Player name (for BYOD queue info display) */
  playerName?: string;
  /** Translation function for player-facing strings */
  t?: GameProps["t"];
}

export function ControlMode({
  ControlComponent,
  gameData,
  t,
}: ControlModeProps) {
  return <ControlComponent {...gameData} interactive={true} t={t} />;
}
