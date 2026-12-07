import { useState, useEffect, useCallback, useRef } from 'react';
import { fetchNotifications, fetchUnreadCount, markNotificationAsRead, markAllNotificationsAsRead, Notification } from '@/services/notifications';
import Cookies from 'js-cookie';

const WS_URL = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:8001';

export const useNotifications = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isConnected, setIsConnected] = useState<boolean>(false);
  const wsRef = useRef<WebSocket | null>(null);
  const mountedRef = useRef<boolean>(false);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const reconnectAttemptsRef = useRef<number>(0);
  const MAX_RECONNECT_ATTEMPTS = 5;
  const RECONNECT_DELAY = 3000; // 3 seconds

  const closeSocketCleanly = useCallback((ws: WebSocket | null) => {
    if (!ws) return;
    ws.onmessage = null;
    ws.onerror = null;
    ws.onclose = null;
    if (ws.readyState === WebSocket.CONNECTING) {
      ws.onopen = () => {
        ws.close(1000, 'Closed before ready');
      };
    } else if (ws.readyState === WebSocket.OPEN) {
      ws.onopen = null;
      ws.close(1000, 'Normal closure');
    } else {
      ws.onopen = null;
    }
  }, []);

  // Fetch notifications
  const loadNotifications = useCallback(async () => {
    try {
      setError(null);
      const data = await fetchNotifications();
      setNotifications(data);
      // Update unread count based on notifications
      const unread = data.filter(n => !n.is_read).length;
      setUnreadCount(unread);
    } catch (err: any) {
      console.error('Failed to fetch notifications:', err);
      setError(err?.message || 'Failed to load notifications');
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch unread count
  const loadUnreadCount = useCallback(async () => {
    try {
      const count = await fetchUnreadCount();
      setUnreadCount(count);
    } catch (err: any) {
      console.error('Failed to fetch unread count:', err);
      // Fallback: calculate from loaded notifications
      setUnreadCount(prev => prev);
    }
  }, []);

  // Mark a single notification as read
  const markAsRead = useCallback(async (notificationId: string) => {
    try {
      await markNotificationAsRead(notificationId);
      
      // Update local state
      setNotifications(prevNotifications =>
        prevNotifications.map(notification =>
          notification.id === notificationId
            ? { ...notification, is_read: true, read_at: new Date().toISOString() }
            : notification
        )
      );

      // Decrement unread count
      setUnreadCount(prevCount => Math.max(0, prevCount - 1));
    } catch (err: any) {
      console.error('Failed to mark notification as read:', err);
      throw err;
    }
  }, []);

  // Mark all notifications as read
  const markAllAsRead = useCallback(async () => {
    try {
      await markAllNotificationsAsRead();
      
      // Update all notifications to read
      setNotifications(prevNotifications =>
        prevNotifications.map(notification => ({
          ...notification,
          is_read: true,
          read_at: new Date().toISOString()
        }))
      );

      // Reset unread count
      setUnreadCount(0);
    } catch (err: any) {
      console.error('Failed to mark all notifications as read:', err);
      throw err;
    }
  }, []);

  // Refresh all notification data
  const refresh = useCallback(async () => {
    await Promise.all([loadNotifications(), loadUnreadCount()]);
  }, [loadNotifications, loadUnreadCount]);

  // WebSocket connection management
  const connectWebSocket = useCallback(() => {
    if (!mountedRef.current) return;

    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }

    // Close existing connection if any
    if (wsRef.current) {
      closeSocketCleanly(wsRef.current);
      wsRef.current = null;
    }

    try {
      // Get auth token from cookies
      const accessToken = Cookies.get('access_token');
      if (!accessToken) {
        return;
      }

      // Create WebSocket connection with auth token
      const ws = new WebSocket(`${WS_URL}/ws/notifications/?token=${accessToken}`);

      ws.onopen = () => {
        if (!mountedRef.current || wsRef.current !== ws) {
          ws.close(1000, 'Stale connection');
          return;
        }
        setIsConnected(true);
        setError(null);
        reconnectAttemptsRef.current = 0;
      };

      ws.onmessage = (event) => {
        if (!mountedRef.current || wsRef.current !== ws) return;
        try {
          const message = JSON.parse(event.data);

          if (message.type === 'notification') {
            // New notification received - add to list
            setNotifications(prev => [message.data, ...prev]);

            // Update unread count if notification is unread
            if (!message.data.is_read) {
              setUnreadCount(prev => prev + 1);
            }
          } else if (message.type === 'unread_count') {
            // Unread count update
            setUnreadCount(message.count);
          }
        } catch (err) {
          console.warn('Failed to parse WebSocket message:', err);
        }
      };

      ws.onerror = () => {
        // Ignore errors from stale or intentionally closed sockets;
        // onclose handles reconnection and surfaces an error if retries are exhausted.
        if (!mountedRef.current || wsRef.current !== ws) return;
      };

      ws.onclose = (event) => {
        if (!mountedRef.current || wsRef.current !== ws) return;
        setIsConnected(false);

        // Attempt to reconnect if not a manual close
        if (event.code !== 1000 && reconnectAttemptsRef.current < MAX_RECONNECT_ATTEMPTS) {
          reconnectAttemptsRef.current += 1;

          reconnectTimeoutRef.current = setTimeout(() => {
            connectWebSocket();
          }, RECONNECT_DELAY);
        } else if (event.code !== 1000 && reconnectAttemptsRef.current >= MAX_RECONNECT_ATTEMPTS) {
          setError('Real-time updates temporarily unavailable. Refresh to reconnect.');
        }
      };

      wsRef.current = ws;
    } catch {
      if (mountedRef.current) {
        setError('Failed to establish real-time connection');
      }
    }
  }, [closeSocketCleanly]);

  // Initial load and WebSocket setup
  useEffect(() => {
    mountedRef.current = true;

    // Initial load of notifications
    const initialLoad = async () => {
      await Promise.all([loadNotifications(), loadUnreadCount()]);
    };
    initialLoad();

    // Connect to WebSocket for real-time updates
    connectWebSocket();

    // Cleanup on unmount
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Empty dependency array - only run once on mount

  return {
    notifications,
    unreadCount,
    loading,
    error,
    isConnected,
    markAsRead,
    markAllAsRead,
    refresh
  };
};
