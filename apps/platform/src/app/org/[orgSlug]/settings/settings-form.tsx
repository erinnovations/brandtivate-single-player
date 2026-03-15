"use client";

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
import { useState } from "react";

interface BrandingData {
  backgroundColor: string;
  backgroundImage: string;
  logo: string;
  primaryColor: string;
  secondaryColor: string;
}

interface OrgSettingsFormProps {
  branding: BrandingData;
  isAdmin: boolean;
  orgId: string;
  orgName: string;
  orgSlug: string;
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
  const [saving, setSaving] = useState(false);
  const [savedSection, setSavedSection] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function saveGeneral(e: React.FormEvent) {
    e.preventDefault();
    if (!isAdmin) {
      return;
    }
    setSaving(true);
    setError("");

    try {
      const res = await fetch(`/api/orgs/${orgId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, slug }),
      });

      if (!res.ok) {
        const data = (await res.json()) as { error: string };
        setError(data.error || "Failed to save");
        return;
      }

      setSavedSection("general");
      setTimeout(() => setSavedSection(null), 2000);

      if (slug !== orgSlug) {
        router.push(`/org/${slug}/settings`);
      }
    } catch {
      setError("Something went wrong.");
    } finally {
      setSaving(false);
    }
  }

  async function saveBranding(e: React.FormEvent) {
    e.preventDefault();
    if (!isAdmin) {
      return;
    }
    setSaving(true);
    setError("");

    try {
      const res = await fetch(`/api/orgs/${orgId}/branding`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(branding),
      });

      if (!res.ok) {
        const data = (await res.json()) as { error: string };
        setError(data.error || "Failed to save branding");
        return;
      }

      setSavedSection("branding");
      setTimeout(() => setSavedSection(null), 2000);
    } catch {
      setError("Something went wrong.");
    } finally {
      setSaving(false);
    }
  }

  function updateBranding(field: keyof BrandingData, value: string) {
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
          <form className="flex flex-col gap-4" onSubmit={saveGeneral}>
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
                <Button disabled={saving} type="submit">
                  {saving ? "Saving..." : "Save"}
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
          <form className="flex flex-col gap-4" onSubmit={saveBranding}>
            <div className="flex flex-col gap-2">
              <Label htmlFor="branding-logo">Logo URL</Label>
              <Input
                disabled={!isAdmin}
                id="branding-logo"
                onChange={(e) => updateBranding("logo", e.target.value)}
                placeholder="https://..."
                value={branding.logo}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <Label htmlFor="branding-primary">Primary Color</Label>
                <div className="flex gap-2">
                  <input
                    className="h-9 w-12 cursor-pointer rounded border border-input"
                    disabled={!isAdmin}
                    id="branding-primary"
                    onChange={(e) =>
                      updateBranding("primaryColor", e.target.value)
                    }
                    type="color"
                    value={branding.primaryColor || "#000000"}
                  />
                  <Input
                    className="flex-1"
                    disabled={!isAdmin}
                    onChange={(e) =>
                      updateBranding("primaryColor", e.target.value)
                    }
                    placeholder="#000000"
                    value={branding.primaryColor}
                  />
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="branding-secondary">Secondary Color</Label>
                <div className="flex gap-2">
                  <input
                    className="h-9 w-12 cursor-pointer rounded border border-input"
                    disabled={!isAdmin}
                    id="branding-secondary"
                    onChange={(e) =>
                      updateBranding("secondaryColor", e.target.value)
                    }
                    type="color"
                    value={branding.secondaryColor || "#000000"}
                  />
                  <Input
                    className="flex-1"
                    disabled={!isAdmin}
                    onChange={(e) =>
                      updateBranding("secondaryColor", e.target.value)
                    }
                    placeholder="#000000"
                    value={branding.secondaryColor}
                  />
                </div>
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="branding-bg-color">Background Color</Label>
              <div className="flex gap-2">
                <input
                  className="h-9 w-12 cursor-pointer rounded border border-input"
                  disabled={!isAdmin}
                  id="branding-bg-color"
                  onChange={(e) =>
                    updateBranding("backgroundColor", e.target.value)
                  }
                  type="color"
                  value={branding.backgroundColor || "#ffffff"}
                />
                <Input
                  className="flex-1"
                  disabled={!isAdmin}
                  onChange={(e) =>
                    updateBranding("backgroundColor", e.target.value)
                  }
                  placeholder="#ffffff"
                  value={branding.backgroundColor}
                />
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="branding-bg-image">Background Image URL</Label>
              <Input
                disabled={!isAdmin}
                id="branding-bg-image"
                onChange={(e) =>
                  updateBranding("backgroundImage", e.target.value)
                }
                placeholder="https://..."
                value={branding.backgroundImage}
              />
            </div>
            {isAdmin && (
              <div className="flex items-center gap-2">
                <Button disabled={saving} type="submit">
                  {saving ? "Saving..." : "Save Branding"}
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
