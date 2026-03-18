import type { Mode } from "@brandtivate/shared-types/types";
import { createQueueState } from "./queue";
import { MODE_CONFIGS } from "./routing";
import type { ModeSession } from "./types";

/**
 * In-memory store for mode sessions.
 * Maps sessionId to ModeSession.
 */
const sessions = new Map<string, ModeSession>();

/**
 * Create a new mode session.
 */
export function createModeSession(
  sessionId: string,
  projectId: string,
  mode: Mode
): ModeSession {
  const session: ModeSession = {
    clientCount: 0,
    createdAt: Date.now(),
    mode,
    projectId,
    queue: MODE_CONFIGS[mode].usesQueue ? createQueueState(sessionId) : null,
    sessionId,
  };
  sessions.set(sessionId, session);
  return session;
}

/**
 * Get a mode session by ID.
 */
export function getModeSession(sessionId: string): ModeSession | undefined {
  return sessions.get(sessionId);
}

/**
 * Update a mode session.
 */
export function updateModeSession(
  sessionId: string,
  updates: Partial<ModeSession>
): ModeSession | undefined {
  const session = sessions.get(sessionId);
  if (!session) {
    return undefined;
  }
  const updated = { ...session, ...updates };
  sessions.set(sessionId, updated);
  return updated;
}

/**
 * Delete a mode session.
 */
export function deleteModeSession(sessionId: string): boolean {
  return sessions.delete(sessionId);
}

/**
 * Increment client count for a session.
 */
export function incrementClientCount(sessionId: string): number {
  const session = sessions.get(sessionId);
  if (!session) {
    return 0;
  }
  const updated = { ...session, clientCount: session.clientCount + 1 };
  sessions.set(sessionId, updated);
  return updated.clientCount;
}

/**
 * Decrement client count for a session.
 */
export function decrementClientCount(sessionId: string): number {
  const session = sessions.get(sessionId);
  if (!session) {
    return 0;
  }
  const updated = {
    ...session,
    clientCount: Math.max(0, session.clientCount - 1),
  };
  sessions.set(sessionId, updated);
  return updated.clientCount;
}

/**
 * Get all sessions for a project.
 */
export function getProjectSessions(projectId: string): ModeSession[] {
  const result: ModeSession[] = [];
  for (const session of sessions.values()) {
    if (session.projectId === projectId) {
      result.push(session);
    }
  }
  return result;
}

/**
 * Check if a session allows a new connection based on mode rules.
 * Kiosk: single device only
 * Single-control: screen + control (max 2 logical connections)
 * BYOD: screen + multiple control connections
 * On-demand: each player gets their own session (no limit per session)
 */
export function canConnect(
  sessionId: string,
  maxDraftConnections?: number
): boolean {
  const session = sessions.get(sessionId);
  if (!session) {
    return false;
  }

  // Draft mode device limit
  if (
    maxDraftConnections !== undefined &&
    session.clientCount >= maxDraftConnections
  ) {
    return false;
  }

  // Kiosk mode: single device
  if (session.mode === "kiosk" && session.clientCount >= 1) {
    return false;
  }

  return true;
}
