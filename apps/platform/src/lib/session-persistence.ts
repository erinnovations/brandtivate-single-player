import type { Model } from "mongoose";
import { ensureDb } from "./db";

/**
 * Lazy-loaded Mongoose model references.
 * Avoids repeated dynamic imports across persistence methods.
 */
// biome-ignore lint/suspicious/noExplicitAny: dynamic model imports
let gameSessionModel: Model<any> | null = null;
// biome-ignore lint/suspicious/noExplicitAny: dynamic model imports
let playerSessionModel: Model<any> | null = null;
// biome-ignore lint/suspicious/noExplicitAny: dynamic model imports
let activationModel: Model<any> | null = null;

// biome-ignore lint/suspicious/noExplicitAny: dynamic model import
async function getGameSessionModel(): Promise<Model<any>> {
  if (!gameSessionModel) {
    const { GameSession } = await import(
      "@brandtivate/db/schemas/game-session"
    );
    // biome-ignore lint/suspicious/noExplicitAny: dynamic model import
    gameSessionModel = GameSession as Model<any>;
  }
  return gameSessionModel;
}

// biome-ignore lint/suspicious/noExplicitAny: dynamic model import
async function getPlayerSessionModel(): Promise<Model<any>> {
  if (!playerSessionModel) {
    const { PlayerSession } = await import(
      "@brandtivate/db/schemas/player-session"
    );
    // biome-ignore lint/suspicious/noExplicitAny: dynamic model import
    playerSessionModel = PlayerSession as Model<any>;
  }
  return playerSessionModel;
}

// biome-ignore lint/suspicious/noExplicitAny: dynamic model import
async function getActivationModel(): Promise<Model<any>> {
  if (!activationModel) {
    const { Activation } = await import("@brandtivate/db/schemas/activation");
    // biome-ignore lint/suspicious/noExplicitAny: dynamic model import
    activationModel = Activation as Model<any>;
  }
  return activationModel;
}

/**
 * In-memory game session state.
 */
export interface GameSessionState {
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
 * Persist a session to MongoDB for recovery.
 */
export async function persistSession(
  sessionId: string,
  session: GameSessionState
): Promise<void> {
  try {
    await ensureDb();
    const Model = await getGameSessionModel();

    await Model.findOneAndUpdate(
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

/**
 * Remove a single session from MongoDB.
 */
export async function removePersistedSession(sessionId: string): Promise<void> {
  try {
    await ensureDb();
    const Model = await getGameSessionModel();
    await Model.deleteOne({ sessionId });
  } catch {
    // Non-fatal
  }
}

/**
 * Remove all persisted sessions for a project.
 */
export async function removePersistedProjectSessions(
  projectId: string
): Promise<void> {
  try {
    await ensureDb();
    const Model = await getGameSessionModel();
    await Model.deleteMany({ projectId });
  } catch {
    // Non-fatal
  }
}

/**
 * Recover sessions from MongoDB after a server restart.
 * Note: content and settings are not persisted in the DB schema,
 * so recovered sessions have empty content/settings.
 */
export async function recoverSessions(
  sessions: Map<string, GameSessionState>
): Promise<number> {
  await ensureDb();
  const Model = await getGameSessionModel();

  const docs = await Model.find({}).lean();
  let count = 0;

  for (const doc of docs) {
    const sessionId = doc.sessionId as string;

    if (sessions.has(sessionId)) {
      continue;
    }

    sessions.set(sessionId, {
      activationId: doc.activationId ? String(doc.activationId) : null,
      content: {},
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
 * Record a completed play: create a PlayerSession and increment Activation.playCount.
 */
export async function recordPlay(session: GameSessionState): Promise<void> {
  await ensureDb();

  const outcome = (session.state as Record<string, unknown>).result ?? null;
  const leadData = session.lastLeadData;

  const PlayerSession = await getPlayerSessionModel();
  const createPromise = PlayerSession.create({
    projectId: session.projectId,
    ...(session.activationId ? { activationId: session.activationId } : {}),
    outcome,
    ...(leadData ? { leadData } : {}),
  });

  if (session.activationId) {
    const Activation = await getActivationModel();
    const updatePromise = Activation.findByIdAndUpdate(session.activationId, {
      $inc: { playCount: 1 },
    });
    // Run both DB operations in parallel
    await Promise.all([createPromise, updatePromise]);
  } else {
    await createPromise;
  }
}

/**
 * Find projects with expired activations and clean up their sessions.
 */
export async function cleanupExpiredSessions(
  cleanupProjectFn: (projectId: string) => Promise<string[]>,
  onCleanup: (sessionIds: string[]) => void
): Promise<void> {
  await ensureDb();
  const Activation = await getActivationModel();

  const expiredActivations = await Activation.find({
    expiresAt: { $lte: new Date() },
    status: "active",
  })
    .select("projectId")
    .lean();

  // Run cleanup for all expired projects in parallel
  const results = await Promise.all(
    expiredActivations.map((activation: Record<string, unknown>) =>
      cleanupProjectFn(String(activation.projectId))
    )
  );

  for (const removed of results) {
    if (removed.length > 0) {
      onCleanup(removed);
    }
  }
}
