'use client';

import type { Dispatch, SetStateAction } from 'react';
import type { EmailAccount } from '@/features/inbox/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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

export interface ConnectMailboxFormState {
  name: string;
  email_address: string;
  account_type: EmailAccount['account_type'];
  display_name: string;
  app_password: string;
  aws_access_key_id: string;
  aws_secret_access_key: string;
  region_name: string;
  configuration_set: string;
  api_key: string;
  smtp_server: string;
  smtp_port: string;
  imap_server: string;
  imap_port: string;
  password: string;
}

interface ConnectMailboxDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  form: ConnectMailboxFormState;
  setForm: Dispatch<SetStateAction<ConnectMailboxFormState>>;
  onSubmit: () => void;
}

export function ConnectMailboxDialog({
  open,
  onOpenChange,
  form,
  setForm,
  onSubmit,
}: ConnectMailboxDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Connect mailbox</DialogTitle>
          <DialogDescription>
            Gmail uses SMTP and IMAP with an App Password. Amazon SES sends via
            API and receives via SNS inbound webhook.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div className="space-y-2">
            <Label htmlFor="connect-account-type">Account type</Label>
            <Select
              value={form.account_type}
              onValueChange={(val) =>
                setForm((f) => ({
                  ...f,
                  account_type: val as EmailAccount['account_type'],
                }))
              }
            >
              <SelectTrigger id="connect-account-type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="GMAIL">Gmail</SelectItem>
                <SelectItem value="AWS_SES">Amazon SES</SelectItem>
                <SelectItem value="SENDGRID">SendGrid</SelectItem>
                <SelectItem value="BREVO">Brevo</SelectItem>
                <SelectItem value="CUSTOM">Custom SMTP/IMAP</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="connect-email-address">Email address</Label>
            <Input
              id="connect-email-address"
              type="email"
              value={form.email_address}
              onChange={(e) =>
                setForm((f) => ({ ...f, email_address: e.target.value }))
              }
              placeholder="you@example.com"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="connect-display-name">Display name</Label>
            <Input
              id="connect-display-name"
              value={form.display_name}
              onChange={(e) =>
                setForm((f) => ({ ...f, display_name: e.target.value }))
              }
              placeholder="Support team"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="connect-account-label">Account label</Label>
            <Input
              id="connect-account-label"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="Work Gmail"
            />
          </div>

          {form.account_type === 'GMAIL' && (
            <div className="space-y-2">
              <Label htmlFor="connect-app-password">App password</Label>
              <Input
                id="connect-app-password"
                type="password"
                value={form.app_password}
                onChange={(e) =>
                  setForm((f) => ({ ...f, app_password: e.target.value }))
                }
                placeholder="16-character Google App Password"
              />
              <p className="text-sm text-muted-foreground">
                Google Account → Security → 2-Step Verification → App passwords.
              </p>
            </div>
          )}

          {form.account_type === 'AWS_SES' && (
            <>
              <div className="space-y-2">
                <Label htmlFor="connect-aws-key">AWS Access Key ID</Label>
                <Input
                  id="connect-aws-key"
                  value={form.aws_access_key_id}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      aws_access_key_id: e.target.value,
                    }))
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="connect-aws-secret">
                  AWS Secret Access Key
                </Label>
                <Input
                  id="connect-aws-secret"
                  type="password"
                  value={form.aws_secret_access_key}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      aws_secret_access_key: e.target.value,
                    }))
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="connect-aws-region">Region</Label>
                <Input
                  id="connect-aws-region"
                  value={form.region_name}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, region_name: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="connect-config-set">
                  Configuration set (for opens and bounces)
                </Label>
                <Input
                  id="connect-config-set"
                  value={form.configuration_set}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      configuration_set: e.target.value,
                    }))
                  }
                  placeholder="my-ses-config-set"
                />
                <p className="text-sm text-muted-foreground break-words">
                  Point SNS to{' '}
                  <code className="rounded bg-muted px-1 py-0.5 font-mono text-sm">
                    /api/v1/webhooks/ses/
                  </code>{' '}
                  for bounce, open, click, and received events.
                </p>
              </div>
            </>
          )}

          {(form.account_type === 'SENDGRID' ||
            form.account_type === 'BREVO') && (
            <div className="space-y-2">
              <Label htmlFor="connect-api-key">API key</Label>
              <Input
                id="connect-api-key"
                type="password"
                value={form.api_key}
                onChange={(e) =>
                  setForm((f) => ({ ...f, api_key: e.target.value }))
                }
                placeholder={
                  form.account_type === 'SENDGRID' ? 'SG....' : 'xkeysib-...'
                }
              />
              <p className="text-sm text-muted-foreground break-words">
                {form.account_type === 'SENDGRID'
                  ? 'Event webhook → /api/v1/webhooks/sendgrid/ · Inbound Parse → /api/v1/webhooks/sendgrid/inbound/'
                  : 'Transactional webhook → /api/v1/webhooks/brevo/'}
              </p>
            </div>
          )}

          {form.account_type === 'CUSTOM' && (
            <>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="connect-smtp-server">SMTP server</Label>
                  <Input
                    id="connect-smtp-server"
                    value={form.smtp_server}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, smtp_server: e.target.value }))
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="connect-smtp-port">SMTP port</Label>
                  <Input
                    id="connect-smtp-port"
                    value={form.smtp_port}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, smtp_port: e.target.value }))
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="connect-imap-server">IMAP server</Label>
                  <Input
                    id="connect-imap-server"
                    value={form.imap_server}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, imap_server: e.target.value }))
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="connect-imap-port">IMAP port</Label>
                  <Input
                    id="connect-imap-port"
                    value={form.imap_port}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, imap_port: e.target.value }))
                    }
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="connect-custom-password">Password</Label>
                <Input
                  id="connect-custom-password"
                  type="password"
                  value={form.password}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, password: e.target.value }))
                  }
                />
              </div>
            </>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={onSubmit}>Connect</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
