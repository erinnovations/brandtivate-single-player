"use client";

import { Input } from "@brandtivate/ui/components/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@brandtivate/ui/components/select";
import { cn } from "@brandtivate/ui/lib/utils";
import type { FieldOverride } from "./types";

export function TextField({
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

export function NumberField({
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

export function ColorField({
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

export function SelectField({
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
  const items =
    selectOptions ?? options?.map((o) => ({ label: o, value: o })) ?? [];
  return (
    <Select
      onValueChange={(v) => onChange(v === "__none__" ? "" : v)}
      value={value || "__none__"}
    >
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

export function ToggleField({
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

export function SliderField({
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

export function FileField({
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
