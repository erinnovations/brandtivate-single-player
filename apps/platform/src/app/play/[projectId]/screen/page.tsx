import { Activation } from "@brandtivate/db/schemas/activation";
import { Project } from "@brandtivate/db/schemas/project";
import type { Branding, Mode } from "@brandtivate/shared-types/types";
import type { Model } from "mongoose";
import { notFound } from "next/navigation";

import { ensureDb } from "../../../../lib/db";
import { gameRegistry } from "../../../../lib/game-registry";
import { ScreenClient } from "./screen-client";

interface ScreenProjectData {
  audio: Record<string, unknown>;
  branding: Branding;
  content: Record<string, unknown>;
  gameId: string;
  isDraft: boolean;
  locale: string;
  mode: Mode;
  name: string;
  projectId: string;
  settings: Record<string, unknown>;
  theme: Record<string, unknown>;
}

export default async function ScreenPage({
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

  // Screen route is only valid for single-control and BYOD modes
  if (mode !== "single-control" && mode !== "byod") {
    notFound();
  }

  // Check activation status
  // biome-ignore lint/suspicious/noExplicitAny: Mongoose model union type
  const ActivationModel = Activation as Model<any>;
  // biome-ignore lint/suspicious/noExplicitAny: lean() returns untyped doc
  const activation: any = await ActivationModel.findOne({
    projectId,
    status: "active",
  }).lean();

  const isDraft = !activation || new Date(activation.expiresAt) < new Date();

  const projectData: ScreenProjectData = {
    audio: (project.audio as Record<string, unknown>) ?? {},
    branding: (project.branding as Branding) ?? {},
    content: (project.content as Record<string, unknown>) ?? {},
    gameId,
    isDraft,
    locale: (project.locale as string) ?? "en",
    mode,
    name: project.name as string,
    projectId: String(project._id),
    settings: (project.settings as Record<string, unknown>) ?? {},
    theme: (project.theme as Record<string, unknown>) ?? {},
  };

  return <ScreenClient project={projectData} />;
}
