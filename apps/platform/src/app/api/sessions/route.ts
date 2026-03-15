import type { NextRequest } from "next/server";
import { ensureDb } from "../../../lib/db";
import { gameRegistry } from "../../../lib/game-registry";
import { gameSessionManager } from "../../../lib/game-session";

/**
 * POST /api/sessions — Create a new game session.
 *
 * Body: { projectId, gameId, content, settings, activationId? }
 *
 * Returns the new sessionId and initial game state.
 */
export async function POST(request: NextRequest) {
  const body = await request.json();
  const { projectId, gameId, content, settings, activationId } = body;

  if (!(projectId && gameId)) {
    return Response.json(
      { error: "Missing projectId or gameId" },
      { status: 400 }
    );
  }

  const game = gameRegistry.getGame(gameId);
  if (!game) {
    return Response.json(
      { error: `Game "${gameId}" not found in registry` },
      { status: 404 }
    );
  }

  // If activationId provided, verify activation is active
  if (activationId) {
    await ensureDb();
    const { Activation } = await import("@brandtivate/db/schemas/activation");
    // biome-ignore lint/suspicious/noExplicitAny: dynamic model import
    const ActivationModel = Activation as import("mongoose").Model<any>;
    const activation = await ActivationModel.findById(activationId).lean();
    if (!activation) {
      return Response.json({ error: "Activation not found" }, { status: 404 });
    }
    const act = activation as Record<string, unknown>;
    if (act.status !== "active") {
      return Response.json(
        { error: "Activation is not active" },
        { status: 400 }
      );
    }
    const expiresAt = act.expiresAt as Date;
    if (expiresAt < new Date()) {
      return Response.json(
        { error: "Activation has expired" },
        { status: 400 }
      );
    }
  }

  const result = await gameSessionManager.createSession(
    projectId,
    gameId,
    content ?? {},
    settings ?? {},
    game,
    activationId
  );

  return Response.json(result, { status: 201 });
}
