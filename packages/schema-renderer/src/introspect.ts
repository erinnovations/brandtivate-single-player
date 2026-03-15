import { z } from "zod";
import type { FieldType } from "./types";

const CAPITALIZE_FIRST = /^\w/;
const CAMEL_CASE_SPLIT = /([A-Z])/g;
const SEPARATOR_CHARS = /[_-]/g;

/**
 * JSON Schema node structure (subset of JSON Schema spec).
 */
export interface JsonSchemaNode {
  default?: unknown;
  description?: string;
  enum?: string[];
  format?: string;
  items?: JsonSchemaNode;
  maximum?: number;
  minimum?: number;
  properties?: Record<string, JsonSchemaNode>;
  required?: string[];
  type?: string;
  [key: string]: unknown;
}

/**
 * Introspected field information.
 */
export interface FieldInfo {
  defaultValue?: unknown;
  description?: string;
  enumValues?: string[];
  items?: JsonSchemaNode;
  label: string;
  maximum?: number;
  minimum?: number;
  properties?: Record<string, JsonSchemaNode>;
  required: boolean;
  type: FieldType;
}

/**
 * Convert a camelCase or snake_case field name to a human label.
 */
export function toLabel(fieldName: string): string {
  return fieldName
    .replace(CAMEL_CASE_SPLIT, " $1")
    .replace(SEPARATOR_CHARS, " ")
    .trim()
    .replace(CAPITALIZE_FIRST, (c) => c.toUpperCase());
}

/**
 * Unwrap anyOf/oneOf wrappers (used for optional/nullable types).
 */
function unwrapJsonSchema(node: JsonSchemaNode): JsonSchemaNode {
  if (node.anyOf) {
    const options = node.anyOf as JsonSchemaNode[];
    return (
      options.find((s) => s.type !== "null" && !("not" in s)) ??
      options[0] ??
      node
    );
  }
  if (node.oneOf) {
    const options = node.oneOf as JsonSchemaNode[];
    return options.find((s) => s.type !== "null") ?? options[0] ?? node;
  }
  return node;
}

const COLOR_NAME_PATTERN = /color$/i;

/**
 * Detect the appropriate field type from a JSON Schema node.
 */
export function detectFieldType(
  node: JsonSchemaNode,
  fieldName: string
): FieldType {
  const unwrapped = unwrapJsonSchema(node);

  if (unwrapped.enum) {
    return "select";
  }

  switch (unwrapped.type) {
    case "boolean":
      return "toggle";
    case "integer":
    case "number":
      return "number";
    case "array":
      return "array";
    case "object":
      return "object";
    case "string":
      if (unwrapped.format === "color" || COLOR_NAME_PATTERN.test(fieldName)) {
        return "color";
      }
      return "text";
    default:
      return "text";
  }
}

/**
 * Create a default value for an object described by a JSON Schema node.
 */
export function createDefaultObject(
  schema: JsonSchemaNode
): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  if (!schema.properties) {
    return result;
  }
  for (const [key, prop] of Object.entries(schema.properties)) {
    if (prop.default !== undefined) {
      result[key] = prop.default;
      continue;
    }
    const unwrapped = unwrapJsonSchema(prop);
    if (unwrapped.enum && unwrapped.enum.length > 0) {
      result[key] = unwrapped.enum[0];
      continue;
    }
    switch (unwrapped.type) {
      case "string":
        result[key] = "";
        break;
      case "integer":
      case "number":
        result[key] = 0;
        break;
      case "boolean":
        result[key] = false;
        break;
      case "array":
        result[key] = [];
        break;
      case "object":
        result[key] = createDefaultObject(unwrapped);
        break;
      default:
        result[key] = "";
    }
  }
  return result;
}

/**
 * Introspect a Zod object schema and return field information.
 * Uses z.toJSONSchema() for stable type detection.
 */
export function introspectSchema(schema: z.ZodType): {
  fields: Map<string, FieldInfo>;
  jsonSchema: JsonSchemaNode;
} {
  const jsonSchema = z.toJSONSchema(schema) as JsonSchemaNode;
  const properties = jsonSchema.properties ?? {};
  const requiredFields = jsonSchema.required ?? [];

  const fields = new Map<string, FieldInfo>();

  for (const [name, propSchema] of Object.entries(properties)) {
    const unwrapped = unwrapJsonSchema(propSchema);
    fields.set(name, {
      defaultValue: propSchema.default,
      description: propSchema.description,
      enumValues: unwrapped.enum,
      items: unwrapped.items,
      label: propSchema.description ?? toLabel(name),
      maximum: unwrapped.maximum,
      minimum: unwrapped.minimum,
      properties: unwrapped.properties,
      required: requiredFields.includes(name),
      type: detectFieldType(propSchema, name),
    });
  }

  return { fields, jsonSchema };
}
