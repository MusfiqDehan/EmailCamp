'use client';

import type { EmailDeliveryLog } from '@/features/logs/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

interface LogForwardDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  log: EmailDeliveryLog | null;
  forwardEmail: string;
  onForwardEmailChange: (value: string) => void;
  forwardReason: string;
  onForwardReasonChange: (value: string) => void;
  isSubmitting: boolean;
  onSubmit: () => void;
}

export function LogForwardDialog({
  open,
  onOpenChange,
  log,
  forwardEmail,
  onForwardEmailChange,
  forwardReason,
  onForwardReasonChange,
  isSubmitting,
  onSubmit,
}: LogForwardDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Forward email</DialogTitle>
          <DialogDescription>
            Send a copy of this email to another recipient.
          </DialogDescription>
        </DialogHeader>

        {log && (
          <div className="space-y-4 py-2">
            <div className="rounded-lg border border-border bg-muted/50 p-3 space-y-1">
              <div className="text-sm text-foreground break-all">
                <strong>Original recipient:</strong> {log.recipient_email}
              </div>
              <div className="text-sm text-foreground break-words">
                <strong>Subject:</strong> {log.subject}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="forward-email">New recipient email *</Label>
              <Input
                id="forward-email"
                type="email"
                placeholder="recipient@example.com"
                value={forwardEmail}
                onChange={(e) => onForwardEmailChange(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="forward-reason">Reason (optional)</Label>
              <Textarea
                id="forward-reason"
                placeholder="Reason for forwarding..."
                value={forwardReason}
                onChange={(e) => onForwardReasonChange(e.target.value)}
                rows={3}
              />
            </div>
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={onSubmit} disabled={!forwardEmail || isSubmitting}>
            {isSubmitting ? 'Forwarding…' : 'Forward email'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
