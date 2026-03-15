"use client";

import * as Phaser from "phaser";
import { useCallback, useEffect, useRef } from "react";
import type { PhaserGameConfig } from "./types";
import { BRIDGE_KEYS } from "./types";

interface PhaserWrapperProps {
  /** CSS class name for the container div */
  className?: string;
  /** Phaser game configuration */
  gameConfig: PhaserGameConfig;
  /** Game props to pass into Phaser scenes via the registry bridge */
  gameProps: Record<string, unknown>;
  /** Callback for actions emitted from Phaser scenes */
  onAction: (action: {
    payload?: Record<string, unknown>;
    type: string;
  }) => void;
}

/**
 * React wrapper that mounts a Phaser game instance into a canvas element.
 *
 * Passes gameProps and onAction into Phaser via `game.registry` so scenes
 * can read config and emit actions back to React.
 *
 * Handles resize/responsive behavior and cleanup on unmount.
 */
export function PhaserWrapper({
  className,
  gameConfig,
  gameProps,
  onAction,
}: PhaserWrapperProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const gameRef = useRef<Phaser.Game | null>(null);
  const onActionRef = useRef(onAction);
  const gamePropsRef = useRef(gameProps);

  // Keep refs current without triggering re-creation
  onActionRef.current = onAction;
  gamePropsRef.current = gameProps;

  const stableOnAction = useCallback(
    (action: { payload?: Record<string, unknown>; type: string }) => {
      onActionRef.current(action);
    },
    []
  );

  // Create and destroy the Phaser game instance
  useEffect(() => {
    const container = containerRef.current;
    if (!container) {
      return;
    }

    const { width, height } = container.getBoundingClientRect();

    const game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: container,
      width: Math.floor(width) || 800,
      height: Math.floor(height) || 600,
      transparent: true,
      scale: {
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.CENTER_BOTH,
      },
      ...gameConfig.config,
      scene: gameConfig.scenes,
    });

    // Set bridge data on the Phaser registry
    game.registry.set(BRIDGE_KEYS.GAME_PROPS, gamePropsRef.current);
    game.registry.set(BRIDGE_KEYS.ON_ACTION, stableOnAction);

    gameRef.current = game;

    return () => {
      game.destroy(true);
      gameRef.current = null;
    };
    // Only re-create when gameConfig changes (scenes/config identity)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameConfig, stableOnAction]);

  // Update bridge data when gameProps change (without recreating the game)
  useEffect(() => {
    const game = gameRef.current;
    if (!game) {
      return;
    }

    game.registry.set(BRIDGE_KEYS.GAME_PROPS, gameProps);
    game.events.emit("bridgeUpdate", gameProps);
  }, [gameProps]);

  return (
    <div
      className={className}
      ref={containerRef}
      style={{ width: "100%", height: "100%" }}
    />
  );
}
