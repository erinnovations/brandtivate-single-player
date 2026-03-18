"use client";

import { Label } from "@brandtivate/ui/components/label";
import { cn } from "@brandtivate/ui/lib/utils";
import { AlertCircle, Check, Loader2 } from "lucide-react";
import {
  type ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { RenderField } from "./compound-fields";
import { introspectSchema } from "./introspect";
import type { PersistStatus, SchemaRendererProps } from "./types";
import { useFieldPersist } from "./use-field-persist";

/* ----------------------------------------------------------------
 * Helpers
 * ---------------------------------------------------------------- */

function deepGet(obj: Record<string, unknown>, path: string): unknown {
  const keys = path.split(".");
  let current: unknown = obj;
  for (const key of keys) {
    if (current === null || current === undefined) {
      return undefined;
    }
    current = (current as Record<string, unknown>)[key];
  }
  return current;
}

/* ----------------------------------------------------------------
 * Persist Status Indicator
 * ---------------------------------------------------------------- */

function PersistIndicator({
  error,
  status,
}: {
  error?: string;
  status: PersistStatus;
}) {
  return (
    <span className="inline-flex h-4 items-center gap-1 text-xs">
      {status === "saving" && (
        <>
          <Loader2 className="size-3 animate-spin text-muted-foreground" />
          <span className="text-muted-foreground">Saving...</span>
        </>
      )}
      {status === "saved" && (
        <>
          <Check className="size-3 text-green-600" />
          <span className="text-green-600">Saved</span>
        </>
      )}
      {status === "error" && (
        <>
          <AlertCircle className="size-3 text-destructive" />
          <span className="text-destructive">{error ?? "Error"}</span>
        </>
      )}
    </span>
  );
}

/* ----------------------------------------------------------------
 * Field Wrapper
 * ---------------------------------------------------------------- */

interface FieldWrapperProps {
  children: ReactNode;
  description?: string;
  error?: string;
  label: string;
  required?: boolean;
  status: PersistStatus;
  validationError?: string;
}

function FieldWrapper({
  children,
  description,
  error,
  label,
  required,
  status,
  validationError,
}: FieldWrapperProps) {
  return (
    <div className="grid gap-1.5">
      <div className="flex items-center justify-between">
        <Label>
          {label}
          {required && <span className="ml-1 text-destructive">*</span>}
        </Label>
        <PersistIndicator error={error} status={status} />
      </div>
      {children}
      {validationError && (
        <p className="text-destructive text-xs">{validationError}</p>
      )}
      {description && !validationError && (
        <p className="text-muted-foreground text-xs">{description}</p>
      )}
    </div>
  );
}

/* ----------------------------------------------------------------
 * Schema Renderer (main exported component)
 * ---------------------------------------------------------------- */

export function SchemaRenderer({
  className,
  fieldOverrides,
  onValueChange,
  persistEndpoint,
  schema,
  values: initialValues,
}: SchemaRendererProps) {
  const [values, setValues] = useState<Record<string, unknown>>(initialValues);
  const [validationErrors, setValidationErrors] = useState<
    Record<string, string>
  >({});
  const { debouncedPersist, errors, persist, statuses } =
    useFieldPersist(persistEndpoint);
  const valuesRef = useRef(values);
  valuesRef.current = values;

  // Sync local state when initial values change externally
  const prevInitialRef = useRef(initialValues);
  useEffect(() => {
    if (prevInitialRef.current !== initialValues) {
      setValues(initialValues);
      prevInitialRef.current = initialValues;
    }
  }, [initialValues]);

  // Introspect schema (memoized)
  const { fields } = useMemo(() => introspectSchema(schema), [schema]);

  const handleFieldChange = useCallback(
    (path: string, value: unknown, immediate = false) => {
      // Update local state
      setValues((prev) => ({ ...prev, [path]: value }));
      onValueChange?.(path, value);

      // Validate full object with the updated field
      const updated = {
        ...valuesRef.current,
        [path]: value,
      };
      const result = schema.safeParse(updated);

      if (result.success) {
        // Clear any validation error for this field
        setValidationErrors((prev) => {
          if (!(path in prev)) {
            return prev;
          }
          const next = { ...prev };
          delete next[path];
          return next;
        });
        // Persist
        if (immediate) {
          persist(path, value).catch(() => undefined);
        } else {
          debouncedPersist(path, value);
        }
      } else {
        // Find error for this specific field
        const fieldError = (
          result as {
            error: { issues: { message: string; path: (number | string)[] }[] };
          }
        ).error.issues.find((issue) => issue.path[0] === path);
        if (fieldError) {
          setValidationErrors((prev) => ({
            ...prev,
            [path]: fieldError.message,
          }));
        }
      }
    },
    [schema, persist, debouncedPersist, onValueChange]
  );

  return (
    <div className={cn("grid gap-6", className)}>
      {Array.from(fields.entries()).map(([name, fieldInfo]) => {
        const override = fieldOverrides?.[name];
        const fieldType = override?.type ?? fieldInfo.type;
        const value = deepGet(values, name);
        const status = statuses[name] ?? "idle";
        const error = errors[name];
        const label = override?.label ?? fieldInfo.label;
        const description = override?.description ?? fieldInfo.description;
        const validationError = validationErrors[name];

        // Immediate-persist fields
        const isImmediate =
          fieldType === "toggle" ||
          fieldType === "select" ||
          fieldType === "color";

        const onChange = (newValue: unknown) => {
          handleFieldChange(name, newValue, isImmediate);
        };

        return (
          <FieldWrapper
            description={description}
            error={error}
            key={name}
            label={label}
            required={fieldInfo.required}
            status={status}
            validationError={validationError}
          >
            <RenderField
              fieldInfo={fieldInfo}
              fieldOverrides={fieldOverrides}
              fieldType={fieldType}
              onChange={onChange}
              override={override}
              path={name}
              value={value}
            />
          </FieldWrapper>
        );
      })}
    </div>
  );
}
