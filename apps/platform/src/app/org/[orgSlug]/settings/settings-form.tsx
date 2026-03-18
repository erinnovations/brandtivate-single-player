"use client";

import type { Branding } from "@brandtivate/shared-types/types";
import { Button } from "@brandtivate/ui/components/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@brandtivate/ui/components/card";
import { Input } from "@brandtivate/ui/components/input";
import { Label } from "@brandtivate/ui/components/label";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

type SaveSection = "branding" | "general";

interface OrgSettingsFormProps {
  branding: Branding;
  isAdmin: boolean;
  orgId: string;
  orgName: string;
  orgSlug: string;
}

function ColorInput({
  defaultColor,
  disabled,
  id,
  label,
  onChange,
  value,
}: {
  defaultColor: string;
  disabled: boolean;
  id: string;
  label: string;
  onChange: (value: string) => void;
  value: string | undefined;
}) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      <div className="flex gap-2">
        <input
          className="h-9 w-12 cursor-pointer rounded border border-input"
          disabled={disabled}
          id={id}
          onChange={(e) => onChange(e.target.value)}
          type="color"
          value={value || defaultColor}
        />
        <Input
          className="flex-1"
          disabled={disabled}
          onChange={(e) => onChange(e.target.value)}
          placeholder={defaultColor}
          value={value ?? ""}
        />
      </div>
    </div>
  );
}

export function OrgSettingsForm({
  branding: initialBranding,
  isAdmin,
  orgId,
  orgName,
  orgSlug,
}: OrgSettingsFormProps) {
  const router = useRouter();
  const [name, setName] = useState(orgName);
  const [slug, setSlug] = useState(orgSlug);
  const [branding, setBranding] = useState(initialBranding);
  const [savingSection, setSavingSection] = useState<SaveSection | null>(null);
  const [savedSection, setSavedSection] = useState<SaveSection | null>(null);
  const [error, setError] = useState("");
  const savedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (savedTimerRef.current) clearTimeout(savedTimerRef.current);
    };
  }, []);

  async function saveSection(
    section: SaveSection,
    url: string,
    body: unknown,
    onSuccess?: () => void
  ) {
    if (!isAdmin) {
      return;
    }
    setSavingSection(section);
    setError("");

    try {
      const res = await fetch(url, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const data = (await res.json()) as { error: string };
        setError(data.error || "Failed to save");
        return;
      }

      setSavedSection(section);
      if (savedTimerRef.current) clearTimeout(savedTimerRef.current);
      savedTimerRef.current = setTimeout(() => setSavedSection(null), 2000);
      onSuccess?.();
    } catch {
      setError("Something went wrong.");
    } finally {
      setSavingSection(null);
    }
  }

  function updateBranding(field: keyof Branding, value: string) {
    setBranding((prev) => ({ ...prev, [field]: value }));
  }

  return (
    <div className="mt-6 flex flex-col gap-6">
      {error && <p className="text-destructive text-sm">{error}</p>}

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">General</CardTitle>
          <CardDescription>Organization name and URL slug.</CardDescription>
        </CardHeader>
        <CardContent>
          <form
            className="flex flex-col gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              saveSection("general", `/api/orgs/${orgId}`, { name, slug }, () => {
                if (slug !== orgSlug) {
                  router.push(`/org/${slug}/settings`);
                }
              });
            }}
          >
            <div className="flex flex-col gap-2">
              <Label htmlFor="settings-name">Name</Label>
              <Input
                disabled={!isAdmin}
                id="settings-name"
                onChange={(e) => setName(e.target.value)}
                value={name}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="settings-slug">URL Slug</Label>
              <Input
                disabled={!isAdmin}
                id="settings-slug"
                onChange={(e) => setSlug(e.target.value)}
                pattern="[a-z0-9-]+"
                value={slug}
              />
            </div>
            {isAdmin && (
              <div className="flex items-center gap-2">
                <Button disabled={savingSection === "general"} type="submit">
                  {savingSection === "general" ? "Saving..." : "Save"}
                </Button>
                {savedSection === "general" && (
                  <span className="text-green-600 text-sm">Saved</span>
                )}
              </div>
            )}
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Branding</CardTitle>
          <CardDescription>
            Default branding for all projects in this organization. Projects can
            override these values.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form
            className="flex flex-col gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              saveSection(
                "branding",
                `/api/orgs/${orgId}/branding`,
                branding
              );
            }}
          >
            <div className="flex flex-col gap-2">
              <Label htmlFor="branding-logo">Logo URL</Label>
              <Input
                disabled={!isAdmin}
                id="branding-logo"
                onChange={(e) => updateBranding("logo", e.target.value)}
                placeholder="https://..."
                value={branding.logo ?? ""}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <ColorInput
                defaultColor="#000000"
                disabled={!isAdmin}
                id="branding-primary"
                label="Primary Color"
                onChange={(v) => updateBranding("primaryColor", v)}
                value={branding.primaryColor}
              />
              <ColorInput
                defaultColor="#000000"
                disabled={!isAdmin}
                id="branding-secondary"
                label="Secondary Color"
                onChange={(v) => updateBranding("secondaryColor", v)}
                value={branding.secondaryColor}
              />
            </div>
            <ColorInput
              defaultColor="#ffffff"
              disabled={!isAdmin}
              id="branding-bg-color"
              label="Background Color"
              onChange={(v) => updateBranding("backgroundColor", v)}
              value={branding.backgroundColor}
            />
            <div className="flex flex-col gap-2">
              <Label htmlFor="branding-bg-image">Background Image URL</Label>
              <Input
                disabled={!isAdmin}
                id="branding-bg-image"
                onChange={(e) =>
                  updateBranding("backgroundImage", e.target.value)
                }
                placeholder="https://..."
                value={branding.backgroundImage ?? ""}
              />
            </div>
            {isAdmin && (
              <div className="flex items-center gap-2">
                <Button
                  disabled={savingSection === "branding"}
                  type="submit"
                >
                  {savingSection === "branding"
                    ? "Saving..."
                    : "Save Branding"}
                </Button>
                {savedSection === "branding" && (
                  <span className="text-green-600 text-sm">Saved</span>
                )}
              </div>
            )}
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
