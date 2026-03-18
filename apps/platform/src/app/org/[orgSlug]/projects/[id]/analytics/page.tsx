import { clerkAdapter } from "@brandtivate/auth/clerk";
import { Project } from "@brandtivate/db/schemas/project";
import type { Model } from "mongoose";
import { redirect } from "next/navigation";
import { connection } from "next/server";

import {
  getCachedOrgByClerkId,
  getCachedProjectAnalytics,
} from "../../../../../../lib/cached-queries";
import { ensureDb } from "../../../../../../lib/db";
import { ProjectAnalyticsClient } from "./analytics-client";

export default async function ProjectAnalyticsPage({
  params,
}: {
  params: Promise<{ id: string; orgSlug: string }>;
}) {
  await connection();
  const { id, orgSlug } = await params;
  const session = await clerkAdapter.getSession();

  if (!session) {
    redirect("/sign-in");
  }

  const orgs = await clerkAdapter.listUserOrgs(session.userId);
  const clerkOrg = orgs.find((o) => o.slug === orgSlug);

  if (!clerkOrg) {
    redirect("/");
  }

  const dbOrg = await getCachedOrgByClerkId(clerkOrg.id);

  if (!dbOrg) {
    redirect("/");
  }

  await ensureDb();
  // biome-ignore lint/suspicious/noExplicitAny: Mongoose model union type
  const ProjectModel = Project as Model<any>;
  // biome-ignore lint/suspicious/noExplicitAny: lean() returns untyped doc
  const project: any = await ProjectModel.findOne({
    _id: id,
    orgId: dbOrg._id,
  })
    .select("_id name gameId status")
    .lean();

  if (!project) {
    redirect(`/org/${orgSlug}/projects`);
  }

  const projectId = String(project._id);
  const initialData = await getCachedProjectAnalytics(projectId);

  return (
    <ProjectAnalyticsClient
      initialData={initialData}
      orgSlug={orgSlug}
      project={{
        _id: projectId,
        gameId: project.gameId as string,
        name: project.name as string,
        status: project.status as string,
      }}
    />
  );
}
