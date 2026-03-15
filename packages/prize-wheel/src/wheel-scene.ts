import { BRIDGE_KEYS } from "@brandtivate/game-engine-phaser/types";
import type { Branding } from "@brandtivate/shared-types/types";
import * as Phaser from "phaser";
import type { PrizeWheelSessionState } from "./session-state";
import type {
  PrizeWheelContent,
  PrizeWheelSettings,
  PrizeWheelTheme,
} from "./types";

interface WheelGameProps {
  audio: Record<string, unknown>;
  branding: Branding;
  content: PrizeWheelContent;
  interactive: boolean;
  sessionState: PrizeWheelSessionState;
  settings: PrizeWheelSettings;
  theme: PrizeWheelTheme;
}

/**
 * Phaser scene that renders and animates the Prize Wheel.
 */
export class WheelScene extends Phaser.Scene {
  private wheelContainer!: Phaser.GameObjects.Container;
  private pointerGraphic!: Phaser.GameObjects.Graphics;
  private isSpinning = false;
  private spinTween: Phaser.Tweens.Tween | null = null;
  private currentRotation = 0;

  constructor() {
    super({ key: "WheelScene" });
  }

  create(): void {
    this.wheelContainer = this.add.container(0, 0);
    this.pointerGraphic = this.add.graphics();

    this.drawWheel();
    this.drawPointer();
    this.positionElements();

    // Listen for bridge updates (props changed from React)
    this.game.events.on("bridgeUpdate", () => {
      this.drawWheel();
      this.drawPointer();
      this.positionElements();
      this.checkState();
    });

    // Handle resize
    this.scale.on("resize", () => {
      this.positionElements();
    });

    // Set up interactive tap-to-spin
    this.setupInteraction();
    this.checkState();
  }

  private getProps(): WheelGameProps {
    return this.game.registry.get(BRIDGE_KEYS.GAME_PROPS) as WheelGameProps;
  }

  private getOnAction(): (action: {
    payload?: Record<string, unknown>;
    type: string;
  }) => void {
    return this.game.registry.get(BRIDGE_KEYS.ON_ACTION) as (action: {
      payload?: Record<string, unknown>;
      type: string;
    }) => void;
  }

  private getWheelRadius(): number {
    const props = this.getProps();
    const { width, height } = this.scale;
    const maxSize = Math.min(width, height) * 0.4;
    const configured = (props.theme.wheelSize || 600) / 2;
    return Math.min(configured, maxSize);
  }

  private positionElements(): void {
    const { width, height } = this.scale;
    const cx = width / 2;
    const cy = height / 2;

    this.wheelContainer.setPosition(cx, cy);
    this.pointerGraphic.setPosition(0, 0);
  }

