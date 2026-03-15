import { Activation } from "@brandtivate/db/schemas/activation";
import { Project } from "@brandtivate/db/schemas/project";
import type { Branding, Mode } from "@brandtivate/shared-types/types";
import type { Model } from "mongoose";
import { notFound } from "next/navigation";

import { ensureDb } from "../../../../lib/db";
import { gameRegistry } from "../../../../lib/game-registry";
import { JoinClient } from "./join-client";

interface LeadField {
  enabled: boolean;
  key: string;
  required: boolean;
}

interface JoinProjectData {
  branding: Branding;
  isDraft: boolean;
  leadCapture: {
    enabled: boolean;
    fields: LeadField[];
  };
  locale: string;
  mode: Mode;
  name: string;
  projectId: string;
}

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
  // biome-ignore lint/suspicious/noExplicitAny: Mongoose model union type
  const ActivationModel = Activation as Model<any>;
  // biome-ignore lint/suspicious/noExplicitAny: lean() returns untyped doc
  const activation: any = await ActivationModel.findOne({
    projectId,
    status: "active",
  }).lean();

  const isDraft = !activation || new Date(activation.expiresAt) < new Date();

  const projectData: JoinProjectData = {
    branding: (project.branding as Branding) ?? {},
    isDraft,
    leadCapture: {
      enabled: project.leadCapture?.enabled ?? false,
      fields: (project.leadCapture?.fields as LeadField[]) ?? [],
    },
    locale: (project.locale as string) ?? "en",
    mode,
    name: project.name as string,
    projectId: String(project._id),
  };

  return <JoinClient project={projectData} />;
}
