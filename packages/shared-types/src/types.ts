import type { z } from "zod";
import type {
  brandingSchema,
  engineSchema,
  galleryItemSchema,
  leadFieldSchema,
  localeSchema,
  modeSchema,
  projectStatusSchema,
  roleSchema,
} from "./schemas";

export type Mode = z.infer<typeof modeSchema>;
export type ProjectStatus = z.infer<typeof projectStatusSchema>;
export type Role = z.infer<typeof roleSchema>;
export type Engine = z.infer<typeof engineSchema>;
export type GalleryItem = z.infer<typeof galleryItemSchema>;
export type Branding = z.infer<typeof brandingSchema>;
export type LeadField = z.infer<typeof leadFieldSchema>;
export type Locale = z.infer<typeof localeSchema>;
