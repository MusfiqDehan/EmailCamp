'use client';

import { useCallback, useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import type { AxiosError } from 'axios';
import api from '@/config/axios';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import {
  Play,
  Copy,
  Eye,
  AlertCircle,
  Clock,
  PauseCircle,
  Calendar,
  RotateCcw,
  LineChart,
  Filter,
  StopCircle,
} from 'lucide-react';
import { useRealtimeUpdates } from '@/hooks/useRealtimeUpdates';
import { Badge } from '@/components/ui/badge';
import { StatusBadge } from '@/components/ui/status-badge';
import { PageHeader } from '@/components/ui/page-header';
import { LoadingState } from '@/components/ui/loading-state';
import { ErrorState } from '@/components/ui/error-state';
import { EmptyState } from '@/components/ui/empty-state';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { CAMPAIGN_STATES } from '@/config/state-machines';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  CampaignTimelineChart,
  type CampaignTimelinePoint,
} from '@/components/dashboard/charts/campaign-timeline-chart';
import { EngagementFunnelChart } from '@/components/dashboard/charts/engagement-funnel-chart';

interface Campaign {
  id: string;
  name: string;
  description: string;
  subject: string;
  preview_text: string;
  status: string;
  tags: string[];
  total_recipients: number; // For backward compat if needed
  stats_total_recipients: number;
  stats_sent?: number;
  stats_delivered?: number;
  stats_opened?: number;
  stats_clicked?: number;
  stats_bounced?: number;
  scheduled_at: string | null;
  created_at: string;
  updated_at: string;
  email_template: unknown;
  email_template_name: string;
  email_provider: unknown;
  email_provider_name: string;
  settings: Record<string, unknown>;
}

