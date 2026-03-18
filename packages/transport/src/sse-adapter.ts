/**
 * SSE + HTTP transport adapter.
 * Uses EventSource for server→client state updates and HTTP POST for client→server actions.
 */

import {
  type ActionPayload,
  SSE_EVENTS,
  type StatePayload,
  type TransportAdapter,
  type TransportAdapterFactory,
  type UnsubscribeFn,
} from "./adapter";

class SseTransportAdapter implements TransportAdapter {
  private readonly baseUrl: string;
  private eventSource: EventSource | null = null;
  private readonly listeners = new Set<(state: StatePayload) => void>();
  private sessionId: string | null = null;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  connect(sessionId: string): void {
    this.disconnect();
    this.sessionId = sessionId;

    const url = `${this.baseUrl}/api/transport/sse?sessionId=${encodeURIComponent(sessionId)}`;
    this.eventSource = new EventSource(url);

    this.eventSource.addEventListener(SSE_EVENTS.STATE, (event) => {
      const state = JSON.parse(event.data) as StatePayload;
      this.notifyListeners(state);
    });

    this.eventSource.addEventListener("error", () => {
      // EventSource auto-reconnects on error
    });
  }

  disconnect(): void {
    if (this.eventSource) {
      this.eventSource.close();
      this.eventSource = null;
    }
    this.sessionId = null;
  }

  async sendAction(action: ActionPayload): Promise<void> {
    if (!this.sessionId) {
      throw new Error(
        "Transport not connected. Call connect() before sendAction()."
      );
    }

    const response = await fetch(`${this.baseUrl}/api/transport/action`, {
      body: JSON.stringify({ action, sessionId: this.sessionId }),
      headers: { "Content-Type": "application/json" },
      method: "POST",
    });

    if (!response.ok) {
      const text = await response.text();
      throw new Error(`Action failed (${response.status}): ${text}`);
    }

    // Update local state from response (don't wait for SSE round-trip)
    const newState = (await response.json()) as StatePayload;
    this.notifyListeners(newState);
  }

  subscribe(callback: (state: StatePayload) => void): UnsubscribeFn {
    this.listeners.add(callback);
    return () => {
      this.listeners.delete(callback);
    };
  }

  private notifyListeners(state: StatePayload): void {
    for (const listener of this.listeners) {
      try {
        listener(state);
      } catch (error) {
        console.error("Transport listener error:", error);
      }
    }
  }
}

export const sseTransportFactory: TransportAdapterFactory = {
  create(baseUrl: string): TransportAdapter {
    return new SseTransportAdapter(baseUrl);
  },
};
