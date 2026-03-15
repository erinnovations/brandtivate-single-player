import type { GameRegistryEntry } from "@brandtivate/game-registry/types";
import { PrizeWheelControl } from "./control-component";
import { PrizeWheelGame } from "./game-component";
import { PrizeWheelPreview } from "./preview-component";
import {
  audioSchema,
  contentSchema,
  settingsSchema,
  themeSchema,
} from "./schemas";
import { prizeWheelServerLogic } from "./server";
import type { PrizeWheelSessionState } from "./session-state";
import type {
  PrizeWheelAudio,
  PrizeWheelContent,
  PrizeWheelSettings,
  PrizeWheelTheme,
} from "./types";

export const prizeWheelEntry: GameRegistryEntry<
  PrizeWheelContent,
  PrizeWheelSettings,
  PrizeWheelTheme,
  PrizeWheelAudio,
  PrizeWheelSessionState
> = {
  audioSchema,
  contentSchema,
  ControlComponent: PrizeWheelControl,
  description:
    "A customizable spinning prize wheel for giveaways and promotions.",
  engine: "phaser",
  gallery: [],
  GameComponent: PrizeWheelGame,
  id: "prize-wheel",
  name: "Prize Wheel",
  PreviewComponent: PrizeWheelPreview,
  server: prizeWheelServerLogic,
  settingsSchema,
  supportedModes: ["kiosk", "single-control", "byod", "on-demand"],
  themeSchema,
  thumbnail: "",
  version: "1.0.0",
};
