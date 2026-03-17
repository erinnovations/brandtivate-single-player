import type {
  GameAction,
  GameRegistryEntry,
  HandleActionResult,
  SideEffect,
} from "@brandtivate/game-registry/types";
import type { Model } from "mongoose";
import { ensureDb } from "./db";

/**
 * In-memory game session state.
 */
interface GameSessionState {
  activationId: string | null;
  content: Record<string, unknown>;
  createdAt: number;
  gameId: string;
  lastLeadData: Record<string, unknown> | null;
  projectId: string;
  settings: Record<string, unknown>;
  state: Record<string, unknown>;
}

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
  private readonly spinTimers = new Map<string, ReturnType<typeof setTimeout>>();
  private cleanupInterval: ReturnType<typeof setInterval> | null = null;
  onSpinAutoComplete: ((sessionId: string) => void) | null = null;

  /**
   * Create a new game session.
   * Loads the game from registry, initializes state via createInitialState.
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

    // Persist to MongoDB for recovery
    await this.persistSession(sessionId, session);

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

    const result: HandleActionResult = game.server.handleAction(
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

    // Persist updated state
    await this.persistSession(sessionId, session);

    // Schedule server-side spin auto-complete timeout
    if (action.type === "spin") {
      this.scheduleSpinTimeout(sessionId, session, game);
    }

    // Clear spin timer and record play on spin-complete
    if (action.type === "spin-complete") {
      this.clearSpinTimer(sessionId);
      this.recordPlay(session).catch(() => {
        // Play recording failure is non-fatal
      });
    }

    // Clear spin timer on reset
    if (action.type === "reset") {
      this.clearSpinTimer(sessionId);
    }

    return {
      sideEffects: result.sideEffects,
      state: session.state,
    };
  }

  /**
   * Schedule a server-side timeout to auto-complete a spin.
   * If spin-complete is not received within the spin duration + buffer,
   * the server automatically completes the spin.
   */
  private scheduleSpinTimeout(
    sessionId: string,
    session: GameSessionState,
    game: GameRegistryEntry
  ): void {
    this.clearSpinTimer(sessionId);

    const spinDuration = ((session.settings.spinDuration as number) || 4) * 1000;
    const buffer = 3000;

    const timer = setTimeout(async () => {
      this.spinTimers.delete(sessionId);
      const current = this.sessions.get(sessionId);
      if (!current || !current.state.spinning) {
        return;
      }

      // Auto-complete the spin server-side
      try {
        const result = game.server.handleAction(
          { type: "spin-complete", payload: {} },
          current.state,
          current.content,
          current.settings
        );
        current.state = result.state as Record<string, unknown>;
        await this.persistSession(sessionId, current);
        this.recordPlay(current).catch(() => undefined);
        this.onSpinAutoComplete?.(sessionId);
      } catch {
        // Non-fatal
      }
    }, spinDuration + buffer);

    this.spinTimers.set(sessionId, timer);
  }

  private clearSpinTimer(sessionId: string): void {
    const timer = this.spinTimers.get(sessionId);
    if (timer) {
      clearTimeout(timer);
      this.spinTimers.delete(sessionId);
    }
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
    this.sessions.delete(sessionId);
    await this.removePersistedSession(sessionId);
  }

  /**
   * Delete all sessions for a project (e.g., on activation expiry).
   */
  async cleanupProjectSessions(projectId: string): Promise<string[]> {
    const removed: string[] = [];
    for (const [sessionId, session] of this.sessions) {
      if (session.projectId === projectId) {
        this.sessions.delete(sessionId);
        removed.push(sessionId);
      }
    }

    if (removed.length > 0) {
      await this.removePersistedProjectSessions(projectId);
    }

    return removed;
  }

  /**
   * Recover sessions from MongoDB after a server restart.
   */
  async recoverSessions(): Promise<number> {
    await ensureDb();

    const { GameSession } = await import(
      "@brandtivate/db/schemas/game-session"
    );
    // biome-ignore lint/suspicious/noExplicitAny: dynamic model import
    const GameSessionModel = GameSession as Model<any>;

    const docs = await GameSessionModel.find({}).lean();
    let count = 0;

    for (const doc of docs) {
      const sessionId = doc.sessionId as string;

      // Skip if already in memory
      if (this.sessions.has(sessionId)) {
        continue;
      }

      this.sessions.set(sessionId, {
        activationId: doc.activationId ? String(doc.activationId) : null,
        content: (doc.state as Record<string, unknown>) ?? {},
        createdAt: doc.createdAt
          ? new Date(doc.createdAt as string).getTime()
          : Date.now(),
        gameId: doc.gameId as string,
        lastLeadData: null,
        projectId: String(doc.projectId),
        settings: {},
        state: (doc.state as Record<string, unknown>) ?? {},
      });
      count += 1;
    }

    return count;
  }

  /**
   * Start periodic cleanup of expired sessions.
   * Checks activations and removes sessions for expired ones.
   */
  startCleanupInterval(
    intervalMs: number,
    onCleanup: (sessionIds: string[]) => void
  ): void {
    if (this.cleanupInterval) {
      return;
    }

    this.cleanupInterval = setInterval(() => {
      this.cleanupExpiredSessions(onCleanup).catch(() => undefined);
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

  /**
   * Record a completed play: create a PlayerSession and increment Activation.playCount.
   */
  private async recordPlay(
    session: GameSessionState
  ): Promise<void> {
    await ensureDb();

    const { PlayerSession } = await import(
      "@brandtivate/db/schemas/player-session"
    );
    // biome-ignore lint/suspicious/noExplicitAny: dynamic model import
    const PlayerSessionModel = PlayerSession as Model<any>;

    const outcome = (session.state as Record<string, unknown>).result ?? null;
    const leadData = session.lastLeadData;

    await PlayerSessionModel.create({
      projectId: session.projectId,
      ...(session.activationId ? { activationId: session.activationId } : {}),
      outcome,
      ...(leadData ? { leadData } : {}),
    });

    if (session.activationId) {
      const { Activation } = await import(
        "@brandtivate/db/schemas/activation"
      );
      // biome-ignore lint/suspicious/noExplicitAny: dynamic model import
      const ActivationModel = Activation as Model<any>;

      await ActivationModel.findByIdAndUpdate(session.activationId, {
        $inc: { playCount: 1 },
      });
    }
  }

  private async cleanupExpiredSessions(
    onCleanup: (sessionIds: string[]) => void
  ): Promise<void> {
    await ensureDb();

    const { Activation } = await import("@brandtivate/db/schemas/activation");
    // biome-ignore lint/suspicious/noExplicitAny: dynamic model import
    const ActivationModel = Activation as Model<any>;

    // Find project IDs with expired activations
    const expiredActivations = await ActivationModel.find({
      expiresAt: { $lte: new Date() },
      status: "active",
    })
      .select("projectId")
      .lean();

    for (const activation of expiredActivations) {
      const projectId = String(activation.projectId);
      const removed = await this.cleanupProjectSessions(projectId);
      if (removed.length > 0) {
        onCleanup(removed);
      }
    }
  }

  private async persistSession(
    sessionId: string,
    session: GameSessionState
  ): Promise<void> {
    try {
      await ensureDb();

      const { GameSession } = await import(
        "@brandtivate/db/schemas/game-session"
      );
      // biome-ignore lint/suspicious/noExplicitAny: dynamic model import
      const GameSessionModel = GameSession as Model<any>;

      await GameSessionModel.findOneAndUpdate(
        { sessionId },
        {
          activationId: session.activationId ?? undefined,
          gameId: session.gameId,
          projectId: session.projectId,
          sessionId,
          state: session.state,
        },
        { upsert: true }
      );
    } catch {
      // Persistence failure is non-fatal — in-memory state is primary
    }
  }

  private async removePersistedSession(sessionId: string): Promise<void> {
    try {
      await ensureDb();

      const { GameSession } = await import(
        "@brandtivate/db/schemas/game-session"
      );
      // biome-ignore lint/suspicious/noExplicitAny: dynamic model import
      const GameSessionModel = GameSession as Model<any>;

      await GameSessionModel.deleteOne({ sessionId });
    } catch {
      // Non-fatal
    }
  }

  private async removePersistedProjectSessions(
    projectId: string
  ): Promise<void> {
    try {
      await ensureDb();

      const { GameSession } = await import(
        "@brandtivate/db/schemas/game-session"
      );
      // biome-ignore lint/suspicious/noExplicitAny: dynamic model import
      const GameSessionModel = GameSession as Model<any>;

      await GameSessionModel.deleteMany({ projectId });
    } catch {
      // Non-fatal
    }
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
