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
