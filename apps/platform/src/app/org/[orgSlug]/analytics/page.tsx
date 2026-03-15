import { clerkAdapter } from "@brandtivate/auth/clerk";
import { redirect } from "next/navigation";

import { OrgAnalyticsClient } from "./analytics-client";

export default async function OrgAnalyticsPage({
  params,
}: {
  params: Promise<{ orgSlug: string }>;
}) {
  const { orgSlug } = await params;
  const session = await clerkAdapter.getSession();

  if (!session) {
    redirect("/sign-in");
  }

  const orgs = await clerkAdapter.listUserOrgs(session.userId);
  const clerkOrg = orgs.find((o) => o.slug === orgSlug);

  if (!clerkOrg) {
    redirect("/");
  }

  return <OrgAnalyticsClient orgId={clerkOrg.id} orgSlug={orgSlug} />;
}
