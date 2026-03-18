"use client";

import * as Phaser from "phaser";
import { useCallback, useEffect, useRef } from "react";
import type { BridgeAction, PhaserBridgeData, PhaserGameConfig } from "./types";
import { BRIDGE_KEYS } from "./types";

interface PhaserWrapperProps extends PhaserBridgeData {
  className?: string;
  gameConfig: PhaserGameConfig;
}

/**
 * React wrapper that mounts a Phaser game instance.
 *
 * Uses a custom Scene subclass that injects bridge data via the
 * callbacks config, ensuring data is available before scene.create().
 *
 * NOTE: `gameConfig` must be referentially stable (e.g. via useMemo)
 * — a new reference will destroy and recreate the entire Phaser game.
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

  onActionRef.current = onAction;
  gamePropsRef.current = gameProps;

  const stableOnAction = useCallback((action: BridgeAction) => {
    onActionRef.current(action);
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) {
      return;
    }

    // Clean up any leftover canvas from strict mode
    while (container.firstChild) {
      container.removeChild(container.firstChild);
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
      callbacks: {
        preBoot: (bootGame) => {
          bootGame.registry.set(BRIDGE_KEYS.GAME_PROPS, gamePropsRef.current);
          bootGame.registry.set(BRIDGE_KEYS.ON_ACTION, stableOnAction);
        },
      },
    });

    gameRef.current = game;

    return () => {
      game.destroy(true);
      gameRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameConfig, stableOnAction]);

  useEffect(() => {
    const game = gameRef.current;
    if (!game) {
      return;
    }
    game.registry.set(BRIDGE_KEYS.GAME_PROPS, gameProps);
    game.events.emit(BRIDGE_KEYS.BRIDGE_UPDATE, gameProps);
  }, [gameProps]);

  return (
    <div
      className={className}
      ref={containerRef}
      style={{ width: "100%", height: "100%" }}
    />
  );
}
