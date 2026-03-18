import type {
  GameAction,
  GameRegistryEntry,
  SideEffect,
} from "@brandtivate/game-registry/types";
import type { GameSessionState } from "./session-persistence";
import {
  cleanupExpiredSessions,
  persistSession,
  recordPlay,
  recoverSessions,
  removePersistedProjectSessions,
  removePersistedSession,
} from "./session-persistence";
import { SessionTimerManager } from "./session-timers";

export type { GameSessionState } from "./session-persistence";

/**
 * Result of creating a new session.
 */
interface CreateSessionResult {
  sessionId: string;
  state: Record<string, unknown>;
}

/**
 * Result of handling an action.
 */
interface ActionResult {
  sideEffects?: SideEffect[];
  state: Record<string, unknown>;
}

/**
 * Manages game sessions with in-memory state and MongoDB persistence.
 * Server is the single source of truth for all game state.
 */
class GameSessionManager {
  private readonly sessions = new Map<string, GameSessionState>();
  private readonly timers = new SessionTimerManager();
  private cleanupInterval: ReturnType<typeof setInterval> | null = null;

  get onSpinAutoComplete(): ((sessionId: string) => void) | null {
    return this.timers.onSpinAutoComplete;
  }

  set onSpinAutoComplete(cb: ((sessionId: string) => void) | null) {
    this.timers.onSpinAutoComplete = cb;
  }

  /**
   * Create a new game session.
   */
  async createSession(
    projectId: string,
    gameId: string,
    content: Record<string, unknown>,
    settings: Record<string, unknown>,
    game: GameRegistryEntry,
    activationId?: string
  ): Promise<CreateSessionResult> {
    const sessionId = generateSessionId();
    const state = game.server.createInitialState(content, settings);

    const session: GameSessionState = {
      activationId: activationId ?? null,
      content,
      createdAt: Date.now(),
      gameId,
      lastLeadData: null,
      projectId,
      settings,
      state: state as Record<string, unknown>,
    };

    this.sessions.set(sessionId, session);
    await persistSession(sessionId, session);

    return { sessionId, state: session.state };
  }

  /**
   * Process a player action.
   * Delegates to the game's handleAction, updates state, persists.
   */
  async handleAction(
    sessionId: string,
    action: GameAction,
    game: GameRegistryEntry
  ): Promise<ActionResult> {
    const session = this.sessions.get(sessionId);
    if (!session) {
      throw new GameSessionError("Session not found", "SESSION_NOT_FOUND");
    }

    const result = game.server.handleAction(
      action,
      session.state,
      session.content,
      session.settings
    );

    session.state = result.state as Record<string, unknown>;

    // Capture leadData from the spin action for later use in recordPlay
    if (action.type === "spin") {
      const spinPayload = (action.payload ?? {}) as Record<string, unknown>;
      if (spinPayload.leadData) {
        session.lastLeadData = spinPayload.leadData as Record<string, unknown>;
      }
    }

    await persistSession(sessionId, session);

    // Schedule server-side spin auto-complete timeout
    if (action.type === "spin") {
      this.timers.scheduleSpinTimeout(sessionId, session, game, (id) =>
        this.sessions.get(id)
      );
    }

    // Clear spin timer and record play on spin-complete
    if (action.type === "spin-complete") {
      this.timers.clearTimer(sessionId);
      recordPlay(session).catch(() => {
        // Play recording failure is non-fatal
      });
    }

    // Clear spin timer on reset
    if (action.type === "reset") {
      this.timers.clearTimer(sessionId);
    }

    return {
      sideEffects: result.sideEffects,
      state: session.state,
    };
  }

  /**
   * Get the current state for a session.
   */
  getState(sessionId: string): Record<string, unknown> | undefined {
    return this.sessions.get(sessionId)?.state;
  }

  /**
   * Get a session by ID.
   */
  getSession(sessionId: string): GameSessionState | undefined {
    return this.sessions.get(sessionId);
  }

  /**
   * Delete a session and remove from persistence.
   */
  async deleteSession(sessionId: string): Promise<void> {
    this.timers.clearTimer(sessionId);
    this.sessions.delete(sessionId);
    await removePersistedSession(sessionId);
  }

  /**
   * Delete all sessions for a project (e.g., on activation expiry).
   */
  async cleanupProjectSessions(projectId: string): Promise<string[]> {
    const removed: string[] = [];
    for (const [sessionId, session] of this.sessions) {
      if (session.projectId === projectId) {
        this.timers.clearTimer(sessionId);
        this.sessions.delete(sessionId);
        removed.push(sessionId);
      }
    }

    if (removed.length > 0) {
      await removePersistedProjectSessions(projectId);
    }

    return removed;
  }

  /**
   * Recover sessions from MongoDB after a server restart.
   */
  recoverSessions(): Promise<number> {
    return recoverSessions(this.sessions);
  }

  /**
   * Start periodic cleanup of expired sessions.
   */
  startCleanupInterval(
    intervalMs: number,
    onCleanup: (sessionIds: string[]) => void
  ): void {
    if (this.cleanupInterval) {
      return;
    }

    this.cleanupInterval = setInterval(() => {
      cleanupExpiredSessions(
        (projectId) => this.cleanupProjectSessions(projectId),
        onCleanup
      ).catch(() => undefined);
    }, intervalMs);
  }

  /**
   * Stop the cleanup interval.
   */
  stopCleanupInterval(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
      this.cleanupInterval = null;
    }
  }

  /**
   * Get the number of active sessions.
   */
  getSessionCount(): number {
    return this.sessions.size;
  }

  /**
   * Get all session IDs for a given project.
   */
  getSessionIdsByProject(projectId: string): string[] {
    const ids: string[] = [];
    for (const [sessionId, session] of this.sessions) {
      if (session.projectId === projectId) {
        ids.push(sessionId);
      }
    }
    return ids;
  }
}

/**
 * Error class for game session operations.
 */
export class GameSessionError extends Error {
  readonly code: string;

  constructor(message: string, code: string) {
    super(message);
    this.code = code;
  }
}

/**
 * Generate a unique session ID.
 */
function generateSessionId(): string {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substring(2, 10);
  return `gs_${timestamp}_${random}`;
}

/**
 * Singleton game session manager instance.
 */
const globalForSessions = globalThis as unknown as {
  gameSessionManager: GameSessionManager | undefined;
};

export const gameSessionManager =
  globalForSessions.gameSessionManager ?? new GameSessionManager();

globalForSessions.gameSessionManager = gameSessionManager;
