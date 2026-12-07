'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  ChevronRight,
  Clock,
  Plus,
  Send,
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import api from '@/config/axios';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/ui/page-header';
import { StatusBadge } from '@/components/ui/status-badge';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { LoadingState } from '@/components/ui/loading-state';

interface RecentCampaign {
  id: string;
  name: string;
  created_at: string;
  status: string;
}

interface RecentActivity {
  id: string;
  recipient: string;
  campaign_name: string;
  status: string;
  sent_at: string;
}

interface DashboardStats {
  total_campaigns?: number;
  total_contacts?: number;
  emails_sent?: number;
  open_rate?: number;
  recent_campaigns?: RecentCampaign[];
  recent_activity?: RecentActivity[];
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = useCallback(async () => {
    setError(null);
    try {
      const response = await api.get('/campaigns/org/stats/');
      setStats(response.data);
    } catch (err) {
      console.error('Failed to fetch dashboard stats', err);
      setError('We could not reach the server to load your campaign summary. Check your connection and try again.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchStats();

    const handleRefresh = () => {
      void fetchStats();
    };
    window.addEventListener('agent-action-completed', handleRefresh);
    return () => window.removeEventListener('agent-action-completed', handleRefresh);
  }, [fetchStats]);

  if (isLoading) {
    return <LoadingState label="Loading your summary…" />;
  }

  if (error && !stats) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Home"
          description="Your campaigns and results at a glance"
          actions={
            <Button asChild size="lg">
              <Link href="/dashboard/campaigns/new">
                <Plus className="h-5 w-5" aria-hidden="true" />
                <span>Create a campaign</span>
              </Link>
            </Button>
          }
        />
        <ErrorState
          title="We couldn't load your summary"
          message={error}
          onRetry={() => {
            setIsLoading(true);
            void fetchStats();
          }}
        />
      </div>
    );
  }

  const totalCampaigns = stats?.total_campaigns ?? 0;
  const totalContacts = stats?.total_contacts ?? 0;
  const emailsSent = stats?.emails_sent ?? 0;
  const openRate = stats?.open_rate ?? 0;
  const recentCampaigns = stats?.recent_campaigns ?? [];
  const recentActivity = stats?.recent_activity ?? [];
  const showChecklist = totalContacts === 0 || totalCampaigns === 0;

  const summaryItems = [
    { label: 'Campaigns', value: totalCampaigns.toLocaleString() },
    { label: 'Contacts', value: totalContacts.toLocaleString() },
    { label: 'Emails sent', value: emailsSent.toLocaleString() },
    { label: 'Open rate', value: `${openRate}%` },
  ];

  const checklistSteps = [
    {
      label: 'Add your contacts',
      description: 'Import a CSV file or add people one by one.',
      href: '/dashboard/contacts/import',
      done: totalContacts > 0,
    },
    {
      label: 'Set up who emails come from',
      description: 'Add a verified sender email address.',
      href: '/dashboard/sender-emails',
      done: false,
    },
    {
      label: 'Create and send your first campaign',
      description: 'Pick a template, choose your contacts, and send.',
      href: '/dashboard/campaigns/new',
      done: totalCampaigns > 0,
    },
  ];

