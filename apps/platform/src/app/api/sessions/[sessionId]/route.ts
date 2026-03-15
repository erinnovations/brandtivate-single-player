import type { NextRequest } from "next/server";
import { gameSessionManager } from "../../../../lib/game-session";

interface RouteParams {
  params: Promise<{ sessionId: string }>;
}

/**
 * GET /api/sessions/[sessionId] — Get the current state of a game session.
 */
export async function GET(_request: NextRequest, { params }: RouteParams) {
  const { sessionId } = await params;

  const state = gameSessionManager.getState(sessionId);
  if (!state) {
    return Response.json({ error: "Session not found" }, { status: 404 });
  }

  return Response.json({ sessionId, state });
}

/**
 * DELETE /api/sessions/[sessionId] — Delete a game session.
 */
export async function DELETE(_request: NextRequest, { params }: RouteParams) {
  const { sessionId } = await params;

  const session = gameSessionManager.getSession(sessionId);
  if (!session) {
    return Response.json({ error: "Session not found" }, { status: 404 });
  }

  await gameSessionManager.deleteSession(sessionId);

  return Response.json({ deleted: true });
}
