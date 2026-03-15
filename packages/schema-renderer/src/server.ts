import type {
  ValidateFieldUpdateOptions,
  ValidateFieldUpdateResult,
} from "./types";

/**
 * Validate a field update on the server side using the same
 * Zod schema. The server sets the field in the current values,
 * validates the full object, and returns the result.
 *
 * Usage in an API route:
 * ```ts
 * const { path, value } = await request.json();
 * const result = validateFieldUpdate({
 *   schema: gameContentSchema,
 *   currentValues: project.content,
 *   path,
 *   value,
 * });
 * if (result.success) {
 *   await db.updateProject(id, { [path]: value });
 *   return Response.json({ ok: true });
 * }
 * return Response.json({ error: result.error }, { status: 400 });
 * ```
 */
export function validateFieldUpdate({
  currentValues,
  path,
  schema,
  value,
}: ValidateFieldUpdateOptions): ValidateFieldUpdateResult {
  const updatedValues = { ...currentValues, [path]: value };
  const result = schema.safeParse(updatedValues);

  if (result.success) {
    return {
      success: true,
      updatedValues: result.data as Record<string, unknown>,
    };
  }

  // Extract the error for the specific field
  const zodResult = result as {
    error: {
      issues: { message: string; path: (number | string)[] }[];
    };
  };
  const fieldError = zodResult.error.issues.find(
    (issue) => issue.path[0] === path
  );

  return {
    error: fieldError?.message ?? "Invalid value",
    success: false,
  };
}

/**
 * Parse and validate the incoming PATCH request body.
 * Returns the path and value if valid, or null with an error.
 */
export function parsePatchBody(body: unknown): {
  error?: string;
  path?: string;
  value?: unknown;
} {
  if (
    typeof body !== "object" ||
    body === null ||
    !("path" in body) ||
    !("value" in body)
  ) {
    return { error: "Request body must include path and value" };
  }

  const { path, value } = body as {
    path: unknown;
    value: unknown;
  };

  if (typeof path !== "string" || path.length === 0) {
    return { error: "path must be a non-empty string" };
  }

  return { path, value };
}
