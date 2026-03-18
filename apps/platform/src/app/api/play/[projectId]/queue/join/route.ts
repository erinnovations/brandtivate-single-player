import { Project } from "@brandtivate/db/schemas/project";
import {
  POSITION_CURRENT_PLAYER,
  getPlayerPosition,
  joinQueue,
} from "@brandtivate/modes/queue";
import {
  createModeSession,
  getProjectSessions,
  updateModeSession,
} from "@brandtivate/modes/session";
import { MODE_CONFIGS } from "@brandtivate/modes/routing";
import type { Mode } from "@brandtivate/shared-types/types";
import type { Model } from "mongoose";
import type { NextRequest } from "next/server";

import { ensureDb } from "../../../../../../lib/db";
import { gameSessionManager } from "../../../../../../lib/game-session";

/**
 * POST /api/play/[projectId]/queue/join — Add a player to the BYOD queue.
 *
 * Body: { playerName: string, leadData?: Record<string, string> }
 * Returns: { playerId, position, isCurrentPlayer, message }
 */
export async function POST(
  request: NextRequest,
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

  const mode = project.mode as Mode;
  if (!MODE_CONFIGS[mode].usesQueue) {
    return Response.json(
      { error: "Queue is only available in BYOD mode" },
      { status: 400 }
    );
  }

  const body = await request.json();
  const playerName = body.playerName as string | undefined;

  if (!playerName?.trim()) {
    return Response.json({ error: "playerName is required" }, { status: 400 });
  }

  // Find or create the mode session for this project
  let modeSession = getProjectSessions(projectId)[0];
  if (!modeSession) {
    // Need a game session first
    const sessionIds = gameSessionManager.getSessionIdsByProject(projectId);
    const sessionId = sessionIds[0];
    if (!sessionId) {
      return Response.json(
        { error: "No active game session for this project" },
        { status: 400 }
      );
    }
    modeSession = createModeSession(sessionId, projectId, mode);
  }

  if (!modeSession.queue) {
    return Response.json({ error: "Queue not initialized" }, { status: 500 });
  }

  // Generate a unique player ID
  const playerId = `p_${Date.now().toString(36)}_${Math.random().toString(36).substring(2, 8)}`;

  const updatedQueue = joinQueue(modeSession.queue, {
    joinedAt: Date.now(),
    leadData: body.leadData as Record<string, string> | undefined,
    playerId,
    playerName: playerName.trim(),
  });

  updateModeSession(modeSession.sessionId, { queue: updatedQueue });

  const position = getPlayerPosition(updatedQueue, playerId);
  const isCurrentPlayer = position === POSITION_CURRENT_PLAYER;

  let message: string;
  if (isCurrentPlayer) {
    message = "It's your turn!";
  } else if (position >= 0) {
    message = `You are #${position + 1} in the queue`;
  } else {
    message = "Waiting for your turn...";
  }

  return Response.json({
    isCurrentPlayer,
    message,
    playerId,
    position,
    sessionId: modeSession.sessionId,
  });
}