  private drawWheel(): void {
    this.wheelContainer.removeAll(true);

    const props = this.getProps();
    const { segments } = props.content;
    const { theme, branding } = props;
    const radius = this.getWheelRadius();
    const segCount = segments.length;

    if (segCount === 0) {
      return;
    }

    const anglePerSeg = (Math.PI * 2) / segCount;

    // Draw segments
    for (let i = 0; i < segCount; i++) {
      const seg = segments[i];
      if (!seg) {
        continue;
      }

      const startAngle = i * anglePerSeg - Math.PI / 2;
      const endAngle = startAngle + anglePerSeg;

      const gfx = this.add.graphics();
      const rawColor = seg.color || "#888888";
      const hexColor = rawColor.startsWith("#") ? rawColor : `#${rawColor}`;
      const color = Phaser.Display.Color.HexStringToColor(hexColor).color;

      gfx.fillStyle(color, 1);
      gfx.beginPath();
      gfx.moveTo(0, 0);
      gfx.arc(0, 0, radius, startAngle, endAngle, false);
      gfx.closePath();
      gfx.fillPath();

      // Segment border
      const borderColor = Phaser.Display.Color.HexStringToColor(
        theme.wheelBorderColor || "#ffffff"
      ).color;
      gfx.lineStyle(2, borderColor, 1);
      gfx.beginPath();
      gfx.moveTo(0, 0);
      gfx.arc(0, 0, radius, startAngle, endAngle, false);
      gfx.closePath();
      gfx.strokePath();

      this.wheelContainer.add(gfx);

      // Segment label
      const midAngle = startAngle + anglePerSeg / 2;
      const labelDist = radius * 0.65;
      const lx = Math.cos(midAngle) * labelDist;
      const ly = Math.sin(midAngle) * labelDist;

      const fontSize = theme.segmentFontSize || 14;
      const label = this.add.text(lx, ly, seg.label, {
        align: "center",
        color: "#ffffff",
        fontSize: `${fontSize}px`,
        fontStyle: "bold",
        stroke: "#000000",
        strokeThickness: 2,
      });
      label.setOrigin(0.5, 0.5);
      label.setRotation(midAngle + Math.PI / 2);

      // Truncate long labels
      if (label.width > radius * 0.55) {
        label.setScale((radius * 0.55) / label.width);
      }

      this.wheelContainer.add(label);
    }

    // Outer border ring
    const borderGfx = this.add.graphics();
    const borderColor = Phaser.Display.Color.HexStringToColor(
      theme.wheelBorderColor || "#ffffff"
    ).color;
    borderGfx.lineStyle(4, borderColor, 1);
    borderGfx.strokeCircle(0, 0, radius);
    this.wheelContainer.add(borderGfx);

    // Center hub
    const hubColor = branding.primaryColor
      ? Phaser.Display.Color.HexStringToColor(branding.primaryColor).color
      : 0x33_33_33;
    const hubGfx = this.add.graphics();
    hubGfx.fillStyle(hubColor, 1);
    hubGfx.fillCircle(0, 0, radius * 0.08);
    hubGfx.lineStyle(2, 0xff_ff_ff, 1);
    hubGfx.strokeCircle(0, 0, radius * 0.08);
    this.wheelContainer.add(hubGfx);

    // Apply current rotation
    this.wheelContainer.setAngle(Phaser.Math.RadToDeg(this.currentRotation));
  }

  private drawPointer(): void {
    this.pointerGraphic.clear();

    const props = this.getProps();
    const { width, height } = this.scale;
    const radius = this.getWheelRadius();
    const cx = width / 2;
    const pointerY = height / 2 - radius - 10;

    const pointerColor = props.branding.secondaryColor
      ? Phaser.Display.Color.HexStringToColor(props.branding.secondaryColor)
          .color
      : 0xff_44_44;

    const style = props.theme.pointerStyle || "arrow";
    const size = radius * 0.12;

    this.pointerGraphic.fillStyle(pointerColor, 1);
    this.pointerGraphic.lineStyle(2, 0xff_ff_ff, 1);

    if (style === "diamond") {
      this.pointerGraphic.fillPoints(
        [
          new Phaser.Geom.Point(cx, pointerY + size * 1.5),
          new Phaser.Geom.Point(cx - size * 0.6, pointerY),
          new Phaser.Geom.Point(cx, pointerY - size * 0.5),
          new Phaser.Geom.Point(cx + size * 0.6, pointerY),
        ],
        true
      );
    } else {
      // arrow / triangle
      this.pointerGraphic.fillTriangle(
        cx,
        pointerY + size * 1.5,
        cx - size * 0.7,
        pointerY - size * 0.3,
        cx + size * 0.7,
        pointerY - size * 0.3
      );
    }

    this.pointerGraphic.strokePath();
  }

  private setupInteraction(): void {
    const props = this.getProps();
    if (!props.interactive) {
      return;
    }

    this.input.on("pointerdown", () => {
      if (this.isSpinning) {
        return;
      }
      const onAction = this.getOnAction();
      onAction({ type: "spin" });
    });
  }

  private checkState(): void {
    const props = this.getProps();
    const { sessionState } = props;

    if (sessionState.spinning && !this.isSpinning) {
      this.startSpin(sessionState, props.settings, props.content);
    }
  }

