import type { Branding } from "@brandtivate/shared-types/types";
// biome-ignore lint/performance/noNamespaceImport: Phaser requires namespace import
import * as Phaser from "phaser";
import type { PrizeWheelContent, PrizeWheelTheme } from "./types";

/**
 * Parse a hex color string (with or without #) to a Phaser integer color.
 */
export function hexToColor(raw: string, fallback = "#888888"): number {
  const value = raw || fallback;
  const hex = value.startsWith("#") ? value : `#${value}`;
  return Phaser.Display.Color.HexStringToColor(hex).color;
}

/**
 * Calculate the wheel radius based on theme config and available space.
 */
export function calcWheelRadius(
  theme: PrizeWheelTheme,
  scale: Phaser.Scale.ScaleManager
): number {
  const { width, height } = scale;
  const maxSize = Math.min(width, height) * 0.4;
  const configured = (theme.wheelSize || 600) / 2;
  return Math.min(configured, maxSize);
}

/**
 * Draw all wheel segments, border ring, and center hub into the container.
 */
export function drawWheel(
  scene: Phaser.Scene,
  container: Phaser.GameObjects.Container,
  content: PrizeWheelContent,
  theme: PrizeWheelTheme,
  branding: Branding,
  radius: number
): void {
  container.removeAll(true);

  const { segments } = content;
  const segCount = segments.length;
  if (segCount === 0) {
    return;
  }

  const anglePerSeg = (Math.PI * 2) / segCount;
  const borderColorInt = hexToColor(theme.wheelBorderColor, "#ffffff");
  const fontSize = theme.segmentFontSize || 14;

  for (let i = 0; i < segCount; i++) {
    const seg = segments[i];
    if (!seg) {
      continue;
    }

    const startAngle = i * anglePerSeg - Math.PI / 2;
    const endAngle = startAngle + anglePerSeg;

    // Segment fill
    const gfx = scene.add.graphics();
    const color = hexToColor(seg.color);
    gfx.fillStyle(color, 1);
    gfx.beginPath();
    gfx.moveTo(0, 0);
    gfx.arc(0, 0, radius, startAngle, endAngle, false);
    gfx.closePath();
    gfx.fillPath();

    // Segment border
    gfx.lineStyle(2, borderColorInt, 1);
    gfx.beginPath();
    gfx.moveTo(0, 0);
    gfx.arc(0, 0, radius, startAngle, endAngle, false);
    gfx.closePath();
    gfx.strokePath();

    container.add(gfx);

    // Segment label
    const midAngle = startAngle + anglePerSeg / 2;
    const labelDist = radius * 0.65;
    const lx = Math.cos(midAngle) * labelDist;
    const ly = Math.sin(midAngle) * labelDist;

    const label = scene.add.text(lx, ly, seg.label, {
      align: "center",
      color: "#ffffff",
      fontSize: `${fontSize}px`,
      fontStyle: "bold",
      stroke: "#000000",
      strokeThickness: 2,
    });
    label.setOrigin(0.5, 0.5);
    label.setRotation(midAngle + Math.PI / 2);

    if (label.width > radius * 0.55) {
      label.setScale((radius * 0.55) / label.width);
    }

    container.add(label);
  }

  // Outer border ring
  const borderGfx = scene.add.graphics();
  borderGfx.lineStyle(4, borderColorInt, 1);
  borderGfx.strokeCircle(0, 0, radius);
  container.add(borderGfx);

  // Center hub
  const hubColor = branding.primaryColor
    ? hexToColor(branding.primaryColor)
    : 0x33_33_33;
  const hubGfx = scene.add.graphics();
  hubGfx.fillStyle(hubColor, 1);
  hubGfx.fillCircle(0, 0, radius * 0.08);
  hubGfx.lineStyle(2, 0xff_ff_ff, 1);
  hubGfx.strokeCircle(0, 0, radius * 0.08);
  container.add(hubGfx);
}

/**
 * Draw the pointer indicator above the wheel.
 */
export function drawPointer(
  scene: Phaser.Scene,
  pointerGraphic: Phaser.GameObjects.Graphics,
  theme: PrizeWheelTheme,
  branding: Branding,
  radius: number
): void {
  pointerGraphic.clear();

  const { width, height } = scene.scale;
  const cx = width / 2;
  const pointerY = height / 2 - radius - 10;

  const pointerColor = branding.secondaryColor
    ? hexToColor(branding.secondaryColor)
    : 0xff_44_44;

  const style = theme.pointerStyle || "arrow";
  const size = radius * 0.12;

  pointerGraphic.fillStyle(pointerColor, 1);
  pointerGraphic.lineStyle(2, 0xff_ff_ff, 1);

  if (style === "diamond") {
    pointerGraphic.fillPoints(
      [
        new Phaser.Geom.Point(cx, pointerY + size * 1.5),
        new Phaser.Geom.Point(cx - size * 0.6, pointerY),
        new Phaser.Geom.Point(cx, pointerY - size * 0.5),
        new Phaser.Geom.Point(cx + size * 0.6, pointerY),
      ],
      true
    );
  } else {
    pointerGraphic.fillTriangle(
      cx,
      pointerY + size * 1.5,
      cx - size * 0.7,
      pointerY - size * 0.3,
      cx + size * 0.7,
      pointerY - size * 0.3
    );
  }

  pointerGraphic.strokePath();
}
