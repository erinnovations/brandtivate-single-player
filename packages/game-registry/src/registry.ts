import type { Mode } from "@brandtivate/shared-types/types";
import type { GameRegistryEntry } from "./types";

/**
 * Central registry for all available games.
 * Games register themselves at startup; the platform queries the registry
 * for game picker, project creation, and runtime rendering.
 */
export class GameRegistry {
  private readonly games = new Map<string, GameRegistryEntry>();

  /** Get a game by its unique id */
  getGame(id: string): GameRegistryEntry | undefined {
    return this.games.get(id);
  }

  /** Get all games that support a given play mode */
  getGamesByMode(mode: Mode): GameRegistryEntry[] {
    return [...this.games.values()].filter((game) =>
      game.supportedModes.includes(mode)
    );
  }

  /** List all registered games */
  listGames(): GameRegistryEntry[] {
    return [...this.games.values()];
  }

  /** Register a game. Throws if a game with the same id is already registered. */
  register(entry: GameRegistryEntry): void {
    if (this.games.has(entry.id)) {
      throw new Error(`Game "${entry.id}" is already registered`);
    }
    this.games.set(entry.id, entry);
  }
}