  return (
    <div className="space-y-8">
      <PageHeader
        title="Home"
        description="Your campaigns and results at a glance"
        actions={
          <Button asChild size="lg">
            <Link href="/dashboard/campaigns/new">
              <Plus className="h-5 w-5" aria-hidden="true" />
              <span>Create a campaign</span>
            </Link>
          </Button>
        }
      />

      {error && (
        <ErrorState
          title="Could not refresh your latest numbers"
          message={error}
          onRetry={() => void fetchStats()}
        />
      )}

      {showChecklist && (
        <section
          aria-labelledby="get-started-heading"
          className="rounded-lg border border-border bg-card p-6 space-y-4"
        >
          <div className="space-y-1">
            <h2 id="get-started-heading" className="text-xl font-semibold text-foreground">
              Get started
            </h2>
            <p className="text-base text-muted-foreground">
              Follow these three steps to send your first email campaign.
            </p>
          </div>
          <ol className="divide-y divide-border rounded-lg border border-border bg-background">
            {checklistSteps.map((step, index) => (
              <li key={step.href}>
                <Link
                  href={step.href}
                  className="flex min-h-14 items-center justify-between gap-4 px-4 py-3.5 transition-colors hover:bg-muted/60 focus-visible:outline-[3px] focus-visible:outline-offset-[-3px] focus-visible:outline-ring"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    {step.done ? (
                      <CheckCircle2
                        className="mt-0.5 h-6 w-6 shrink-0 text-success"
                        aria-hidden="true"
                      />
                    ) : (
                      <span
                        className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-primary text-sm font-bold text-primary tabular-nums"
                        aria-hidden="true"
                      >
                        {index + 1}
                      </span>
                    )}
                    <div className="min-w-0">
                      <p className="text-base font-semibold text-foreground">
                        {step.label}
                        {step.done && <span className="sr-only"> (done)</span>}
                      </p>
                      <p className="text-sm text-muted-foreground">{step.description}</p>
                    </div>
                  </div>
                  <ChevronRight
                    className="h-5 w-5 shrink-0 text-muted-foreground"
                    aria-hidden="true"
                  />
                </Link>
              </li>
            ))}
          </ol>
        </section>
      )}

      {/* Summary strip */}
      <section aria-label="Account totals">
        <dl className="grid grid-cols-1 divide-y divide-border overflow-hidden rounded-lg border border-border bg-card sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
          {summaryItems.map((item, idx) => (
            <div
              key={item.label}
              className={`p-5 sm:p-6 ${
                idx < 2 ? 'sm:border-b lg:border-b-0' : ''
              } ${idx % 2 === 0 ? 'sm:border-r lg:border-r-0' : ''}`}
            >
              <dt className="text-sm font-semibold text-muted-foreground">{item.label}</dt>
              <dd className="mt-1.5 text-3xl font-bold tracking-tight text-foreground tabular-nums">
                {item.value}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Recent campaigns & Latest sending activity */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <section aria-labelledby="recent-campaigns-heading" className="min-w-0 space-y-4 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="recent-campaigns-heading" className="text-xl font-semibold text-foreground">
              Recent campaigns
            </h2>
            <Link
              href="/dashboard/campaigns"
              className="text-sm font-semibold text-primary underline underline-offset-4 hover:text-primary/80"
            >
              See all campaigns
            </Link>
          </div>

          {recentCampaigns.length > 0 ? (
            <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-card">
              {recentCampaigns.map((campaign) => (
                <li key={campaign.id}>
                  <Link
                    href={`/dashboard/campaigns/${campaign.id}`}
                    className="flex min-h-14 flex-wrap items-center justify-between gap-3 px-5 py-4 transition-colors hover:bg-muted/50 focus-visible:outline-[3px] focus-visible:outline-offset-[-3px] focus-visible:outline-ring"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-base font-semibold text-foreground">
                        {campaign.name}
                      </p>
                      <p className="mt-0.5 text-sm text-muted-foreground">
                        Created {formatDistanceToNow(new Date(campaign.created_at), { addSuffix: true })}
                      </p>
                    </div>
                    <StatusBadge domain="campaign" status={campaign.status} />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              icon={Send}
              title="No campaigns yet"
              description="When you create an email campaign, it will appear here."
              compact
              action={
                <Button asChild>
                  <Link href="/dashboard/campaigns/new">Create a campaign</Link>
                </Button>
              }
            />
          )}
        </section>

        <section aria-labelledby="latest-activity-heading" className="min-w-0 space-y-4 lg:col-span-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="latest-activity-heading" className="text-xl font-semibold text-foreground">
              Latest sending activity
            </h2>
            <Link
              href="/dashboard/logs"
              className="text-sm font-semibold text-primary underline underline-offset-4 hover:text-primary/80"
            >
              See all reports
            </Link>
          </div>

          {recentActivity.length > 0 ? (
            <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-card">
              {recentActivity.map((log) => (
                <li key={log.id} className="space-y-2 px-5 py-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-base font-semibold text-foreground">
                        {log.recipient}
                      </p>
                      <p className="truncate text-sm text-muted-foreground">
                        {log.campaign_name}
                      </p>
                    </div>
                    <StatusBadge domain="delivery_log" status={log.status} />
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {formatDistanceToNow(new Date(log.sent_at), { addSuffix: true })}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              icon={Clock}
              title="No sending activity yet"
              description="Delivered, opened, and bounced emails will show up here once you send."
              compact
            />
          )}
        </section>
      </div>
    </div>
  );
}
