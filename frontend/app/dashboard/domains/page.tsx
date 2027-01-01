'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  Globe,
  Plus,
  Trash2,
  RefreshCw,
  Copy,
  AlertTriangle,
  Loader2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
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
import {
  DnsRecord,
  DomainLimits,
  SendingDomain,
  deleteDomain,
  fetchDomains,
  registerDomain,
  verifyDomainNow,
} from '@/features/domains/api';
import { getApiErrorMessage } from '@/config/api-error';

function DnsRecordsList({ records }: { records: DnsRecord[] }) {
  const copy = (value: string, label = 'Record') => {
    navigator.clipboard.writeText(value);
    toast.success(`${label} copied to clipboard`);
  };

  if (records.length === 0) {
    return (
      <p className="py-4 text-sm text-muted-foreground">
        No DNS records are required for this domain yet.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      {records.map((record, i) => (
        <div
          key={`${record.type}-${record.name}-${i}`}
          className="min-w-0 space-y-3 rounded-lg border border-border bg-card p-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2 min-w-0">
              <Badge variant="secondary" className="font-mono">
                {record.type}
              </Badge>
              {record.purpose && (
                <span className="text-sm text-muted-foreground break-words">
                  {record.purpose}
                </span>
              )}
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => copy(`${record.name} ${record.type} ${record.value}`, 'DNS record')}
              aria-label={`Copy full ${record.type} DNS record`}
              title="Copy full DNS record"
            >
              <Copy className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Copy all</span>
            </Button>
          </div>

          <div className="space-y-2">
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-semibold text-muted-foreground">
                  Name / Host
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => copy(record.name, 'Host name')}
                  aria-label={`Copy host name for ${record.type} record`}
                  title="Copy host name"
                >
                  <Copy className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Copy name</span>
                </Button>
              </div>
              <code className="block w-full overflow-x-auto break-all rounded-md border border-border bg-muted px-3 py-2 font-mono text-sm text-foreground">
                {record.name}
              </code>
            </div>

            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-semibold text-muted-foreground">
                  Value
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => copy(record.value, 'Record value')}
                  aria-label={`Copy value for ${record.type} record`}
                  title="Copy record value"
                >
                  <Copy className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Copy value</span>
                </Button>
              </div>
              <code className="block w-full overflow-x-auto break-all rounded-md border border-border bg-muted px-3 py-2 font-mono text-sm text-foreground">
                {record.value}
              </code>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function DomainsPage() {
  const [domains, setDomains] = useState<SendingDomain[]>([]);
  const [limits, setLimits] = useState<DomainLimits | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [newDomain, setNewDomain] = useState('');
  const [ownershipMode, setOwnershipMode] = useState<'PLATFORM' | 'ORG'>('PLATFORM');
  const [providerId, setProviderId] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [dnsDomain, setDnsDomain] = useState<SendingDomain | null>(null);
  const [verifyingId, setVerifyingId] = useState<string | null>(null);
  const [domainToDelete, setDomainToDelete] = useState<SendingDomain | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const load = useCallback(async () => {
    setError(null);
    try {
      const data = await fetchDomains();
      setDomains(data.domains);
      setLimits(data.limits);
    } catch (err: unknown) {
      const message = getApiErrorMessage(err, 'Could not load your sending domains. Check your connection and try again.');
      setError(message);
      toast.error('Failed to load domains');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleAdd = async () => {
    if (!newDomain.trim()) return;
    setSubmitting(true);
    try {
      const created = await registerDomain({
        domain: newDomain.trim(),
        ownership_mode: ownershipMode,
        provider_id: ownershipMode === 'ORG' ? providerId || null : null,
      });
      toast.success('Domain registered — add the DNS records to verify it.');
      setAddOpen(false);
      setNewDomain('');
      setDnsDomain(created);
      await load();
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, 'Could not register domain'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerify = async (domain: SendingDomain) => {
    setVerifyingId(domain.id);
    try {
      const result = await verifyDomainNow(domain.id);
      if (result.verified) {
        toast.success(`${domain.domain} is verified.`);
      } else {
        toast.info('Not verified yet — DNS propagation can take up to 48 hours.');
      }
      await load();
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, 'Verification check failed. Try again in a minute.'));
    } finally {
      setVerifyingId(null);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!domainToDelete) return;
    setIsDeleting(true);
    try {
      await deleteDomain(domainToDelete.id);
      toast.success(`${domainToDelete.domain} deleted`);
      setDomainToDelete(null);
      await load();
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, 'Could not delete domain'));
    } finally {
      setIsDeleting(false);
    }
  };

  const atLimit =
    limits?.max_domains != null && limits.used >= limits.max_domains;
  const canAddDomain = Boolean(
    limits?.feature_enabled && limits?.custom_domain_allowed && !atLimit
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Sending domains"
        description={
          `Register domains you control to send campaigns and receive replies.${
            limits && limits.max_domains != null ? ` ${limits.used} of ${limits.max_domains} used.` : ''
          }`
        }
        actions={
          <Button onClick={() => setAddOpen(true)} disabled={!canAddDomain}>
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Add domain</span>
          </Button>
        }
      />

      {limits && !limits.feature_enabled && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-lg border border-warning/30 bg-warning/10 p-4 text-sm text-foreground"
        >
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-warning" aria-hidden="true" />
          <p>
            Custom sending domains are currently disabled for your organization. Contact support for help.
          </p>
        </div>
      )}

      {limits && limits.feature_enabled && !limits.custom_domain_allowed && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-lg border border-warning/30 bg-warning/10 p-4 text-sm text-foreground"
        >
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-warning" aria-hidden="true" />
          <p>
            Your current plan does not include custom sending domains. Upgrade your plan to unlock this feature.
          </p>
        </div>
      )}

      {loading ? (
        <LoadingState label="Loading sending domains…" />
      ) : error ? (
        <ErrorState
          title="We couldn't load sending domains"
          message={error}
          onRetry={load}
        />
      ) : domains.length === 0 ? (
        <EmptyState
          icon={Globe}
          title="No sending domains yet"
          description="Add a domain you own so you can verify it and send email campaigns from your own addresses."
          action={
            canAddDomain ? (
              <Button onClick={() => setAddOpen(true)}>
                <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Add domain</span>
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="rounded-lg border border-border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Domain</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Mode</TableHead>
                <TableHead>Sender emails</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {domains.map((domain) => (
                <TableRow key={domain.id}>
                  <TableCell className="min-w-[180px] font-medium text-foreground">
                    <span className="break-all">{domain.domain}</span>
                    {domain.verification_error && (
                      <p className="mt-1 text-sm text-destructive break-words">
                        {domain.verification_error}
                      </p>
                    )}
                    {domain.status === 'SUSPENDED' && domain.suspension_reason && (
                      <p className="mt-1 text-sm text-destructive break-words">
                        {domain.suspension_reason}
                      </p>
                    )}
                  </TableCell>
                  <TableCell>
                    <StatusBadge domain="sending_domain" status={domain.status} />
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {domain.ownership_mode === 'PLATFORM' ? 'Platform-managed' : 'Own AWS account'}
                  </TableCell>
                  <TableCell className="tabular-nums text-foreground">
                    {domain.sender_email_count}
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap items-center justify-end gap-2">
                      <Button variant="outline" size="sm" onClick={() => setDnsDomain(domain)}>
                        DNS records
                      </Button>
                      {domain.status !== 'VERIFIED' && domain.status !== 'SUSPENDED' && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleVerify(domain)}
                          disabled={verifyingId === domain.id}
                        >
                          {verifyingId === domain.id ? (
                            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                          ) : (
                            <RefreshCw className="h-4 w-4" aria-hidden="true" />
                          )}
                          <span>Verify</span>
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-destructive hover:text-destructive"
                        onClick={() => setDomainToDelete(domain)}
                        aria-label={`Delete ${domain.domain}`}
                        title={`Delete ${domain.domain}`}
                      >
                        <Trash2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>Delete</span>
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {/* Add domain dialog */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add a sending domain</DialogTitle>
            <DialogDescription>
              After registering, you&apos;ll get DNS records to add at your domain provider.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="domain">Domain</Label>
              <Input
                id="domain"
                placeholder="mail.yourcompany.com or yourcompany.com"
                value={newDomain}
                onChange={(e) => setNewDomain(e.target.value)}
              />
            </div>
            {limits?.org_owned_ses_allowed && (
              <fieldset className="space-y-3">
                <legend className="text-sm font-semibold text-foreground">
                  Where should the domain be verified?
                </legend>
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant={ownershipMode === 'PLATFORM' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setOwnershipMode('PLATFORM')}
                  >
                    Platform (recommended)
                  </Button>
                  <Button
                    type="button"
                    variant={ownershipMode === 'ORG' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setOwnershipMode('ORG')}
                  >
                    My own AWS SES account
                  </Button>
                </div>
                {ownershipMode === 'ORG' && (
                  <div className="space-y-2">
                    <Label htmlFor="provider">AWS SES provider ID</Label>
                    <Input
                      id="provider"
                      placeholder="UUID of your connected AWS SES provider"
                      value={providerId}
                      onChange={(e) => setProviderId(e.target.value)}
                    />
                    <p className="text-sm text-muted-foreground">
                      Receiving replies is only supported for platform-managed domains.
                    </p>
                  </div>
                )}
              </fieldset>
            )}
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setAddOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleAdd} disabled={submitting || !newDomain.trim()}>
              {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              <span>Register domain</span>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* DNS records dialog */}
      <Dialog open={!!dnsDomain} onOpenChange={(open) => !open && setDnsDomain(null)}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle className="break-all">
              DNS records for {dnsDomain?.domain}
            </DialogTitle>
            <DialogDescription>
              Add these records at your DNS provider. Verification usually completes within minutes
              after propagation, and we check again automatically every 10 minutes.
            </DialogDescription>
          </DialogHeader>
          <div className="max-h-[55vh] overflow-y-auto pr-1">
            {dnsDomain && <DnsRecordsList records={dnsDomain.dns_records} />}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDnsDomain(null)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(domainToDelete)}
        onOpenChange={(open) => {
          if (!open) setDomainToDelete(null);
        }}
        title={`Delete ${domainToDelete?.domain ?? 'domain'}?`}
        description="Deleting this domain removes it from your workspace and immediately disables every sender email address linked to it. Active campaigns using those addresses will fail to send."
        confirmLabel="Delete domain"
        variant="destructive"
        busy={isDeleting}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
}
