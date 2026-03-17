import { Input } from "@brandtivate/ui/components/input";
import { Label } from "@brandtivate/ui/components/label";
import { Switch } from "@brandtivate/ui/components/switch";
import { Building2, Mail, Phone, User } from "lucide-react";
import { useCallback, useState } from "react";

import { PersistIndicator } from "./persist-indicator";
import type { LeadCaptureConfig, LeadCaptureField, PersistStatus } from "./types";

const LEAD_FIELD_LABELS: Record<string, string> = {
  company: "Company",
  email: "Email",
  name: "Name",
  phone: "Phone",
};

const LEAD_FIELD_PLACEHOLDERS: Record<string, string> = {
  company: "Acme Corp",
  email: "you@example.com",
  name: "John Doe",
  phone: "+1 (555) 000-0000",
};

const LEAD_FIELD_ICONS: Record<
  string,
  React.ComponentType<{ className?: string }>
> = {
  company: Building2,
  email: Mail,
  name: User,
  phone: Phone,
};

export function LeadCaptureTab({
  leadCapture,
  persistEndpoint,
  setLeadCapture,
}: {
  leadCapture: LeadCaptureConfig;
  persistEndpoint: string;
  setLeadCapture: React.Dispatch<React.SetStateAction<LeadCaptureConfig>>;
}) {
  const [statuses, setStatuses] = useState<Record<string, PersistStatus>>({});

  const persistField = useCallback(
    (path: string, value: unknown) => {
      setStatuses((prev) => ({ ...prev, [path]: "saving" }));
      fetch(persistEndpoint, {
        body: JSON.stringify({ path, value }),
        headers: { "Content-Type": "application/json" },
        method: "PATCH",
      })
        .then((res) => {
          if (res.ok) {
            setStatuses((prev) => ({ ...prev, [path]: "saved" }));
            setTimeout(() => {
              setStatuses((prev) =>
                prev[path] === "saved" ? { ...prev, [path]: "idle" } : prev
              );
            }, 2000);
          } else {
            setStatuses((prev) => ({ ...prev, [path]: "error" }));
          }
        })
        .catch(() => {
          setStatuses((prev) => ({ ...prev, [path]: "error" }));
        });
    },
    [persistEndpoint]
  );

  const handleEnabledChange = useCallback(
    (enabled: boolean) => {
      setLeadCapture((prev) => ({ ...prev, enabled }));
      persistField("enabled", enabled);
    },
    [persistField, setLeadCapture]
  );

  const handleFieldToggle = useCallback(
    (key: string, enabled: boolean) => {
      let updatedFields: LeadCaptureField[];
      setLeadCapture((prev) => {
        updatedFields = prev.fields.map((f) =>
          f.key === key
            ? { ...f, enabled, required: enabled ? f.required : false }
            : f
        );
        return { ...prev, fields: updatedFields };
      });
      // Persist outside setState to avoid setting state during render
      queueMicrotask(() => persistField("fields", updatedFields!));
    },
    [persistField, setLeadCapture]
  );

  const handleRequiredToggle = useCallback(
    (key: string, required: boolean) => {
      let updatedFields: LeadCaptureField[];
      setLeadCapture((prev) => {
        updatedFields = prev.fields.map((f) =>
          f.key === key ? { ...f, required } : f
        );
        return { ...prev, fields: updatedFields };
      });
      queueMicrotask(() => persistField("fields", updatedFields!));
    },
    [persistField, setLeadCapture]
  );

  const enabledStatus = statuses.enabled ?? "idle";
  const fieldsStatus = statuses.fields ?? "idle";

  const activeFields = leadCapture.fields.filter((f) => f.enabled);

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
      <div>
        <h2 className="mb-1 font-medium text-lg">Lead Capture</h2>
        <p className="mb-6 text-muted-foreground text-sm">
          Collect player information before they play. Fields appear in the
          order shown below.
        </p>

        {/* Master enable/disable */}
        <div className="mb-6 flex items-center justify-between rounded-lg border border-border p-4">
          <div>
            <p className="font-medium text-sm">Enable Lead Capture</p>
            <p className="text-muted-foreground text-xs">
              Show a form before players can start playing
            </p>
          </div>
          <div className="flex items-center gap-2">
            <PersistIndicator status={enabledStatus} />
            <Switch
              checked={leadCapture.enabled}
              onCheckedChange={handleEnabledChange}
            />
          </div>
        </div>

        {/* Field configuration */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <h3 className="font-medium text-sm">Fields</h3>
            <PersistIndicator status={fieldsStatus} />
          </div>
          {leadCapture.fields.map((field) => {
            const Icon = LEAD_FIELD_ICONS[field.key];
            return (
              <div
                className={`flex items-center gap-4 rounded-lg border p-4 transition-colors ${
                  field.enabled
                    ? "border-border bg-card"
                    : "border-border/50 bg-muted/30"
                }`}
                key={field.key}
              >
                {Icon && (
                  <Icon
                    className={`size-4 shrink-0 ${
                      field.enabled
                        ? "text-foreground"
                        : "text-muted-foreground"
                    }`}
                  />
                )}
                <div className="min-w-0 flex-1">
                  <p
                    className={`font-medium text-sm ${
                      field.enabled ? "" : "text-muted-foreground"
                    }`}
                  >
                    {LEAD_FIELD_LABELS[field.key] ?? field.key}
                  </p>
                </div>
                {field.enabled && (
                  <div className="flex items-center gap-2">
                    <Label
                      className="text-muted-foreground text-xs"
                      htmlFor={`required-${field.key}`}
                    >
                      Required
                    </Label>
                    <Switch
                      checked={field.required}
                      id={`required-${field.key}`}
                      onCheckedChange={(v) =>
                        handleRequiredToggle(field.key, v)
                      }
                    />
                  </div>
                )}
                <Switch
                  checked={field.enabled}
                  onCheckedChange={(v) => handleFieldToggle(field.key, v)}
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* Preview panel */}
      <div className="rounded-lg border border-border bg-muted/30 p-4">
        <h3 className="mb-3 font-medium text-muted-foreground text-sm">
          Preview
        </h3>
        <LeadCapturePreview
          enabled={leadCapture.enabled}
          fields={activeFields}
        />
      </div>
    </div>
  );
}

function LeadCapturePreview({
  enabled,
  fields,
}: {
  enabled: boolean;
  fields: LeadCaptureField[];
}) {
  if (!enabled) {
    return (
      <div className="flex flex-col items-center gap-2 py-8 text-center">
        <p className="text-muted-foreground text-sm">
          Lead capture is disabled
        </p>
        <p className="text-muted-foreground/70 text-xs">
          Players will go straight to the game
        </p>
      </div>
    );
  }

  if (fields.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 py-8 text-center">
        <p className="text-muted-foreground text-sm">No fields enabled</p>
        <p className="text-muted-foreground/70 text-xs">
          Enable at least one field to collect player data
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-border bg-card p-5">
      <h4 className="mb-4 text-center font-semibold text-sm">
        Enter your details to play
      </h4>
      <div className="flex flex-col gap-3">
        {fields.map((field) => {
          const Icon = LEAD_FIELD_ICONS[field.key];
          return (
            <div className="flex flex-col gap-1" key={field.key}>
              <Label className="text-xs">
                {LEAD_FIELD_LABELS[field.key] ?? field.key}
                {field.required && (
                  <span className="ml-0.5 text-destructive">*</span>
                )}
              </Label>
              <div className="relative">
                {Icon && (
                  <Icon className="absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
                )}
                <Input
                  className="pl-8"
                  disabled
                  placeholder={LEAD_FIELD_PLACEHOLDERS[field.key] ?? ""}
                />
              </div>
            </div>
          );
        })}
        <button
          className="mt-1 w-full rounded-md bg-primary px-4 py-2 font-medium text-primary-foreground text-sm"
          disabled
          type="button"
        >
          Start Playing
        </button>
      </div>
    </div>
  );
}
