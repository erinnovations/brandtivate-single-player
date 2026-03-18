import { clerkAdapter } from "@brandtivate/auth/clerk";
import { Organization } from "@brandtivate/db/schemas/organization";
import { Project } from "@brandtivate/db/schemas/project";
import type { Model } from "mongoose";
import { redirect } from "next/navigation";

import { fetchProjectAnalytics } from "../../../../../../lib/analytics";
import { ensureDb } from "../../../../../../lib/db";
import { ProjectAnalyticsClient } from "./analytics-client";

export default async function ProjectAnalyticsPage({
  params,
}: {
  params: Promise<{ id: string; orgSlug: string }>;
}) {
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

  await ensureDb();
  // biome-ignore lint/suspicious/noExplicitAny: Mongoose model union type
  const Org = Organization as Model<any>;
  // biome-ignore lint/suspicious/noExplicitAny: lean() returns untyped doc
  const dbOrg: any = await Org.findOne({
    clerkOrgId: clerkOrg.id,
  }).lean();

  if (!dbOrg) {
    redirect("/");
  }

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
  const initialData = await fetchProjectAnalytics(projectId);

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
