"use client";

import { Button } from "@brandtivate/ui/components/button";
import { Input } from "@brandtivate/ui/components/input";
import { Label } from "@brandtivate/ui/components/label";
import { ChevronDown, ChevronUp, Plus, Trash2 } from "lucide-react";
import {
  ColorField,
  FileField,
  NumberField,
  SelectField,
  SliderField,
  TextField,
  ToggleField,
} from "./field-components";
import type { FieldInfo, JsonSchemaNode } from "./introspect";
import { createDefaultObject, detectFieldType, toLabel } from "./introspect";
import type { FieldOverride, FieldType } from "./types";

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

export function RenderField({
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
