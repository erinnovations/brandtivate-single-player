import { clerkAdapter } from "@brandtivate/auth/clerk";
import { Organization } from "@brandtivate/db/schemas/organization";
import type { Model } from "mongoose";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";

import { ensureDb } from "../../../../lib/db";
import { OrgSettingsForm } from "./settings-form";

export default async function OrgSettingsPage({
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

  const isAdmin = await clerkAdapter.checkRole(
    clerkOrg.id,
    session.userId,
    "admin"
  );

  await ensureDb();
  // biome-ignore lint/suspicious/noExplicitAny: Mongoose model union type
  const Org = Organization as Model<any>;
  // biome-ignore lint/suspicious/noExplicitAny: lean() returns untyped doc
  let dbOrg: any = await Org.findOne({
    clerkOrgId: clerkOrg.id,
  }).lean();

  if (!dbOrg) {
    await Org.create({
      clerkOrgId: clerkOrg.id,
      name: clerkOrg.name,
      slug: clerkOrg.slug,
    });
    dbOrg = await Org.findOne({ clerkOrgId: clerkOrg.id }).lean();
  }

  const branding = {
    backgroundColor: (dbOrg?.branding?.backgroundColor as string) ?? "",
    backgroundImage: (dbOrg?.branding?.backgroundImage as string) ?? "",
    logo: (dbOrg?.branding?.logo as string) ?? "",
    primaryColor: (dbOrg?.branding?.primaryColor as string) ?? "",
    secondaryColor: (dbOrg?.branding?.secondaryColor as string) ?? "",
  };

  return (
    <div className="max-w-2xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-semibold text-2xl tracking-tight">
            Organization Settings
          </h1>
          <p className="mt-1 text-muted-foreground">
            Manage your organization details and branding.
          </p>
        </div>
        <Link
          className="rounded-md bg-accent px-3 py-1.5 text-accent-foreground text-sm transition-colors hover:bg-accent/80"
          href={`/org/${orgSlug}/settings/billing`}
        >
          Billing
        </Link>
      </div>
      <OrgSettingsForm
        branding={branding}
        isAdmin={isAdmin}
        orgId={clerkOrg.id}
        orgName={clerkOrg.name}
        orgSlug={clerkOrg.slug}
      />
    </div>
  );
}
