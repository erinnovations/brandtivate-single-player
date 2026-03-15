import type { NextRequest } from "next/server";
import { transportHandler } from "../handler";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { sessionId, action } = body;

  if (!(sessionId && action)) {
    return Response.json(
      { error: "Missing sessionId or action" },
      { status: 400 }
    );
  }

  const newState = await transportHandler.handleAction(sessionId, action);
  return Response.json(newState);
}
