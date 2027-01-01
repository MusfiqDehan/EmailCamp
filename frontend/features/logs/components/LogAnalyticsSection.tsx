'use client';

import dynamic from 'next/dynamic';
import { BarChart3 } from 'lucide-react';
import type { DeliveryAnalytics } from '@/features/logs/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { StatusBadge } from '@/components/ui/status-badge';
import { LoadingState } from '@/components/ui/loading-state';
import { ErrorState } from '@/components/ui/error-state';

const DeliveryStatusChart = dynamic(
  () =>
    import('@/components/dashboard/charts/delivery-status-chart').then(
      (m) => m.DeliveryStatusChart
    ),
  { ssr: false, loading: () => <LoadingState label="Loading chart…" /> }
);
const ProviderPerformanceChart = dynamic(
  () =>
    import('@/components/dashboard/charts/provider-performance-chart').then(
      (m) => m.ProviderPerformanceChart
    ),
  { ssr: false, loading: () => <LoadingState label="Loading chart…" /> }
);

interface LogAnalyticsSectionProps {
  analytics: DeliveryAnalytics | null;
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
}

export function LogAnalyticsSection({
  analytics,
  isLoading,
  error,
  onRetry,
}: LogAnalyticsSectionProps) {
  if (error) {
    return (
      <ErrorState
        title="Summary metrics unavailable"
        message={error}
        onRetry={onRetry}
      />
    );
  }

  const totalEmails = analytics?.total_emails ?? 0;
  const deliveredCount = analytics?.delivery_rates?.DELIVERED?.count ?? 0;
  const deliveryRate =
    analytics?.engagement_rates?.delivery_rate ??
    analytics?.delivery_rates?.DELIVERED?.percentage ??
    0;
  const openRate = analytics?.engagement_rates?.open_rate ?? 0;
  const uniqueOpens = analytics?.engagement_rates?.unique_opens ?? 0;
  const totalClicks = analytics?.engagement_rates?.total_clicks ?? 0;
  const failedCount = analytics?.delivery_rates?.FAILED?.count ?? 0;
  const bouncedCount =
    (analytics?.engagement_rates?.hard_bounces ?? 0) +
    (analytics?.engagement_rates?.soft_bounces ?? 0);
  const complaintsCount = analytics?.engagement_rates?.complaints ?? 0;
  const notDelivered = failedCount + bouncedCount;
  const statusEntries = analytics?.delivery_rates
    ? Object.entries(analytics.delivery_rates).filter(([, item]) => item.count > 0)
    : [];

  return (
    <>
      <section aria-label="Report summary">
        <dl className="grid grid-cols-1 gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
          <div className="bg-card p-5">
            <dt className="text-sm font-semibold text-muted-foreground">
              Total emails
            </dt>
            <dd className="mt-1.5 text-3xl font-bold text-foreground tabular-nums">
              {isLoading ? '…' : totalEmails.toLocaleString()}
            </dd>
            <p className="mt-1 text-sm text-muted-foreground">
              In selected time range
            </p>
          </div>

          <div className="bg-card p-5">
            <dt className="text-sm font-semibold text-muted-foreground">
              Delivered
            </dt>
            <dd className="mt-1.5 text-3xl font-bold text-success tabular-nums">
              {isLoading ? '…' : `${deliveryRate}%`}
            </dd>
            <p className="mt-1 text-sm text-muted-foreground tabular-nums">
              {deliveredCount.toLocaleString()} reached inboxes
            </p>
          </div>

          <div className="bg-card p-5">
            <dt className="text-sm font-semibold text-muted-foreground">
              Opened
            </dt>
            <dd className="mt-1.5 text-3xl font-bold text-primary tabular-nums">
              {isLoading ? '…' : `${openRate}%`}
            </dd>
            <p className="mt-1 text-sm text-muted-foreground tabular-nums">
              {uniqueOpens.toLocaleString()} opens ·{' '}
              {totalClicks.toLocaleString()} link clicks
            </p>
          </div>

          <div className="bg-card p-5">
            <dt className="text-sm font-semibold text-muted-foreground">
              Could not deliver
            </dt>
            <dd
              className={`mt-1.5 text-3xl font-bold tabular-nums ${
                notDelivered > 0 ? 'text-destructive' : 'text-foreground'
              }`}
            >
              {isLoading ? '…' : notDelivered.toLocaleString()}
            </dd>
            <p className="mt-1 text-sm text-muted-foreground tabular-nums">
              {failedCount.toLocaleString()} failed ·{' '}
              {bouncedCount.toLocaleString()} bounced
              {complaintsCount > 0
                ? ` · ${complaintsCount.toLocaleString()} spam`
                : ''}
            </p>
          </div>
        </dl>
      </section>

      {!isLoading && analytics && totalEmails > 0 && (
        <div
          className={`grid grid-cols-1 gap-4 ${
            analytics.provider_stats && analytics.provider_stats.length > 1
              ? 'lg:grid-cols-2'
              : ''
          }`}
        >
          <Card className="min-w-0">
            <CardHeader>
              <CardTitle className="text-lg">
                What happened to your emails
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {statusEntries.length > 0 && (
                <ul className="divide-y divide-border overflow-hidden rounded-md border border-border bg-background">
                  {statusEntries.map(([statusKey, item]) => (
                    <li
                      key={statusKey}
                      className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-base"
                    >
                      <StatusBadge domain="delivery_log" status={statusKey} />
                      <span className="font-semibold text-foreground tabular-nums">
                        {item.count.toLocaleString()} ({item.percentage}%)
                      </span>
                    </li>
                  ))}
                </ul>
              )}
              {statusEntries.length > 1 && (
                <div className="min-w-0 w-full">
                  <DeliveryStatusChart data={analytics.delivery_rates} />
                </div>
              )}
            </CardContent>
          </Card>

          {analytics.provider_stats && analytics.provider_stats.length > 1 && (
            <Card className="min-w-0">
              <CardHeader>
                <CardTitle className="text-lg">Provider comparison</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="min-w-0 w-full">
                  <ProviderPerformanceChart data={analytics.provider_stats} />
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}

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
                      <span className="text-muted-foreground">Bounce rate</span>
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
  );
}
