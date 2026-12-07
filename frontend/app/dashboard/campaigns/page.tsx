'use client';

import { Campaign } from '@/services/campaigns';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import api from '@/config/axios';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/ui/status-badge';
import { PageHeader } from '@/components/ui/page-header';
import { LoadingState } from '@/components/ui/loading-state';
import { ErrorState } from '@/components/ui/error-state';
import { EmptyState } from '@/components/ui/empty-state';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { CAMPAIGN_STATES } from '@/config/state-machines';
import { Plus, Send, Search, Filter, Eye, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Input } from '@/components/ui/input';
import { useTrackCampaignUpdates } from '@/hooks/useTrackCampaignUpdates';

const STATUS_FILTER_OPTIONS = ['ALL', ...Object.keys(CAMPAIGN_STATES)] as const;

export default function CampaignsPage() {
  const [initialCampaigns, setInitialCampaigns] = useState<Campaign[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [showFilters, setShowFilters] = useState(false);
  const [campaignToDelete, setCampaignToDelete] = useState<Campaign | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Use real-time campaign tracking
  const { campaigns, setCampaigns } = useTrackCampaignUpdates(initialCampaigns, (campaign) => {
    toast.info(`Campaign "${campaign.name}" status: ${campaign.status}`);
  });

  const fetchCampaigns = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await api.get('/campaigns/');
      const data = Array.isArray(response.data) ? response.data : response.data.data || [];
      setInitialCampaigns(data);
    } catch (err) {
      console.error(err);
      setError('Could not load your campaigns. Check your connection and try again.');
      toast.error('Failed to fetch campaigns');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCampaigns();
  }, [fetchCampaigns]);

  const handleDeleteConfirm = async () => {
    if (!campaignToDelete) return;
    setIsDeleting(true);
    try {
      await api.delete(`/campaigns/${campaignToDelete.id}/`);
      toast.success(`Campaign "${campaignToDelete.name}" deleted`);
      setCampaigns((prev) => prev.filter((c) => c.id !== campaignToDelete.id));
      setInitialCampaigns((prev) => prev.filter((c) => c.id !== campaignToDelete.id));
      setCampaignToDelete(null);
    } catch (err) {
      console.error(err);
      toast.error('Failed to delete campaign');
    } finally {
      setIsDeleting(false);
    }
  };

  const filteredCampaigns = campaigns.filter((campaign) => {
    const matchesSearch =
      campaign.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (campaign.subject || '').toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || campaign.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6 sm:space-y-8">
      <PageHeader
        title="Campaigns"
        description="Manage, schedule, pause, and track your email campaigns"
        actions={
          <Button asChild className="w-full sm:w-auto">
            <Link href="/dashboard/campaigns/new">
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>New campaign</span>
            </Link>
          </Button>
        }
      />

      {/* Search and Filters */}
      <div className="space-y-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1 max-w-md">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              aria-label="Search campaigns"
              placeholder="Search campaigns by name or subject..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Button
            variant={showFilters || statusFilter !== 'ALL' ? 'secondary' : 'outline'}
            onClick={() => setShowFilters((v) => !v)}
            className="w-full sm:w-auto"
          >
            <Filter className="h-4 w-4" aria-hidden="true" />
            <span>
              Status
              {statusFilter !== 'ALL'
                ? `: ${CAMPAIGN_STATES[statusFilter]?.label || statusFilter}`
                : ''}
            </span>
          </Button>
        </div>

        {(showFilters || statusFilter !== 'ALL') && (
          <div className="flex flex-wrap gap-2">
            {STATUS_FILTER_OPTIONS.map((statusOption) => (
              <Button
                key={statusOption}
                variant={statusFilter === statusOption ? 'default' : 'outline'}
                size="sm"
                onClick={() => setStatusFilter(statusOption)}
              >
                {statusOption === 'ALL'
                  ? 'All'
                  : CAMPAIGN_STATES[statusOption]?.label || statusOption}
              </Button>
            ))}
          </div>
        )}
      </div>

      {/* Campaigns List */}
      {isLoading ? (
        <LoadingState label="Loading campaigns…" />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchCampaigns} />
      ) : filteredCampaigns.length === 0 ? (
        <EmptyState
          icon={Send}
          title="No campaigns found"
          description={
            searchQuery || statusFilter !== 'ALL'
              ? 'No campaigns match your current search or status filter.'
              : 'Get started by creating your first email campaign.'
          }
          action={
            searchQuery || statusFilter !== 'ALL' ? (
              <Button
                variant="outline"
                onClick={() => {
                  setSearchQuery('');
                  setStatusFilter('ALL');
                }}
              >
                Clear filters
              </Button>
            ) : (
              <Button asChild>
                <Link href="/dashboard/campaigns/new">
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Create campaign</span>
                </Link>
              </Button>
            )
          }
        />
      ) : (
        <div className="rounded-lg border border-border bg-card">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>Campaign</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="hidden text-right sm:table-cell">Recipients</TableHead>
                <TableHead className="hidden md:table-cell">Created</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredCampaigns.map((campaign) => {
                const recipients =
                  campaign.stats_total_recipients ?? campaign.total_recipients ?? 0;
                const createdDate = new Date(campaign.created_at).toLocaleDateString();

                return (
                  <TableRow key={campaign.id}>
                    <TableCell className="max-w-sm">
                      <div className="min-w-0 space-y-1">
                        <Link
                          href={`/dashboard/campaigns/${campaign.id}`}
                          className="block break-words font-semibold text-foreground transition-colors hover:text-primary"
                        >
                          {campaign.name}
                        </Link>
                        {campaign.subject && (
                          <p className="truncate text-sm text-muted-foreground">
                            {campaign.subject}
                          </p>
                        )}
                        <p className="text-sm text-muted-foreground tabular-nums sm:hidden">
                          {recipients.toLocaleString()} recipients · {createdDate}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      <StatusBadge domain="campaign" status={campaign.status} />
                    </TableCell>
                    <TableCell className="hidden whitespace-nowrap text-right tabular-nums sm:table-cell">
                      {recipients.toLocaleString()}
                    </TableCell>
                    <TableCell className="hidden whitespace-nowrap text-sm text-muted-foreground tabular-nums md:table-cell">
                      {createdDate}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-right">
                      <div className="inline-flex items-center justify-end gap-2">
                        <Button variant="outline" size="sm" asChild>
                          <Link href={`/dashboard/campaigns/${campaign.id}`}>
                            <Eye className="h-4 w-4" aria-hidden="true" />
                            <span>View</span>
                          </Link>
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setCampaignToDelete(campaign)}
                          className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                          <span>Delete</span>
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(campaignToDelete)}
        onOpenChange={(open) => {
          if (!open) setCampaignToDelete(null);
        }}
        title="Delete campaign"
        description={
          campaignToDelete
            ? `Delete "${campaignToDelete.name}"? This removes the campaign from your campaigns list.`
            : ''
        }
        confirmLabel="Delete campaign"
        variant="destructive"
        busy={isDeleting}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
}
