'use client';

import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import {
  BarChart3,
  Building2,
  Calendar,
  Clock,
  Copy,
  FileText,
  GitBranch,
  TrendingUp,
  Users,
} from 'lucide-react';
import { fetchAdminTemplateAnalytics } from '@/features/admin/api';
import { getApiErrorMessage } from '@/config/api-error';
import {
  formatDate,
  formatVersion,
  getCategoryInfo,
} from '@/config/template-utils';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { PageHeader } from '@/components/ui/page-header';
import { LoadingState } from '@/components/ui/loading-state';
import { ErrorState } from '@/components/ui/error-state';
import { EmptyState } from '@/components/ui/empty-state';
import { StatusBadge } from '@/components/ui/status-badge';

interface Organization {
  organization__id: string;
  organization__name: string;
  usage_count: number;
}

interface VersionDistribution {
  version: number;
  count: number;
}

interface UsageLog {
  id: string;
  organization_name?: string;
  user_name?: string;
  template_version_at_duplication: number;
  duplicated_at: string;
  duplicated_template_name?: string;
}

interface Template {
  id: string;
  template_name: string;
  email_subject: string;
  category: string;
  is_global: boolean;
  approval_status: string;
  version: number;
  usage_count: number;
  created_at: string;
  updated_at: string;
}

interface Analytics {
  total_usage: number;
  unique_organizations: number;
  organizations: Organization[];
  version_distribution: VersionDistribution[];
  recent_usage: UsageLog[];
  adoption_rate: number;
}

interface AnalyticsData {
  template: Template;
  analytics: Analytics;
}

