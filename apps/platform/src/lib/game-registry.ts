import { GameRegistry } from "@brandtivate/game-registry/registry";
import type { GameRegistryEntry } from "@brandtivate/game-registry/types";
import { prizeWheelEntry } from "@brandtivate/prize-wheel/registry";

/**
 * Singleton game registry instance for the platform app.
 * Games are registered here at startup.
 */
const globalForRegistry = globalThis as unknown as {
  gameRegistry: GameRegistry | undefined;
};

export const gameRegistry =
  globalForRegistry.gameRegistry ?? new GameRegistry();

globalForRegistry.gameRegistry = gameRegistry;

// Register all available games
if (!gameRegistry.getGame(prizeWheelEntry.id)) {
  gameRegistry.register(prizeWheelEntry as unknown as GameRegistryEntry);
}
