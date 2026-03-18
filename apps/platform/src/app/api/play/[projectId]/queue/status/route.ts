import {
  POSITION_CURRENT_PLAYER,
  getPlayerPosition,
} from "@brandtivate/modes/queue";
import { getProjectSessions } from "@brandtivate/modes/session";
import type { NextRequest } from "next/server";

/**
 * GET /api/play/[projectId]/queue/status?playerId=xxx
 *
 * Returns the player's current queue position and turn status.
 */
export function GET(
  request: NextRequest,
  { params }: { params: Promise<{ projectId: string }> }
) {
  return params.then(({ projectId }) => {
    const playerId = request.nextUrl.searchParams.get("playerId");

    if (!playerId) {
      return Response.json(
        { error: "playerId parameter is required" },
        { status: 400 }
      );
    }

    const modeSession = getProjectSessions(projectId)[0];
    if (!modeSession?.queue) {
      return Response.json(
        { error: "No active queue for this project" },
        { status: 404 }
      );
    }

    const position = getPlayerPosition(modeSession.queue, playerId);
    const isCurrentPlayer = position === POSITION_CURRENT_PLAYER;

    // Check if the player was already removed (completed or timed out)
    const inQueue = isCurrentPlayer || position >= 0;

    let message: string;
    if (isCurrentPlayer) {
      message = "It's your turn!";
    } else if (position >= 0) {
      message = `You are #${position + 1} in the queue`;
    } else {
      message = "You are no longer in the queue";
    }

    return Response.json({
      inQueue,
      isCurrentPlayer,
      message,
      position,
      sessionId: modeSession.sessionId,
    });
  });
}
