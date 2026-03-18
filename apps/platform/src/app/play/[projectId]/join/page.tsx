import { Project } from "@brandtivate/db/schemas/project";
import type { Mode } from "@brandtivate/shared-types/types";
import type { Model } from "mongoose";
import { notFound } from "next/navigation";

import { checkActivationStatus } from "../../../../lib/check-activation";
import { ensureDb } from "../../../../lib/db";
import { gameRegistry } from "../../../../lib/game-registry";
import { serializeProject } from "../../../../lib/serialize-project";
import { JoinClient, type JoinProjectData } from "./join-client";

export default async function JoinPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;

  await ensureDb();

  // biome-ignore lint/suspicious/noExplicitAny: Mongoose model union type
  const ProjectModel = Project as Model<any>;
  // biome-ignore lint/suspicious/noExplicitAny: lean() returns untyped doc
  const project: any = await ProjectModel.findById(projectId).lean();

  if (!project) {
    notFound();
  }

  const gameId = project.gameId as string;
  const mode = project.mode as Mode;

  // Verify game exists
  const game = gameRegistry.getGame(gameId);
  if (!game) {
    notFound();
  }

  // Join route is only valid for BYOD mode
  if (mode !== "byod") {
    notFound();
  }

  // Check activation status
  const isDraft = await checkActivationStatus(projectId);

  const {
    branding,
    leadCapture,
    locale,
    name,
    projectId: pid,
    mode: m,
  } = serializeProject(project, isDraft);
  const projectData: JoinProjectData = {
    branding,
    isDraft,
    leadCapture,
    locale,
    mode: m,
    name,
    projectId: pid,
  };

  return <JoinClient project={projectData} />;
}
