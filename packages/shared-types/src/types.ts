import type { z } from "zod";
import type {
  brandingSchema,
  engineSchema,
  galleryItemSchema,
  leadFieldSchema,
  localeSchema,
  modeSchema,
  projectAudioSchema,
  projectContentSchema,
  projectSettingsSchema,
  projectStatusSchema,
  projectThemeSchema,
  roleSchema,
  segmentSchema,
} from "./schemas";

export type Mode = z.infer<typeof modeSchema>;
export type ProjectStatus = z.infer<typeof projectStatusSchema>;
export type Role = z.infer<typeof roleSchema>;
export type Engine = z.infer<typeof engineSchema>;
export type GalleryItem = z.infer<typeof galleryItemSchema>;
export type Branding = z.infer<typeof brandingSchema>;
export type LeadField = z.infer<typeof leadFieldSchema>;
export type Locale = z.infer<typeof localeSchema>;
export type Segment = z.infer<typeof segmentSchema>;
export type ProjectContent = z.infer<typeof projectContentSchema>;
export type ProjectSettings = z.infer<typeof projectSettingsSchema>;
export type ProjectTheme = z.infer<typeof projectThemeSchema>;
export type ProjectAudio = z.infer<typeof projectAudioSchema>;
