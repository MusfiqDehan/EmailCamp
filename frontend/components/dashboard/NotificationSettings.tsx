'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Bell, BellOff, AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { usePushNotifications } from '@/hooks/usePushNotifications';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';

function getErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message) return error.message;
  return 'Please try again.';
}

export default function NotificationSettings() {
  const {
    isSupported,
    permission,
    subscription,
    isLoading,
    subscribeToPush,
    unsubscribeFromPush,
    testNotification,
  } = usePushNotifications();

  const [isTesting, setIsTesting] = useState(false);

  const handleEnable = async () => {
    try {
      await subscribeToPush();
      toast.success('Push notifications enabled', {
        description: 'You will now receive notifications even when the app is closed.',
      });
    } catch (error: unknown) {
      console.error('Failed to enable push notifications:', error);
      toast.error('Failed to enable push notifications', {
        description: getErrorMessage(error),
      });
    }
  };

  const handleDisable = async () => {
    try {
      await unsubscribeFromPush();
      toast.success('Push notifications disabled');
    } catch (error: unknown) {
      console.error('Failed to disable push notifications:', error);
      toast.error('Failed to disable push notifications', {
        description: getErrorMessage(error),
      });
    }
  };

  const handleTest = async () => {
    setIsTesting(true);
    try {
      await testNotification();
      toast.success('Test notification sent', {
        description: 'Check your browser notifications.',
      });
    } catch (error: unknown) {
      console.error('Failed to send test notification:', error);
      toast.error('Failed to send test notification', {
        description: getErrorMessage(error),
      });
    } finally {
      setIsTesting(false);
    }
  };

  if (!isSupported) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5 shrink-0 text-warning" aria-hidden="true" />
            <span>Push notifications</span>
          </CardTitle>
          <CardDescription>
            Push notifications are not supported in this browser.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Try using a modern browser such as Chrome, Firefox, or Edge to enable browser alerts.
          </p>
        </CardContent>
      </Card>
    );
  }

  const getPermissionBadge = () => {
    switch (permission) {
      case 'granted':
        return (
          <Badge variant="success">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Allowed</span>
          </Badge>
        );
      case 'denied':
        return (
          <Badge variant="destructive">
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Blocked</span>
          </Badge>
        );
      default:
        return <Badge variant="secondary">Not set</Badge>;
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5 shrink-0 text-foreground" aria-hidden="true" />
              <span>Push notifications</span>
            </CardTitle>
            <CardDescription>
              Get notified about campaign updates even when the app is closed.
            </CardDescription>
          </div>
          {getPermissionBadge()}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-start gap-3 rounded-lg border border-border bg-muted/40 p-4">
          {subscription ? (
            <>
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-success" aria-hidden="true" />
              <div className="min-w-0">
                <p className="text-base font-semibold text-foreground">
                  Push notifications enabled
                </p>
                <p className="text-sm text-muted-foreground">
                  You&apos;ll receive alerts for campaign updates on this device.
                </p>
              </div>
            </>
          ) : (
            <>
              <BellOff className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground" aria-hidden="true" />
              <div className="min-w-0">
                <p className="text-base font-semibold text-foreground">
                  Push notifications disabled
                </p>
                <p className="text-sm text-muted-foreground">
                  Enable notifications to receive real-time alerts.
                </p>
              </div>
            </>
          )}
        </div>

        <div className="flex flex-wrap gap-3">
          {subscription ? (
            <>
              <Button variant="outline" onClick={handleDisable} disabled={isLoading}>
                {isLoading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                <span>Disable</span>
              </Button>
              <Button variant="outline" onClick={handleTest} disabled={isTesting}>
                {isTesting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                <span>Send test</span>
              </Button>
            </>
          ) : (
            <Button
              onClick={handleEnable}
              disabled={isLoading || permission === 'denied'}
              className="w-full sm:w-auto"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Bell className="h-4 w-4 shrink-0" aria-hidden="true" />
              )}
              <span>Enable push notifications</span>
            </Button>
          )}
        </div>

        {permission === 'denied' && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-foreground"
          >
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-destructive" aria-hidden="true" />
            <div className="space-y-1 text-sm">
              <p className="font-semibold text-foreground">Notifications are blocked</p>
              <p className="text-foreground/90">
                You&apos;ve blocked notifications for this site. Click the site settings icon in
                your browser&apos;s address bar and allow notifications to turn them back on.
              </p>
            </div>
          </div>
        )}

        <div className="space-y-2 border-t border-border pt-4">
          <p className="text-sm font-semibold text-foreground">What you&apos;ll get:</p>
          <ul className="list-disc space-y-1.5 pl-5 text-sm text-muted-foreground">
            <li>Real-time campaign status updates</li>
            <li>Notifications even when your browser tab is closed</li>
            <li>One click to open campaign details</li>
            <li>Works on desktop and mobile browsers</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}
