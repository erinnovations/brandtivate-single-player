"use client";

import { Button } from "@brandtivate/ui/components/button";
import { useClerk } from "@clerk/nextjs";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { OrgSwitcher } from "./org-switcher";

interface NavLink {
  href: string;
  label: string;
}

interface OrgOption {
  id: string;
  name: string;
  slug: string;
}

interface DashboardNavProps {
  orgSlug: string;
  orgs: OrgOption[];
  userName: string | null;
}

export function DashboardNav({ orgSlug, orgs, userName }: DashboardNavProps) {
  const pathname = usePathname();
  const { signOut } = useClerk();

  const links: NavLink[] = [
    { href: `/org/${orgSlug}/projects`, label: "Projects" },
    { href: `/org/${orgSlug}/analytics`, label: "Analytics" },
    { href: `/org/${orgSlug}/members`, label: "Members" },
    { href: `/org/${orgSlug}/settings`, label: "Settings" },
  ];

  function isActive(href: string): boolean {
    return pathname.startsWith(href);
  }

  return (
    <header className="border-b bg-background">
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-4 px-4">
        <Link
          className="font-semibold text-lg tracking-tight"
          href={`/org/${orgSlug}`}
        >
          Brandtivate
        </Link>
        <OrgSwitcher currentSlug={orgSlug} orgs={orgs} />
        <nav className="flex items-center gap-1">
          {links.map((link) => (
            <Link
              className={`rounded-md px-3 py-1.5 text-sm transition-colors ${
                isActive(link.href)
                  ? "bg-accent font-medium text-accent-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
              href={link.href}
              key={link.href}
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-3">
          {userName && (
            <span className="text-muted-foreground text-sm">{userName}</span>
          )}
          <Button
            onClick={() => signOut({ redirectUrl: "/sign-in" })}
            size="sm"
            variant="ghost"
          >
            Sign Out
          </Button>
        </div>
      </div>
    </header>
  );
}
