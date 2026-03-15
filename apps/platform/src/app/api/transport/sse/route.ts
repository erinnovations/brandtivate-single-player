import type { NextRequest } from "next/server";
import { gameSessionManager } from "../../../../lib/game-session";
import { transportHandler } from "../handler";

const MAX_DRAFT_CONNECTIONS = 3;

export function GET(request: NextRequest) {
  const sessionId = request.nextUrl.searchParams.get("sessionId");

  if (!sessionId) {
    return new Response("Missing sessionId parameter", { status: 400 });
  }

  const session = gameSessionManager.getSession(sessionId);
  if (!session) {
    return Response.json({ error: "Session not found" }, { status: 404 });
  }

  // Enforce connection limit for draft projects (no activationId)
  if (!session.activationId) {
    const projectSessionIds = gameSessionManager.getSessionIdsByProject(
      session.projectId
    );
    let totalClients = 0;
    for (const sid of projectSessionIds) {
      totalClients += transportHandler.getClientCount(sid);
    }
    if (totalClients >= MAX_DRAFT_CONNECTIONS) {
      return Response.json(
        {
          error:
            "Test mode connection limit reached. " +
            `Maximum ${MAX_DRAFT_CONNECTIONS} concurrent devices ` +
            "allowed in draft mode. Activate the project to remove " +
            "this limit.",
          limit: MAX_DRAFT_CONNECTIONS,
        },
        { status: 403 }
      );
    }
  }

  return transportHandler.handleSseConnection(sessionId);
}
