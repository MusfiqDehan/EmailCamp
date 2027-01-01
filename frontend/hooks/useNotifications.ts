import { useRealtime } from '@/lib/realtime';

export const useNotifications = () => {
  const {
    notifications,
    unreadCount,
    notificationsLoading,
    notificationsError,
    isConnected,
    markAsRead,
    markAllAsRead,
    refreshNotifications,
  } = useRealtime();

  return {
    notifications,
    unreadCount,
    loading: notificationsLoading,
    error: notificationsError,
    isConnected,
    markAsRead,
    markAllAsRead,
    refresh: refreshNotifications,
  };
};
