'use client';

import { useCallback, useEffect, useState } from 'react';
import { Globe, Loader2, PauseCircle, PlayCircle } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { StatusBadge } from '@/components/ui/status-badge';
import { PageHeader } from '@/components/ui/page-header';
import { LoadingState } from '@/components/ui/loading-state';
import { ErrorState } from '@/components/ui/error-state';
import { EmptyState } from '@/components/ui/empty-state';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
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
import type { SendingDomain } from '@/features/domains/api';
import { fetchAllDomains, reactivateDomain, suspendDomain } from '@/features/admin/api';
import { getApiErrorMessage } from '@/config/api-error';

const STATUS_OPTIONS = [
  { value: 'ALL', label: 'All statuses' },
  { value: 'PENDING_DNS', label: 'Pending DNS' },
  { value: 'PENDING_VERIFICATION', label: 'Verifying' },
  { value: 'VERIFIED', label: 'Verified' },
  { value: 'FAILED', label: 'Failed' },
  { value: 'SUSPENDED', label: 'Suspended' },
];

interface AdminDomain extends SendingDomain {
  organization_name?: string;
}

function formatOwnershipMode(mode?: string | null): string {
  if (!mode) return '—';
  const normalized = mode.toUpperCase();
  if (normalized === 'PLATFORM_MANAGED') return 'Platform managed';
  if (normalized === 'ORG_OWNED') return 'Organization owned';
  const cleaned = mode.toLowerCase().replaceAll('_', ' ');
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}

export default function AdminDomainsPage() {
  const [domains, setDomains] = useState<AdminDomain[]>([]);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [domainToSuspend, setDomainToSuspend] = useState<AdminDomain | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const filters = statusFilter !== 'ALL' ? { status: statusFilter } : undefined;
      setDomains(await fetchAllDomains(filters));
    } catch (err) {
      console.error(err);
      setError(
        getApiErrorMessage(err, 'Unable to load sending domains. Try again in a moment.')
      );
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSuspendConfirm = async (reason?: string) => {
    if (!domainToSuspend) return;
    setBusyId(domainToSuspend.id);
    try {
      await suspendDomain(domainToSuspend.id, reason ?? '');
      toast.success(`${domainToSuspend.domain} suspended`);
      setDomainToSuspend(null);
      await load();
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, 'Failed to suspend domain'));
    } finally {
      setBusyId(null);
    }
  };

  const handleReactivate = async (domain: AdminDomain) => {
    setBusyId(domain.id);
    try {
      await reactivateDomain(domain.id);
      toast.success(`${domain.domain} reactivated`);
      await load();
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, 'Failed to reactivate domain'));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="All domains"
        description="View every sending domain across organizations. Suspending a domain stops sending right away while preserving its previous verification state."
        actions={
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <Label htmlFor="domain-status-filter" className="text-sm font-medium text-muted-foreground">
              Status
            </Label>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger id="domain-status-filter" className="w-full sm:w-[220px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {STATUS_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        }
      />

      {!loading && !error && (
        <p className="text-sm text-muted-foreground tabular-nums">
          {domains.length} {domains.length === 1 ? 'domain' : 'domains'} — suspending a domain stops sending across campaigns and replies.
        </p>
      )}

      {loading ? (
        <LoadingState label="Loading domains…" />
      ) : error ? (
        <ErrorState
          title="Could not load domains"
          message={error}
          onRetry={load}
        />
      ) : domains.length === 0 ? (
        <EmptyState
          icon={Globe}
          title="No domains found"
          description={
            statusFilter === 'ALL'
              ? 'Sending domains registered by organizations will appear here.'
              : 'No sending domains match the selected status filter.'
          }
        />
      ) : (
        <div className="overflow-x-auto rounded-lg border border-border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Domain</TableHead>
                <TableHead>Organization</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Mode</TableHead>
                <TableHead>Sender emails</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {domains.map((domain) => (
                <TableRow key={domain.id}>
                  <TableCell className="font-mono text-sm font-medium break-all">
                    {domain.domain}
                  </TableCell>
                  <TableCell className="break-words">
                    {domain.organization_name || '—'}
                  </TableCell>
                  <TableCell>
                    <StatusBadge domain="sending_domain" status={domain.status} />
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {formatOwnershipMode(domain.ownership_mode)}
                  </TableCell>
                  <TableCell className="tabular-nums">
                    {domain.sender_email_count.toLocaleString()}
                  </TableCell>
                  <TableCell>
                    {domain.status === 'SUSPENDED' ? (
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={busyId === domain.id}
                        onClick={() => handleReactivate(domain)}
                        className="text-success hover:text-success"
                      >
                        {busyId === domain.id ? (
                          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        ) : (
                          <PlayCircle className="h-4 w-4" aria-hidden="true" />
                        )}
                        <span>Reactivate</span>
                      </Button>
                    ) : (
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={busyId === domain.id}
                        onClick={() => setDomainToSuspend(domain)}
                        className="text-destructive hover:text-destructive"
                      >
                        <PauseCircle className="h-4 w-4" aria-hidden="true" />
                        <span>Suspend</span>
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(domainToSuspend)}
        onOpenChange={(open) => {
          if (!open) setDomainToSuspend(null);
        }}
        title={`Suspend ${domainToSuspend?.domain ?? 'domain'}`}
        description="Suspending this domain immediately stops campaigns and replies from sending through it. Its previous verification status is kept if you reactivate it later."
        confirmLabel="Suspend domain"
        variant="destructive"
        requireReason
        reasonLabel="Suspension reason (optional)"
        reasonPlaceholder="e.g., High bounce rate or policy violation"
        busy={Boolean(domainToSuspend && busyId === domainToSuspend.id)}
        onConfirm={handleSuspendConfirm}
      />
    </div>
  );
}
