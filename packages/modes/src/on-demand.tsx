"use client";

/**
 * On-demand mode: renders GameComponent with interactive: true.
 * Each player gets their own independent session.
 */

import type { GameProps } from "@brandtivate/game-registry/types";
import type { ComponentType } from "react";
import type { GameData } from "./types";

export interface OnDemandModeProps {
  /** The game component to render */
  GameComponent: ComponentType<GameProps>;
  /** Common game data (audio, branding, content, etc.) */
  gameData: GameData;
}

export function OnDemandMode({ gameData, GameComponent }: OnDemandModeProps) {
  return <GameComponent {...gameData} interactive={true} />;
}
