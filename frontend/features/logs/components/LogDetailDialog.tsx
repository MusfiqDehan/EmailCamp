'use client';

import { Forward, RefreshCw } from 'lucide-react';
import type { EmailDeliveryLog } from '@/features/logs/api';
import { EmailHtmlFrame } from '@/components/email/EmailHtmlFrame';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/ui/status-badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

interface LogDetailDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  log: EmailDeliveryLog | null;
  isSubmitting: boolean;
  formatDate: (dateString: string | null) => string;
  onResend: (logId: string) => void;
  onForward: (log: EmailDeliveryLog) => void;
}

export function LogDetailDialog({
  open,
  onOpenChange,
  log,
  isSubmitting,
  formatDate,
  onResend,
  onForward,
}: LogDetailDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>Email delivery details</DialogTitle>
          <DialogDescription>
            Full status timeline and tracking information for this email.
          </DialogDescription>
        </DialogHeader>

        {log && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge domain="delivery_log" status={log.delivery_status} />
              {log.trigger_type && (
                <Badge variant="outline">{log.trigger_type}</Badge>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-muted-foreground">
                  Recipient
                </p>
                <p className="mt-0.5 font-medium text-foreground break-all">
                  {log.recipient_email}
                </p>
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-muted-foreground">
                  Sender
                </p>
                <p className="mt-0.5 font-medium text-foreground break-all">
                  {log.sender_email || '—'}
                </p>
              </div>
              <div className="min-w-0 sm:col-span-2">
                <p className="text-sm font-semibold text-muted-foreground">
                  Subject
                </p>
                <p className="mt-0.5 font-medium text-foreground break-words">
                  {log.subject}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-lg border border-border p-3">
                <div className="text-sm text-muted-foreground">Sent at</div>
                <div className="mt-1 text-sm font-semibold text-foreground tabular-nums">
                  {formatDate(log.sent_at)}
                </div>
              </div>
              <div className="rounded-lg border border-border p-3">
                <div className="text-sm text-muted-foreground">Delivered at</div>
                <div className="mt-1 text-sm font-semibold text-foreground tabular-nums">
                  {formatDate(log.delivered_at)}
                </div>
              </div>
              <div className="rounded-lg border border-border p-3">
                <div className="text-sm text-muted-foreground">Opened at</div>
                <div className="mt-1 text-sm font-semibold text-foreground tabular-nums">
                  {formatDate(log.opened_at)}
                </div>
              </div>
              <div className="rounded-lg border border-border p-3">
                <div className="text-sm text-muted-foreground">Clicked at</div>
                <div className="mt-1 text-sm font-semibold text-foreground tabular-nums">
                  {formatDate(log.clicked_at)}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-lg border border-info/30 bg-info/10 p-4">
                <div className="text-2xl font-bold text-info tabular-nums">
                  {log.open_count.toLocaleString()}
                </div>
                <div className="text-sm text-muted-foreground">Opens</div>
              </div>
              <div className="rounded-lg border border-primary/30 bg-primary/10 p-4">
                <div className="text-2xl font-bold text-primary tabular-nums">
                  {log.click_count.toLocaleString()}
                </div>
                <div className="text-sm text-muted-foreground">Clicks</div>
              </div>
              <div className="rounded-lg border border-border bg-muted/50 p-4">
                <div className="text-base font-semibold text-foreground break-words">
                  {log.provider_name || 'Unknown'}
                </div>
                <div className="text-sm text-muted-foreground">Provider</div>
              </div>
            </div>

            {(log.error_message || log.bounce_reason) && (
              <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-4 space-y-1.5">
                <div className="font-semibold text-destructive">
                  Delivery error details
                </div>
                {log.bounce_type && (
                  <p className="text-sm text-foreground break-words">
                    <strong>Bounce type:</strong> {log.bounce_type}
                  </p>
                )}
                {log.bounce_reason && (
                  <p className="text-sm text-foreground break-words">
                    <strong>Bounce reason:</strong> {log.bounce_reason}
                  </p>
                )}
                {log.error_message && (
                  <p className="text-sm text-foreground break-words">
                    <strong>Error:</strong> {log.error_message}
                  </p>
                )}
              </div>
            )}

            {log.email_template_body && (
              <div>
                <p className="text-sm font-semibold text-muted-foreground">
                  Email preview
                </p>
                <EmailHtmlFrame
                  html={log.email_template_body}
                  title={log.subject || 'Email log preview'}
                  className="mt-2 h-[300px]"
                  minHeight={260}
                />
              </div>
            )}
          </div>
        )}

        <DialogFooter>
          {log &&
            (log.delivery_status === 'FAILED' ||
              log.delivery_status === 'BOUNCED') && (
              <Button
                variant="outline"
                onClick={() => onResend(log.id)}
                disabled={isSubmitting}
              >
                <RefreshCw className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Resend email</span>
              </Button>
            )}
          {log && (
            <Button
              variant="outline"
              onClick={() => {
                onOpenChange(false);
                onForward(log);
              }}
            >
              <Forward className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Forward email</span>
            </Button>
          )}
          <Button variant="secondary" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
