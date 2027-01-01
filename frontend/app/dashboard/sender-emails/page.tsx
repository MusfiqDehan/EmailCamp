'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { AlertTriangle, AtSign, Inbox, Loader2, Plus, Trash2 } from 'lucide-react';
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { toast } from 'sonner';
import { StatusBadge } from '@/components/ui/status-badge';
import { PageHeader } from '@/components/ui/page-header';
import { LoadingState } from '@/components/ui/loading-state';
import { ErrorState } from '@/components/ui/error-state';
import { EmptyState } from '@/components/ui/empty-state';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { SendingDomain, fetchDomains } from '@/features/domains/api';
import {
  SenderEmail,
  createSenderEmail,
  deleteSenderEmail,
  fetchSenderEmails,
} from '@/features/domains/api';
import { getApiErrorMessage } from '@/config/api-error';

export default function SenderEmailsPage() {
  const [senders, setSenders] = useState<SenderEmail[]>([]);
  const [limits, setLimits] = useState<{ max_sender_emails: number | null; used: number } | null>(null);
  const [verifiedDomains, setVerifiedDomains] = useState<SendingDomain[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [domainId, setDomainId] = useState('');
  const [localPart, setLocalPart] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [senderToDelete, setSenderToDelete] = useState<SenderEmail | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const load = useCallback(async () => {
    setError(null);
    try {
      const [senderData, domainData] = await Promise.all([fetchSenderEmails(), fetchDomains()]);
      setSenders(senderData.sender_emails);
      setLimits(senderData.limits);
      setVerifiedDomains(domainData.domains.filter((d) => d.status === 'VERIFIED'));
    } catch (err: unknown) {
      const message = getApiErrorMessage(err, 'Could not load sender emails. Check your connection and try again.');
      setError(message);
      toast.error('Failed to load sender emails');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreate = async () => {
    if (!domainId || !localPart.trim()) return;
    setSubmitting(true);
    try {
      const created = await createSenderEmail({
        domain_id: domainId,
        local_part: localPart.trim(),
        display_name: displayName.trim(),
      });
      toast.success(
        `${created.email_address} created — ${
          created.receiving_supported
            ? 'replies will appear in Replies.'
            : 'send-only on your own AWS SES account.'
        }`
      );
      setCreateOpen(false);
      setLocalPart('');
      setDisplayName('');
      await load();
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, 'Could not create sender email'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!senderToDelete) return;
    setIsDeleting(true);
    try {
      await deleteSenderEmail(senderToDelete.id);
      toast.success(`${senderToDelete.email_address} deleted`);
      setSenderToDelete(null);
      await load();
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, 'Could not delete sender email'));
    } finally {
      setIsDeleting(false);
    }
  };

  const atLimit = limits?.max_sender_emails != null && limits.used >= limits.max_sender_emails;
  const canCreate = verifiedDomains.length > 0 && !atLimit;
  const selectedDomainName = verifiedDomains.find((d) => d.id === domainId)?.domain || 'domain';

  return (
    <div className="space-y-6">
      <PageHeader
        title="Sender emails"
        description={
          `Create addresses on your verified domains for sending campaigns and receiving replies.${
            limits && limits.max_sender_emails != null ? ` ${limits.used} of ${limits.max_sender_emails} used.` : ''
          }`
        }
        actions={
          <Button onClick={() => setCreateOpen(true)} disabled={!canCreate}>
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>New sender email</span>
          </Button>
        }
      />

      {verifiedDomains.length === 0 && !loading && !error && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-lg border border-warning/30 bg-warning/10 p-4 text-sm text-foreground"
        >
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-warning" aria-hidden="true" />
          <p>
            You need at least one{' '}
            <Link href="/dashboard/domains" className="font-semibold underline underline-offset-4">
              verified sending domain
            </Link>{' '}
            before creating sender emails.
          </p>
        </div>
      )}

      {loading ? (
        <LoadingState label="Loading sender emails…" />
      ) : error ? (
        <ErrorState
          title="We couldn't load sender emails"
          message={error}
          onRetry={load}
        />
      ) : senders.length === 0 ? (
        <EmptyState
          icon={AtSign}
          title="No sender emails yet"
          description="Addresses on platform-managed domains can send campaigns and receive replies."
          action={
            canCreate ? (
              <Button onClick={() => setCreateOpen(true)}>
                <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>New sender email</span>
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="rounded-lg border border-border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Address</TableHead>
                <TableHead>Display name</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Receiving</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {senders.map((sender) => (
                <TableRow key={sender.id}>
                  <TableCell className="min-w-[200px] font-medium text-foreground">
                    <span className="break-all">{sender.email_address}</span>
                  </TableCell>
                  <TableCell className="text-foreground">
                    {sender.display_name || '—'}
                  </TableCell>
                  <TableCell>
                    <StatusBadge
                      domain="sender_email"
                      status={
                        sender.status === 'ACTIVE'
                          ? sender.is_usable
                            ? 'ACTIVE'
                            : 'DOMAIN_UNAVAILABLE'
                          : sender.status
                      }
                    />
                  </TableCell>
                  <TableCell>
                    {sender.receiving_supported ? (
                      <span className="inline-flex items-center gap-1.5 text-sm text-foreground">
                        <Inbox className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                        <span>Replies</span>
                      </span>
                    ) : (
                      <span className="text-sm text-muted-foreground">Send-only</span>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-destructive hover:text-destructive"
                      onClick={() => setSenderToDelete(sender)}
                      aria-label={`Delete ${sender.email_address}`}
                      title={`Delete ${sender.email_address}`}
                    >
                      <Trash2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>Delete</span>
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>New sender email</DialogTitle>
            <DialogDescription>
              Create an address on one of your verified domains.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="sender-domain">Domain</Label>
              <Select value={domainId} onValueChange={setDomainId}>
                <SelectTrigger id="sender-domain">
                  <SelectValue placeholder="Choose a verified domain" />
                </SelectTrigger>
                <SelectContent>
                  {verifiedDomains.map((d) => (
                    <SelectItem key={d.id} value={d.id}>
                      {d.domain}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="localPart">Address</Label>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <Input
                  id="localPart"
                  placeholder="support"
                  value={localPart}
                  onChange={(e) => setLocalPart(e.target.value)}
                  className="min-w-0 flex-1"
                />
                <span className="text-sm text-muted-foreground break-all sm:shrink-0">
                  @{selectedDomainName}
                </span>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="displayName">Display name (optional)</Label>
              <Input
                id="displayName"
                placeholder="Acme Support"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreate} disabled={submitting || !domainId || !localPart.trim()}>
              {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              <span>Create sender email</span>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(senderToDelete)}
        onOpenChange={(open) => {
          if (!open) setSenderToDelete(null);
        }}
        title={`Delete ${senderToDelete?.email_address ?? 'sender email'}?`}
        description="Deleting this address removes it permanently. Any campaigns set to send from this address will fail validation until you pick another sender."
        confirmLabel="Delete sender email"
        variant="destructive"
        busy={isDeleting}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
}
