'use client';

import { useEffect, useState, useCallback } from 'react';
import type { AxiosError } from 'axios';
import api from '@/config/axios';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { StatusBadge } from '@/components/ui/status-badge';
import { PageHeader } from '@/components/ui/page-header';
import { LoadingState } from '@/components/ui/loading-state';
import { ErrorState } from '@/components/ui/error-state';
import { EmptyState } from '@/components/ui/empty-state';
import {
  Search,
  Filter,
  MoreHorizontal,
  Eye,
  RefreshCw,
  Forward,
  Mail,
  CheckCircle,
  XCircle,
  AlertTriangle,
  TrendingUp,
  MousePointerClick,
  ChevronLeft,
  ChevronRight,
  Calendar,
  BarChart3,
  Send,
  PieChart,
} from 'lucide-react';
import { toast } from 'sonner';
import { Input } from '@/components/ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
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
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { DeliveryStatusChart } from '@/components/dashboard/charts/delivery-status-chart';
import { ProviderPerformanceChart } from '@/components/dashboard/charts/provider-performance-chart';

interface EmailDeliveryLog {
  id: string;
  recipient_email: string;
  sender_email: string;
  subject: string;
  delivery_status: string;
  sent_at: string | null;
  delivered_at: string | null;
  opened_at: string | null;
  clicked_at: string | null;
  bounced_at: string | null;
  open_count: number;
  click_count: number;
  bounce_type: string | null;
  bounce_reason: string | null;
  error_message: string | null;
  provider_name: string | null;
  trigger_type: string | null;
  automation_rule_name: string | null;
  email_template_body?: string;
  email_template_text_body?: string;
  created_at: string;
}

interface Analytics {
  total_emails: number;
  delivery_rates: Record<string, { count: number; percentage: number }>;
  engagement_rates: {
    open_rate: number;
    click_rate: number;
    bounce_rate?: number;
    complaint_rate?: number;
    delivery_rate?: number;
    unique_opens?: number;
    total_opens?: number;
    unique_clicks?: number;
    total_clicks?: number;
    hard_bounces?: number;
    soft_bounces?: number;
    complaints?: number;
  };
  provider_stats: Array<{
    provider: string;
    total: number;
    delivery_rate: number;
    bounce_rate: number;
    open_rate?: number;
    click_rate?: number;
  }>;
}

