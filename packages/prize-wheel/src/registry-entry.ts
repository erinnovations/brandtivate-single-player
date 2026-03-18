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
  components: {
    Control: PrizeWheelControl,
    Game: PrizeWheelGame,
    Preview: PrizeWheelPreview,
  },
  description:
    "A customizable spinning prize wheel for giveaways and promotions.",
  engine: "phaser",
  gallery: [],
  id: "prize-wheel",
  name: "Prize Wheel",
  schemas: {
    audio: audioSchema,
    content: contentSchema,
    settings: settingsSchema,
    theme: themeSchema,
  },
  server: prizeWheelServerLogic,
  supportedModes: ["kiosk", "single-control", "byod", "on-demand"],
  thumbnail: "",
  version: "1.0.0",
};