  private startSpin(
    state: PrizeWheelSessionState,
    settings: PrizeWheelSettings,
    content: PrizeWheelContent
  ): void {
    if (state.targetWedgeIndex === null) {
      return;
    }
    if (content.segments.length === 0) {
      return;
    }

    this.isSpinning = true;
    const segCount = content.segments.length;
    const anglePerSeg = (Math.PI * 2) / segCount;

    // Target: land on the target wedge (pointer at top = -PI/2)
    // Spin clockwise (positive rotation). The target segment's center
    // must align with the top after spinning.
    const targetAngle =
      -(state.targetWedgeIndex * anglePerSeg + anglePerSeg / 2);
    const extraRotations = Math.PI * 2 * (5 + Math.random() * 3);
    const finalRotation = targetAngle + extraRotations;

    if (this.spinTween) {
      this.spinTween.stop();
    }

    this.spinTween = this.tweens.add({
      targets: { rotation: this.currentRotation },
      rotation: finalRotation,
      duration: (settings.spinDuration || 4) * 1000,
      ease: "Cubic.easeOut",
      onUpdate: (_tween, target: { rotation: number }) => {
        this.currentRotation = target.rotation;
        this.wheelContainer.setAngle(
          Phaser.Math.RadToDeg(this.currentRotation)
        );
      },
      onComplete: () => {
        this.isSpinning = false;
        this.currentRotation = finalRotation % (Math.PI * 2);

        // Notify server that spin animation completed
        const onAction = this.getOnAction();
        onAction({ type: "spin-complete" });

        // Run celebration
        this.playCelebration(settings);
      },
    });
  }

  private playCelebration(settings: PrizeWheelSettings): void {
    const type = settings.celebrationType || "confetti";
    if (type === "none") {
      return;
    }

    const { width, height } = this.scale;
    const duration = (settings.celebrationDuration || 3) * 1000;

    if (type === "confetti") {
      this.createConfetti(width, height, duration);
    } else if (type === "glow") {
      this.createGlow(width, height, duration);
    } else if (type === "bounce") {
      this.createBounce(duration);
    }
  }

  private createConfetti(w: number, h: number, duration: number): void {
    const colors = [
      0xff_00_00, 0x00_ff_00, 0x00_00_ff, 0xff_ff_00, 0xff_00_ff, 0x00_ff_ff,
      0xff_88_00, 0x88_ff_00,
    ];
    const particles: Phaser.GameObjects.Graphics[] = [];

    for (let i = 0; i < 60; i++) {
      const gfx = this.add.graphics();
      const color = colors[i % colors.length] ?? 0xff_ff_ff;
      gfx.fillStyle(color, 1);
      const size = 3 + Math.random() * 5;
      gfx.fillRect(-size / 2, -size / 2, size, size);
      gfx.setPosition(Math.random() * w, -20 - Math.random() * 100);
      particles.push(gfx);

      this.tweens.add({
        targets: gfx,
        y: h + 50,
        x: gfx.x + (Math.random() - 0.5) * 200,
        angle: Math.random() * 720,
        alpha: 0,
        duration: duration * (0.5 + Math.random() * 0.5),
        ease: "Quad.easeIn",
        onComplete: () => gfx.destroy(),
      });
    }
  }

  private createGlow(w: number, h: number, duration: number): void {
    const glow = this.add.graphics();
    glow.fillStyle(0xff_dd_44, 0.3);
    glow.fillCircle(w / 2, h / 2, this.getWheelRadius() * 1.2);
    glow.setAlpha(0);

    this.tweens.add({
      targets: glow,
      alpha: { from: 0, to: 0.6 },
      yoyo: true,
      repeat: 2,
      duration: duration / 6,
      ease: "Sine.easeInOut",
      onComplete: () => glow.destroy(),
    });
  }

  private createBounce(duration: number): void {
    this.tweens.add({
      targets: this.wheelContainer,
      scaleX: { from: 1, to: 1.08 },
      scaleY: { from: 1, to: 1.08 },
      yoyo: true,
      repeat: 3,
      duration: duration / 8,
      ease: "Bounce.easeOut",
    });
  }
}
