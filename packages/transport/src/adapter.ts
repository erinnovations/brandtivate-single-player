/**
 * Transport adapter interface for client-server communication.
 * Implementations can use SSE+HTTP, Socket.io, or any other transport.
 */

export const SSE_EVENTS = {
  CONNECTED: "connected",
  STATE: "state",
} as const;

export type ActionPayload = Record<string, unknown>;

export type StatePayload = Record<string, unknown>;

export type UnsubscribeFn = () => void;

export interface TransportAdapter {
  /** Establish connection to the server for a given session */
  connect(sessionId: string): void;

  /** Disconnect from the server and clean up resources */
  disconnect(): void;

  /** Send an action to the server */
  sendAction(action: ActionPayload): Promise<void>;

  /** Subscribe to state updates from the server */
  subscribe(callback: (state: StatePayload) => void): UnsubscribeFn;
}

export interface TransportAdapterFactory {
  create(baseUrl: string): TransportAdapter;
}
