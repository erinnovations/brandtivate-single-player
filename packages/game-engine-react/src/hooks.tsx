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
  useRef,
  useState,
} from "react";

/**
 * Context for providing transport adapter to game components.
 * Re-exports the transport concept in a game-engine-specific way.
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
export function useGameState<TState extends StatePayload = StatePayload>(
  adapter: TransportAdapter
): {
  loading: boolean;
  state: TState | null;
} {
  const [state, setState] = useState<TState | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = adapter.subscribe((newState) => {
      setState(newState as TState);
      setLoading(false);
    });
    return unsubscribe;
  }, [adapter]);

  return { loading, state };
}

/**
 * Returns a stable callback for dispatching game actions via transport.
 * The returned function sends a GameAction to the server.
 */
export function useGameAction(
  adapter: TransportAdapter
): (action: GameAction) => Promise<void> {
  const adapterRef = useRef(adapter);
  adapterRef.current = adapter;

  return useCallback(
    (action: GameAction) => adapterRef.current.sendAction({ ...action }),
    []
  );
}
