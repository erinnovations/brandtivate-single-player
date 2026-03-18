import type { QueueEntry, QueueState } from "./types";

/** Player is currently playing (not in the waiting queue). */
export const POSITION_CURRENT_PLAYER = -2;
/** Player is not in the queue at all. */
export const POSITION_NOT_IN_QUEUE = -1;

/**
 * Create an empty queue state for a session.
 */
export function createQueueState(sessionId: string): QueueState {
  return {
    currentPlayerId: null,
    currentTurnStartedAt: null,
    entries: [],
    sessionId,
  };
}

/**
 * Add a player to the queue. Returns the updated queue state.
 */
export function joinQueue(queue: QueueState, entry: QueueEntry): QueueState {
  const alreadyInQueue = queue.entries.some(
    (e) => e.playerId === entry.playerId
  );
  if (alreadyInQueue) {
    return queue;
  }

  const updated: QueueState = {
    ...queue,
    entries: [...queue.entries, entry],
  };

  // If no one is currently playing, advance to this player
  if (!updated.currentPlayerId) {
    return advanceQueue(updated);
  }

  return updated;
}

/**
 * Remove a player from the queue. Returns the updated queue state.
 * If the removed player was currently playing, advances to the next player.
 */
export function leaveQueue(queue: QueueState, playerId: string): QueueState {
  const wasCurrentPlayer = queue.currentPlayerId === playerId;
  const updated: QueueState = {
    ...queue,
    entries: queue.entries.filter((e) => e.playerId !== playerId),
  };

  if (wasCurrentPlayer) {
    return advanceQueue({
      ...updated,
      currentPlayerId: null,
      currentTurnStartedAt: null,
    });
  }

  return updated;
}

/**
 * Advance to the next player in the queue.
 * Called after the current player finishes or times out.
 */
export function advanceQueue(queue: QueueState): QueueState {
  const nextPlayer = queue.entries[0];
  if (!nextPlayer) {
    return {
      ...queue,
      currentPlayerId: null,
      currentTurnStartedAt: null,
    };
  }

  return {
    ...queue,
    currentPlayerId: nextPlayer.playerId,
    currentTurnStartedAt: Date.now(),
    entries: queue.entries.slice(1),
  };
}

/**
 * Check if the current player's turn has timed out.
 */
export function isCurrentTurnTimedOut(
  queue: QueueState,
  timeoutMs: number
): boolean {
  if (!(queue.currentPlayerId && queue.currentTurnStartedAt)) {
    return false;
  }
  return Date.now() - queue.currentTurnStartedAt > timeoutMs;
}

/**
 * Get the position of a player in the queue (0-based).
 * Returns -1 if the player is not in the queue.
 * Returns -2 if the player is the current player.
 */
export function getPlayerPosition(queue: QueueState, playerId: string): number {
  if (queue.currentPlayerId === playerId) {
    return POSITION_CURRENT_PLAYER;
  }
  return queue.entries.findIndex((e) => e.playerId === playerId);
}

/**
 * Get the total number of players (waiting + current).
 */
export function getQueueSize(queue: QueueState): number {
  const currentCount = queue.currentPlayerId ? 1 : 0;
  return queue.entries.length + currentCount;
}
