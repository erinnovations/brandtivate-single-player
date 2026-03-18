import { Project } from "@brandtivate/db/schemas/project";
import type { Model } from "mongoose";
import { notFound } from "next/navigation";

import { checkActivationStatus } from "../../../../lib/check-activation";
import { ensureDb } from "../../../../lib/db";
import { gameRegistry } from "../../../../lib/game-registry";
import { serializeProject } from "../../../../lib/serialize-project";
import { ControlClient, type ControlProjectData } from "./control-client";

export default async function ControlPage({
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

  // Verify game exists
  const game = gameRegistry.getGame(gameId);
  if (!game) {
    notFound();
  }

  // Check activation status
  const isDraft = await checkActivationStatus(projectId);

  const projectData: ControlProjectData = serializeProject(project, isDraft);

  return <ControlClient project={projectData} />;
}
