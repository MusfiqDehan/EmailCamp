'use client';

import { useState } from 'react';
import { useNotifications } from '@/hooks/useNotifications';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { PageHeader } from '@/components/ui/page-header';
import { LoadingState } from '@/components/ui/loading-state';
import { ErrorState } from '@/components/ui/error-state';
import { EmptyState } from '@/components/ui/empty-state';
import { StatusBadge } from '@/components/ui/status-badge';
import {
  Mail,
  UserPlus,
  AlertCircle,
  CheckCheck,
  Trash2,
  Loader2,
  Settings,
  RefreshCw,
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { deleteNotification } from '@/features/notifications/api';
import { toast } from 'sonner';
import NotificationSettings from '@/components/dashboard/NotificationSettings';

export default function NotificationsPage() {
  const {
    notifications,
    unreadCount,
    loading,
    error,
    markAsRead,
    markAllAsRead,
    refresh,
  } = useNotifications();
  const [activeTab, setActiveTab] = useState('all');
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [showSettings, setShowSettings] = useState(false);

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'CAMPAIGN_SENT':
        return <Mail className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />;
      case 'CONTACT_ADDED':
        return <UserPlus className="mt-0.5 h-5 w-5 shrink-0 text-success" aria-hidden="true" />;
      default:
        return <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-warning" aria-hidden="true" />;
    }
  };

  const filteredNotifications = notifications.filter((notification) => {
    if (activeTab === 'unread') return !notification.is_read;
    if (activeTab === 'read') return notification.is_read;
    return true;
  });

  const handleMarkAsRead = async (notificationId: string, isRead: boolean) => {
    if (!isRead) {
      try {
        await markAsRead(notificationId);
        toast.success('Notification marked as read');
      } catch {
        toast.error('Failed to mark notification as read');
      }
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await markAllAsRead();
      toast.success('All notifications marked as read');
    } catch {
      toast.error('Failed to mark all as read');
    }
  };

  const handleDelete = async (notificationId: string) => {
    setDeletingId(notificationId);
    try {
      await deleteNotification(notificationId);
      await refresh();
      toast.success('Notification deleted');
    } catch {
      toast.error('Failed to delete notification');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="max-w-5xl space-y-6">
      <PageHeader
        title="Notifications"
        description="Stay updated with your campaign activity and alerts."
        actions={
          <>
            <Button
              onClick={() => setShowSettings(!showSettings)}
              variant="outline"
              size="sm"
            >
              <Settings className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{showSettings ? 'Hide push settings' : 'Push settings'}</span>
            </Button>
            {unreadCount > 0 && (
              <Button onClick={handleMarkAllAsRead} variant="outline" size="sm">
                <CheckCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Mark all as read</span>
              </Button>
            )}
          </>
        }
      />

      {showSettings && <NotificationSettings />}

      {loading ? (
        <LoadingState label="Loading notifications…" />
      ) : error && notifications.length === 0 ? (
        <ErrorState
          title="We couldn't load notifications"
          message={error}
          onRetry={refresh}
        />
      ) : (
        <>
          {error && (
            <div
              role="alert"
              className="flex flex-col gap-3 rounded-lg border border-warning/30 bg-warning/10 p-4 text-sm text-foreground sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-start gap-2.5 min-w-0">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-warning" aria-hidden="true" />
                <p className="break-words">{error}</p>
              </div>
              <Button variant="outline" size="sm" onClick={refresh} className="shrink-0">
                <RefreshCw className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Refresh</span>
              </Button>
            </div>
          )}

          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full space-y-6">
            <TabsList className="grid h-auto w-full grid-cols-1 gap-1 sm:inline-flex sm:w-auto">
              <TabsTrigger value="all" className="tabular-nums">
                All ({notifications.length})
              </TabsTrigger>
              <TabsTrigger value="unread" className="tabular-nums">
                Unread ({unreadCount})
              </TabsTrigger>
              <TabsTrigger value="read" className="tabular-nums">
                Read ({Math.max(0, notifications.length - unreadCount)})
              </TabsTrigger>
            </TabsList>

            <TabsContent value={activeTab} className="mt-0">
              {filteredNotifications.length === 0 ? (
                <EmptyState
                  icon={Mail}
                  title="No notifications"
                  description={
                    activeTab === 'unread'
                      ? "You're all caught up."
                      : activeTab === 'read'
                      ? 'No read notifications yet.'
                      : 'Campaign and contact updates will appear here.'
                  }
                />
              ) : (
                <div className="space-y-3">
                  {filteredNotifications.map((notification) => (
                    <Card
                      key={notification.id}
                      className={
                        !notification.is_read
                          ? 'border-l-4 border-l-primary transition-colors'
                          : 'transition-colors'
                      }
                    >
                      <CardContent className="p-4 sm:p-6">
                        <div className="flex items-start gap-3">
                          {getNotificationIcon(notification.notification_type)}

                          <div className="min-w-0 flex-1 space-y-2">
                            <div className="flex flex-wrap items-start justify-between gap-2">
                              <h2 className="text-base font-semibold text-foreground break-words">
                                {notification.title}
                              </h2>
                              <div className="flex flex-wrap items-center gap-2 shrink-0">
                                <StatusBadge
                                  domain="notification_type"
                                  status={notification.notification_type}
                                />
                                {!notification.is_read && (
                                  <Badge variant="default">Unread</Badge>
                                )}
                              </div>
                            </div>

                            <p className="text-sm text-muted-foreground break-words">
                              {notification.message}
                            </p>

                            {notification.metadata && Object.keys(notification.metadata).length > 0 && (
                              <div className="flex flex-wrap gap-2">
                                {Boolean(notification.metadata.campaign_name) && (
                                  <Badge variant="secondary">
                                    {String(notification.metadata.campaign_name)}
                                  </Badge>
                                )}
                                {notification.metadata.total_sent != null && (
                                  <Badge variant="secondary" className="tabular-nums">
                                    {String(notification.metadata.total_sent)} sent
                                  </Badge>
                                )}
                              </div>
                            )}

                            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                              <span className="text-sm text-muted-foreground">
                                {formatDistanceToNow(new Date(notification.created_at), {
                                  addSuffix: true,
                                })}
                              </span>
                              <div className="flex flex-wrap items-center gap-2">
                                {!notification.is_read && (
                                  <Button
                                    onClick={() => handleMarkAsRead(notification.id, notification.is_read)}
                                    variant="outline"
                                    size="sm"
                                  >
                                    Mark as read
                                  </Button>
                                )}
                                <Button
                                  onClick={() => handleDelete(notification.id)}
                                  variant="ghost"
                                  size="sm"
                                  className="text-destructive hover:text-destructive"
                                  disabled={deletingId === notification.id}
                                  aria-label={`Delete notification: ${notification.title}`}
                                  title="Delete notification"
                                >
                                  {deletingId === notification.id ? (
                                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                                  ) : (
                                    <Trash2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                                  )}
                                  <span>Delete</span>
                                </Button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </>
      )}
    </div>
  );
}
