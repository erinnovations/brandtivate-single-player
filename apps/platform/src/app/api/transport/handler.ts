import type {
  ActionPayload,
  StatePayload,
} from "@brandtivate/transport/adapter";
import { SseTransportHandler } from "@brandtivate/transport/sse/handler";
import { gameRegistry } from "../../../lib/game-registry";
import {
  GameSessionError,
  gameSessionManager,
} from "../../../lib/game-session";

/**
 * Shared transport handler instance for the platform app.
 * Delegates actions to the game session manager, which calls
 * the registered game's handleAction and returns new state.
 */
async function handleAction(
  sessionId: string,
  action: ActionPayload
): Promise<StatePayload> {
  const session = gameSessionManager.getSession(sessionId);
  if (!session) {
    return { error: "Session not found" };
  }

  const game = gameRegistry.getGame(session.gameId);
  if (!game) {
    return { error: "Game not found in registry" };
  }

  try {
    const result = await gameSessionManager.handleAction(
      sessionId,
      {
        payload: action.payload as Record<string, unknown>,
        type: action.type as string,
      },
      game
    );
    return result.state;
  } catch (err) {
    if (err instanceof GameSessionError) {
      return { error: err.message };
    }
    return { error: "Failed to process action" };
  }
}

export const transportHandler = new SseTransportHandler(handleAction);

// Auto-complete spins: broadcast updated state when server auto-completes
gameSessionManager.onSpinAutoComplete = (sessionId) => {
  const state = gameSessionManager.getState(sessionId);
  if (state) {
    transportHandler.broadcastState(sessionId, state);
  }
};

// Start cleanup interval (check every 60 seconds)
gameSessionManager.startCleanupInterval(60_000, (sessionIds) => {
  for (const sessionId of sessionIds) {
    transportHandler.removeClientsBySession(sessionId);
  }
});
