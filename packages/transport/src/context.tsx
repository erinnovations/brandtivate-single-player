"use client";

/**
 * React context for injecting the transport adapter into game components.
 * Games receive transport via context, not direct import.
 */

import { createContext, type ReactNode, useContext } from "react";
import type { TransportAdapter } from "./adapter.ts";

const TransportContext = createContext<TransportAdapter | null>(null);

export interface TransportProviderProps {
  adapter: TransportAdapter;
  children: ReactNode;
}

export function TransportProvider({
  adapter,
  children,
}: TransportProviderProps) {
  return <TransportContext value={adapter}>{children}</TransportContext>;
}

export function useTransport(): TransportAdapter {
  const adapter = useContext(TransportContext);
  if (!adapter) {
    throw new Error("useTransport must be used within a TransportProvider");
  }
  return adapter;
}
