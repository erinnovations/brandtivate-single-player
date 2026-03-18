import { clerkAdapter } from "@brandtivate/auth/clerk";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import type { ReactNode } from "react";

import { DashboardNav } from "../../../components/dashboard-nav";

export default async function OrgLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ orgSlug: string }>;
}) {
  await connection();
  const { orgSlug } = await params;
  const session = await clerkAdapter.getSession();

  if (!session) {
    redirect("/sign-in");
  }

  const [user, orgs] = await Promise.all([
    clerkAdapter.getUser(),
    clerkAdapter.listUserOrgs(session.userId),
  ]);

  const orgExists = orgs.some((o) => o.slug === orgSlug);
  if (!orgExists) {
    redirect("/");
  }

  const orgOptions = orgs.map((o) => ({
    id: o.id,
    name: o.name,
    slug: o.slug,
  }));

  const userName = user
    ? [user.firstName, user.lastName].filter(Boolean).join(" ") || null
    : null;

  return (
    <div className="min-h-screen bg-background">
      <DashboardNav orgSlug={orgSlug} orgs={orgOptions} userName={userName} />
      <main className="mx-auto max-w-7xl px-4 py-6">{children}</main>
    </div>
  );
}
