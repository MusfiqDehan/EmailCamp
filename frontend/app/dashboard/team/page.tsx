'use client';

import { useCallback, useEffect, useState } from 'react';
import api from '@/config/axios';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { PageHeader } from '@/components/ui/page-header';
import { LoadingState } from '@/components/ui/loading-state';
import { ErrorState } from '@/components/ui/error-state';
import { EmptyState } from '@/components/ui/empty-state';
import { UsersRound, FileText, Bell, TrendingUp } from 'lucide-react';
import { toast } from 'sonner';
import { formatRelativeTime, getCategoryInfo } from '@/config/template-utils';
import { getApiErrorMessage } from '@/config/api-error';

interface TemplateUsage {
  id: string;
  user: {
    id: string;
    name: string;
    email: string;
  };
  template: {
    id: string;
    name: string;
    category: string;
  };
  action: string;
  created_at: string;
}

interface TeamStats {
  total_members: number;
  total_templates_used: number;
  most_used_template: {
    name: string;
    usage_count: number;
  };
  active_members_count: number;
}

export default function TeamInsightsPage() {
  const [usageLogs, setUsageLogs] = useState<TemplateUsage[]>([]);
  const [stats, setStats] = useState<TeamStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [usageResponse, statsResponse] = await Promise.all([
        api.get('/campaigns/organization/template-usage/'),
        api.get('/campaigns/organization/team-template-stats/'),
      ]);
      setUsageLogs(usageResponse.data.data || []);
      setStats(statsResponse.data.data || null);
    } catch (err) {
      const message = getApiErrorMessage(err, 'Could not load team insights. Check your connection and try again.');
      setError(message);
      toast.error('Failed to fetch team insights');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Team insights"
        description="Monitor how your team uses email templates across your organization."
      />

      {isLoading ? (
        <LoadingState label="Loading team insights…" />
      ) : error ? (
        <ErrorState
          title="We couldn't load team insights"
          message={error}
          onRetry={fetchData}
        />
      ) : (
        <>
          {stats && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Card className="min-w-0">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-semibold text-muted-foreground">
                    Team members
                  </CardTitle>
                  <UsersRound className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold tabular-nums text-foreground">
                    {stats.total_members.toLocaleString()}
                  </div>
                  <p className="mt-1 text-sm tabular-nums text-muted-foreground">
                    {stats.active_members_count.toLocaleString()} active
                  </p>
                </CardContent>
              </Card>

              <Card className="min-w-0">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-semibold text-muted-foreground">
                    Templates used
                  </CardTitle>
                  <FileText className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold tabular-nums text-foreground">
                    {stats.total_templates_used.toLocaleString()}
                  </div>
                </CardContent>
              </Card>

              <Card className="min-w-0">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-semibold text-muted-foreground">
                    Most used template
                  </CardTitle>
                  <TrendingUp className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                </CardHeader>
                <CardContent>
                  <div className="truncate text-lg font-semibold text-foreground" title={stats.most_used_template?.name || 'None yet'}>
                    {stats.most_used_template?.name || 'None yet'}
                  </div>
                  <p className="mt-1 text-sm tabular-nums text-muted-foreground">
                    {(stats.most_used_template?.usage_count || 0).toLocaleString()} times
                  </p>
                </CardContent>
              </Card>

              <Card className="min-w-0">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-semibold text-muted-foreground">
                    Recent events
                  </CardTitle>
                  <Bell className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold tabular-nums text-foreground">
                    {usageLogs.length.toLocaleString()}
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">Template activities</p>
                </CardContent>
              </Card>
            </div>
          )}

          <section className="space-y-3" aria-labelledby="template-usage-heading">
            <h2 id="template-usage-heading" className="text-xl font-semibold text-foreground">
              Template usage activity
            </h2>

            {usageLogs.length === 0 ? (
              <EmptyState
                icon={UsersRound}
                title="No team activity yet"
                description="When teammates use or duplicate templates, their activity will appear here."
              />
            ) : (
              <div className="rounded-lg border border-border bg-card">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Team member</TableHead>
                      <TableHead>Template</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead className="text-right">When</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {usageLogs.map((log) => {
                      const categoryInfo = getCategoryInfo(log.template.category);
                      const actionLabel = log.action === 'duplicated' ? 'used' : log.action;
                      return (
                        <TableRow key={log.id}>
                          <TableCell className="min-w-[160px]">
                            <p className="font-medium text-foreground break-words">
                              {log.user.name}
                            </p>
                            <p className="text-sm text-muted-foreground break-words">
                              Action: {actionLabel}
                            </p>
                          </TableCell>
                          <TableCell className="min-w-[180px] text-foreground break-words">
                            {log.template.name}
                          </TableCell>
                          <TableCell>
                            <Badge variant="secondary">{categoryInfo.label}</Badge>
                          </TableCell>
                          <TableCell className="text-right text-sm tabular-nums text-muted-foreground whitespace-nowrap">
                            {formatRelativeTime(log.created_at)}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