export default function DeliveryLogsPage() {
  const [logs, setLogs] = useState<EmailDeliveryLog[]>([]);
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAnalyticsLoading, setIsAnalyticsLoading] = useState(true);
  const [logsError, setLogsError] = useState<string | null>(null);
  const [analyticsError, setAnalyticsError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [pageSize] = useState(10);

  // Modal states
  const [selectedLog, setSelectedLog] = useState<EmailDeliveryLog | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isForwardModalOpen, setIsForwardModalOpen] = useState(false);
  const [forwardEmail, setForwardEmail] = useState('');
  const [forwardReason, setForwardReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchLogs = useCallback(
    async (page: number = 1) => {
      setIsLoading(true);
      setLogsError(null);
      try {
        const params = new URLSearchParams();
        params.append('page', page.toString());
        params.append('page_size', pageSize.toString());

        if (searchQuery) {
          params.append('search', searchQuery);
        }
        if (statusFilter && statusFilter !== 'all') {
          params.append('delivery_status', statusFilter);
        }

        const response = await api.get(`/campaigns/logs/?${params.toString()}`);
        const data = response.data;

        if (data.results) {
          setLogs(data.results);
          setTotalCount(data.count);
        } else if (data.data?.results) {
          setLogs(data.data.results);
          setTotalCount(data.data.count);
        } else if (Array.isArray(data.data)) {
          setLogs(data.data);
          setTotalCount(data.data.length);
        } else if (Array.isArray(data)) {
          setLogs(data);
          setTotalCount(data.length);
        } else {
          setLogs([]);
          setTotalCount(0);
        }
      } catch (error) {
        console.error(error);
        setLogsError(
          'Could not load delivery records. Check your connection and try again.'
        );
        toast.error('Failed to fetch reports');
      } finally {
        setIsLoading(false);
      }
    },
    [searchQuery, statusFilter, pageSize]
  );

  const fetchAnalytics = useCallback(async () => {
    setIsAnalyticsLoading(true);
    setAnalyticsError(null);
    try {
      const response = await api.get('/campaigns/logs/analytics/');
      const data = response.data.data || response.data;
      setAnalytics(data);
    } catch (error) {
      console.error(error);
      setAnalyticsError(
        'Could not load report summary metrics. Try refreshing to load them again.'
      );
      toast.error('Failed to fetch report analytics');
    } finally {
      setIsAnalyticsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLogs(currentPage);
  }, [fetchLogs, currentPage]);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter]);

  const fetchLogDetail = async (logId: string) => {
    try {
      const response = await api.get(`/campaigns/logs/${logId}/`);
      const data = response.data.data || response.data;
      setSelectedLog(data);
      setIsDetailModalOpen(true);
    } catch (error) {
      console.error(error);
      toast.error('Failed to fetch delivery details');
    }
  };

  const handleResend = async (logId: string) => {
    try {
      setIsSubmitting(true);
      await api.post(`/campaigns/logs/${logId}/resend/`, {
        reason: 'Manual resend from dashboard',
      });
      toast.success('Email queued for resend');
      fetchLogs(currentPage);
    } catch (error: unknown) {
      console.error(error);
      const axiosError = error as AxiosError<{ message?: string }>;
      toast.error(
        axiosError.response?.data?.message || 'Failed to resend email'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleForward = async () => {
    if (!selectedLog || !forwardEmail) return;

    try {
      setIsSubmitting(true);
      await api.post(`/campaigns/logs/${selectedLog.id}/forward/`, {
        new_recipient: forwardEmail,
        reason: forwardReason || 'Manual forward from dashboard',
      });
      toast.success('Email queued for forwarding');
      setIsForwardModalOpen(false);
      setForwardEmail('');
      setForwardReason('');
      setSelectedLog(null);
      fetchLogs(currentPage);
    } catch (error: unknown) {
      console.error(error);
      const axiosError = error as AxiosError<{ message?: string }>;
      toast.error(
        axiosError.response?.data?.message || 'Failed to forward email'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const openForwardModal = (log: EmailDeliveryLog) => {
    setSelectedLog(log);
    setIsForwardModalOpen(true);
  };

  const totalPages = Math.ceil(totalCount / pageSize);

  const formatDate = (dateString: string | null) => {
    if (!dateString) return '—';
    return new Date(dateString).toLocaleString();
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports"
        description="See how your sent emails performed and inspect individual delivery records."
        actions={
          <Button
            variant="outline"
            onClick={() => {
              fetchLogs(currentPage);
              fetchAnalytics();
            }}
          >
            <RefreshCw className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Refresh</span>
          </Button>
        }
      />

      {/* Analytics summary */}
      {analyticsError ? (
        <ErrorState
          title="Summary metrics unavailable"
          message={analyticsError}
          onRetry={fetchAnalytics}
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-semibold text-muted-foreground">
                  Total emails
                </CardTitle>
                <Mail
                  className="h-4 w-4 shrink-0 text-muted-foreground"
                  aria-hidden="true"
                />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-foreground tabular-nums">
                  {isAnalyticsLoading
                    ? '…'
                    : (analytics?.total_emails ?? 0).toLocaleString()}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-semibold text-muted-foreground">
                  Delivered
                </CardTitle>
                <CheckCircle
                  className="h-4 w-4 shrink-0 text-success"
                  aria-hidden="true"
                />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-success tabular-nums">
                  {isAnalyticsLoading
                    ? '…'
                    : `${analytics?.delivery_rates?.DELIVERED?.percentage || 0}%`}
                </div>
                <p className="mt-1 text-sm text-muted-foreground tabular-nums">
                  {(
                    analytics?.delivery_rates?.DELIVERED?.count || 0
                  ).toLocaleString()}{' '}
                  emails
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-semibold text-muted-foreground">
                  Open rate
                </CardTitle>
                <TrendingUp
                  className="h-4 w-4 shrink-0 text-info"
                  aria-hidden="true"
                />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-info tabular-nums">
                  {isAnalyticsLoading
                    ? '…'
                    : `${analytics?.engagement_rates?.open_rate || 0}%`}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-semibold text-muted-foreground">
                  Click rate
                </CardTitle>
                <MousePointerClick
                  className="h-4 w-4 shrink-0 text-primary"
                  aria-hidden="true"
                />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-primary tabular-nums">
                  {isAnalyticsLoading
                    ? '…'
                    : `${analytics?.engagement_rates?.click_rate || 0}%`}
                </div>
                <p className="mt-1 text-sm text-muted-foreground tabular-nums">
                  {(
                    analytics?.engagement_rates?.total_clicks ?? 0
                  ).toLocaleString()}{' '}
                  total clicks
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-semibold text-muted-foreground">
                  Bounce rate
                </CardTitle>
                <AlertTriangle
                  className="h-4 w-4 shrink-0 text-warning"
                  aria-hidden="true"
                />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-warning tabular-nums">
                  {isAnalyticsLoading
                    ? '…'
                    : `${analytics?.engagement_rates?.bounce_rate || 0}%`}
                </div>
                <p className="mt-1 text-sm text-muted-foreground tabular-nums">
                  Hard{' '}
                  {(
                    analytics?.engagement_rates?.hard_bounces ?? 0
                  ).toLocaleString()}{' '}
                  · Soft{' '}
                  {(
                    analytics?.engagement_rates?.soft_bounces ?? 0
                  ).toLocaleString()}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-semibold text-muted-foreground">
                  Complaint rate
                </CardTitle>
                <XCircle
                  className="h-4 w-4 shrink-0 text-destructive"
                  aria-hidden="true"
                />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-destructive tabular-nums">
                  {isAnalyticsLoading
                    ? '…'
                    : `${analytics?.engagement_rates?.complaint_rate || 0}%`}
                </div>
                <p className="mt-1 text-sm text-muted-foreground tabular-nums">
                  {(
                    analytics?.engagement_rates?.complaints ?? 0
                  ).toLocaleString()}{' '}
                  complaints
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-semibold text-muted-foreground">
                  Unique opens
                </CardTitle>
                <Eye
                  className="h-4 w-4 shrink-0 text-info"
                  aria-hidden="true"
                />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-info tabular-nums">
                  {isAnalyticsLoading
                    ? '…'
                    : (
                        analytics?.engagement_rates?.unique_opens ?? 0
                      ).toLocaleString()}
                </div>
                <p className="mt-1 text-sm text-muted-foreground tabular-nums">
                  {(
                    analytics?.engagement_rates?.total_opens ?? 0
                  ).toLocaleString()}{' '}
                  total opens
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-semibold text-muted-foreground">
                  Delivery rate
                </CardTitle>
                <Send
                  className="h-4 w-4 shrink-0 text-success"
                  aria-hidden="true"
                />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-success tabular-nums">
                  {isAnalyticsLoading
                    ? '…'
                    : `${analytics?.engagement_rates?.delivery_rate || 0}%`}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Performance Charts */}
          {!isAnalyticsLoading && analytics && analytics.total_emails > 0 && (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <Card className="min-w-0">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <PieChart
                      className="h-5 w-5 shrink-0 text-muted-foreground"
                      aria-hidden="true"
                    />
                    <span>Delivery status breakdown</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="min-w-0 w-full">
                    <DeliveryStatusChart data={analytics.delivery_rates} />
                  </div>
                </CardContent>
              </Card>

              {analytics.provider_stats &&
                analytics.provider_stats.length > 0 && (
                  <Card className="min-w-0">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2 text-lg">
                        <BarChart3
                          className="h-5 w-5 shrink-0 text-muted-foreground"
                          aria-hidden="true"
                        />
                        <span>Provider comparison</span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="min-w-0 w-full">
                        <ProviderPerformanceChart
                          data={analytics.provider_stats}
                        />
                      </div>
                    </CardContent>
                  </Card>
                )}
            </div>
          )}

          {/* Provider Stats */}
          {analytics?.provider_stats && analytics.provider_stats.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <BarChart3
                    className="h-5 w-5 shrink-0 text-muted-foreground"
                    aria-hidden="true"
                  />
                  <span>Provider performance</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {analytics.provider_stats.map((stat) => (
                    <div
                      key={stat.provider}
                      className="rounded-lg border border-border bg-muted/30 p-4"
                    >
                      <div className="font-semibold text-foreground break-words">
                        {stat.provider || 'Unknown'}
                      </div>
                      <div className="mt-3 space-y-1.5 text-sm">
                        <div className="flex justify-between gap-2">
                          <span className="text-muted-foreground">Total</span>
                          <span className="font-semibold text-foreground tabular-nums">
                            {stat.total.toLocaleString()}
                          </span>
                        </div>
                        <div className="flex justify-between gap-2">
                          <span className="text-muted-foreground">
                            Delivery rate
                          </span>
                          <span className="font-semibold text-success tabular-nums">
                            {stat.delivery_rate}%
                          </span>
                        </div>
                        <div className="flex justify-between gap-2">
                          <span className="text-muted-foreground">
                            Bounce rate
                          </span>
                          <span className="font-semibold text-destructive tabular-nums">
                            {stat.bounce_rate}%
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </>
      )}

      {/* Search and Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center flex-1">
          <div className="relative w-full sm:max-w-md flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              id="search-reports"
              type="search"
              aria-label="Search reports by recipient email or subject"
              placeholder="Search by email or subject..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger
              aria-label="Filter by delivery status"
              className="w-full sm:w-52"
            >
              <Filter
                className="mr-2 h-4 w-4 shrink-0 text-muted-foreground"
                aria-hidden="true"
              />
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              <SelectItem value="DELIVERED">Delivered</SelectItem>
              <SelectItem value="SENT">Sent</SelectItem>
              <SelectItem value="PENDING">Pending</SelectItem>
              <SelectItem value="QUEUED">Queued</SelectItem>
              <SelectItem value="FAILED">Failed</SelectItem>
              <SelectItem value="BOUNCED">Bounced</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {!isLoading && !logsError && (
          <p className="text-sm text-muted-foreground tabular-nums">
            {totalCount.toLocaleString()}{' '}
            {totalCount === 1 ? 'record' : 'records'}
          </p>
        )}
      </div>

      {/* Reports Table */}
      {isLoading ? (
        <LoadingState label="Loading reports…" />
      ) : logsError ? (
        <ErrorState
          message={logsError}
          onRetry={() => fetchLogs(currentPage)}
        />
      ) : logs.length === 0 ? (
        <EmptyState
          icon={Mail}
          title={
            searchQuery || statusFilter !== 'all'
              ? 'No matching delivery records'
              : 'No delivery reports yet'
          }
          description={
            searchQuery || statusFilter !== 'all'
              ? 'Try clearing your search or selecting a different delivery status.'
              : 'Delivery reports will appear here after you send an email campaign.'
          }
        />
      ) : (
        <div className="overflow-hidden rounded-lg border border-border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Recipient</TableHead>
                <TableHead className="hidden md:table-cell">Subject</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="hidden lg:table-cell">Sent at</TableHead>
                <TableHead className="hidden xl:table-cell text-right">
                  Opens
                </TableHead>
                <TableHead className="hidden xl:table-cell text-right">
                  Clicks
                </TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {logs.map((log) => (
                <TableRow key={log.id}>
                  <TableCell className="min-w-0">
                    <div className="max-w-[220px] truncate font-medium text-foreground">
                      {log.recipient_email}
                    </div>
                    <div className="max-w-[220px] truncate text-sm text-muted-foreground md:hidden">
                      {log.subject}
                    </div>
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    <div className="max-w-[300px] truncate text-foreground">
                      {log.subject}
                    </div>
                  </TableCell>
                  <TableCell>
                    <StatusBadge
                      domain="delivery_log"
                      status={log.delivery_status}
                    />
                  </TableCell>
                  <TableCell className="hidden lg:table-cell">
                    <div className="flex items-center gap-1.5 text-sm text-muted-foreground tabular-nums">
                      <Calendar
                        className="h-4 w-4 shrink-0"
                        aria-hidden="true"
                      />
                      <span>{formatDate(log.sent_at)}</span>
                    </div>
                  </TableCell>
                  <TableCell className="hidden xl:table-cell text-right font-medium tabular-nums">
                    {log.open_count.toLocaleString()}
                  </TableCell>
                  <TableCell className="hidden xl:table-cell text-right font-medium tabular-nums">
                    {log.click_count.toLocaleString()}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => fetchLogDetail(log.id)}
                      >
                        <Eye className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>Details</span>
                      </Button>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label={`More actions for ${log.recipient_email}`}
                            title="More actions"
                          >
                            <MoreHorizontal
                              className="h-4 w-4"
                              aria-hidden="true"
                            />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            onClick={() => fetchLogDetail(log.id)}
                          >
                            <Eye className="mr-2 h-4 w-4" aria-hidden="true" />
                            <span>View details</span>
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          {(log.delivery_status === 'FAILED' ||
                            log.delivery_status === 'BOUNCED') && (
                            <DropdownMenuItem
                              onClick={() => handleResend(log.id)}
                              disabled={isSubmitting}
                            >
                              <RefreshCw
                                className="mr-2 h-4 w-4"
                                aria-hidden="true"
                              />
                              <span>Resend email</span>
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuItem
                            onClick={() => openForwardModal(log)}
                          >
                            <Forward
                              className="mr-2 h-4 w-4"
                              aria-hidden="true"
                            />
                            <span>Forward email</span>
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex flex-col gap-3 border-t border-border px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="text-sm text-muted-foreground tabular-nums">
                Showing {((currentPage - 1) * pageSize + 1).toLocaleString()} to{' '}
                {Math.min(currentPage * pageSize, totalCount).toLocaleString()}{' '}
                of {totalCount.toLocaleString()} records
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                >
                  <ChevronLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Previous</span>
                </Button>
                <div className="flex flex-wrap items-center gap-1">
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    let pageNum: number;
                    if (totalPages <= 5) {
                      pageNum = i + 1;
                    } else if (currentPage <= 3) {
                      pageNum = i + 1;
                    } else if (currentPage >= totalPages - 2) {
                      pageNum = totalPages - 4 + i;
                    } else {
                      pageNum = currentPage - 2 + i;
                    }
                    return (
                      <Button
                        key={pageNum}
                        variant={
                          currentPage === pageNum ? 'default' : 'outline'
                        }
                        size="sm"
                        onClick={() => setCurrentPage(pageNum)}
                        aria-label={`Page ${pageNum}`}
                        aria-current={
                          currentPage === pageNum ? 'page' : undefined
                        }
                        className="min-w-10 px-3 tabular-nums"
                      >
                        {pageNum}
                      </Button>
                    );
                  })}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setCurrentPage((p) => Math.min(totalPages, p + 1))
                  }
                  disabled={currentPage === totalPages}
                >
                  <span>Next</span>
                  <ChevronRight
                    className="h-4 w-4 shrink-0"
                    aria-hidden="true"
                  />
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Delivery Detail Modal */}
      <Dialog open={isDetailModalOpen} onOpenChange={setIsDetailModalOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Email delivery details</DialogTitle>
            <DialogDescription>
              Full status timeline and tracking information for this email.
            </DialogDescription>
          </DialogHeader>

          {selectedLog && (
            <div className="space-y-6">
              {/* Status Badge */}
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge
                  domain="delivery_log"
                  status={selectedLog.delivery_status}
                />
                {selectedLog.trigger_type && (
                  <Badge variant="outline">{selectedLog.trigger_type}</Badge>
                )}
              </div>

              {/* Basic Info */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-muted-foreground">
                    Recipient
                  </p>
                  <p className="mt-0.5 font-medium text-foreground break-all">
                    {selectedLog.recipient_email}
                  </p>
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-muted-foreground">
                    Sender
                  </p>
                  <p className="mt-0.5 font-medium text-foreground break-all">
                    {selectedLog.sender_email || '—'}
                  </p>
                </div>
                <div className="min-w-0 sm:col-span-2">
                  <p className="text-sm font-semibold text-muted-foreground">
                    Subject
                  </p>
                  <p className="mt-0.5 font-medium text-foreground break-words">
                    {selectedLog.subject}
                  </p>
                </div>
              </div>

              {/* Timeline */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-lg border border-border p-3">
                  <div className="text-sm text-muted-foreground">Sent at</div>
                  <div className="mt-1 text-sm font-semibold text-foreground tabular-nums">
                    {formatDate(selectedLog.sent_at)}
                  </div>
                </div>
                <div className="rounded-lg border border-border p-3">
                  <div className="text-sm text-muted-foreground">
                    Delivered at
                  </div>
                  <div className="mt-1 text-sm font-semibold text-foreground tabular-nums">
                    {formatDate(selectedLog.delivered_at)}
                  </div>
                </div>
                <div className="rounded-lg border border-border p-3">
                  <div className="text-sm text-muted-foreground">Opened at</div>
                  <div className="mt-1 text-sm font-semibold text-foreground tabular-nums">
                    {formatDate(selectedLog.opened_at)}
                  </div>
                </div>
                <div className="rounded-lg border border-border p-3">
                  <div className="text-sm text-muted-foreground">
                    Clicked at
                  </div>
                  <div className="mt-1 text-sm font-semibold text-foreground tabular-nums">
                    {formatDate(selectedLog.clicked_at)}
                  </div>
                </div>
              </div>

              {/* Engagement Stats */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-lg border border-info/30 bg-info/10 p-4">
                  <div className="text-2xl font-bold text-info tabular-nums">
                    {selectedLog.open_count.toLocaleString()}
                  </div>
                  <div className="text-sm text-muted-foreground">Opens</div>
                </div>
                <div className="rounded-lg border border-primary/30 bg-primary/10 p-4">
                  <div className="text-2xl font-bold text-primary tabular-nums">
                    {selectedLog.click_count.toLocaleString()}
                  </div>
                  <div className="text-sm text-muted-foreground">Clicks</div>
                </div>
                <div className="rounded-lg border border-border bg-muted/50 p-4">
                  <div className="text-base font-semibold text-foreground break-words">
                    {selectedLog.provider_name || 'Unknown'}
                  </div>
                  <div className="text-sm text-muted-foreground">Provider</div>
                </div>
              </div>

              {/* Error Info */}
              {(selectedLog.error_message || selectedLog.bounce_reason) && (
                <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-4 space-y-1.5">
                  <div className="font-semibold text-destructive">
                    Delivery error details
                  </div>
                  {selectedLog.bounce_type && (
                    <p className="text-sm text-foreground break-words">
                      <strong>Bounce type:</strong> {selectedLog.bounce_type}
                    </p>
                  )}
                  {selectedLog.bounce_reason && (
                    <p className="text-sm text-foreground break-words">
                      <strong>Bounce reason:</strong>{' '}
                      {selectedLog.bounce_reason}
                    </p>
                  )}
                  {selectedLog.error_message && (
                    <p className="text-sm text-foreground break-words">
                      <strong>Error:</strong> {selectedLog.error_message}
                    </p>
                  )}
                </div>
              )}

              {/* Email Body Preview */}
              {selectedLog.email_template_body && (
                <div>
                  <p className="text-sm font-semibold text-muted-foreground">
                    Email preview
                  </p>
                  <div
                    className="mt-2 max-h-[300px] overflow-auto rounded-lg border border-border bg-background p-4 text-foreground"
                    dangerouslySetInnerHTML={{
                      __html: selectedLog.email_template_body,
                    }}
                  />
                </div>
              )}
            </div>
          )}

          <DialogFooter>
            {selectedLog &&
              (selectedLog.delivery_status === 'FAILED' ||
                selectedLog.delivery_status === 'BOUNCED') && (
                <Button
                  variant="outline"
                  onClick={() => handleResend(selectedLog.id)}
                  disabled={isSubmitting}
                >
                  <RefreshCw className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Resend email</span>
                </Button>
              )}
            {selectedLog && (
              <Button
                variant="outline"
                onClick={() => {
                  setIsDetailModalOpen(false);
                  openForwardModal(selectedLog);
                }}
              >
                <Forward className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Forward email</span>
              </Button>
            )}
            <Button
              variant="secondary"
              onClick={() => setIsDetailModalOpen(false)}
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Forward Email Modal */}
      <Dialog open={isForwardModalOpen} onOpenChange={setIsForwardModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Forward email</DialogTitle>
            <DialogDescription>
              Send a copy of this email to another recipient.
            </DialogDescription>
          </DialogHeader>

          {selectedLog && (
            <div className="space-y-4 py-2">
              <div className="rounded-lg border border-border bg-muted/50 p-3 space-y-1">
                <div className="text-sm text-foreground break-all">
                  <strong>Original recipient:</strong>{' '}
                  {selectedLog.recipient_email}
                </div>
                <div className="text-sm text-foreground break-words">
                  <strong>Subject:</strong> {selectedLog.subject}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="forward-email">New recipient email *</Label>
                <Input
                  id="forward-email"
                  type="email"
                  placeholder="recipient@example.com"
                  value={forwardEmail}
                  onChange={(e) => setForwardEmail(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="forward-reason">Reason (optional)</Label>
                <Textarea
                  id="forward-reason"
                  placeholder="Reason for forwarding..."
                  value={forwardReason}
                  onChange={(e) => setForwardReason(e.target.value)}
                  rows={3}
                />
              </div>
            </div>
          )}

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsForwardModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={handleForward}
              disabled={!forwardEmail || isSubmitting}
            >
              {isSubmitting ? 'Forwarding…' : 'Forward email'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
