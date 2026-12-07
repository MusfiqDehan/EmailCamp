import { useState, useEffect, useCallback, useRef } from 'react';
import Cookies from 'js-cookie';
import type { RealtimeConnectionState } from '@/config/state-machines';

const WS_URL = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:8001';

export interface CampaignStatusUpdate {
  id: string;
  name: string;
  status: string;
  old_status: string;
  stats_sent: number;
  stats_delivered: number;
  stats_opened: number;
  stats_clicked: number;
  stats_total_recipients: number;
  updated_at: string;
}

export interface RealtimeMessage {
  type: 'campaign_status_update' | 'notification' | 'unread_count';
  data?: any;
  count?: number;
}

export type CampaignStatusUpdateCallback = (update: CampaignStatusUpdate) => void;

export const useRealtimeUpdates = () => {
  const [connectionState, setConnectionState] = useState<RealtimeConnectionState>('disconnected');
  const [error, setError] = useState<string | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const reconnectAttemptsRef = useRef<number>(0);
  const callbacksRef = useRef<Map<string, CampaignStatusUpdateCallback>>(new Map());
  
  const MAX_RECONNECT_ATTEMPTS = 5;
  const RECONNECT_DELAY = 3000; // 3 seconds

  const isConnected = connectionState === 'connected';

  // Register a callback for campaign status updates
  const onCampaignStatusUpdate = useCallback((id: string, callback: CampaignStatusUpdateCallback) => {
    callbacksRef.current.set(id, callback);
    
    // Return unsubscribe function
    return () => {
      callbacksRef.current.delete(id);
    };
  }, []);

  // Broadcast campaign status update to all registered callbacks
  const broadcastCampaignUpdate = useCallback((update: CampaignStatusUpdate) => {
    // Call specific campaign callback
    const callback = callbacksRef.current.get(update.id);
    if (callback) {
      callback(update);
    }
    
    // Also call global callback if it exists
    const globalCallback = callbacksRef.current.get('*');
    if (globalCallback) {
      globalCallback(update);
    }
  }, []);

  // WebSocket connection management
  const connectWebSocket = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }

    // Close existing connection cleanly if any
    if (wsRef.current) {
      const prev = wsRef.current;
      prev.onmessage = null;
      prev.onerror = null;
      prev.onclose = null;
      if (prev.readyState === WebSocket.CONNECTING) {
        prev.onopen = () => prev.close(1000, 'Replaced connection');
      } else if (prev.readyState === WebSocket.OPEN) {
        prev.onopen = null;
        prev.close(1000, 'Replaced connection');
      } else {
        prev.onopen = null;
      }
      wsRef.current = null;
    }

    try {
      // Get auth token from cookies
      const accessToken = Cookies.get('access_token');
      if (!accessToken) {
        setConnectionState('disconnected');
        return;
      }

      setConnectionState(reconnectAttemptsRef.current > 0 ? 'reconnecting' : 'connecting');

      // Create WebSocket connection with auth token
      const ws = new WebSocket(`${WS_URL}/ws/notifications/?token=${accessToken}`);

      ws.onopen = () => {
        if (wsRef.current !== ws) {
          ws.close(1000, 'Stale connection');
          return;
        }
        setConnectionState('connected');
        setError(null);
        reconnectAttemptsRef.current = 0;
      };

      ws.onmessage = (event) => {
        if (wsRef.current !== ws) return;
        try {
          const message: RealtimeMessage = JSON.parse(event.data);

          if (message.type === 'campaign_status_update') {
            broadcastCampaignUpdate(message.data as CampaignStatusUpdate);
          }
        } catch (err) {
          console.warn('Failed to parse WebSocket message:', err);
        }
      };

      ws.onerror = () => {
        if (wsRef.current !== ws) return;
      };

      ws.onclose = (event) => {
        if (wsRef.current !== ws) return;
        // Attempt to reconnect if not a manual close
        if (event.code !== 1000 && reconnectAttemptsRef.current < MAX_RECONNECT_ATTEMPTS) {
          reconnectAttemptsRef.current += 1;
          setConnectionState('reconnecting');
          reconnectTimeoutRef.current = setTimeout(() => {
            connectWebSocket();
          }, RECONNECT_DELAY);
        } else if (event.code !== 1000 && reconnectAttemptsRef.current >= MAX_RECONNECT_ATTEMPTS) {
          setConnectionState('error');
          setError('Real-time updates temporarily unavailable. Refresh to reconnect.');
        } else {
          setConnectionState('disconnected');
        }
      };

      wsRef.current = ws;
    } catch {
      setConnectionState('error');
      setError('Failed to establish real-time connection');
    }
  }, [broadcastCampaignUpdate]);

  // Initial WebSocket setup
  useEffect(() => {
    connectWebSocket();

    // Cleanup on unmount
    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
        reconnectTimeoutRef.current = null;
      }

      if (wsRef.current) {
        const current = wsRef.current;
        wsRef.current = null;
        current.onmessage = null;
        current.onerror = null;
        current.onclose = null;
        if (current.readyState === WebSocket.CONNECTING) {
          current.onopen = () => current.close(1000, 'Closed before ready');
        } else if (current.readyState === WebSocket.OPEN) {
          current.onopen = null;
          current.close(1000, 'Normal closure');
        } else {
          current.onopen = null;
        }
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return {
    isConnected,
    connectionState,
    error,
    reconnect: connectWebSocket,
    onCampaignStatusUpdate
  };
};
