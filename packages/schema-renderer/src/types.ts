import type { z } from "zod";

/**
 * Supported field types for rendering.
 */
export type FieldType =
  | "array"
  | "color"
  | "file"
  | "number"
  | "object"
  | "select"
  | "slider"
  | "text"
  | "toggle";

/**
 * Override rendering for a specific field path.
 */
export interface SelectOption {
  label: string;
  value: string;
}

export interface FieldOverride {
  accept?: string;
  description?: string;
  label?: string;
  max?: number;
  min?: number;
  placeholder?: string;
  selectOptions?: SelectOption[];
  step?: number;
  type?: FieldType;
}

/**
 * Status of a field's persistence operation.
 */
export type PersistStatus = "error" | "idle" | "saved" | "saving";

/**
 * Props for the SchemaRenderer component.
 */
export interface SchemaRendererProps {
  className?: string;
  fieldOverrides?: Record<string, FieldOverride>;
  onValueChange?: (path: string, value: unknown) => void;
  persistEndpoint: string;
  schema: z.ZodType;
  values: Record<string, unknown>;
}

/**
 * Options for server-side field validation.
 */
export interface ValidateFieldUpdateOptions {
  currentValues: Record<string, unknown>;
  path: string;
  schema: z.ZodType;
  value: unknown;
}

/**
 * Result of server-side field validation.
 */
export interface ValidateFieldUpdateResult {
  error?: string;
  success: boolean;
  updatedValues?: Record<string, unknown>;
}
