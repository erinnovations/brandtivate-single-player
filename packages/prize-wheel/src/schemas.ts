import { z } from "zod";

/**
 * Schema for a single wheel segment.
 */
export const segmentSchema = z.object({
  color: z.string().describe("Segment color"),
  label: z.string().describe("Segment label"),
  prizeId: z.string().optional().describe("Prize reference ID"),
  probability: z.number().min(0).max(100).describe("Probability weight (%)"),
});

/**
 * Content schema — defines what appears on the wheel.
 */
export const contentSchema = z.object({
  segments: z.array(segmentSchema).describe("Wheel segments"),
});

/**
 * Settings schema — gameplay behavior configuration.
 */
export const settingsSchema = z.object({
  celebrationDuration: z
    .number()
    .min(0.5)
    .max(10)
    .default(3)
    .describe("How long the celebration animation plays (seconds)"),
  celebrationType: z
    .enum(["confetti", "glow", "bounce", "none"])
    .default("confetti")
    .describe("Type of celebration animation on win"),
  queueTimeout: z
    .number()
    .min(10)
    .max(300)
    .default(60)
    .describe("Seconds before skipping inactive player in BYOD queue"),
  spinDuration: z
    .number()
    .min(1)
    .max(15)
    .default(4)
    .describe("Duration of the wheel spin animation (seconds)"),
});

/**
 * Theme schema — visual appearance of the wheel.
 */
export const themeSchema = z.object({
  backgroundColor: z.string().describe("Game background color"),
  pointerStyle: z
    .enum(["arrow", "triangle", "diamond"])
    .describe("Style of the wheel pointer"),
  segmentFontSize: z
    .number()
    .min(8)
    .max(48)
    .describe("Font size for segment labels (px)"),
  wheelBorderColor: z.string().describe("Wheel border color"),
  wheelSize: z.number().min(200).max(1200).describe("Wheel diameter (px)"),
});

/**
 * Audio slot schema — URL + volume for a sound effect.
 */
const audioSlotSchema = z.object({
  url: z.string().optional().describe("Audio file URL"),
  volume: z.number().min(0).max(1).describe("Volume (0-1)"),
});

/**
 * Audio schema — sound configuration for the prize wheel.
 */
export const audioSchema = z.object({
  backgroundMusic: audioSlotSchema
    .extend({
      loop: z.boolean().describe("Loop background music"),
    })
    .describe("Background music"),
  spinSound: audioSlotSchema.describe("Spin sound effect"),
  winSound: audioSlotSchema.describe("Win sound effect"),
});
