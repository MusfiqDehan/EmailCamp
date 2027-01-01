'use client';

import dynamic from 'next/dynamic';
import { Filter, LineChart } from 'lucide-react';
import type { CampaignTimelinePoint } from '@/components/dashboard/charts/campaign-timeline-chart';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { LoadingState } from '@/components/ui/loading-state';

const CampaignTimelineChart = dynamic(
  () =>
    import('@/components/dashboard/charts/campaign-timeline-chart').then(
      (m) => m.CampaignTimelineChart
    ),
  { ssr: false, loading: () => <LoadingState label="Loading timeline…" /> }
);
const EngagementFunnelChart = dynamic(
  () =>
    import('@/components/dashboard/charts/engagement-funnel-chart').then(
      (m) => m.EngagementFunnelChart
    ),
  { ssr: false, loading: () => <LoadingState label="Loading funnel…" /> }
);

export interface CampaignAnalyticsData {
  period?: string;
  timeline?: CampaignTimelinePoint[];
  totals: {
    sent: number;
    delivered: number;
    opened: number;
    clicked: number;
    bounced: number;
    complained: number;
    open_rate: number;
    click_rate: number;
    bounce_rate: number;
    delivery_rate: number;
  };
  engagement?: {
    unique_opens: number;
    total_opens: number;
    unique_clicks: number;
    total_clicks: number;
    hard_bounces: number;
    soft_bounces: number;
    complaints: number;
  };
}

interface CampaignAnalyticsChartsProps {
  analytics: CampaignAnalyticsData | null;
}

export function CampaignAnalyticsCharts({
  analytics,
}: CampaignAnalyticsChartsProps) {
  if (
    !analytics ||
    !(
      analytics.totals.sent > 0 ||
      (analytics.timeline && analytics.timeline.length > 0)
    )
  ) {
    return null;
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <Card className="min-w-0 lg:col-span-2">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-xl">
            <LineChart
              className="h-5 w-5 shrink-0 text-primary"
              aria-hidden="true"
            />
            <span>Performance over time</span>
          </CardTitle>
          <CardDescription>
            Deliveries, opens, clicks, and bounces per{' '}
            {analytics.period === 'hour' ? 'hour' : 'day'}
          </CardDescription>
        </CardHeader>
        <CardContent className="min-w-0">
          <CampaignTimelineChart
            data={(analytics.timeline ?? []) as CampaignTimelinePoint[]}
            granularity={analytics.period === 'hour' ? 'hour' : 'day'}
          />
        </CardContent>
      </Card>

      <Card className="min-w-0">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-xl">
            <Filter
              className="h-5 w-5 shrink-0 text-primary"
              aria-hidden="true"
            />
            <span>Engagement funnel</span>
          </CardTitle>
          <CardDescription>Where recipients drop off</CardDescription>
        </CardHeader>
        <CardContent className="min-w-0">
          <EngagementFunnelChart
            sent={analytics.totals.sent}
            delivered={analytics.totals.delivered}
            opened={analytics.totals.opened}
            clicked={analytics.totals.clicked}
          />
        </CardContent>
      </Card>
    </div>
  );
}
