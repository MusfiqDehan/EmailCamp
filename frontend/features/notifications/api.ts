import apiClient from '@/lib/api-client';
import { unwrap, unwrapList } from '@/types/api';

export interface Notification {
  id: string;
  organization: string;
  user?: string;
  notification_type: string;
  title: string;
  message: string;
  related_object_type: string;
  related_object_id: string;
  metadata: Record<string, unknown>;
  is_read: boolean;
  read_at?: string;
  created_at: string;
  updated_at: string;
}

export const fetchNotifications = async (): Promise<Notification[]> => {
  const response = await apiClient.get('/notifications/');
  return unwrapList<Notification>(response);
};

export const fetchUnreadCount = async (): Promise<number> => {
  const response = await apiClient.get('/notifications/unread-count/');
  const data = unwrap<{ count?: number }>(response);
  return typeof data?.count === 'number' ? data.count : 0;
};

export const markNotificationAsRead = async (notificationId: string): Promise<void> => {
  await apiClient.post(`/notifications/${notificationId}/mark-read/`);
};

export const markAllNotificationsAsRead = async (): Promise<number> => {
  const response = await apiClient.post('/notifications/mark-all-read/');
  const data = unwrap<{ updated_count?: number }>(response);
  return data?.updated_count ?? 0;
};

export const deleteNotification = async (notificationId: string): Promise<void> => {
  await apiClient.delete(`/notifications/${notificationId}/`);
};

export const subscribeWebPush = async (subscription: PushSubscriptionJSON): Promise<unknown> => {
  const response = await apiClient.post('/notifications/push/subscribe/', { subscription });
  return unwrap(response);
};

export const unsubscribeWebPush = async (endpoint: string): Promise<void> => {
  await apiClient.delete(
    `/notifications/push/unsubscribe/?endpoint=${encodeURIComponent(endpoint)}`
  );
};

export const sendTestWebPush = async (endpoint?: string): Promise<unknown> => {
  const response = await apiClient.post(
    '/notifications/push/test/',
    endpoint ? { endpoint } : {}
  );
  return unwrap(response);
};
