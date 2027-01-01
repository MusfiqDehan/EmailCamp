'use client';

import type { Dispatch, SetStateAction } from 'react';
import { Send } from 'lucide-react';
import type { EmailAccount, MailboxMessage } from '@/features/inbox/api';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export interface ComposeMailboxFormState {
  account_id: string;
  to: string;
  cc: string;
  subject: string;
  body: string;
}

interface ComposeReplyDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  replyTo: MailboxMessage | null;
  accounts: EmailAccount[];
  form: ComposeMailboxFormState;
  setForm: Dispatch<SetStateAction<ComposeMailboxFormState>>;
  onSend: () => void;
}

export function ComposeReplyDialog({
  open,
  onOpenChange,
  replyTo,
  accounts,
  form,
  setForm,
  onSend,
}: ComposeReplyDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{replyTo ? 'Reply' : 'Compose message'}</DialogTitle>
          <DialogDescription>
            Send an email from a connected mailbox account.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div className="space-y-2">
            <Label htmlFor="compose-from-account">From account</Label>
            <Select
              value={form.account_id}
              onValueChange={(val) =>
                setForm((f) => ({ ...f, account_id: val }))
              }
            >
              <SelectTrigger id="compose-from-account">
                <SelectValue placeholder="Select account" />
              </SelectTrigger>
              <SelectContent>
                {accounts.map((a) => (
                  <SelectItem key={a.id} value={a.id}>
                    {a.email_address}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="compose-to">To</Label>
            <Input
              id="compose-to"
              value={form.to}
              onChange={(e) => setForm((f) => ({ ...f, to: e.target.value }))}
              placeholder="recipient@example.com"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="compose-cc">Cc (optional)</Label>
            <Input
              id="compose-cc"
              value={form.cc}
              onChange={(e) => setForm((f) => ({ ...f, cc: e.target.value }))}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="compose-subject">Subject</Label>
            <Input
              id="compose-subject"
              value={form.subject}
              onChange={(e) =>
                setForm((f) => ({ ...f, subject: e.target.value }))
              }
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="compose-body">Message</Label>
            <Textarea
              id="compose-body"
              rows={8}
              value={form.body}
              onChange={(e) =>
                setForm((f) => ({ ...f, body: e.target.value }))
              }
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={onSend}>
            <Send className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Send</span>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
