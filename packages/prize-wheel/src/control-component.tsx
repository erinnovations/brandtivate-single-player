"use client";

import type { GameProps } from "@brandtivate/game-registry/types";
import type { PrizeWheelSessionState } from "./session-state";
import type {
  PrizeWheelAudio,
  PrizeWheelContent,
  PrizeWheelSettings,
  PrizeWheelTheme,
} from "./types";

type PrizeWheelControlProps = GameProps<
  PrizeWheelContent,
  PrizeWheelSettings,
  PrizeWheelTheme,
  PrizeWheelAudio,
  PrizeWheelSessionState
>;

/**
 * Control component for remote play (single-control and BYOD modes).
 * Renders a spin button and shows current state/results.
 */
export function PrizeWheelControl(props: PrizeWheelControlProps) {
  const { branding, onAction, sessionState } = props;
  const t = props.t ?? ((k: string) => k);

  const primaryColor = branding.primaryColor || "#6366f1";
  const secondaryColor = branding.secondaryColor || "#4f46e5";
  const { playerName, result, spinning, turnInfo } = sessionState;

  return (
    <div
      style={{
        alignItems: "center",
        background: `linear-gradient(135deg, ${primaryColor}22 0%, ${secondaryColor}22 100%)`,
        display: "flex",
        flexDirection: "column",
        gap: 20,
        justifyContent: "center",
        minHeight: "100vh",
        padding: 24,
      }}
    >
      {branding.logo && (
        // biome-ignore lint/performance/noImgElement: not a Next.js context
        <img
          alt="Brand logo"
          height={64}
          src={branding.logo}
          style={{
            height: "auto",
            maxHeight: 64,
            maxWidth: 180,
            objectFit: "contain",
          }}
          width={180}
        />
      )}

      {playerName && (
        <div
          style={{
            color: primaryColor,
            fontSize: 18,
            fontWeight: 600,
          }}
        >
          {playerName}
        </div>
      )}

      {turnInfo && (
        <div
          style={{
            backgroundColor: `${primaryColor}18`,
            border: `1px solid ${primaryColor}33`,
            borderRadius: 8,
            color: primaryColor,
            fontSize: 14,
            padding: "8px 16px",
          }}
        >
          {t("control.turn", {
            position: turnInfo.position,
            total: turnInfo.total,
          })}
        </div>
      )}

      <button
        disabled={spinning}
        onClick={() => onAction({ type: "spin" })}
        style={{
          backgroundColor: spinning ? "#9ca3af" : primaryColor,
          border: "none",
          borderRadius: 16,
          boxShadow: spinning ? "none" : `0 4px 14px ${primaryColor}66`,
          color: "#fff",
          cursor: spinning ? "not-allowed" : "pointer",
          fontSize: 24,
          fontWeight: "bold",
          opacity: spinning ? 0.7 : 1,
          padding: "20px 48px",
          transition: "all 0.2s ease",
        }}
        type="button"
      >
        {spinning ? t("wheel.spinning") : t("wheel.spin")}
      </button>

      {result?.label && !spinning && (
        <div
          style={{
            backgroundColor: "#fff",
            border: `2px solid ${primaryColor}`,
            borderRadius: 12,
            color: primaryColor,
            fontSize: 20,
            fontWeight: "bold",
            padding: "16px 32px",
            textAlign: "center",
          }}
        >
          {result.label}
        </div>
      )}
    </div>
  );
}
