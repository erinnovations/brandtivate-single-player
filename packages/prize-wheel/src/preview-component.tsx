"use client";

import type { GameProps } from "@brandtivate/game-registry/types";
import type { PrizeWheelSessionState } from "./session-state";
import type {
  PrizeWheelAudio,
  PrizeWheelContent,
  PrizeWheelSettings,
  PrizeWheelTheme,
} from "./types";

type PrizeWheelPreviewProps = GameProps<
  PrizeWheelContent,
  PrizeWheelSettings,
  PrizeWheelTheme,
  PrizeWheelAudio,
  PrizeWheelSessionState
>;

/**
 * Lightweight preview component for project cards and the editor sidebar.
 * Renders a simple SVG wheel — no Phaser overhead.
 */
export function PrizeWheelPreview(props: PrizeWheelPreviewProps) {
  const { content, theme } = props;
  const { segments } = content;
  const segCount = segments.length;
  const size = 200;
  const cx = size / 2;
  const cy = size / 2;
  const radius = size * 0.42;

  if (segCount === 0) {
    return (
      <div
        style={{
          alignItems: "center",
          display: "flex",
          height: size,
          justifyContent: "center",
          width: size,
        }}
      >
        No segments
      </div>
    );
  }

  const anglePerSeg = (Math.PI * 2) / segCount;

  const segmentPaths = segments.map((seg, i) => {
    const startAngle = i * anglePerSeg - Math.PI / 2;
    const endAngle = startAngle + anglePerSeg;
    const x1 = cx + Math.cos(startAngle) * radius;
    const y1 = cy + Math.sin(startAngle) * radius;
    const x2 = cx + Math.cos(endAngle) * radius;
    const y2 = cy + Math.sin(endAngle) * radius;
    const largeArc = anglePerSeg > Math.PI ? 1 : 0;

    const d = [
      `M ${cx} ${cy}`,
      `L ${x1} ${y1}`,
      `A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2}`,
      "Z",
    ].join(" ");

    const midAngle = startAngle + anglePerSeg / 2;
    const labelDist = radius * 0.6;
    const lx = cx + Math.cos(midAngle) * labelDist;
    const ly = cy + Math.sin(midAngle) * labelDist;
    const rotDeg = (midAngle * 180) / Math.PI + 90;

    return (
      <g key={`seg-${seg.label}-${seg.color}`}>
        <path
          d={d}
          fill={seg.color || "#888"}
          stroke={theme.wheelBorderColor || "#fff"}
          strokeWidth={1}
        />
        {segCount <= 12 && (
          <text
            dominantBaseline="middle"
            fill="#fff"
            fontSize={Math.min(10, 80 / segCount)}
            fontWeight="bold"
            stroke="#000"
            strokeWidth={0.3}
            textAnchor="middle"
            transform={`rotate(${rotDeg}, ${lx}, ${ly})`}
            x={lx}
            y={ly}
          >
            {seg.label.length > 8 ? `${seg.label.slice(0, 7)}…` : seg.label}
          </text>
        )}
      </g>
    );
  });

  return (
    <svg
      aria-label="Prize Wheel preview"
      height={size}
      role="img"
      viewBox={`0 0 ${size} ${size}`}
      width={size}
    >
      <title>Prize Wheel Preview</title>
      <circle
        cx={cx}
        cy={cy}
        fill="none"
        r={radius}
        stroke={theme.wheelBorderColor || "#fff"}
        strokeWidth={2}
      />
      {segmentPaths}
      {/* Pointer */}
      <polygon
        fill={theme.wheelBorderColor || "#ff4444"}
        points={`${cx},${cy - radius - 8} ${cx - 6},${cy - radius + 4} ${cx + 6},${cy - radius + 4}`}
      />
      {/* Center hub */}
      <circle cx={cx} cy={cy} fill="#333" r={radius * 0.07} />
    </svg>
  );
}
