'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';
import type { RealtimeConnectionState } from '@/config/state-machines';
import {
  fetchNotifications,
  fetchUnreadCount,
  markAllNotificationsAsRead,
  markNotificationAsRead,
  type Notification,
} from '@/features/notifications/api';

const WS_URL = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:8001';
const MAX_RECONNECT_ATTEMPTS = 6;
const BASE_BACKOFF_MS = 1000;
const MAX_BACKOFF_MS = 30_000;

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

export type CampaignStatusUpdateCallback = (update: CampaignStatusUpdate) => void;

type IncomingRealtimePayload =
  | { type: 'notification'; data: Notification }
  | { type: 'unread_count'; count: number }
  | { type: 'campaign_status_update'; data: CampaignStatusUpdate };

interface RealtimeContextValue {
  connectionState: RealtimeConnectionState;
  isConnected: boolean;
  error: string | null;
  notifications: Notification[];
  unreadCount: number;
  notificationsLoading: boolean;
  notificationsError: string | null;
  reconnect: () => void;
  refreshNotifications: () => Promise<void>;
  markAsRead: (notificationId: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  onCampaignStatusUpdate: (
    id: string,
    callback: CampaignStatusUpdateCallback
  ) => () => void;
}

const RealtimeContext = createContext<RealtimeContextValue | undefined>(undefined);

function computeBackoffMs(attempt: number): number {
  const exp = Math.min(MAX_BACKOFF_MS, BASE_BACKOFF_MS * 2 ** Math.max(0, attempt - 1));
  const jitter = Math.floor(Math.random() * 1000);
  return exp + jitter;
}

function closeSocketCleanly(ws: WebSocket | null) {
  if (!ws) return;
  ws.onmessage = null;
  ws.onerror = null;
  ws.onclose = null;
  if (ws.readyState === WebSocket.CONNECTING) {
    ws.onopen = () => ws.close(1000, 'Closed before ready');
  } else if (ws.readyState === WebSocket.OPEN) {
    ws.onopen = null;
    ws.close(1000, 'Normal closure');
  } else {
    ws.onopen = null;
  }
}

export function RealtimeProvider({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  const queryClient = useQueryClient();

  const [connectionState, setConnectionState] =
    useState<RealtimeConnectionState>('disconnected');
  const [error, setError] = useState<string | null>(null);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [notificationsLoading, setNotificationsLoading] = useState<boolean>(false);
  const [notificationsError, setNotificationsError] = useState<string | null>(null);

  const wsRef = useRef<WebSocket | null>(null);
  const mountedRef = useRef<boolean>(false);
  const reconnectTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reconnectAttemptsRef = useRef<number>(0);
  const connectRef = useRef<() => void>(() => {});
  const campaignCallbacksRef = useRef<Map<string, Set<CampaignStatusUpdateCallback>>>(
    new Map()
  );

  const loadNotifications = useCallback(async () => {
    setNotificationsLoading(true);
    setNotificationsError(null);
    try {
      const [list, count] = await Promise.all([
        fetchNotifications(),
        fetchUnreadCount().catch(() => null),
      ]);
      if (!mountedRef.current) return;
      setNotifications(list);
      setUnreadCount(
        typeof count === 'number' ? count : list.filter((n) => !n.is_read).length
      );
    } catch (err: unknown) {
      if (!mountedRef.current) return;
      const msg = err instanceof Error ? err.message : 'Failed to load notifications';
      setNotificationsError(msg);
    } finally {
      if (mountedRef.current) {
        setNotificationsLoading(false);
      }
    }
  }, []);

  const markAsRead = useCallback(
    async (notificationId: string) => {
      await markNotificationAsRead(notificationId);
      setNotifications((prev) =>
        prev.map((n) =>
          n.id === notificationId
            ? { ...n, is_read: true, read_at: new Date().toISOString() }
            : n
        )
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
    [queryClient]
  );

  const markAllAsRead = useCallback(async () => {
    await markAllNotificationsAsRead();
    const now = new Date().toISOString();
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true, read_at: now })));
    setUnreadCount(0);
    queryClient.invalidateQueries({ queryKey: ['notifications'] });
  }, [queryClient]);

  const onCampaignStatusUpdate = useCallback(
    (id: string, callback: CampaignStatusUpdateCallback) => {
      let set = campaignCallbacksRef.current.get(id);
      if (!set) {
        set = new Set();
        campaignCallbacksRef.current.set(id, set);
      }
      set.add(callback);
      return () => {
        const current = campaignCallbacksRef.current.get(id);
        if (!current) return;
        current.delete(callback);
        if (current.size === 0) {
          campaignCallbacksRef.current.delete(id);
        }
      };
    },
    []
  );

