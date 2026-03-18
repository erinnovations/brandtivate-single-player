import type { GameRegistryEntry } from "@brandtivate/game-registry/types";
import type { GameSessionState } from "./session-persistence";
import { persistSession, recordPlay } from "./session-persistence";

/**
 * Manages spin timeout timers for game sessions.
 * Auto-completes spins server-side if the client doesn't respond in time.
 */
export class SessionTimerManager {
  private readonly timers = new Map<string, ReturnType<typeof setTimeout>>();
  onSpinAutoComplete: ((sessionId: string) => void) | null = null;

  /**
   * Schedule a server-side timeout to auto-complete a spin.
   * If spin-complete is not received within the spin duration + buffer,
   * the server automatically completes the spin.
   */
  scheduleSpinTimeout(
    sessionId: string,
    session: GameSessionState,
    game: GameRegistryEntry,
    getSession: (id: string) => GameSessionState | undefined
  ): void {
    this.clearTimer(sessionId);

    const spinDuration =
      ((session.settings.spinDuration as number) || 4) * 1000;
    const buffer = 3000;

    const timer = setTimeout(async () => {
      this.timers.delete(sessionId);
      const current = getSession(sessionId);
      if (!current?.state.spinning) {
        return;
      }

      try {
        const result = game.server.handleAction(
          { type: "spin-complete", payload: {} },
          current.state,
          current.content,
          current.settings
        );
        current.state = result.state as Record<string, unknown>;
        await persistSession(sessionId, current);
        recordPlay(current).catch(() => undefined);
        this.onSpinAutoComplete?.(sessionId);
      } catch {
        // Non-fatal
      }
    }, spinDuration + buffer);

    this.timers.set(sessionId, timer);
  }

  /**
   * Clear a pending spin timer for a session.
   */
  clearTimer(sessionId: string): void {
    const timer = this.timers.get(sessionId);
    if (timer) {
      clearTimeout(timer);
      this.timers.delete(sessionId);
    }
  }
}
