"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@brandtivate/ui/components/select";
import { useRouter } from "next/navigation";

interface OrgOption {
  id: string;
  name: string;
  slug: string;
}

interface OrgSwitcherProps {
  currentSlug: string;
  orgs: OrgOption[];
}

export function OrgSwitcher({ currentSlug, orgs }: OrgSwitcherProps) {
  const router = useRouter();

  function handleChange(slug: string) {
    if (slug === "__create__") {
      router.push("/org/create");
      return;
    }
    router.push(`/org/${slug}`);
  }

  return (
    <Select onValueChange={handleChange} value={currentSlug}>
      <SelectTrigger className="w-48">
        <SelectValue placeholder="Select organization" />
      </SelectTrigger>
      <SelectContent>
        {orgs.map((org) => (
          <SelectItem key={org.id} value={org.slug}>
            {org.name}
          </SelectItem>
        ))}
        <SelectItem value="__create__">+ New Organization</SelectItem>
      </SelectContent>
    </Select>
  );
}
