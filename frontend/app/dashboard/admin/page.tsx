'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Building2,
  CheckSquare,
  ChevronRight,
  FileText,
  Globe,
  Package,
  Users,
} from 'lucide-react';
import api from '@/config/axios';
import { getApiErrorMessage } from '@/config/api-error';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PageHeader } from '@/components/ui/page-header';
import { LoadingState } from '@/components/ui/loading-state';
import { ErrorState } from '@/components/ui/error-state';

interface DashboardStats {
  total_organizations: number;
  total_global_templates: number;
  total_template_usage: number;
  pending_approvals: number;
}

const QUICK_LINKS = [
  {
    href: '/dashboard/admin/templates',
    title: 'Shared templates',
    description: 'Create and manage templates available to organizations.',
    icon: FileText,
  },
  {
    href: '/dashboard/admin/approvals',
    title: 'Approvals',
    description: 'Review and approve or reject shared template submissions.',
    icon: CheckSquare,
  },
  {
    href: '/dashboard/admin/organizations',
    title: 'Organizations',
    description: 'View organizations and activate or deactivate accounts.',
    icon: Building2,
  },
  {
    href: '/dashboard/admin/packages',
    title: 'Plans',
    description: 'Configure sending limits and feature tiers for organizations.',
    icon: Package,
  },
  {
    href: '/dashboard/admin/domains',
    title: 'All domains',
    description: 'Monitor sending domains and suspend or reactivate sending.',
    icon: Globe,
  },
];

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<DashboardStats>({
    total_organizations: 0,
    total_global_templates: 0,
    total_template_usage: 0,
    pending_approvals: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await api.get('/campaigns/admin/templates/analytics/summary/');
      setStats({
        total_organizations: response.data?.data?.total_organizations ?? 0,
        total_global_templates: response.data?.data?.total_global_templates ?? 0,
        total_template_usage: response.data?.data?.total_template_usage ?? 0,
        pending_approvals: response.data?.data?.pending_approvals ?? 0,
      });
    } catch (err) {
      console.error(err);
      setError(
        getApiErrorMessage(
          err,
          'Unable to load platform summary metrics. Try again in a moment.'
        )
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const statCards = [
    {
      title: 'Organizations',
      value: stats.total_organizations,
      icon: Building2,
    },
    {
      title: 'Shared templates',
      value: stats.total_global_templates,
      icon: FileText,
    },
    {
      title: 'Template usage',
      value: stats.total_template_usage,
      icon: Users,
    },
    {
      title: 'Pending approvals',
      value: stats.pending_approvals,
      icon: CheckSquare,
    },
  ];

  return (
    <div className="space-y-8">
      <PageHeader
        title="Admin overview"
        description="Manage organizations, shared templates, approvals, plans, and sending domains."
      />

      {isLoading ? (
        <LoadingState label="Loading admin overview…" />
      ) : error ? (
        <ErrorState
          title="Could not load admin overview"
          message={error}
          onRetry={fetchStats}
        />
      ) : (
        <>
          <section aria-label="Platform summary" className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {statCards.map((stat) => {
              const Icon = stat.icon;
              return (
                <Card key={stat.title}>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-semibold text-muted-foreground">
                      {stat.title}
                    </CardTitle>
                    <Icon
                      className="h-5 w-5 shrink-0 text-muted-foreground"
                      aria-hidden="true"
                    />
                  </CardHeader>
                  <CardContent>
                    <p className="text-2xl font-bold tabular-nums text-foreground">
                      {(stat.value ?? 0).toLocaleString()}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </section>

          <section aria-labelledby="admin-quick-actions-heading" className="space-y-4">
            <h2
              id="admin-quick-actions-heading"
              className="text-xl font-semibold text-foreground"
            >
              Administration areas
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {QUICK_LINKS.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="group flex items-start justify-between gap-3 rounded-lg border border-border bg-card p-5 transition-colors hover:bg-muted focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-ring"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2 text-base font-semibold text-foreground">
                        <Icon
                          className="h-5 w-5 shrink-0 text-muted-foreground"
                          aria-hidden="true"
                        />
                        <span className="break-words">{item.title}</span>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {item.description}
                      </p>
                    </div>
                    <ChevronRight
                      className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground"
                      aria-hidden="true"
                    />
                  </Link>
                );
              })}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
