import { clerkAdapter } from "@brandtivate/auth/clerk";
import { Organization } from "@brandtivate/db/schemas/organization";
import { Project } from "@brandtivate/db/schemas/project";
import type { Model } from "mongoose";
import { redirect } from "next/navigation";

import { ensureDb } from "../../../../lib/db";
import { ProjectsClient } from "./projects-client";

export default async function ProjectsPage({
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

  // biome-ignore lint/suspicious/noExplicitAny: Mongoose model union type
  const ProjectModel = Project as Model<any>;
  const projects = await ProjectModel.find({ orgId: dbOrg._id })
    .sort({ updatedAt: -1 })
    .lean();

  // Serialize for client component (ObjectId → string, Date → string)
  // biome-ignore lint/suspicious/noExplicitAny: lean() returns untyped docs
  const serialized = projects.map((p: any) => ({
    _id: String(p._id),
    content: p.content ?? {},
    createdAt: p.createdAt?.toISOString?.() ?? "",
    gameId: p.gameId ?? "",
    mode: p.mode ?? "kiosk",
    name: p.name ?? "",
    status: p.status ?? "draft",
    theme: p.theme ?? {},
    updatedAt: p.updatedAt?.toISOString?.() ?? "",
  }));

  return (
    <ProjectsClient
      orgId={clerkOrg.id}
      orgSlug={orgSlug}
      projects={serialized}
    />
  );
}
