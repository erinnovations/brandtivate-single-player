import type { z } from "zod";
import type {
  audioSchema,
  contentSchema,
  segmentSchema,
  settingsSchema,
  themeSchema,
} from "./schemas";

export type PrizeWheelContent = z.infer<typeof contentSchema>;
export type PrizeWheelSettings = z.infer<typeof settingsSchema>;
export type PrizeWheelTheme = z.infer<typeof themeSchema>;
export type PrizeWheelAudio = z.infer<typeof audioSchema>;
export type PrizeWheelSegment = z.infer<typeof segmentSchema>;
