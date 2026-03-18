import { Activation } from "@brandtivate/db/schemas/activation";
import { Project } from "@brandtivate/db/schemas/project";
import type { Mode } from "@brandtivate/shared-types/types";
import type { Model } from "mongoose";
import { revalidateTag } from "next/cache";
import type { NextRequest } from "next/server";

import { ensureDb } from "../../../../../lib/db";
import { gameRegistry } from "../../../../../lib/game-registry";
import { gameSessionManager } from "../../../../../lib/game-session";

/**
 * POST /api/play/[projectId]/session — Create a game session (public).
 *
 * For kiosk mode: reuses existing session if one exists.
 * For on-demand mode: creates a new independent session per request.
 *
 * Returns { sessionId, state, isDraft }.
 */
export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ projectId: string }> }
) {
  const { projectId } = await params;

  await ensureDb();

  // biome-ignore lint/suspicious/noExplicitAny: Mongoose model union type
  const ProjectModel = Project as Model<any>;
  // biome-ignore lint/suspicious/noExplicitAny: lean() returns untyped doc
  const project: any = await ProjectModel.findById(projectId).lean();

  if (!project) {
    return Response.json({ error: "Project not found" }, { status: 404 });
  }

  const gameId = project.gameId as string;
  const mode = project.mode as Mode;
  const game = gameRegistry.getGame(gameId);

  if (!game) {
    return Response.json(
      { error: `Game "${gameId}" not found in registry` },
      { status: 404 }
    );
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
  const activationId = isDraft ? undefined : String(activation._id);

  // Reuse existing session for modes that share a single session
  // (kiosk, single-control, byod — multiple clients subscribe to one session)
  if (mode === "kiosk" || mode === "single-control" || mode === "byod") {
    const existingIds = gameSessionManager.getSessionIdsByProject(projectId);
    const firstId = existingIds[0];
    if (firstId) {
      const existingState = gameSessionManager.getState(firstId);
      if (existingState) {
        return Response.json({
          isDraft,
          sessionId: firstId,
          state: existingState,
        });
      }
    }
  }

  const result = await gameSessionManager.createSession(
    projectId,
    gameId,
    (project.content as Record<string, unknown>) ?? {},
    (project.settings as Record<string, unknown>) ?? {},
    game,
    activationId ?? undefined
  );

  revalidateTag(`analytics-project-${projectId}`, "default");
  revalidateTag("analytics", "default");

  return Response.json({ isDraft, ...result }, { status: 201 });
}