interface CampaignAnalytics {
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

export default function CampaignDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [analytics, setAnalytics] = useState<CampaignAnalytics | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [previewContent, setPreviewContent] = useState<string | null>(null);
  const [isPreviewLoading, setIsPreviewLoading] = useState(false);
  const [launchDialogOpen, setLaunchDialogOpen] = useState(false);
  const [duplicateDialogOpen, setDuplicateDialogOpen] = useState(false);
  const [scheduleDialogOpen, setScheduleDialogOpen] = useState(false);
  const [duplicateName, setDuplicateName] = useState('');
  const [scheduledDateTime, setScheduledDateTime] = useState('');
  const [isScheduling, setIsScheduling] = useState(false);
  const [resetDialogOpen, setResetDialogOpen] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);

  // Real-time updates
  const { onCampaignStatusUpdate } = useRealtimeUpdates();

  const fetchCampaign = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await api.get(`/campaigns/${id}/`);
      setCampaign(response.data);
      try {
        const analyticsRes = await api.get(`/campaigns/${id}/analytics/`);
        setAnalytics(analyticsRes.data);
      } catch {
        // Analytics may be empty for drafts
        setAnalytics(null);
      }
    } catch (err) {
      console.error(err);
      setError('Could not load this campaign. Check your connection and try again.');
      toast.error('Failed to fetch campaign details');
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (id) {
      fetchCampaign();
    }
  }, [id, fetchCampaign]);

  // Subscribe to real-time campaign status updates
  useEffect(() => {
    if (!id) return;

    const unsubscribe = onCampaignStatusUpdate(id, (update) => {
      setCampaign((prev) => {
        if (!prev) return null;

        const hasStatusChange = prev.status !== update.status;

        if (hasStatusChange) {
          toast.info(`Campaign status changed: ${prev.status} → ${update.status}`, {
            duration: 3001,
          });
        }

        return {
          ...prev,
          status: update.status,
          stats_sent: update.stats_sent,
          stats_delivered: update.stats_delivered,
          stats_opened: update.stats_opened,
          stats_clicked: update.stats_clicked,
          stats_total_recipients: update.stats_total_recipients,
          updated_at: update.updated_at,
        };
      });
    });

    return unsubscribe;
  }, [id, onCampaignStatusUpdate]);

  const handlePreview = async () => {
    setIsPreviewLoading(true);
    try {
      const response = await api.post(`/campaigns/${id}/preview/`);
      setPreviewContent(response.data.html_content || response.data.preview_url);
      toast.success('Preview generated');
    } catch (err: unknown) {
      console.error(err);
      const axiosError = err as AxiosError<{ error?: string }>;
      toast.error(axiosError.response?.data?.error || 'Failed to generate preview');
    } finally {
      setIsPreviewLoading(false);
    }
  };

  const handleLaunchClick = () => {
    setLaunchDialogOpen(true);
  };

  const handleLaunchConfirm = async () => {
    setLaunchDialogOpen(false);
    try {
      await api.post(`/campaigns/${id}/launch/`);
      toast.success('Campaign launched successfully!');
      fetchCampaign();
    } catch (err: unknown) {
      console.error(err);
      const axiosError = err as AxiosError<{ error?: string }>;
      toast.error(axiosError.response?.data?.error || 'Failed to launch campaign');
    }
  };

  const handleDuplicateClick = () => {
    setDuplicateName(`${campaign?.name} (Copy)`);
    setDuplicateDialogOpen(true);
  };

  const handleScheduleClick = () => {
    // Set default to tomorrow at 9 AM local time
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(9, 0, 0, 0);

    // Get local ISO string for datetime-local input (YYYY-MM-DDTHH:mm)
    const tzOffset = tomorrow.getTimezoneOffset() * 60000;
    const localISOTime = new Date(tomorrow.getTime() - tzOffset).toISOString().slice(0, 16);

    setScheduledDateTime(localISOTime);
    setScheduleDialogOpen(true);
  };

  const handleScheduleConfirm = async () => {
    if (!scheduledDateTime) {
      toast.error('Please select a date and time');
      return;
    }

    const scheduledDate = new Date(scheduledDateTime);
    if (scheduledDate <= new Date()) {
      toast.error('Scheduled time must be in the future');
      return;
    }

    setIsScheduling(true);
    try {
      await api.post(`/campaigns/${id}/schedule/`, {
        scheduled_at: scheduledDateTime,
      });
      toast.success('Campaign scheduled successfully!');
      setScheduleDialogOpen(false);
      fetchCampaign();
    } catch (err: unknown) {
      console.error(err);
      const axiosError = err as AxiosError<{ error?: string }>;
      toast.error(axiosError.response?.data?.error || 'Failed to schedule campaign');
    } finally {
      setIsScheduling(false);
    }
  };

  const handleDuplicateConfirm = async () => {
    if (!duplicateName.trim()) return;
    setDuplicateDialogOpen(false);

    try {
      const response = await api.post(`/campaigns/${id}/duplicate/`, {
        new_name: duplicateName,
      });
      toast.success('Campaign duplicated!');
      router.push(`/dashboard/campaigns/${response.data.id}`);
    } catch (err: unknown) {
      console.error(err);
      const axiosError = err as AxiosError<{ error?: string }>;
      toast.error(axiosError.response?.data?.error || 'Failed to duplicate campaign');
    }
  };

  const handleResetClick = () => {
    setResetDialogOpen(true);
  };

  const handleResetConfirm = async () => {
    setIsResetting(true);
    try {
      const response = await api.post(`/campaigns/${id}/reset/`);
      toast.success(response.data.message || 'Campaign reset to draft');
      setResetDialogOpen(false);
      fetchCampaign();
    } catch (err: unknown) {
      console.error(err);
      const axiosError = err as AxiosError<{ error?: string }>;
      toast.error(axiosError.response?.data?.error || 'Failed to reset campaign');
    } finally {
      setIsResetting(false);
    }
  };

  const handlePause = async () => {
    setIsTransitioning(true);
    try {
      const response = await api.post(`/campaigns/${id}/pause/`);
      toast.success(response.data.message || 'Campaign paused');
      fetchCampaign();
    } catch (err: unknown) {
      const axiosError = err as AxiosError<{ error?: string }>;
      toast.error(axiosError.response?.data?.error || 'Failed to pause campaign');
    } finally {
      setIsTransitioning(false);
    }
  };

  const handleResume = async () => {
    setIsTransitioning(true);
    try {
      const response = await api.post(`/campaigns/${id}/resume/`);
      toast.success(response.data.message || 'Campaign resumed');
      fetchCampaign();
    } catch (err: unknown) {
      const axiosError = err as AxiosError<{ error?: string }>;
      toast.error(axiosError.response?.data?.error || 'Failed to resume campaign');
    } finally {
      setIsTransitioning(false);
    }
  };

  const handleCancelConfirm = async () => {
    setIsCancelling(true);
    try {
      const response = await api.post(`/campaigns/${id}/cancel/`);
      toast.success(response.data.message || 'Campaign cancelled');
      setCancelDialogOpen(false);
      fetchCampaign();
    } catch (err: unknown) {
      const axiosError = err as AxiosError<{ error?: string }>;
      toast.error(axiosError.response?.data?.error || 'Failed to cancel campaign');
    } finally {
      setIsCancelling(false);
    }
  };

  if (isLoading) {
    return <LoadingState label="Loading campaign…" />;
  }

  if (error) {
    return (
      <div className="mx-auto max-w-6xl space-y-6">
        <PageHeader
          title="Campaign"
          backHref="/dashboard/campaigns"
          backLabel="Back to campaigns"
        />
        <ErrorState message={error} onRetry={fetchCampaign} />
      </div>
    );
  }

  if (!campaign) {
    return (
      <div className="mx-auto max-w-6xl space-y-6">
        <PageHeader
          title="Campaign not found"
          backHref="/dashboard/campaigns"
          backLabel="Back to campaigns"
        />
        <ErrorState
          title="Campaign not found"
          message="This campaign may have been deleted or the link is no longer valid."
        />
      </div>
    );
  }

  const statusLabel = CAMPAIGN_STATES[campaign.status]?.label || campaign.status;

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-16">
      <PageHeader
        title={campaign.name}
        description={campaign.description || 'No description provided'}
        backHref="/dashboard/campaigns"
        backLabel="Back to campaigns"
        badge={<StatusBadge domain="campaign" status={campaign.status} />}
        actions={
          <>
            <Button variant="outline" onClick={handleDuplicateClick}>
              <Copy className="h-4 w-4" aria-hidden="true" />
              <span>Duplicate</span>
            </Button>
            <Button variant="outline" onClick={handlePreview} disabled={isPreviewLoading}>
              <Eye className="h-4 w-4" aria-hidden="true" />
              <span>{isPreviewLoading ? 'Generating…' : 'Preview content'}</span>
            </Button>
            {campaign.status === 'DRAFT' && (
              <>
                <Button variant="outline" onClick={handleScheduleClick}>
                  <Calendar className="h-4 w-4" aria-hidden="true" />
                  <span>Schedule</span>
                </Button>
                <Button onClick={handleLaunchClick}>
                  <Play className="h-4 w-4" aria-hidden="true" />
                  <span>Launch campaign</span>
                </Button>
              </>
            )}
            {campaign.status === 'SCHEDULED' && (
              <Button onClick={handleLaunchClick}>
                <Play className="h-4 w-4" aria-hidden="true" />
                <span>Launch now</span>
              </Button>
            )}
            {campaign.status === 'SENDING' && (
              <Button variant="outline" onClick={handlePause} disabled={isTransitioning}>
                <PauseCircle className="h-4 w-4" aria-hidden="true" />
                <span>Pause</span>
              </Button>
            )}
            {campaign.status === 'PAUSED' && (
              <Button onClick={handleResume} disabled={isTransitioning}>
                <Play className="h-4 w-4" aria-hidden="true" />
                <span>Resume</span>
              </Button>
            )}
            {['DRAFT', 'SCHEDULED', 'SENDING', 'PAUSED', 'FAILED'].includes(campaign.status) && (
              <Button
                variant="outline"
                onClick={() => setCancelDialogOpen(true)}
                className="border-destructive/40 text-destructive hover:bg-destructive/10"
              >
                <StopCircle className="h-4 w-4" aria-hidden="true" />
                <span>Cancel</span>
              </Button>
            )}
            {['SCHEDULED', 'SENDING', 'PAUSED', 'CANCELLED', 'FAILED'].includes(
              campaign.status
            ) && (
              <Button
                variant="outline"
                onClick={handleResetClick}
                className="border-warning/40 text-warning hover:bg-warning/10"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Reset to draft</span>
              </Button>
            )}
          </>
        }
      />

      {campaign.status === 'SCHEDULED' && (
        <div className="flex items-start gap-3 rounded-lg border border-info/30 bg-info/10 px-4 py-3 text-sm text-foreground">
          <Clock className="mt-0.5 h-4 w-4 shrink-0 text-info" aria-hidden="true" />
          <p>
            <span className="font-semibold">Scheduled to send:</span>{' '}
            <span className="tabular-nums">
              {campaign.scheduled_at ? new Date(campaign.scheduled_at).toLocaleString() : 'N/A'}
            </span>
          </p>
        </div>
      )}

      {CAMPAIGN_STATES[campaign.status]?.recoveryHint && campaign.status !== 'SENT' && (
        <div className="flex items-start gap-3 rounded-lg border border-warning/30 bg-warning/10 px-4 py-3 text-sm text-foreground">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-warning" aria-hidden="true" />
          <p>{CAMPAIGN_STATES[campaign.status].recoveryHint}</p>
        </div>
      )}

      {analytics &&
        (analytics.totals.sent > 0 || (analytics.timeline && analytics.timeline.length > 0)) && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <Card className="min-w-0 lg:col-span-2">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-xl">
                  <LineChart className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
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
                  <Filter className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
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
        )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="min-w-0 space-y-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-xl">Email content</CardTitle>
              <CardDescription>Generated subject and preview text</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1">
                <p className="text-sm font-semibold text-muted-foreground">Subject line</p>
                <p className="break-words text-lg font-semibold text-foreground">
                  {campaign.subject}
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-sm font-semibold text-muted-foreground">Preview text</p>
                <p className="break-words border-l-2 border-border pl-3 text-base text-muted-foreground">
                  {campaign.preview_text || 'No preview text set'}
                </p>
              </div>
            </CardContent>
          </Card>

          <Tabs defaultValue="preview">
            <TabsList className="h-auto w-full flex-wrap justify-start gap-1">
              <TabsTrigger value="preview">Live preview</TabsTrigger>
              <TabsTrigger value="details">Technical details</TabsTrigger>
            </TabsList>
            <TabsContent value="preview" className="mt-4">
              {previewContent ? (
                <Card>
                  <CardContent className="pt-6">
                    <div className="min-h-[400px] overflow-auto rounded-lg border border-border bg-card">
                      <div
                        dangerouslySetInnerHTML={{ __html: previewContent }}
                        className="prose prose-sm max-w-none break-words p-6 dark:prose-invert"
                      />
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <EmptyState
                  icon={Eye}
                  title="Preview not generated yet"
                  description='Select "Preview content" to view the rendered email.'
                  action={
                    <Button variant="outline" onClick={handlePreview} disabled={isPreviewLoading}>
                      <Eye className="h-4 w-4" aria-hidden="true" />
                      <span>{isPreviewLoading ? 'Generating…' : 'Generate preview'}</span>
                    </Button>
                  }
                />
              )}
            </TabsContent>
            <TabsContent value="details" className="mt-4">
              <Card>
                <CardContent className="pt-6">
                  <dl className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2">
                    <div className="min-w-0">
                      <dt className="text-sm font-semibold text-muted-foreground">Template</dt>
                      <dd className="mt-1 break-words text-base font-semibold text-foreground">
                        {campaign.email_template_name || 'N/A'}
                      </dd>
                    </div>
                    <div className="min-w-0">
                      <dt className="text-sm font-semibold text-muted-foreground">Provider</dt>
                      <dd className="mt-1 break-words text-base font-semibold text-foreground">
                        {campaign.email_provider_name || 'N/A'}
                      </dd>
                    </div>
                    <div className="min-w-0">
                      <dt className="text-sm font-semibold text-muted-foreground">Tags</dt>
                      <dd className="mt-1 flex flex-wrap gap-1.5 text-base text-foreground">
                        {campaign.tags && campaign.tags.length > 0
                          ? campaign.tags.map((tag) => (
                              <Badge key={tag} variant="secondary">
                                {tag}
                              </Badge>
                            ))
                          : 'None'}
                      </dd>
                    </div>
                    <div className="min-w-0">
                      <dt className="text-sm font-semibold text-muted-foreground">Created</dt>
                      <dd className="mt-1 text-base text-foreground tabular-nums">
                        {new Date(campaign.created_at).toLocaleString()}
                      </dd>
                    </div>
                  </dl>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        <div className="min-w-0 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-xl">Campaign status</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-muted/50 p-3">
                <span className="text-sm font-semibold text-foreground">Current status</span>
                <StatusBadge domain="campaign" status={campaign.status} />
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 text-sm">
                  <span className="text-muted-foreground">Recipients</span>
                  <span className="font-bold text-foreground tabular-nums">
                    {(campaign.stats_total_recipients || 0).toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 text-sm">
                  <span className="text-muted-foreground">Sent</span>
                  <span className="font-bold text-foreground tabular-nums">
                    {(analytics?.totals?.sent ?? campaign.stats_sent ?? 0).toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 text-sm">
                  <span className="text-muted-foreground">Open rate</span>
                  <span className="font-bold text-primary tabular-nums">
                    {analytics?.totals?.open_rate ?? 0}%
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 text-sm">
                  <span className="text-muted-foreground">Click rate</span>
                  <span className="font-bold text-primary tabular-nums">
                    {analytics?.totals?.click_rate ?? 0}%
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 text-sm">
                  <span className="text-muted-foreground">Bounce rate</span>
                  <span className="font-bold text-warning tabular-nums">
                    {analytics?.totals?.bounce_rate ?? 0}%
                  </span>
                </div>
                {analytics?.engagement && (
                  <>
                    <div className="border-t border-border pt-3" />
                    <div className="flex items-center justify-between gap-2 text-sm">
                      <span className="text-muted-foreground">Total opens</span>
                      <span className="font-bold text-foreground tabular-nums">
                        {analytics.engagement.total_opens.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2 text-sm">
                      <span className="text-muted-foreground">Total clicks</span>
                      <span className="font-bold text-foreground tabular-nums">
                        {analytics.engagement.total_clicks.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2 text-sm">
                      <span className="text-muted-foreground">Hard / soft bounces</span>
                      <span className="font-bold text-foreground tabular-nums">
                        {analytics.engagement.hard_bounces.toLocaleString()} /{' '}
                        {analytics.engagement.soft_bounces.toLocaleString()}
                      </span>
                    </div>
                  </>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-xl">Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {campaign.settings &&
                Object.entries(campaign.settings).map(([key, value]) => (
                  <div
                    key={key}
                    className="flex flex-wrap items-center justify-between gap-2 py-1 text-sm"
                  >
                    <span className="min-w-0 break-words capitalize text-muted-foreground">
                      {key.replace(/_/g, ' ')}
                    </span>
                    <Badge variant={value ? 'outline' : 'secondary'}>{String(value)}</Badge>
                  </div>
                ))}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Launch Confirmation Dialog */}
      <ConfirmDialog
        open={launchDialogOpen}
        onOpenChange={setLaunchDialogOpen}
        title="Launch campaign"
        description={`Start sending "${campaign.name}" to your selected contact lists now?`}
        confirmLabel="Launch now"
        onConfirm={handleLaunchConfirm}
      />

      {/* Duplicate Dialog */}
      <Dialog open={duplicateDialogOpen} onOpenChange={setDuplicateDialogOpen}>
        <DialogContent className="w-[calc(100vw-2rem)] max-h-[90dvh] overflow-y-auto sm:w-full">
          <DialogHeader>
            <DialogTitle>Duplicate campaign</DialogTitle>
            <DialogDescription>
              Create a copy of this campaign with a new name.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2 py-4">
            <Label htmlFor="duplicateName">Campaign name</Label>
            <Input
              id="duplicateName"
              value={duplicateName}
              onChange={(e) => setDuplicateName(e.target.value)}
              placeholder="Enter campaign name"
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleDuplicateConfirm();
              }}
            />
          </div>
          <DialogFooter className="gap-2 sm:gap-2">
            <Button variant="outline" onClick={() => setDuplicateDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleDuplicateConfirm} disabled={!duplicateName.trim()}>
              Duplicate
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Schedule Dialog */}
      <Dialog open={scheduleDialogOpen} onOpenChange={setScheduleDialogOpen}>
        <DialogContent className="w-[calc(100vw-2rem)] max-h-[90dvh] overflow-y-auto sm:w-full">
          <DialogHeader>
            <DialogTitle>Schedule campaign</DialogTitle>
            <DialogDescription>
              Choose when you want this campaign to be sent.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="scheduledAt">Send date and time</Label>
              <Input
                id="scheduledAt"
                type="datetime-local"
                value={scheduledDateTime}
                onChange={(e) => setScheduledDateTime(e.target.value)}
                min={new Date(
                  new Date().getTime() - new Date().getTimezoneOffset() * 60000
                )
                  .toISOString()
                  .slice(0, 16)}
              />
              <p className="text-sm text-muted-foreground">
                Select a future date and time for the campaign to be sent.
              </p>
            </div>
            {scheduledDateTime && (
              <div className="rounded-lg border border-border bg-muted/50 p-3">
                <p className="text-sm text-muted-foreground">Campaign will be sent on:</p>
                <p className="mt-1 text-base font-semibold text-foreground tabular-nums">
                  {new Date(scheduledDateTime).toLocaleString(undefined, {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              </div>
            )}
          </div>
          <DialogFooter className="gap-2 sm:gap-2">
            <Button variant="outline" onClick={() => setScheduleDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleScheduleConfirm}
              disabled={!scheduledDateTime || isScheduling}
            >
              {isScheduling ? 'Scheduling…' : 'Schedule campaign'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reset Campaign Dialog */}
      <AlertDialog open={resetDialogOpen} onOpenChange={setResetDialogOpen}>
        <AlertDialogContent className="w-[calc(100vw-2rem)] max-h-[90dvh] overflow-y-auto sm:w-full">
          <AlertDialogHeader>
            <AlertDialogTitle>Reset campaign to draft</AlertDialogTitle>
            <AlertDialogDescription>
              This returns the campaign to draft status and clears any scheduled send time. Use
              this if the campaign is stuck or you want to make changes before sending.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="my-2 space-y-1 rounded-lg border border-warning/30 bg-warning/10 p-4 text-sm text-foreground">
            <p>
              <span className="font-semibold">Current status:</span> {statusLabel}
            </p>
            <p className="text-muted-foreground">
              After resetting, you can edit and re-launch or re-schedule the campaign.
            </p>
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isResetting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleResetConfirm}
              disabled={isResetting}
              className="bg-warning text-warning-foreground hover:bg-warning/90"
            >
              {isResetting ? 'Resetting…' : 'Reset to draft'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <ConfirmDialog
        open={cancelDialogOpen}
        onOpenChange={setCancelDialogOpen}
        title="Cancel campaign"
        description={`Cancel "${campaign.name}"? Remaining unsent recipients will not receive emails, and any scheduled send will be removed.`}
        confirmLabel="Cancel campaign"
        variant="destructive"
        busy={isCancelling}
        onConfirm={handleCancelConfirm}
      />
    </div>
  );
}
