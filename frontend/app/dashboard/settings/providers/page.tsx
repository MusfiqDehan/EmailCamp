'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import api from '@/config/axios';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Plus, Trash2, RefreshCw, Edit2, Eye, Server, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/ui/page-header';
import { StatusBadge } from '@/components/ui/status-badge';
import { EmptyState } from '@/components/ui/empty-state';
import { LoadingState } from '@/components/ui/loading-state';
import { ErrorState } from '@/components/ui/error-state';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { getApiErrorMessage } from '@/config/api-error';

interface Provider {
  id: string;
  name: string;
  provider_type: string;
  is_default: boolean;
  health_status: string;
  health_details: string;
  emails_sent_today: number;
  is_active: boolean;
  priority: number;
  max_emails_per_day: number;
  created_at: string;
}

const PROVIDER_TYPE_LABELS: Record<string, string> = {
  SMTP: 'SMTP',
  AWS_SES: 'Amazon SES',
  SENDGRID: 'SendGrid',
  BREVO: 'Brevo',
};

export default function ProvidersPage() {
  const [providers, setProviders] = useState<Provider[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [providerToDelete, setProviderToDelete] = useState<Provider | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [checkingId, setCheckingId] = useState<string | null>(null);
  const [selectedProvider, setSelectedProvider] = useState<Provider | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);

  const fetchProviders = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await api.get('/campaigns/org/providers/');
      setProviders(response.data.data || []);
    } catch (err) {
      const message = getApiErrorMessage(err, 'Could not load your email providers. Check your connection and try again.');
      setError(message);
      toast.error('Failed to fetch providers');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProviders();
  }, [fetchProviders]);

  const handleDeleteConfirm = async () => {
    if (!providerToDelete) return;
    setIsDeleting(true);
    try {
      await api.delete(`/campaigns/org/providers/${providerToDelete.id}/`);
      toast.success('Provider deleted');
      setProviderToDelete(null);
      fetchProviders();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to delete provider'));
    } finally {
      setIsDeleting(false);
    }
  };

  const handleHealthCheck = async (id: string) => {
    setCheckingId(id);
    try {
      await api.post(`/campaigns/org/providers/${id}/health-check/`);
      toast.success('Health check started');
      await fetchProviders();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Health check failed'));
    } finally {
      setCheckingId(null);
    }
  };

  const handleViewDetails = (provider: Provider) => {
    setSelectedProvider(provider);
    setDetailsOpen(true);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Email providers"
        description="Manage the services that deliver your email campaigns."
        actions={
          <Button asChild>
            <Link href="/dashboard/settings/providers/new">
              <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Add provider</span>
            </Link>
          </Button>
        }
      />

      {isLoading ? (
        <LoadingState label="Loading email providers…" />
      ) : error ? (
        <ErrorState
          title="We couldn't load email providers"
          message={error}
          onRetry={fetchProviders}
        />
      ) : providers.length === 0 ? (
        <EmptyState
          icon={Server}
          title="No email providers configured"
          description="Add an SMTP relay, Amazon SES, SendGrid, or Brevo integration to start sending campaigns."
          action={
            <Button asChild>
              <Link href="/dashboard/settings/providers/new">
                <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Add provider</span>
              </Link>
            </Button>
          }
        />
      ) : (
        <div className="rounded-lg border border-border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Provider</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Health</TableHead>
                <TableHead>Sent today</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {providers.map((provider) => (
                <TableRow key={provider.id}>
                  <TableCell className="min-w-[180px]">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-foreground break-words">
                        {provider.name}
                      </span>
                      {provider.is_default && (
                        <Badge variant="default">Default</Badge>
                      )}
                      {!provider.is_active && (
                        <Badge variant="secondary">Inactive</Badge>
                      )}
                    </div>
                    {provider.health_details && (
                      <p className="mt-1 line-clamp-2 text-sm text-muted-foreground break-words">
                        {provider.health_details}
                      </p>
                    )}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {PROVIDER_TYPE_LABELS[provider.provider_type] ?? provider.provider_type}
                  </TableCell>
                  <TableCell>
                    <StatusBadge domain="provider_health" status={provider.health_status} />
                  </TableCell>
                  <TableCell className="tabular-nums text-foreground">
                    {provider.emails_sent_today.toLocaleString()}
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap items-center justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleViewDetails(provider)}
                        aria-label={`View details for ${provider.name}`}
                        title="View details"
                      >
                        <Eye className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>Details</span>
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        asChild
                        aria-label={`Edit ${provider.name}`}
                        title="Edit provider"
                      >
                        <Link href={`/dashboard/settings/providers/${provider.id}/edit`}>
                          <Edit2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                          <span>Edit</span>
                        </Link>
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleHealthCheck(provider.id)}
                        disabled={checkingId === provider.id}
                        aria-label={`Check health for ${provider.name}`}
                        title="Check provider health"
                      >
                        {checkingId === provider.id ? (
                          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        ) : (
                          <RefreshCw className="h-4 w-4 shrink-0" aria-hidden="true" />
                        )}
                        <span>Check</span>
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-destructive hover:text-destructive"
                        onClick={() => setProviderToDelete(provider)}
                        aria-label={`Delete ${provider.name}`}
                        title="Delete provider"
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

      {/* Details Dialog */}
      <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Provider details</DialogTitle>
            <DialogDescription>
              Configuration and health status for {selectedProvider?.name}.
            </DialogDescription>
          </DialogHeader>
          {selectedProvider && (
            <div className="space-y-4 py-2">
              <div className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
                <div className="min-w-0 space-y-1">
                  <p className="text-muted-foreground">Type</p>
                  <p className="font-medium text-foreground">
                    {PROVIDER_TYPE_LABELS[selectedProvider.provider_type] ?? selectedProvider.provider_type}
                  </p>
                </div>
                <div className="min-w-0 space-y-1">
                  <p className="text-muted-foreground">Status</p>
                  <div>
                    <StatusBadge domain="provider_health" status={selectedProvider.health_status} />
                  </div>
                </div>
                <div className="min-w-0 space-y-1">
                  <p className="text-muted-foreground">Priority</p>
                  <p className="font-medium tabular-nums text-foreground">{selectedProvider.priority}</p>
                </div>
                <div className="min-w-0 space-y-1">
                  <p className="text-muted-foreground">Daily limit</p>
                  <p className="font-medium tabular-nums text-foreground">
                    {selectedProvider.max_emails_per_day.toLocaleString()}
                  </p>
                </div>
                <div className="min-w-0 space-y-1">
                  <p className="text-muted-foreground">Active</p>
                  <p className="font-medium text-foreground">
                    {selectedProvider.is_active ? 'Yes' : 'No'}
                  </p>
                </div>
                <div className="min-w-0 space-y-1">
                  <p className="text-muted-foreground">Created</p>
                  <p className="font-medium tabular-nums text-foreground">
                    {new Date(selectedProvider.created_at).toLocaleDateString()}
                  </p>
                </div>
              </div>
              {selectedProvider.health_details && (
                <div className="space-y-2">
                  <p className="text-sm font-semibold text-muted-foreground">Health details</p>
                  <pre className="overflow-x-auto whitespace-pre-wrap break-words rounded-md border border-border bg-muted p-3 font-mono text-sm text-foreground">
                    {selectedProvider.health_details}
                  </pre>
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDetailsOpen(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(providerToDelete)}
        onOpenChange={(open) => {
          if (!open) setProviderToDelete(null);
        }}
        title={`Delete ${providerToDelete?.name ?? 'provider'}?`}
        description="This permanently removes the provider configuration. Any campaigns assigned to this provider will stop sending until you select another provider."
        confirmLabel="Delete provider"
        variant="destructive"
        busy={isDeleting}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
}