export default function TemplateAnalyticsPage() {
  const params = useParams();
  const templateId = params.id as string;

  const [data, setData] = useState<AnalyticsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAnalytics = useCallback(async () => {
    if (!templateId) return;
    setIsLoading(true);
    setError(null);
    try {
      const analyticsData = await fetchAdminTemplateAnalytics<AnalyticsData>(templateId);
      setData(analyticsData);
    } catch (err) {
      console.error(err);
      setError(
        getApiErrorMessage(
          err,
          'Unable to load template analytics. Try again or return to shared templates.'
        )
      );
    } finally {
      setIsLoading(false);
    }
  }, [templateId]);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Template analytics"
          backHref="/dashboard/admin/templates"
          backLabel="Back to shared templates"
        />
        <LoadingState label="Loading template analytics…" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Template analytics"
          backHref="/dashboard/admin/templates"
          backLabel="Back to shared templates"
        />
        <ErrorState
          title="Could not load template analytics"
          message={error}
          onRetry={fetchAnalytics}
        />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Template analytics"
          backHref="/dashboard/admin/templates"
          backLabel="Back to shared templates"
        />
        <EmptyState
          icon={BarChart3}
          title="No analytics data"
          description="Analytics for this template are not available yet."
          action={
            <Button variant="outline" asChild>
              <Link href="/dashboard/admin/templates">
                Back to shared templates
              </Link>
            </Button>
          }
        />
      </div>
    );
  }

  const { template, analytics } = data;
  const categoryInfo = getCategoryInfo(
    template.category?.toLowerCase() || 'other'
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title={template.template_name}
        description={template.email_subject}
        backHref="/dashboard/admin/templates"
        backLabel="Back to shared templates"
        badge={
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={template.is_global ? 'default' : 'secondary'}>
              {template.is_global ? 'Shared' : 'Organization'}
            </Badge>
            <Badge variant="secondary">{categoryInfo.label}</Badge>
            <StatusBadge
              domain="template_approval"
              status={template.approval_status}
            />
          </div>
        }
      />

      {/* Quick Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-semibold text-muted-foreground">
              Total usage
            </CardTitle>
            <Copy
              className="h-5 w-5 text-muted-foreground"
              aria-hidden="true"
            />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold tabular-nums text-foreground">
              {analytics.total_usage.toLocaleString()}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Times duplicated
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-semibold text-muted-foreground">
              Organizations
            </CardTitle>
            <Building2
              className="h-5 w-5 text-muted-foreground"
              aria-hidden="true"
            />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold tabular-nums text-foreground">
              {analytics.unique_organizations.toLocaleString()}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Using this template
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-semibold text-muted-foreground">
              Adoption rate
            </CardTitle>
            <TrendingUp
              className="h-5 w-5 text-muted-foreground"
              aria-hidden="true"
            />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold tabular-nums text-foreground">
              {analytics.adoption_rate}%
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Of all organizations
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-semibold text-muted-foreground">
              Current version
            </CardTitle>
            <GitBranch
              className="h-5 w-5 text-muted-foreground"
              aria-hidden="true"
            />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold tabular-nums text-foreground">
              {formatVersion(template.version)}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">Latest version</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* Organizations Using Template */}
        <Card className="min-w-0">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl">
              <Building2
                className="h-5 w-5 shrink-0 text-muted-foreground"
                aria-hidden="true"
              />
              <span>Organizations using template</span>
            </CardTitle>
            <CardDescription>
              Organizations that have duplicated this template.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {analytics.organizations.length === 0 ? (
              <EmptyState
                compact
                icon={Users}
                title="No organizations yet"
                description="Organizations that copy this template will appear here."
              />
            ) : (
              <div className="space-y-3">
                {analytics.organizations.map((org, index) => (
                  <div
                    key={org.organization__id || index}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-muted/40 p-3"
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <Building2
                        className="h-4 w-4 shrink-0 text-muted-foreground"
                        aria-hidden="true"
                      />
                      <span className="font-medium text-foreground break-words">
                        {org.organization__name}
                      </span>
                    </div>
                    <Badge variant="secondary" className="tabular-nums">
                      {org.usage_count.toLocaleString()}{' '}
                      {org.usage_count === 1 ? 'use' : 'uses'}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Version Distribution */}
        <Card className="min-w-0">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl">
              <GitBranch
                className="h-5 w-5 shrink-0 text-muted-foreground"
                aria-hidden="true"
              />
              <span>Version distribution</span>
            </CardTitle>
            <CardDescription>
              Which versions organizations are currently using.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {analytics.version_distribution.length === 0 ? (
              <EmptyState
                compact
                icon={GitBranch}
                title="No version data"
                description="Version counts appear once organizations copy this template."
              />
            ) : (
              <div className="space-y-4">
                {analytics.version_distribution.map((item, index) => {
                  const percentage =
                    analytics.total_usage > 0
                      ? Math.round((item.count / analytics.total_usage) * 100)
                      : 0;
                  const isLatest = item.version === template.version;

                  return (
                    <div key={index} className="space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold tabular-nums text-foreground">
                            {formatVersion(item.version)}
                          </span>
                          {isLatest && (
                            <Badge variant="outline">Latest</Badge>
                          )}
                        </div>
                        <span className="tabular-nums text-muted-foreground">
                          {item.count.toLocaleString()} ({percentage}%)
                        </span>
                      </div>
                      <div
                        className="h-2.5 overflow-hidden rounded-full bg-muted"
                        role="progressbar"
                        aria-valuenow={percentage}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-label={`${formatVersion(item.version)} adoption`}
                      >
                        <div
                          className={`h-full rounded-full transition-[width] ${
                            isLatest ? 'bg-success' : 'bg-warning'
                          }`}
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Usage */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-xl">
            <Clock
              className="h-5 w-5 shrink-0 text-muted-foreground"
              aria-hidden="true"
            />
            <span>Recent usage</span>
          </CardTitle>
          <CardDescription>Latest template duplications.</CardDescription>
        </CardHeader>
        <CardContent>
          {analytics.recent_usage.length === 0 ? (
            <EmptyState
              compact
              icon={Calendar}
              title="No recent usage"
              description="Recent copies of this template will appear here."
            />
          ) : (
            <div className="space-y-3">
              {analytics.recent_usage.map((usage, index) => (
                <div
                  key={usage.id || index}
                  className="flex flex-col gap-3 rounded-lg border border-border p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <FileText
                      className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground"
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <p className="font-semibold text-foreground break-words">
                        {usage.duplicated_template_name || 'Duplicated template'}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                        {usage.organization_name && (
                          <span className="break-words">
                            {usage.organization_name}
                          </span>
                        )}
                        {usage.organization_name && usage.user_name && (
                          <span aria-hidden="true">·</span>
                        )}
                        {usage.user_name && (
                          <span className="break-words">{usage.user_name}</span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 sm:flex-col sm:items-end sm:gap-1 shrink-0">
                    <Badge variant="outline" className="tabular-nums">
                      {formatVersion(usage.template_version_at_duplication)}
                    </Badge>
                    <p className="text-sm text-muted-foreground">
                      {formatDate(usage.duplicated_at)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Template Info */}
      <Card>
        <CardHeader>
          <CardTitle className="text-xl">Template information</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <p className="text-sm font-semibold text-muted-foreground">
                Created
              </p>
              <p className="mt-1 text-base font-medium text-foreground">
                {formatDate(template.created_at)}
              </p>
            </div>
            <div>
              <p className="text-sm font-semibold text-muted-foreground">
                Last updated
              </p>
              <p className="mt-1 text-base font-medium text-foreground">
                {formatDate(template.updated_at)}
              </p>
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-muted-foreground">
                Template ID
              </p>
              <p className="mt-1 font-mono text-sm text-foreground break-all">
                {template.id}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
