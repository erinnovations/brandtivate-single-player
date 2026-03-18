import { clerkAdapter } from "@brandtivate/auth/clerk";
import { redirect } from "next/navigation";
import { connection } from "next/server";

import {
  getCachedOrgAnalytics,
  getCachedOrgByClerkId,
} from "../../../../lib/cached-queries";
import { OrgAnalyticsClient } from "./analytics-client";

export default async function OrgAnalyticsPage({
  params,
}: {
  params: Promise<{ orgSlug: string }>;
}) {
  await connection();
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

  const org = await getCachedOrgByClerkId(clerkOrg.id);

  if (!org) {
    redirect("/");
  }

  const initialData = await getCachedOrgAnalytics(org._id);

  return (
    <OrgAnalyticsClient
      initialData={initialData}
      orgId={clerkOrg.id}
      orgSlug={orgSlug}
    />
  );
}
