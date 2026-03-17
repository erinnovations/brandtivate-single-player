import { Input } from "@brandtivate/ui/components/input";
import { Label } from "@brandtivate/ui/components/label";
import { Check, Loader2, RotateCcw, X } from "lucide-react";
import { useCallback, useRef, useState } from "react";

import type { BrandingValues, PersistStatus } from "./types";

type BrandingField = keyof BrandingValues;

const BRANDING_FIELDS: {
  defaultColor: string;
  key: BrandingField;
  label: string;
  type: "color" | "text";
}[] = [
  { defaultColor: "", key: "logo", label: "Logo URL", type: "text" },
  {
    defaultColor: "#000000",
    key: "primaryColor",
    label: "Primary Color",
    type: "color",
  },
  {
    defaultColor: "#000000",
    key: "secondaryColor",
    label: "Secondary Color",
    type: "color",
  },
  {
    defaultColor: "#ffffff",
    key: "backgroundColor",
    label: "Background Color",
    type: "color",
  },
  {
    defaultColor: "",
    key: "backgroundImage",
    label: "Background Image URL",
    type: "text",
  },
];

export function BrandingTab({
  orgBranding,
  persistEndpoint,
  projectBranding,
  setBranding,
}: {
  orgBranding: BrandingValues;
  persistEndpoint: string;
  projectBranding: BrandingValues;
  setBranding: React.Dispatch<React.SetStateAction<BrandingValues>>;
}) {
  const [statuses, setStatuses] = useState<Record<string, PersistStatus>>({});
  const debounceTimers = useRef<Record<string, ReturnType<typeof setTimeout>>>(
    {}
  );

  const persistField = useCallback(
    (field: BrandingField, value: string | undefined) => {
      setStatuses((prev) => ({ ...prev, [field]: "saving" }));
      fetch(persistEndpoint, {
        body: JSON.stringify({ path: field, value: value ?? null }),
        headers: { "Content-Type": "application/json" },
        method: "PATCH",
      })
        .then((res) => {
          if (res.ok) {
            setStatuses((prev) => ({ ...prev, [field]: "saved" }));
            setTimeout(() => {
              setStatuses((prev) =>
                prev[field] === "saved" ? { ...prev, [field]: "idle" } : prev
              );
            }, 2000);
          } else {
            setStatuses((prev) => ({ ...prev, [field]: "error" }));
          }
        })
        .catch(() => {
          setStatuses((prev) => ({ ...prev, [field]: "error" }));
        });
    },
    [persistEndpoint]
  );

  const handleChange = useCallback(
    (field: BrandingField, value: string, immediate?: boolean) => {
      setBranding((prev) => ({ ...prev, [field]: value }));
      if (debounceTimers.current[field]) {
        clearTimeout(debounceTimers.current[field]);
      }
      if (immediate) {
        persistField(field, value);
      } else {
        debounceTimers.current[field] = setTimeout(() => {
          persistField(field, value);
        }, 500);
      }
    },
    [persistField, setBranding]
  );

  const handleClearOverride = useCallback(
    (field: BrandingField) => {
      setBranding((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
      persistField(field, undefined);
    },
    [persistField, setBranding]
  );

  const resolvedBranding: BrandingValues = {};
  for (const f of BRANDING_FIELDS) {
    resolvedBranding[f.key] =
      projectBranding[f.key] ?? orgBranding[f.key] ?? "";
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
      <div>
        <h2 className="mb-1 font-medium text-lg">Branding</h2>
        <p className="mb-6 text-muted-foreground text-sm">
          Override org defaults per field. Clear an override to use the org
          default.
        </p>
        <div className="flex flex-col gap-5">
          {BRANDING_FIELDS.map((field) => {
            const hasOverride =
              projectBranding[field.key] !== undefined &&
              projectBranding[field.key] !== "";
            const orgValue = orgBranding[field.key] || "";
            const currentValue = projectBranding[field.key] ?? orgValue;
            const status = statuses[field.key] ?? "idle";

            return (
              <BrandingFieldRow
                currentValue={currentValue}
                defaultColor={field.defaultColor}
                fieldKey={field.key}
                fieldType={field.type}
                hasOverride={hasOverride}
                key={field.key}
                label={field.label}
                onChange={handleChange}
                onClear={handleClearOverride}
                orgValue={orgValue}
                status={status}
              />
            );
          })}
        </div>
      </div>
      <div className="rounded-lg border border-border bg-muted/30 p-4">
        <h3 className="mb-3 font-medium text-muted-foreground text-sm">
          Preview
        </h3>
        <BrandingPreview branding={resolvedBranding} />
      </div>
    </div>
  );
}

function BrandingFieldRow({
  currentValue,
  defaultColor,
  fieldKey,
  fieldType,
  hasOverride,
  label,
  onChange,
  onClear,
  orgValue,
  status,
}: {
  currentValue: string;
  defaultColor: string;
  fieldKey: BrandingField;
  fieldType: "color" | "text";
  hasOverride: boolean;
  label: string;
  onChange: (field: BrandingField, value: string, immediate?: boolean) => void;
  onClear: (field: BrandingField) => void;
  orgValue: string;
  status: PersistStatus;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between">
        <Label htmlFor={`branding-${fieldKey}`}>{label}</Label>
        <div className="flex items-center gap-2">
          {status === "saving" && (
            <Loader2 className="size-3.5 animate-spin text-muted-foreground" />
          )}
          {status === "saved" && <Check className="size-3.5 text-green-600" />}
          {status === "error" && <X className="size-3.5 text-destructive" />}
          {hasOverride && (
            <button
              className="flex items-center gap-1 rounded px-1.5 py-0.5 text-muted-foreground text-xs transition-colors hover:bg-muted hover:text-foreground"
              onClick={() => onClear(fieldKey)}
              title="Clear override, use org default"
              type="button"
            >
              <RotateCcw className="size-3" />
              Reset
            </button>
          )}
        </div>
      </div>
      {fieldType === "color" ? (
        <div className="flex gap-2">
          <input
            className="h-9 w-12 cursor-pointer rounded border border-input"
            id={`branding-${fieldKey}`}
            onChange={(e) => onChange(fieldKey, e.target.value, true)}
            type="color"
            value={currentValue || defaultColor}
          />
          <Input
            className="flex-1"
            onChange={(e) => onChange(fieldKey, e.target.value)}
            placeholder={orgValue || defaultColor}
            value={currentValue}
          />
        </div>
      ) : (
        <Input
          id={`branding-${fieldKey}`}
          onChange={(e) => onChange(fieldKey, e.target.value)}
          placeholder={orgValue || "https://..."}
          value={currentValue}
        />
      )}
      {orgValue && !hasOverride && (
        <p className="text-muted-foreground text-xs">
          Using org default
          {fieldType === "color" ? (
            <span className="ml-1 inline-flex items-center gap-1">
              <span
                className="inline-block size-2.5 rounded-full border border-border"
                style={{ backgroundColor: orgValue }}
              />
              {orgValue}
            </span>
          ) : (
            <span className="ml-1 truncate">{orgValue}</span>
          )}
        </p>
      )}
    </div>
  );
}

function BrandingPreview({ branding }: { branding: BrandingValues }) {
  const bgColor = branding.backgroundColor || "#ffffff";
  const primary = branding.primaryColor || "#000000";
  const secondary = branding.secondaryColor || "#666666";

  return (
    <div
      className="relative flex flex-col items-center gap-4 overflow-hidden rounded-lg p-6"
      style={{
        backgroundColor: bgColor,
        backgroundImage: branding.backgroundImage
          ? `url(${branding.backgroundImage})`
          : undefined,
        backgroundPosition: "center",
        backgroundSize: "cover",
      }}
    >
      {branding.logo ? (
        // biome-ignore lint/a11y/useAltText: preview logo
        // biome-ignore lint/performance/noImgElement: external user-provided URL, next/image needs explicit loader
        // biome-ignore lint/correctness/useImageSize: constrained by CSS max-h/max-w
        <img
          className="max-h-16 max-w-[200px] object-contain"
          src={branding.logo}
        />
      ) : (
        <div className="flex h-16 w-[200px] items-center justify-center rounded border-2 border-current border-dashed opacity-30">
          <span className="text-sm">Logo</span>
        </div>
      )}
      <div className="flex gap-3">
        <div className="flex flex-col items-center gap-1">
          <div
            className="size-10 rounded-lg"
            style={{ backgroundColor: primary }}
          />
          <span className="text-xs opacity-70">Primary</span>
        </div>
        <div className="flex flex-col items-center gap-1">
          <div
            className="size-10 rounded-lg"
            style={{ backgroundColor: secondary }}
          />
          <span className="text-xs opacity-70">Secondary</span>
        </div>
        <div className="flex flex-col items-center gap-1">
          <div
            className="size-10 rounded-lg border border-border"
            style={{ backgroundColor: bgColor }}
          />
          <span className="text-xs opacity-70">Background</span>
        </div>
      </div>
      <div className="flex w-full flex-col gap-1.5">
        <div className="h-8 rounded-md" style={{ backgroundColor: primary }} />
        <div
          className="h-2 w-3/4 rounded"
          style={{ backgroundColor: secondary, opacity: 0.5 }}
        />
        <div
          className="h-2 w-1/2 rounded"
          style={{ backgroundColor: secondary, opacity: 0.3 }}
        />
      </div>
    </div>
  );
}
