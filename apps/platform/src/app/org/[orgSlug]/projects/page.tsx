import { clerkAdapter } from "@brandtivate/auth/clerk";
import { Organization } from "@brandtivate/db/schemas/organization";
import type { Model } from "mongoose";
import { redirect } from "next/navigation";
import { connection } from "next/server";

import { getCachedProjectsForOrg } from "../../../../lib/cached-queries";
import { ensureDb } from "../../../../lib/db";
import { ProjectsClient } from "./projects-client";

export default async function ProjectsPage({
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

  const serialized = await getCachedProjectsForOrg(String(dbOrg._id));

  return <ProjectsClient orgSlug={orgSlug} projects={serialized} />;
}
