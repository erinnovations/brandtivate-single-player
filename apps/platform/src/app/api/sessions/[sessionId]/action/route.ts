import type { NextRequest } from "next/server";
import { gameRegistry } from "../../../../../lib/game-registry";
import {
  GameSessionError,
  gameSessionManager,
} from "../../../../../lib/game-session";
import { transportHandler } from "../../../../api/transport/handler";

interface RouteParams {
  params: Promise<{ sessionId: string }>;
}

/**
 * POST /api/sessions/[sessionId]/action — Send a game action.
 *
 * Body: { type: string, payload?: Record<string, unknown> }
 *
 * Processes the action via the game's handleAction,
 * updates state, broadcasts to SSE subscribers, and returns new state.
 */
export async function POST(request: NextRequest, { params }: RouteParams) {
  const { sessionId } = await params;
  const body = await request.json();
  const { type, payload } = body;

  if (!type) {
    return Response.json({ error: "Missing action type" }, { status: 400 });
  }

  const session = gameSessionManager.getSession(sessionId);
  if (!session) {
    return Response.json({ error: "Session not found" }, { status: 404 });
  }

  const game = gameRegistry.getGame(session.gameId);
  if (!game) {
    return Response.json(
      { error: "Game not found in registry" },
      { status: 404 }
    );
  }

  try {
    const result = await gameSessionManager.handleAction(
      sessionId,
      { payload, type },
      game
    );

    // Broadcast updated state to all SSE subscribers
    transportHandler.broadcastState(sessionId, result.state);

    return Response.json({
      sessionId,
      sideEffects: result.sideEffects,
      state: result.state,
    });
  } catch (err) {
    if (err instanceof GameSessionError) {
      return Response.json({ error: err.message }, { status: 404 });
    }
    return Response.json(
      { error: "Failed to process action" },
      { status: 500 }
    );
  }
}
