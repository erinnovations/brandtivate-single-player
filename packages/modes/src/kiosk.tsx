"use client";

/**
 * Kiosk mode: renders GameComponent with interactive: true on a single device.
 * After each play completes, the session can be reset for the next player.
 */

import type { GameProps } from "@brandtivate/game-registry/types";
import type { ComponentType } from "react";
import type { GameData } from "./types";

export interface KioskModeProps {
  /** The game component to render */
  GameComponent: ComponentType<GameProps>;
  /** Common game data (audio, branding, content, etc.) */
  gameData: GameData;
}

export function KioskMode({ gameData, GameComponent }: KioskModeProps) {
  return <GameComponent {...gameData} interactive={true} />;
}
