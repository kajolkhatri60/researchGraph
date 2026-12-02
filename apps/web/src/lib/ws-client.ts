import { useUIStore } from '../store/ui-store';

// ── Message types ─────────────────────────────────────────────────────────────

export interface WsConnectedMessage {
  type: 'connected';
  workspace_id: string;
}

export interface WsTestEventMessage {
  type: 'test_event';
  message: string;
  workspace_id: string;
}

export type WsMessage =
  | WsConnectedMessage
  | WsTestEventMessage
  | { type: string; [key: string]: unknown };

// ── Type narrowing helpers ────────────────────────────────────────────────────

function isWsMessage(value: unknown): value is WsMessage {
  return (
    typeof value === 'object' &&
    value !== null &&
    'type' in value &&
    typeof (value as Record<string, unknown>)['type'] === 'string'
  );
}

function isTestEventMessage(msg: WsMessage): msg is WsTestEventMessage {
  return (
    msg.type === 'test_event' &&
    'message' in msg &&
    typeof (msg as WsTestEventMessage).message === 'string'
  );
}

// ── WorkspaceWebSocket ────────────────────────────────────────────────────────

export class WorkspaceWebSocket {
  private ws: WebSocket | null = null;
  private handlers: Set<(message: WsMessage) => void> = new Set();

  /**
   * Opens /ws/{workspaceId}.
   * The Vite proxy forwards `ws://localhost:5173/ws/*` to `ws://localhost:8000/ws/*`.
   * If a connection is already open it is closed first.
   */
  connect(workspaceId: string): void {
    if (typeof window === 'undefined') return;

    // Close any existing connection cleanly before opening a new one.
    this.disconnect();

    const url = `ws://${location.host}/ws/${workspaceId}`;
    const ws = new WebSocket(url);
    this.ws = ws;

    useUIStore.getState().setWsStatus('connecting');

    ws.onopen = () => {
      useUIStore.getState().setWsStatus('connected');
    };

    ws.onmessage = (event: MessageEvent) => {
      let parsed: unknown;
      try {
        parsed = JSON.parse(event.data as string);
      } catch (err) {
        console.error('[ws-client] Failed to parse message JSON:', err, event.data);
        return;
      }

      if (!isWsMessage(parsed)) {
        console.warn('[ws-client] Received non-WsMessage object:', parsed);
        return;
      }

      const msg: WsMessage = parsed;

      if (isTestEventMessage(msg)) {
        useUIStore.getState().setLastWsMessage(msg.message);
      }

      this.handlers.forEach((handler) => {
        try {
          handler(msg);
        } catch (err) {
          console.error('[ws-client] Message handler threw:', err);
        }
      });
    };

    ws.onclose = () => {
      useUIStore.getState().setWsStatus('disconnected');
    };

    ws.onerror = () => {
      useUIStore.getState().setWsStatus('error');
    };
  }

  /**
   * Closes the WebSocket if it is OPEN or CONNECTING.
   */
  disconnect(): void {
    if (
      this.ws !== null &&
      (this.ws.readyState === WebSocket.OPEN ||
        this.ws.readyState === WebSocket.CONNECTING)
    ) {
      this.ws.close();
    }
    this.ws = null;
  }

  /**
   * Registers a message handler.
   * Returns an unsubscribe function that removes the handler from the set.
   */
  onMessage(handler: (message: WsMessage) => void): () => void {
    this.handlers.add(handler);
    return () => {
      this.handlers.delete(handler);
    };
  }
}

// ── Singleton ─────────────────────────────────────────────────────────────────

export const wsClient = new WorkspaceWebSocket();

export default wsClient;
