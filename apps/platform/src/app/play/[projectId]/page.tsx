import { Project } from "@brandtivate/db/schemas/project";
import type { Mode } from "@brandtivate/shared-types/types";
import type { Model } from "mongoose";
import { notFound } from "next/navigation";

import { checkActivationStatus } from "../../../lib/check-activation";
import { ensureDb } from "../../../lib/db";
import { gameRegistry } from "../../../lib/game-registry";
import { serializeProject } from "../../../lib/serialize-project";
import { PlayClient, type ProjectData } from "./play-client";

export default async function PlayPage({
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

  // Verify the game exists in the registry
  const game = gameRegistry.getGame(gameId);
  if (!game) {
    notFound();
  }

  // Only kiosk and on-demand modes use the base /play/[projectId] route
  if (mode !== "kiosk" && mode !== "on-demand") {
    notFound();
  }

  // Check activation status
  const isDraft = await checkActivationStatus(projectId);

  const projectData: ProjectData = serializeProject(project, isDraft);

  return <PlayClient project={projectData} />;
}
