import { getAccessToken, getRefreshToken, refreshAccessToken } from './api';
import { chatService } from './chatService';
import { mapMessageFromApi } from './mappers';

const WS_BASE_URL = (
  import.meta.env.VITE_WS_BASE_URL || 'ws://localhost:8000/ws'
).replace(/\/+$/, '');

/**
 * Native WebSocket Wrapper for CrewX Real-Time Chat
 * Connects to ws://localhost:8000/ws/chat/{teamId}/?token=<access token>
 * Handles initial REST history hydration, exponential reconnect, and JWT refresh on expiry.
 */
class ChatSocket {
  constructor() {
    this.socket = null;
    this.listeners = new Map();
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 5;
    this.reconnectTimer = null;
    this.isConnected = false;
    this.currentRoom = null;
    this.intentionalClose = false;
    this.attemptedTokenRefresh = false;
  }

  async connect(roomId) {
    if (!roomId) return;

    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }

    if (this.socket && this.currentRoom !== roomId) {
      this.intentionalClose = true;
      this.socket.close();
      this.socket = null;
    }

    if (
      this.socket &&
      this.currentRoom === roomId &&
      (this.socket.readyState === WebSocket.OPEN ||
        this.socket.readyState === WebSocket.CONNECTING)
    ) {
      return;
    }

    this.currentRoom = roomId;
    this.intentionalClose = false;

    const token = getAccessToken();
    if (!token) {
      this.emit('status', { connected: false, room: roomId, error: 'Missing access token' });
      return;
    }

    // Load persisted message history over REST first
    try {
      const history = await chatService.getMessages(roomId);
      if (this.currentRoom === roomId) {
        this.emit('history', history);
      }
    } catch (err) {
      this.emit('error', err);
    }

    this._openSocket(roomId, token);
  }

  _openSocket(roomId, token) {
    const wsUrl = `${WS_BASE_URL}/chat/${roomId}/?token=${encodeURIComponent(token)}`;

    try {
      const ws = new WebSocket(wsUrl);
      this.socket = ws;

      ws.onopen = () => {
        if (this.socket !== ws) return;
        this.isConnected = true;
        this.reconnectAttempts = 0;
        this.attemptedTokenRefresh = false;
        this.emit('status', { connected: true, room: roomId });
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.type === 'presence') {
            this.emit('presence', data);
          } else if (data.type === 'typing') {
            this.emit('typing', data);
          } else {
            this.emit('message', mapMessageFromApi(data));
          }
        } catch (err) {
          console.error('Failed to parse WS message:', err);
        }
      };

      ws.onclose = async (event) => {
        if (this.socket === ws) {
          this.isConnected = false;
          this.socket = null;
        }
        this.emit('status', { connected: false, room: roomId, code: event.code });

        if (this.intentionalClose) return;

        // 4003 = non-member forbidden, 4004 = invalid room id -> do not retry
        if (event.code === 4003 || event.code === 4004) {
          return;
        }

        // 4001 = expired or invalid JWT token -> attempt one refresh before reconnect
        if (event.code === 4001) {
          if (!this.attemptedTokenRefresh && getRefreshToken()) {
            this.attemptedTokenRefresh = true;
            try {
              const freshToken = await refreshAccessToken();
              if (!this.intentionalClose && this.currentRoom === roomId) {
                this._openSocket(roomId, freshToken);
              }
              return;
            } catch {
              return;
            }
          }
          return;
        }

        this.scheduleReconnect(roomId);
      };

      ws.onerror = (err) => {
        console.warn('WebSocket connection error:', err);
      };
    } catch (err) {
      this.isConnected = false;
      this.emit('status', { connected: false, room: roomId, error: err?.message });
    }
  }

  scheduleReconnect(roomId) {
    if (this.intentionalClose || this.currentRoom !== roomId) return;
    if (this.reconnectAttempts >= this.maxReconnectAttempts) return;

    this.reconnectAttempts += 1;
    const delay = Math.min(1000 * Math.pow(2, this.reconnectAttempts), 10000);
    this.reconnectTimer = setTimeout(() => {
      if (this.intentionalClose || this.currentRoom !== roomId) return;
      const latestToken = getAccessToken();
      if (latestToken) {
        this._openSocket(roomId, latestToken);
      }
    }, delay);
  }

  async sendMessage(payload) {
    const roomId = payload.teamId || this.currentRoom;
    const text = payload.text || payload.content || '';
    if (!text.trim() || !roomId) return;

    const wirePayload = {
      type: payload.isNudge ? 'nudge' : 'message',
      content: text.trim(),
      text: text.trim(),
      isNudge: Boolean(payload.isNudge),
    };

    if (this.socket && this.socket.readyState === WebSocket.OPEN) {
      this.socket.send(JSON.stringify(wirePayload));
      return;
    }

    // Fallback to REST POST if WebSocket is momentarily reconnecting
    const saved = await chatService.sendMessage(roomId, {
      text: wirePayload.text,
      isNudge: wirePayload.isNudge,
    });
    this.emit('message', saved);
  }

  sendTyping(isTyping = true) {
    if (this.socket && this.socket.readyState === WebSocket.OPEN) {
      this.socket.send(JSON.stringify({ type: 'typing', is_typing: Boolean(isTyping) }));
    }
  }

  sendNudge(senderName = 'Teammate') {
    return this.sendMessage({
      text: `${senderName} just sent a retro window nudge!`,
      isNudge: true,
    });
  }

  on(event, callback) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event).push(callback);
  }

  off(event, callback) {
    if (!this.listeners.has(event)) return;
    const callbacks = this.listeners.get(event).filter((cb) => cb !== callback);
    this.listeners.set(event, callbacks);
  }

  emit(event, data) {
    if (!this.listeners.has(event)) return;
    this.listeners.get(event).forEach((cb) => cb(data));
  }

  disconnect() {
    this.intentionalClose = true;
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.socket) {
      this.socket.close();
      this.socket = null;
    }
    this.isConnected = false;
  }
}

export const chatSocket = new ChatSocket();
export default chatSocket;
