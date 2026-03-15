import {
  advanceQueue,
  isCurrentTurnTimedOut,
  leaveQueue,
} from "@brandtivate/modes/queue";
import {
  getProjectSessions,
  updateModeSession,
} from "@brandtivate/modes/session";
import type { NextRequest } from "next/server";

const DEFAULT_TURN_TIMEOUT_MS = 60_000; // 60 seconds

/**
 * POST /api/play/[projectId]/queue/advance
 *
 * Advances the queue to the next player. Called when:
 * - Current player finishes their turn
 * - Current player's turn times out
 * - Current player leaves voluntarily
 *
 * Body: { playerId: string, reason?: "complete" | "timeout" | "leave" }
 */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ projectId: string }> }
) {
  const { projectId } = await params;
  const body = await request.json();
  const playerId = body.playerId as string | undefined;
  const reason = (body.reason as string) ?? "complete";

  if (!playerId) {
    return Response.json({ error: "playerId is required" }, { status: 400 });
  }

  const modeSession = getProjectSessions(projectId)[0];
  if (!modeSession?.queue) {
    return Response.json(
      { error: "No active queue for this project" },
      { status: 404 }
    );
  }

  let updatedQueue = modeSession.queue;

  if (reason === "leave") {
    // Player chose to leave the queue
    updatedQueue = leaveQueue(updatedQueue, playerId);
  } else if (
    reason === "timeout" &&
    isCurrentTurnTimedOut(updatedQueue, DEFAULT_TURN_TIMEOUT_MS)
  ) {
    // Turn timed out — skip to next
    updatedQueue = advanceQueue(updatedQueue);
  } else if (
    reason === "complete" &&
    updatedQueue.currentPlayerId === playerId
  ) {
    // Current player finished — advance
    updatedQueue = advanceQueue(updatedQueue);
  } else {
    return Response.json({ error: "Cannot advance queue" }, { status: 400 });
  }

  updateModeSession(modeSession.sessionId, { queue: updatedQueue });

  return Response.json({
    currentPlayerId: updatedQueue.currentPlayerId,
    queueSize: updatedQueue.entries.length,
  });
}
