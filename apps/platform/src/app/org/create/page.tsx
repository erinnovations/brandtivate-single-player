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

function toSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export default function CreateOrgPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function handleNameChange(value: string) {
    setName(value);
    if (!slugEdited) {
      setSlug(toSlug(value));
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/orgs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, slug }),
      });

      if (!res.ok) {
        const data = (await res.json()) as { error: string };
        setError(data.error || "Failed to create organization");
        return;
      }

      const org = (await res.json()) as { slug: string };
      router.push(`/org/${org.slug}`);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center p-8">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Create Organization</CardTitle>
          <CardDescription>
            Set up your organization to start creating branded games for your
            events.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
            <div className="flex flex-col gap-2">
              <Label htmlFor="org-name">Organization Name</Label>
              <Input
                id="org-name"
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder="My Company"
                required
                value={name}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="org-slug">URL Slug</Label>
              <Input
                id="org-slug"
                onChange={(e) => {
                  setSlug(e.target.value);
                  setSlugEdited(true);
                }}
                pattern="[a-z0-9-]+"
                placeholder="my-company"
                required
                value={slug}
              />
              <p className="text-muted-foreground text-xs">
                Used in URLs: /org/{slug || "my-company"}/...
              </p>
            </div>
            {error && <p className="text-destructive text-sm">{error}</p>}
            <Button disabled={loading || !name || !slug} type="submit">
              {loading ? "Creating..." : "Create Organization"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </main>
  );
}
