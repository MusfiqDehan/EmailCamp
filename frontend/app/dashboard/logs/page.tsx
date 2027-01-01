'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { useDebounce } from '@/hooks/useDebounce';
import {
  fetchDeliveryAnalytics,
  fetchDeliveryLogDetail,
  fetchDeliveryLogs,
  forwardDeliveryLog,
  resendDeliveryLog,
  type DeliveryAnalytics as Analytics,
  type EmailDeliveryLog,
} from '@/features/logs/api';
import { getApiErrorMessage } from '@/types/api';
import { Button } from '@/components/ui/button';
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
  ChevronLeft,
  ChevronRight,
  Calendar,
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
import { LogAnalyticsSection } from '@/features/logs/components/LogAnalyticsSection';
import { LogDetailDialog } from '@/features/logs/components/LogDetailDialog';
import { LogForwardDialog } from '@/features/logs/components/LogForwardDialog';

export default function DeliveryLogsPage() {
  const [logs, setLogs] = useState<EmailDeliveryLog[]>([]);
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAnalyticsLoading, setIsAnalyticsLoading] = useState(true);
  const [logsError, setLogsError] = useState<string | null>(null);
  const [analyticsError, setAnalyticsError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearch = useDebounce(searchQuery, 300);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const prevFilterRef = useRef({ search: '', status: 'all' });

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
    async (page: number = 1, signal?: AbortSignal) => {
      setIsLoading(true);
      setLogsError(null);
      try {
        const params = new URLSearchParams();
        params.append('page', page.toString());
        params.append('page_size', pageSize.toString());

        if (debouncedSearch) {
          params.append('search', debouncedSearch);
        }
        if (statusFilter && statusFilter !== 'all') {
          params.append('delivery_status', statusFilter);
        }

        const pageResult = await fetchDeliveryLogs(params, signal);
        setLogs(pageResult.items);
        setTotalCount(pageResult.count);
      } catch (error) {
        if ((error as { code?: string; name?: string })?.code === 'ERR_CANCELED' || (error as { name?: string })?.name === 'CanceledError') {
          return;
        }
        console.error(error);
        setLogsError(
          'Could not load delivery records. Check your connection and try again.'
        );
        toast.error('Failed to fetch reports');
      } finally {
        setIsLoading(false);
      }
    },
    [debouncedSearch, statusFilter, pageSize]
  );

  const fetchAnalytics = useCallback(async () => {
    setIsAnalyticsLoading(true);
    setAnalyticsError(null);
    try {
      const data = await fetchDeliveryAnalytics();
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
    const filtersChanged =
      prevFilterRef.current.search !== debouncedSearch ||
      prevFilterRef.current.status !== statusFilter;
    if (filtersChanged) {
      prevFilterRef.current = { search: debouncedSearch, status: statusFilter };
      if (currentPage !== 1) {
        setCurrentPage(1);
        return;
      }
    }
    const controller = new AbortController();
    fetchLogs(currentPage, controller.signal);
    return () => controller.abort();
  }, [fetchLogs, currentPage, debouncedSearch, statusFilter]);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  const fetchLogDetail = async (logId: string) => {
    try {
      const data = await fetchDeliveryLogDetail(logId);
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
      await resendDeliveryLog(logId, 'Manual resend from dashboard');
      toast.success('Email queued for resend');
      fetchLogs(currentPage);
    } catch (error: unknown) {
      console.error(error);
      toast.error(getApiErrorMessage(error, 'Failed to resend email'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleForward = async () => {
    if (!selectedLog || !forwardEmail) return;

    try {
      setIsSubmitting(true);
      await forwardDeliveryLog(
        selectedLog.id,
        forwardEmail,
        forwardReason || 'Manual forward from dashboard'
      );
      toast.success('Email queued for forwarding');
      setIsForwardModalOpen(false);
      setForwardEmail('');
      setForwardReason('');
      setSelectedLog(null);
      fetchLogs(currentPage);
    } catch (error: unknown) {
      console.error(error);
      toast.error(getApiErrorMessage(error, 'Failed to forward email'));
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

      <LogAnalyticsSection
        analytics={analytics}
        isLoading={isAnalyticsLoading}
        error={analyticsError}
        onRetry={fetchAnalytics}
      />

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

      <LogDetailDialog
        open={isDetailModalOpen}
        onOpenChange={setIsDetailModalOpen}
        log={selectedLog}
        isSubmitting={isSubmitting}
        formatDate={formatDate}
        onResend={handleResend}
        onForward={openForwardModal}
      />

      <LogForwardDialog
        open={isForwardModalOpen}
        onOpenChange={setIsForwardModalOpen}
        log={selectedLog}
        forwardEmail={forwardEmail}
        onForwardEmailChange={setForwardEmail}
        forwardReason={forwardReason}
        onForwardReasonChange={setForwardReason}
        isSubmitting={isSubmitting}
        onSubmit={handleForward}
      />
    </div>
  );
}
