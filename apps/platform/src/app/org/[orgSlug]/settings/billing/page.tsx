import { clerkAdapter } from "@brandtivate/auth/clerk";
import { redirect } from "next/navigation";

import { BillingClient } from "./billing-client";

export default async function BillingPage({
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

  return (
    <div className="max-w-3xl">
      <h1 className="font-semibold text-2xl tracking-tight">Billing</h1>
      <p className="mt-1 text-muted-foreground">
        Manage your credit balance and purchase history.
      </p>
      <BillingClient orgId={clerkOrg.id} orgSlug={orgSlug} />
    </div>
  );
}
