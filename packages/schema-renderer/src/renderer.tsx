"use client";

import { Button } from "@brandtivate/ui/components/button";
import { Input } from "@brandtivate/ui/components/input";
import { Label } from "@brandtivate/ui/components/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@brandtivate/ui/components/select";
import { cn } from "@brandtivate/ui/lib/utils";
import {
  AlertCircle,
  Check,
  ChevronDown,
  ChevronUp,
  Loader2,
  Plus,
  Trash2,
} from "lucide-react";
import {
  type ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { FieldInfo, JsonSchemaNode } from "./introspect";
import {
  createDefaultObject,
  detectFieldType,
  introspectSchema,
  toLabel,
} from "./introspect";
import type {
  FieldOverride,
  FieldType,
  PersistStatus,
  SchemaRendererProps,
} from "./types";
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
 * Field Components
 * ---------------------------------------------------------------- */

function TextField({
  onChange,
  override,
  value,
}: {
  onChange: (value: string) => void;
  override?: FieldOverride;
  value: string;
}) {
  return (
    <Input
      onChange={(e) => onChange(e.target.value)}
      placeholder={override?.placeholder}
      type="text"
      value={value}
    />
  );
}

function NumberField({
  onChange,
  override,
  value,
}: {
  onChange: (value: number) => void;
  override?: FieldOverride;
  value: number;
}) {
  return (
    <Input
      max={override?.max}
      min={override?.min}
      onChange={(e) => onChange(Number(e.target.value))}
      step={override?.step}
      type="number"
      value={value}
    />
  );
}

function ColorField({
  onChange,
  value,
}: {
  onChange: (value: string) => void;
  value: string;
}) {
  return (
    <div className="flex items-center gap-2">
      <input
        className="h-9 w-12 cursor-pointer rounded-md border border-input p-1"
        onChange={(e) => onChange(e.target.value)}
        type="color"
        value={value || "#000000"}
      />
      <Input
        className="flex-1"
        onChange={(e) => onChange(e.target.value)}
        placeholder="#000000"
        type="text"
        value={value}
      />
    </div>
  );
}

function SelectField({
  onChange,
  options,
  selectOptions,
  value,
}: {
  onChange: (value: string) => void;
  options?: string[];
  selectOptions?: { label: string; value: string }[];
  value: string;
}) {
  const items = selectOptions ?? options?.map((o) => ({ label: o, value: o })) ?? [];
  return (
    <Select onValueChange={(v) => onChange(v === "__none__" ? "" : v)} value={value || "__none__"}>
      <SelectTrigger className="w-full">
        <SelectValue placeholder="Select..." />
      </SelectTrigger>
      <SelectContent>
        {items.map((opt) => (
          <SelectItem key={opt.value} value={opt.value}>
            {opt.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function ToggleField({
  onChange,
  value,
}: {
  onChange: (value: boolean) => void;
  value: boolean;
}) {
  return (
    <button
      aria-checked={value}
      className={cn(
        "relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors",
        value ? "bg-primary" : "bg-input"
      )}
      onClick={() => onChange(!value)}
      role="switch"
      type="button"
    >
      <span
        className={cn(
          "pointer-events-none block size-5 rounded-full bg-background shadow-lg ring-0 transition-transform",
          value ? "translate-x-5" : "translate-x-0"
        )}
      />
    </button>
  );
}

function SliderField({
  max = 100,
  min = 0,
  onChange,
  step = 1,
  value,
}: {
  max?: number;
  min?: number;
  onChange: (value: number) => void;
  step?: number;
  value: number;
}) {
  return (
    <div className="flex items-center gap-3">
      <input
        className="h-2 flex-1 cursor-pointer appearance-none rounded-lg bg-input accent-primary"
        max={max}
        min={min}
        onChange={(e) => onChange(Number(e.target.value))}
        step={step}
        type="range"
        value={value}
      />
      <span className="w-12 text-right text-sm tabular-nums">{value}</span>
    </div>
  );
}

function FileField({
  accept,
  onChange,
  value,
}: {
  accept?: string;
  onChange: (value: string) => void;
  value: string;
}) {
  return (
    <div className="grid gap-2">
      <Input
        onChange={(e) => onChange(e.target.value)}
        placeholder="Enter URL or upload file..."
        type="text"
        value={value}
      />
      <label className="flex cursor-pointer items-center justify-center rounded-md border border-input border-dashed px-4 py-3 text-muted-foreground text-sm transition-colors hover:border-ring hover:text-foreground">
        <input
          accept={accept ?? "image/*,audio/*"}
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) {
              const url = URL.createObjectURL(file);
              onChange(url);
            }
          }}
          type="file"
        />
        Click to upload
      </label>
    </div>
  );
}

/* ----------------------------------------------------------------
 * Inline Field (for array items and nested objects)
 * ---------------------------------------------------------------- */

function InlineField({
  enumValues,
  fieldType,
  label,
  onChange,
  override,
  value,
}: {
  enumValues?: string[];
  fieldType: FieldType;
  label: string;
  onChange: (value: unknown) => void;
  override?: FieldOverride;
  value: unknown;
}) {
  return (
    <div className="grid gap-1">
      <Label className="text-xs">{label}</Label>
      {fieldType === "text" && (
        <TextField
          onChange={onChange}
          override={override}
          value={String(value ?? "")}
        />
      )}
      {fieldType === "number" && (
        <NumberField
          onChange={onChange}
          override={override}
          value={Number(value ?? 0)}
        />
      )}
      {fieldType === "color" && (
        <ColorField onChange={onChange} value={String(value ?? "")} />
      )}
      {fieldType === "select" && (enumValues || override?.selectOptions) && (
        <SelectField
          onChange={onChange}
          options={enumValues}
          selectOptions={override?.selectOptions}
          value={String(value ?? "")}
        />
      )}
      {fieldType === "toggle" && (
        <ToggleField
          onChange={onChange as (v: boolean) => void}
          value={Boolean(value)}
        />
      )}
      {fieldType === "slider" && (
        <SliderField
          max={override?.max}
          min={override?.min}
          onChange={onChange}
          step={override?.step}
          value={Number(value ?? 0)}
        />
      )}
      {fieldType === "file" && (
        <FileField
          accept={override?.accept}
          onChange={onChange}
          value={String(value ?? "")}
        />
      )}
    </div>
  );
}

/* ----------------------------------------------------------------
 * Object Item Fields (nested object rendering)
 * ---------------------------------------------------------------- */

function ObjectItemFields({
  fieldOverrides,
  item,
  onChange,
  parentPath,
  properties,
}: {
  fieldOverrides?: Record<string, FieldOverride>;
  item: Record<string, unknown>;
  onChange: (value: Record<string, unknown>) => void;
  parentPath: string;
  properties: Record<string, JsonSchemaNode>;
}) {
  return (
    <div className="grid gap-3">
      {Object.entries(properties).map(([name, propSchema]) => {
        const fieldPath = `${parentPath}.${name}`;
        const wildcardPath = `${parentPath.replace(/\.\d+/g, ".*")}.${name}`;
        const override =
          fieldOverrides?.[fieldPath] ?? fieldOverrides?.[wildcardPath];
        const fieldType = override?.type ?? detectFieldType(propSchema, name);
        const label =
          override?.label ?? propSchema.description ?? toLabel(name);

        return (
          <InlineField
            enumValues={propSchema.enum}
            fieldType={fieldType}
            key={name}
            label={label}
            onChange={(v) => onChange({ ...item, [name]: v })}
            override={override}
            value={item[name]}
          />
        );
      })}
    </div>
  );
}

/* ----------------------------------------------------------------
 * Array Field
 * ---------------------------------------------------------------- */

function ArrayField({
  fieldOverrides,
  itemSchema,
  onChange,
  path,
  value,
}: {
  fieldOverrides?: Record<string, FieldOverride>;
  itemSchema: JsonSchemaNode;
  onChange: (value: unknown[]) => void;
  path: string;
  value: unknown[];
}) {
  const isObjectItems = itemSchema.type === "object" && itemSchema.properties;

  const addItem = () => {
    const newItem = isObjectItems ? createDefaultObject(itemSchema) : "";
    onChange([...value, newItem]);
  };

  const removeItem = (index: number) => {
    onChange(value.filter((_, i) => i !== index));
  };

  const moveItem = (index: number, direction: -1 | 1) => {
    const newIndex = index + direction;
    if (newIndex < 0 || newIndex >= value.length) {
      return;
    }
    const newValue = [...value];
    const temp = newValue[index];
    newValue[index] = newValue[newIndex];
    newValue[newIndex] = temp;
    onChange(newValue);
  };

  const updateItem = (index: number, itemValue: unknown) => {
    const newValue = [...value];
    newValue[index] = itemValue;
    onChange(newValue);
  };

  return (
    <div className="grid gap-2">
      {value.map((item, index) => (
        <div
          className="flex items-start gap-2 rounded-md border border-input p-3"
          key={`${path}-${String(index)}`}
        >
          <div className="flex flex-col gap-1 pt-1">
            <button
              className="text-muted-foreground hover:text-foreground disabled:opacity-30"
              disabled={index === 0}
              onClick={() => moveItem(index, -1)}
              type="button"
            >
              <ChevronUp className="size-4" />
            </button>
            <button
              className="text-muted-foreground hover:text-foreground disabled:opacity-30"
              disabled={index === value.length - 1}
              onClick={() => moveItem(index, 1)}
              type="button"
            >
              <ChevronDown className="size-4" />
            </button>
          </div>
          <div className="min-w-0 flex-1">
            {isObjectItems && itemSchema.properties ? (
              <ObjectItemFields
                fieldOverrides={fieldOverrides}
                item={item as Record<string, unknown>}
                onChange={(updated) => updateItem(index, updated)}
                parentPath={`${path}.${String(index)}`}
                properties={itemSchema.properties}
              />
            ) : (
              <Input
                onChange={(e) => updateItem(index, e.target.value)}
                value={String(item ?? "")}
              />
            )}
          </div>
          <Button
            className="shrink-0"
            onClick={() => removeItem(index)}
            size="icon-xs"
            variant="ghost"
          >
            <Trash2 className="size-3.5" />
          </Button>
        </div>
      ))}
      <Button className="w-full" onClick={addItem} size="sm" variant="outline">
        <Plus className="size-4" />
        Add item
      </Button>
    </div>
  );
}

/* ----------------------------------------------------------------
 * Render Field (dispatch to appropriate component)
 * ---------------------------------------------------------------- */

function RenderField({
  fieldInfo,
  fieldOverrides,
  fieldType,
  onChange,
  override,
  path,
  value,
}: {
  fieldInfo: FieldInfo;
  fieldOverrides?: Record<string, FieldOverride>;
  fieldType: FieldType;
  onChange: (value: unknown) => void;
  override?: FieldOverride;
  path: string;
  value: unknown;
}) {
  switch (fieldType) {
    case "text":
      return (
        <TextField
          onChange={onChange}
          override={override}
          value={String(value ?? "")}
        />
      );
    case "number":
      return (
        <NumberField
          onChange={onChange}
          override={override}
          value={Number(value ?? 0)}
        />
      );
    case "color":
      return <ColorField onChange={onChange} value={String(value ?? "")} />;
    case "select":
      return (
        <SelectField
          onChange={onChange}
          options={fieldInfo.enumValues ?? []}
          selectOptions={override?.selectOptions}
          value={String(value ?? "")}
        />
      );
    case "toggle":
      return (
        <ToggleField
          onChange={onChange as (v: boolean) => void}
          value={Boolean(value)}
        />
      );
    case "slider":
      return (
        <SliderField
          max={override?.max ?? fieldInfo.maximum ?? 100}
          min={override?.min ?? fieldInfo.minimum ?? 0}
          onChange={onChange}
          step={override?.step ?? 1}
          value={Number(value ?? 0)}
        />
      );
    case "file":
      return (
        <FileField
          accept={override?.accept}
          onChange={onChange}
          value={String(value ?? "")}
        />
      );
    case "array":
      if (fieldInfo.items) {
        return (
          <ArrayField
            fieldOverrides={fieldOverrides}
            itemSchema={fieldInfo.items}
            onChange={onChange as (v: unknown[]) => void}
            path={path}
            value={Array.isArray(value) ? value : []}
          />
        );
      }
      return null;
    case "object":
      if (fieldInfo.properties) {
        return (
          <div className="rounded-md border border-input p-4">
            <ObjectItemFields
              fieldOverrides={fieldOverrides}
              item={(value ?? {}) as Record<string, unknown>}
              onChange={onChange as (v: Record<string, unknown>) => void}
              parentPath={path}
              properties={fieldInfo.properties}
            />
          </div>
        );
      }
      return null;
    default:
      return null;
  }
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
