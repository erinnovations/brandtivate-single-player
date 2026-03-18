import type { BridgeAction } from "@brandtivate/game-engine-phaser/types";
import { BRIDGE_KEYS } from "@brandtivate/game-engine-phaser/types";
import type { GameProps } from "@brandtivate/game-registry/types";
// biome-ignore lint/performance/noNamespaceImport: Phaser requires namespace import
import * as Phaser from "phaser";
import type { PrizeWheelSessionState } from "./session-state";
import type {
  PrizeWheelAudio,
  PrizeWheelContent,
  PrizeWheelSettings,
  PrizeWheelTheme,
} from "./types";
import { playCelebration } from "./wheel-celebrations";
import { calcWheelRadius, drawPointer, drawWheel } from "./wheel-drawing";

type WheelGameProps = Omit<
  GameProps<
    PrizeWheelContent,
    PrizeWheelSettings,
    PrizeWheelTheme,
    PrizeWheelAudio,
    PrizeWheelSessionState
  >,
  "onAction" | "t"
>;

/**
 * Phaser scene that renders and animates the Prize Wheel.
 */
export class WheelScene extends Phaser.Scene {
  private wheelContainer!: Phaser.GameObjects.Container;
  private pointerGraphic!: Phaser.GameObjects.Graphics;
  private isSpinning = false;
  private spinTween: Phaser.Tweens.Tween | null = null;
  private currentRotation = 0;

  // Dirty-check cache to skip redundant redraws
  private lastDrawnContent: PrizeWheelContent | null = null;
  private lastDrawnTheme: PrizeWheelTheme | null = null;
  private lastDrawnBranding: WheelGameProps["branding"] | null = null;

  constructor() {
    super({ key: "WheelScene" });
  }

  create(): void {
    this.wheelContainer = this.add.container(0, 0);
    this.pointerGraphic = this.add.graphics();

    const props = this.getProps();
    this.redrawWheel(props);
    this.redrawPointer(props);
    this.positionElements();

    this.game.events.on(BRIDGE_KEYS.BRIDGE_UPDATE, this.onBridgeUpdate, this);
    this.scale.on("resize", this.onResize, this);
    this.setupInteraction(props);
    this.checkState(props);
  }

  shutdown(): void {
    this.game.events.off(BRIDGE_KEYS.BRIDGE_UPDATE, this.onBridgeUpdate, this);
    this.scale.off("resize", this.onResize, this);
    this.input.off("pointerdown");
    this.spinTween?.stop();
  }

  private readonly onBridgeUpdate = (): void => {
    const props = this.getProps();

    // Only redraw if visual props changed (skip state-only updates)
    if (
      props.content !== this.lastDrawnContent ||
      props.theme !== this.lastDrawnTheme ||
      props.branding !== this.lastDrawnBranding
    ) {
      this.redrawWheel(props);
      this.redrawPointer(props);
      this.positionElements();
    }

    this.checkState(props);
  };

  private readonly onResize = (): void => {
    const props = this.getProps();
    this.redrawWheel(props);
    this.redrawPointer(props);
    this.positionElements();
  };

  private getProps(): WheelGameProps {
    return this.game.registry.get(BRIDGE_KEYS.GAME_PROPS) as WheelGameProps;
  }

  private getOnAction(): (action: BridgeAction) => void {
    return this.game.registry.get(BRIDGE_KEYS.ON_ACTION) as (
      action: BridgeAction
    ) => void;
  }

  private positionElements(): void {
    const { width, height } = this.scale;
    this.wheelContainer.setPosition(width / 2, height / 2);
    this.pointerGraphic.setPosition(0, 0);
  }

  private redrawWheel(props: WheelGameProps): void {
    const radius = calcWheelRadius(props.theme, this.scale);
    drawWheel(
      this,
      this.wheelContainer,
      props.content,
      props.theme,
      props.branding,
      radius
    );
    this.wheelContainer.setAngle(Phaser.Math.RadToDeg(this.currentRotation));

    this.lastDrawnContent = props.content;
    this.lastDrawnTheme = props.theme;
    this.lastDrawnBranding = props.branding;
  }

  private redrawPointer(props: WheelGameProps): void {
    const radius = calcWheelRadius(props.theme, this.scale);
    drawPointer(this, this.pointerGraphic, props.theme, props.branding, radius);
  }

  private setupInteraction(props: WheelGameProps): void {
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

  private checkState(props: WheelGameProps): void {
    if (props.sessionState.spinning && !this.isSpinning) {
      this.startSpin(props);
    }
  }

  private startSpin(props: WheelGameProps): void {
    const { sessionState, settings, content } = props;
    if (sessionState.targetWedgeIndex === null) {
      return;
    }
    if (content.segments.length === 0) {
      return;
    }

    this.isSpinning = true;
    const segCount = content.segments.length;
    const anglePerSeg = (Math.PI * 2) / segCount;

    const targetAngle = -(
      sessionState.targetWedgeIndex * anglePerSeg +
      anglePerSeg / 2
    );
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

        const onAction = this.getOnAction();
        onAction({ type: "spin-complete" });

        const currentProps = this.getProps();
        playCelebration(
          this,
          settings,
          this.wheelContainer,
          calcWheelRadius(currentProps.theme, this.scale)
        );
      },
    });
  }
}
