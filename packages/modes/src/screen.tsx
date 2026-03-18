"use client";

/**
 * Screen mode: renders GameComponent with interactive: false on a big display.
 * Used by single-control and BYOD modes.
 * In BYOD mode, also displays a QR code and queue information.
 */

import type { GameProps } from "@brandtivate/game-registry/types";
import { QRCodeSVG } from "qrcode.react";
import type { ComponentType } from "react";
import type { GameData, QueueState } from "./types";

type TranslateFn = (
  key: string,
  params?: Record<string, string | number>
) => string;

const fallbackT: TranslateFn = (key) => key;

export interface ScreenModeProps {
  /** The game component to render */
  GameComponent: ComponentType<GameProps>;
  /** Common game data (audio, branding, content, etc.) */
  gameData: GameData;
  /** URL to encode in QR code (BYOD and single-control) */
  qrUrl?: string;
  /** Queue state (BYOD mode only) */
  queue?: QueueState | null;
  /** Whether to show the QR code overlay */
  showQr?: boolean;
  /** Translation function for player-facing strings */
  t?: TranslateFn;
}

export function ScreenMode({
  gameData,
  GameComponent,
  queue,
  qrUrl,
  showQr = false,
  t = fallbackT,
}: ScreenModeProps) {
  return (
    <div
      style={{
        height: "100vh",
        position: "relative",
        width: "100vw",
      }}
    >
      <GameComponent {...gameData} interactive={false} />

      {showQr && qrUrl ? (
        <div
          style={{
            alignItems: "center",
            backgroundColor: "rgba(0, 0, 0, 0.7)",
            borderRadius: "16px",
            bottom: "24px",
            display: "flex",
            flexDirection: "column",
            gap: "12px",
            padding: "20px",
            position: "absolute",
            right: "24px",
          }}
        >
          <QrCodeDisplay url={qrUrl} />
          <span
            style={{
              color: "white",
              fontSize: "14px",
              fontWeight: 600,
            }}
          >
            {t("screen.scanToPlay")}
          </span>
        </div>
      ) : null}

      {queue && queue.entries.length > 0 ? (
        <div
          style={{
            backgroundColor: "rgba(0, 0, 0, 0.7)",
            borderRadius: "16px",
            bottom: "24px",
            color: "white",
            display: "flex",
            flexDirection: "column",
            gap: "8px",
            left: "24px",
            padding: "16px 20px",
            position: "absolute",
          }}
        >
          <span style={{ fontSize: "14px", fontWeight: 600 }}>
            {t("queue.count", {
              count: queue.entries.length,
            })}
          </span>
          {queue.currentPlayerId ? (
            <span style={{ color: "#4ade80", fontSize: "13px" }}>
              {t("queue.nowPlaying")} {getCurrentPlayerName(queue)}
            </span>
          ) : null}
          {queue.entries.slice(0, 5).map((entry) => (
            <span
              key={entry.playerId}
              style={{ color: "#d1d5db", fontSize: "12px" }}
            >
              {entry.playerName}
            </span>
          ))}
          {queue.entries.length > 5 ? (
            <span style={{ color: "#9ca3af", fontSize: "11px" }}>
              {t("queue.more", {
                n: queue.entries.length - 5,
              })}
            </span>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

function getCurrentPlayerName(queue: QueueState): string {
  if (!queue.currentPlayerId) {
    return "";
  }
  return "Player";
}

function QrCodeDisplay({ url }: { url: string }) {
  return (
    <div
      style={{
        alignItems: "center",
        backgroundColor: "white",
        borderRadius: "8px",
        display: "flex",
        height: "160px",
        justifyContent: "center",
        overflow: "hidden",
        padding: "8px",
        width: "160px",
      }}
    >
      <QRCodeSVG
        bgColor="white"
        fgColor="black"
        level="M"
        size={144}
        value={url}
      />
    </div>
  );
}
