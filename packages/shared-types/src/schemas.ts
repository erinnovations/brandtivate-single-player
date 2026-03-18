import { z } from "zod";

export const modeSchema = z.enum([
  "kiosk",
  "single-control",
  "byod",
  "on-demand",
]);

export const projectStatusSchema = z.enum(["draft", "active", "archived"]);

export const roleSchema = z.enum(["admin", "creator", "operator"]);

export const engineSchema = z.enum(["phaser", "react"]);

export const galleryItemSchema = z.object({
  type: z.enum(["image", "video"]),
  url: z.string().url(),
  alt: z.string().optional(),
});

export const brandingSchema = z.object({
  logo: z.string().url().optional(),
  primaryColor: z.string().optional(),
  secondaryColor: z.string().optional(),
  backgroundColor: z.string().optional(),
  backgroundImage: z.string().url().optional(),
});

export const localeSchema = z.enum(["en", "de", "es", "fr"]);

export const leadFieldSchema = z.object({
  key: z.enum(["name", "email", "phone", "company"]),
  enabled: z.boolean(),
  required: z.boolean(),
});

// ---------------------------------------------------------------------------
// Game-specific schemas (prize-wheel is the only game for now)
// ---------------------------------------------------------------------------

export const segmentSchema = z.object({
  color: z.string().describe("Segment color"),
  label: z.string().describe("Segment label"),
  prizeId: z.string().optional().describe("Prize reference ID"),
  probability: z.number().min(0).max(100).describe("Probability weight (%)"),
});

export const projectContentSchema = z.object({
  segments: z.array(segmentSchema).describe("Wheel segments"),
});

export const projectSettingsSchema = z.object({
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

export const projectThemeSchema = z.object({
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

const audioSlotSchema = z.object({
  url: z.string().optional().describe("Audio file URL"),
  volume: z.number().min(0).max(1).describe("Volume (0-1)"),
});

export const projectAudioSchema = z.object({
  backgroundMusic: audioSlotSchema
    .extend({
      loop: z.boolean().describe("Loop background music"),
    })
    .describe("Background music"),
  spinSound: audioSlotSchema.describe("Spin sound effect"),
  winSound: audioSlotSchema.describe("Win sound effect"),
});
