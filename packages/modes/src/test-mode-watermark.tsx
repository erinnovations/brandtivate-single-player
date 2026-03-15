"use client";

/**
 * Test mode watermark overlay for draft projects.
 * Renders a prominent "TEST MODE" watermark across the game
 * without blocking user interaction (pointer-events: none).
 */

const WATERMARK_KEYS = Array.from({ length: 24 }, (_, i) => `wm-${i}`);

export function TestModeWatermark() {
  return (
    <div
      aria-hidden="true"
      style={{
        bottom: 0,
        left: 0,
        overflow: "hidden",
        pointerEvents: "none",
        position: "absolute",
        right: 0,
        top: 0,
        zIndex: 9999,
      }}
    >
      {/* Diagonal repeating watermark pattern */}
      <div
        style={{
          alignItems: "center",
          display: "flex",
          flexWrap: "wrap",
          gap: "60px",
          height: "200%",
          justifyContent: "center",
          left: "-50%",
          position: "absolute",
          top: "-50%",
          transform: "rotate(-30deg)",
          width: "200%",
        }}
      >
        {WATERMARK_KEYS.map((key) => (
          <span
            key={key}
            style={{
              color: "rgba(255, 0, 0, 0.15)",
              fontSize: "48px",
              fontWeight: 900,
              letterSpacing: "8px",
              textTransform: "uppercase",
              userSelect: "none",
              whiteSpace: "nowrap",
            }}
          >
            TEST MODE
          </span>
        ))}
      </div>

      {/* Fixed banner at top center */}
      <div
        style={{
          backgroundColor: "rgba(220, 38, 38, 0.9)",
          borderRadius: "0 0 8px 8px",
          color: "white",
          fontSize: "13px",
          fontWeight: 700,
          left: "50%",
          letterSpacing: "2px",
          padding: "6px 20px",
          position: "absolute",
          textTransform: "uppercase",
          top: 0,
          transform: "translateX(-50%)",
        }}
      >
        TEST MODE — Activate to go live
      </div>
    </div>
  );
}
