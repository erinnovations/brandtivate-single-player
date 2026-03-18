import { clerkAdapter } from "@brandtivate/auth/clerk";
import { Organization } from "@brandtivate/db/schemas/organization";
import type { Model } from "mongoose";
import { redirect } from "next/navigation";
import { fetchOrgAnalytics } from "../../../../lib/analytics";
import { ensureDb } from "../../../../lib/db";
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

  await ensureDb();
  // biome-ignore lint/suspicious/noExplicitAny: Mongoose model union type
  const Org = Organization as Model<any>;
  // biome-ignore lint/suspicious/noExplicitAny: lean() returns untyped doc
  const org: any = await Org.findOne({ clerkOrgId: clerkOrg.id }).lean();

  if (!org) {
    redirect("/");
  }

  const initialData = await fetchOrgAnalytics(String(org._id));

  return (
    <OrgAnalyticsClient
      initialData={initialData}
      orgId={clerkOrg.id}
      orgSlug={orgSlug}
    />
  );
}
