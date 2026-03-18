import { clerkAdapter } from "@brandtivate/auth/clerk";
import { Organization } from "@brandtivate/db/schemas/organization";
import { Project } from "@brandtivate/db/schemas/project";
import type { Model } from "mongoose";
import { redirect } from "next/navigation";
import { connection } from "next/server";

import { ensureDb } from "../../../../../lib/db";
import { gameRegistry } from "../../../../../lib/game-registry";
import { ProjectEditorClient } from "./editor-client";

export default async function ProjectEditorPage({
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
  }).lean();

  if (!project) {
    redirect(`/org/${orgSlug}/projects`);
  }

  // Serialize org branding
  const orgBranding = {
    backgroundColor: (dbOrg.branding?.backgroundColor as string) ?? "",
    backgroundImage: (dbOrg.branding?.backgroundImage as string) ?? "",
    logo: (dbOrg.branding?.logo as string) ?? "",
    primaryColor: (dbOrg.branding?.primaryColor as string) ?? "",
    secondaryColor: (dbOrg.branding?.secondaryColor as string) ?? "",
  };

  // Serialize lead capture fields
  const leadCapture = {
    enabled: (project.leadCapture?.enabled as boolean) ?? false,
    fields: (
      (project.leadCapture?.fields as
        | Array<{
            enabled: boolean;
            key: string;
            required: boolean;
          }>
        | undefined) ?? []
    ).map((f: { enabled: boolean; key: string; required: boolean }) => ({
      enabled: f.enabled,
      key: f.key,
      required: f.required,
    })),
  };

  // Serialize project for client
  const serializedProject = {
    _id: String(project._id),
    audio: (project.audio as Record<string, unknown>) ?? {},
    branding: (project.branding as Record<string, string | undefined>) ?? {},
    content: (project.content as Record<string, unknown>) ?? {},
    gameId: project.gameId as string,
    leadCapture,
    locale: (project.locale as string) ?? "en",
    mode: project.mode as string,
    name: project.name as string,
    settings: (project.settings as Record<string, unknown>) ?? {},
    status: project.status as string,
    theme: (project.theme as Record<string, unknown>) ?? {},
  };

  // Check if game is registered and get schema info
  const game = gameRegistry.getGame(serializedProject.gameId);
  const hasGameSchemas = Boolean(game);
  const supportedModes = game?.supportedModes ?? [];

  return (
    <ProjectEditorClient
      creditBalance={dbOrg.creditBalance ?? 0}
      hasGameSchemas={hasGameSchemas}
      orgBranding={orgBranding}
      orgId={String(dbOrg._id)}
      orgSlug={orgSlug}
      project={serializedProject}
      supportedModes={supportedModes}
    />
  );
}
