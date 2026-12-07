'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  Loader2,
  Mail,
  Power,
  PowerOff,
  Search,
  Users,
} from 'lucide-react';
import { toast } from 'sonner';
import api from '@/config/axios';
import { getApiErrorMessage } from '@/config/api-error';
import { formatDate } from '@/config/template-utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { PageHeader } from '@/components/ui/page-header';
import { LoadingState } from '@/components/ui/loading-state';
import { ErrorState } from '@/components/ui/error-state';
import { EmptyState } from '@/components/ui/empty-state';
import { StatusBadge } from '@/components/ui/status-badge';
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

interface Organization {
  id: string;
  name: string;
  owner: {
    name: string;
    email: string;
  };
  member_count: number;
  template_count: number;
  campaign_count: number;
  created_at: string;
  is_active: boolean;
  deactivation_reason?: string;
  deactivated_at?: string;
}

export default function OrganizationsPage() {
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isDeactivateDialogOpen, setIsDeactivateDialogOpen] = useState(false);
  const [selectedOrg, setSelectedOrg] = useState<Organization | null>(null);
  const [deactivationReason, setDeactivationReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [busyOrgId, setBusyOrgId] = useState<string | null>(null);

  const fetchOrganizations = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await api.get('/campaigns/admin/organizations/');
      setOrganizations(response.data.data || []);
    } catch (err) {
      console.error(err);
      const message = getApiErrorMessage(
        err,
        'Unable to load organizations. Try again in a moment.'
      );
      setError(message);
      setOrganizations([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrganizations();
  }, [fetchOrganizations]);

  const handleActivate = async (org: Organization) => {
    setIsSubmitting(true);
    setBusyOrgId(org.id);
    try {
      await api.post(`/campaigns/admin/organizations/${org.id}/activate/`);
      toast.success(`${org.name} has been activated`);
      fetchOrganizations();
    } catch (err) {
      console.error(err);
      toast.error(getApiErrorMessage(err, 'Failed to activate organization'));
    } finally {
      setIsSubmitting(false);
      setBusyOrgId(null);
    }
  };

  const openDeactivateDialog = (org: Organization) => {
    setSelectedOrg(org);
    setDeactivationReason('');
    setIsDeactivateDialogOpen(true);
  };

  const handleDeactivate = async () => {
    if (!selectedOrg) return;

    setIsSubmitting(true);
    setBusyOrgId(selectedOrg.id);
    try {
      await api.post(`/campaigns/admin/organizations/${selectedOrg.id}/deactivate/`, {
        reason: deactivationReason || 'Deactivated by platform admin',
      });
      toast.success(`${selectedOrg.name} has been deactivated`);
      setIsDeactivateDialogOpen(false);
      setSelectedOrg(null);
      setDeactivationReason('');
      fetchOrganizations();
    } catch (err) {
      console.error(err);
      toast.error(getApiErrorMessage(err, 'Failed to deactivate organization'));
    } finally {
      setIsSubmitting(false);
      setBusyOrgId(null);
    }
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredOrganizations = organizations.filter(
    (org) =>
      !normalizedQuery ||
      org.name.toLowerCase().includes(normalizedQuery) ||
      org.owner.name.toLowerCase().includes(normalizedQuery) ||
      org.owner.email.toLowerCase().includes(normalizedQuery)
  );

  const activeCount = organizations.filter((o) => o.is_active).length;
  const totalMembers = organizations.reduce((sum, o) => sum + o.member_count, 0);
  const totalCampaigns = organizations.reduce((sum, o) => sum + o.campaign_count, 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Organizations"
        description="Monitor organizations on the platform and manage account access."
      />

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-semibold text-muted-foreground">
              Total organizations
            </CardTitle>
            <Building2 className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold tabular-nums text-foreground">
              {organizations.length.toLocaleString()}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-semibold text-muted-foreground">
              Active organizations
            </CardTitle>
            <CheckCircle2 className="h-5 w-5 text-success" aria-hidden="true" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold tabular-nums text-foreground">
              {activeCount.toLocaleString()}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-semibold text-muted-foreground">
              Total members
            </CardTitle>
            <Users className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold tabular-nums text-foreground">
              {totalMembers.toLocaleString()}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-semibold text-muted-foreground">
              Total campaigns
            </CardTitle>
            <Mail className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold tabular-nums text-foreground">
              {totalCampaigns.toLocaleString()}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full max-w-md">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            id="organizations-search"
            type="search"
            aria-label="Search organizations by name or owner"
            placeholder="Search by organization or owner…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        {!isLoading && !error && (
          <p className="text-sm text-muted-foreground tabular-nums">
            Showing {filteredOrganizations.length} of {organizations.length}{' '}
            {organizations.length === 1 ? 'organization' : 'organizations'}
          </p>
        )}
      </div>

      {/* Organizations Table */}
      {isLoading ? (
        <LoadingState label="Loading organizations…" />
      ) : error ? (
        <ErrorState
          title="Could not load organizations"
          message={error}
          onRetry={fetchOrganizations}
        />
      ) : filteredOrganizations.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="No organizations found"
          description={
            searchQuery
              ? 'No organizations match your search. Try a different name or email address.'
              : 'Organizations will appear here once accounts are created.'
          }
        />
      ) : (
        <div className="overflow-x-auto rounded-lg border border-border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Organization</TableHead>
                <TableHead>Owner</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Members</TableHead>
                <TableHead>Campaigns</TableHead>
                <TableHead>Templates</TableHead>
                <TableHead>Created</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredOrganizations.map((org) => {
                const isRowBusy = isSubmitting && busyOrgId === org.id;
                return (
                  <TableRow key={org.id}>
                    <TableCell className="min-w-[180px]">
                      <div className="font-semibold text-foreground break-words">
                        {org.name}
                      </div>
                      {!org.is_active && org.deactivation_reason && (
                        <p className="mt-1 text-sm text-destructive break-words">
                          Reason: {org.deactivation_reason}
                        </p>
                      )}
                    </TableCell>
                    <TableCell className="min-w-[180px]">
                      <div className="font-medium text-foreground break-words">
                        {org.owner.name}
                      </div>
                      <div className="text-sm text-muted-foreground break-all">
                        {org.owner.email}
                      </div>
                    </TableCell>
                    <TableCell>
                      <StatusBadge
                        domain="organization"
                        status={org.is_active ? 'ACTIVE' : 'DEACTIVATED'}
                      />
                    </TableCell>
                    <TableCell className="tabular-nums">
                      {org.member_count.toLocaleString()}
                    </TableCell>
                    <TableCell className="tabular-nums">
                      {org.campaign_count.toLocaleString()}
                    </TableCell>
                    <TableCell className="tabular-nums">
                      {org.template_count.toLocaleString()}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
                      {formatDate(org.created_at)}
                    </TableCell>
                    <TableCell>
                      {org.is_active ? (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openDeactivateDialog(org)}
                          disabled={isSubmitting}
                          className="text-destructive hover:text-destructive"
                        >
                          <PowerOff className="h-4 w-4" aria-hidden="true" />
                          <span>Deactivate</span>
                        </Button>
                      ) : (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleActivate(org)}
                          disabled={isSubmitting}
                          className="text-success hover:text-success"
                        >
                          {isRowBusy ? (
                            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                          ) : (
                            <Power className="h-4 w-4" aria-hidden="true" />
                          )}
                          <span>Activate</span>
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}

      {/* Deactivate Organization Dialog */}
      <Dialog open={isDeactivateDialogOpen} onOpenChange={setIsDeactivateDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Deactivate organization</DialogTitle>
            <DialogDescription>
              Deactivating <strong>{selectedOrg?.name}</strong> prevents all of its members
              from signing in until you reactivate the organization.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="deactivation-reason">Reason for deactivation</Label>
              <Textarea
                id="deactivation-reason"
                placeholder="Explain why this organization is being deactivated…"
                value={deactivationReason}
                onChange={(e) => setDeactivationReason(e.target.value)}
                rows={3}
              />
              <p className="text-sm text-muted-foreground">
                This reason is shown to members if they try to sign in.
              </p>
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => setIsDeactivateDialogOpen(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeactivate}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Deactivating…</span>
                </>
              ) : (
                'Deactivate organization'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