  const broadcastCampaignUpdate = useCallback(
    (update: CampaignStatusUpdate) => {
      campaignCallbacksRef.current.get(update.id)?.forEach((cb) => cb(update));
      campaignCallbacksRef.current.get('*')?.forEach((cb) => cb(update));
      queryClient.invalidateQueries({ queryKey: ['campaigns'] });
      queryClient.invalidateQueries({ queryKey: ['campaigns', update.id] });
    },
    [queryClient]
  );

  const connectWebSocket = useCallback(() => {
    if (!mountedRef.current || !isAuthenticated) return;

    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }

    if (wsRef.current) {
      closeSocketCleanly(wsRef.current);
      wsRef.current = null;
    }

    try {
      setConnectionState(
        reconnectAttemptsRef.current > 0 ? 'reconnecting' : 'connecting'
      );
      const ws = new WebSocket(`${WS_URL}/ws/notifications/`);

      ws.onopen = () => {
        if (!mountedRef.current || wsRef.current !== ws) {
          ws.close(1000, 'Stale connection');
          return;
        }
        setConnectionState('connected');
        setError(null);
        reconnectAttemptsRef.current = 0;
      };

      ws.onmessage = (event) => {
        if (!mountedRef.current || wsRef.current !== ws) return;
        try {
          const message = JSON.parse(String(event.data)) as IncomingRealtimePayload;
          if (message.type === 'notification' && message.data) {
            setNotifications((prev) => {
              if (prev.some((n) => n.id === message.data.id)) return prev;
              return [message.data, ...prev];
            });
            if (!message.data.is_read) {
              setUnreadCount((prev) => prev + 1);
            }
            queryClient.invalidateQueries({ queryKey: ['notifications'] });
          } else if (message.type === 'unread_count' && typeof message.count === 'number') {
            setUnreadCount(message.count);
          } else if (message.type === 'campaign_status_update' && message.data) {
            broadcastCampaignUpdate(message.data);
          }
        } catch {
          // Ignore malformed payloads
        }
      };

      ws.onerror = () => {
        // Handled by onclose backoff logic
      };

      ws.onclose = (event) => {
        if (!mountedRef.current || wsRef.current !== ws) return;
        if (event.code === 1000 || event.code === 4001 || event.code === 4003) {
          setConnectionState('disconnected');
          return;
        }
        if (reconnectAttemptsRef.current < MAX_RECONNECT_ATTEMPTS) {
          reconnectAttemptsRef.current += 1;
          setConnectionState('reconnecting');
          const delay = computeBackoffMs(reconnectAttemptsRef.current);
          reconnectTimeoutRef.current = setTimeout(() => {
            connectRef.current();
          }, delay);
        } else {
          setConnectionState('error');
          setError('Real-time updates temporarily unavailable. Refresh to reconnect.');
        }
      };

      wsRef.current = ws;
    } catch {
      if (mountedRef.current) {
        setConnectionState('error');
        setError('Failed to establish real-time connection');
      }
    }
  }, [broadcastCampaignUpdate, isAuthenticated, queryClient]);

  useEffect(() => {
    connectRef.current = connectWebSocket;
  }, [connectWebSocket]);

  useEffect(() => {
    mountedRef.current = true;
    if (!isAuthenticated) {
      setNotifications([]);
      setUnreadCount(0);
      setConnectionState('disconnected');
      if (wsRef.current) {
        closeSocketCleanly(wsRef.current);
        wsRef.current = null;
      }
      return () => {
        mountedRef.current = false;
      };
    }

    loadNotifications();
    connectWebSocket();

    return () => {
      mountedRef.current = false;
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
        reconnectTimeoutRef.current = null;
      }
      if (wsRef.current) {
        closeSocketCleanly(wsRef.current);
        wsRef.current = null;
      }
    };
  }, [isAuthenticated, loadNotifications, connectWebSocket]);

  const value = useMemo<RealtimeContextValue>(
    () => ({
      connectionState,
      isConnected: connectionState === 'connected',
      error,
      notifications,
      unreadCount,
      notificationsLoading,
      notificationsError,
      reconnect: connectWebSocket,
      refreshNotifications: loadNotifications,
      markAsRead,
      markAllAsRead,
      onCampaignStatusUpdate,
    }),
    [
      connectionState,
      error,
      notifications,
      unreadCount,
      notificationsLoading,
      notificationsError,
      connectWebSocket,
      loadNotifications,
      markAsRead,
      markAllAsRead,
      onCampaignStatusUpdate,
    ]
  );

  return (
    <RealtimeContext.Provider value={value}>{children}</RealtimeContext.Provider>
  );
}

export function useRealtime(): RealtimeContextValue {
  const ctx = useContext(RealtimeContext);
  if (!ctx) {
    throw new Error('useRealtime must be used within a RealtimeProvider');
  }
  return ctx;
}
