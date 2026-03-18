/**
 * Server-side SSE transport handler.
 * Manages SSE connections and broadcasts state updates to connected clients.
 */

import { type ActionPayload, SSE_EVENTS, type StatePayload } from "./adapter";

type ActionHandler = (
  sessionId: string,
  action: ActionPayload
) => Promise<StatePayload>;

interface SseClient {
  controller: ReadableStreamDefaultController;
}

const encoder = new TextEncoder();

export class SseTransportHandler {
  private readonly clients = new Map<string, Set<SseClient>>();
  private readonly actionHandler: ActionHandler;

  constructor(actionHandler: ActionHandler) {
    this.actionHandler = actionHandler;
  }

  /**
   * Handle an SSE connection request.
   * Returns a Response with a ReadableStream for the SSE connection.
   */
  handleSseConnection(sessionId: string): Response {
    let client: SseClient;

    const stream = new ReadableStream({
      start: (controller) => {
        client = { controller };

        if (!this.clients.has(sessionId)) {
          this.clients.set(sessionId, new Set());
        }
        this.clients.get(sessionId)?.add(client);

        // Send initial connection event
        controller.enqueue(
          encoder.encode(
            `event: ${SSE_EVENTS.CONNECTED}\ndata: ${JSON.stringify({ sessionId })}\n\n`
          )
        );
      },
      cancel: () => {
        // Clean up only this client, not the entire session
        const sessionClients = this.clients.get(sessionId);
        if (sessionClients) {
          sessionClients.delete(client);
          if (sessionClients.size === 0) {
            this.clients.delete(sessionId);
          }
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
        "Content-Type": "text/event-stream",
      },
    });
  }

  /**
   * Handle an action request from a client.
   * Processes the action and broadcasts the resulting state to all subscribers.
   */
  async handleAction(
    sessionId: string,
    action: ActionPayload
  ): Promise<StatePayload> {
    const newState = await this.actionHandler(sessionId, action);
    this.broadcastState(sessionId, newState);
    return newState;
  }

  /**
   * Broadcast state to all clients connected to a session.
   */
  broadcastState(sessionId: string, state: StatePayload): void {
    const sessionClients = this.clients.get(sessionId);
    if (!sessionClients) {
      return;
    }

    const data = encoder.encode(
      `event: ${SSE_EVENTS.STATE}\ndata: ${JSON.stringify(state)}\n\n`
    );

    const disconnected: SseClient[] = [];
    for (const client of sessionClients) {
      try {
        client.controller.enqueue(data);
      } catch {
        disconnected.push(client);
      }
    }

    for (const client of disconnected) {
      sessionClients.delete(client);
    }
    if (sessionClients.size === 0) {
      this.clients.delete(sessionId);
    }
  }

  /**
   * Get the number of connected clients for a session.
   */
  getClientCount(sessionId: string): number {
    return this.clients.get(sessionId)?.size ?? 0;
  }

  /**
   * Remove all clients for a session.
   */
  removeClientsBySession(sessionId: string): void {
    const sessionClients = this.clients.get(sessionId);
    if (!sessionClients) {
      return;
    }

    for (const client of sessionClients) {
      try {
        client.controller.close();
      } catch {
        // Already closed
      }
    }
    this.clients.delete(sessionId);
  }
}
