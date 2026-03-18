"use client";

/**
 * Shared hooks for React-based games.
 * Provides type-safe access to game state, actions, and transport.
 */

import type { GameAction } from "@brandtivate/game-registry/types";
import type {
  StatePayload,
  TransportAdapter,
} from "@brandtivate/transport/adapter";
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

/**
 * Context for providing transport adapter to game components.
 */
const GameTransportContext = createContext<TransportAdapter | null>(null);

export interface GameTransportProviderProps {
  adapter: TransportAdapter;
  children: ReactNode;
}

export function GameTransportProvider({
  adapter,
  children,
}: GameTransportProviderProps) {
  return (
    <GameTransportContext value={adapter}>{children}</GameTransportContext>
  );
}

/**
 * Access the transport adapter from game components.
 * Throws if used outside a GameTransportProvider.
 */
export function useTransport(): TransportAdapter {
  const adapter = useContext(GameTransportContext);
  if (!adapter) {
    throw new Error("useTransport must be used within a GameTransportProvider");
  }
  return adapter;
}

/**
 * Subscribe to game state updates from the transport layer.
 * Returns the latest state and a loading flag.
 */
export function useGameState<TState extends StatePayload = StatePayload>(): {
  loading: boolean;
  state: TState | null;
} {
  const adapter = useTransport();
  const [result, setResult] = useState<{
    loading: boolean;
    state: TState | null;
  }>({ loading: true, state: null });

  useEffect(() => {
    const unsubscribe = adapter.subscribe((newState) => {
      setResult({ loading: false, state: newState as TState });
    });
    return unsubscribe;
  }, [adapter]);

  return result;
}

/**
 * Returns a stable callback for dispatching game actions via transport.
 */
export function useGameAction(): (action: GameAction) => Promise<void> {
  const adapter = useTransport();
  return useCallback(
    (action: GameAction) => adapter.sendAction({ ...action }),
    [adapter]
  );
}
