"use client";

import { PhaserWrapper } from "@brandtivate/game-engine-phaser/wrapper";
import type { GameProps } from "@brandtivate/game-registry/types";
import { useMemo } from "react";
import type { PrizeWheelSessionState } from "./session-state";
import type {
  PrizeWheelAudio,
  PrizeWheelContent,
  PrizeWheelSettings,
  PrizeWheelTheme,
} from "./types";
import { WheelScene } from "./wheel-scene";

type PrizeWheelGameProps = GameProps<
  PrizeWheelContent,
  PrizeWheelSettings,
  PrizeWheelTheme,
  PrizeWheelAudio,
  PrizeWheelSessionState
>;

/**
 * Main Prize Wheel game component.
 * Wraps the Phaser WheelScene in the PhaserWrapper.
 */
export function PrizeWheelGame(props: PrizeWheelGameProps) {
  const {
    audio,
    branding,
    content,
    interactive,
    onAction,
    sessionState,
    settings,
    theme,
  } = props;

  const gameConfig = useMemo(
    () => ({
      scenes: [WheelScene],
    }),
    []
  );

  const gameProps = useMemo(
    () => ({
      audio,
      branding,
      content,
      interactive,
      sessionState,
      settings,
      theme,
    }),
    [audio, branding, content, interactive, sessionState, settings, theme]
  );

  const bgColor =
    theme.backgroundColor || branding.backgroundColor || "#1a1a2e";

  return (
    <div
      style={{
        backgroundColor: bgColor,
        height: "100%",
        position: "relative",
        width: "100%",
      }}
    >
      <PhaserWrapper
        className="prize-wheel-canvas"
        gameConfig={gameConfig}
        gameProps={gameProps}
        onAction={onAction}
      />
      {branding.logo && (
        // biome-ignore lint/performance/noImgElement: not a Next.js context
        <img
          alt="Brand logo"
          height={48}
          src={branding.logo}
          style={{
            height: "auto",
            left: 16,
            maxHeight: 48,
            maxWidth: 120,
            objectFit: "contain",
            position: "absolute",
            top: 16,
          }}
          width={120}
        />
      )}
    </div>
  );
}
