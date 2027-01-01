'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { EmailHtmlFrame } from '@/components/email/EmailHtmlFrame';
import {
  CheckCircle2,
  CheckSquare,
  Clock,
  Edit,
  Eye,
  FileEdit,
  Loader2,
  MoreVertical,
  Search,
  XCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import { fetchPendingApprovals, updateAdminTemplate } from '@/features/admin/api';
import { getApiErrorMessage } from '@/config/api-error';
import { formatDate, formatVersion, getCategoryInfo } from '@/config/template-utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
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
import { PageHeader } from '@/components/ui/page-header';
import { StatusBadge } from '@/components/ui/status-badge';
import { LoadingState } from '@/components/ui/loading-state';
import { ErrorState } from '@/components/ui/error-state';
import { EmptyState } from '@/components/ui/empty-state';

interface Template {
  id: string;
  template_name: string;
  email_subject: string;
  email_body?: string;
  category: string;
  is_global: boolean;
  approval_status: string;
  version: number;
  created_at: string;
  updated_at: string;
}

export default function PendingApprovalsPage() {
  const router = useRouter();
  const [templates, setTemplates] = useState<Template[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isUpdatingStatus, setIsUpdatingStatus] = useState<string | null>(null);

  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);

  const fetchTemplates = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchPendingApprovals<Template>();
      setTemplates(data);
    } catch (err) {
      console.error(err);
      setError(
        getApiErrorMessage(
          err,
          'Unable to load template submissions. Try again in a moment.'
        )
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTemplates();
  }, [fetchTemplates]);

  const handleUpdateApprovalStatus = async (
    template: Template,
    newStatus: string
  ) => {
    setIsUpdatingStatus(template.id);
    try {
      await updateAdminTemplate(template.id, {
        approval_status: newStatus,
      });

      if (newStatus === 'APPROVED') {
        toast.success(`Template "${template.template_name}" approved`);
      } else if (newStatus === 'REJECTED') {
        toast.success(`Template "${template.template_name}" rejected`);
      } else {
        toast.success('Template status updated');
      }

      fetchTemplates();
    } catch (err: unknown) {
      console.error(err);
      toast.error(getApiErrorMessage(err, 'Failed to update approval status'));
    } finally {
      setIsUpdatingStatus(null);
    }
  };

  const handleViewTemplate = (template: Template) => {
    setSelectedTemplate(template);
    setViewDialogOpen(true);
  };

  const handleEditTemplate = (template: Template) => {
    router.push(`/dashboard/admin/templates/${template.id}/edit`);
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredTemplates = templates.filter(
    (template) =>
      !normalizedQuery ||
      template.template_name.toLowerCase().includes(normalizedQuery) ||
      template.email_subject?.toLowerCase().includes(normalizedQuery)
  );

  const draftTemplates = filteredTemplates.filter(
    (t) => t.approval_status === 'DRAFT'
  );
  const pendingTemplates = filteredTemplates.filter(
    (t) => t.approval_status === 'PENDING_APPROVAL'
  );
  const rejectedTemplates = filteredTemplates.filter(
    (t) => t.approval_status === 'REJECTED'
  );

  const renderTemplateRow = (template: Template) => {
    const categoryInfo = getCategoryInfo(
      template.category?.toLowerCase() || 'other'
    );

    return (
      <div
        key={template.id}
        className="rounded-lg border border-border bg-card p-5 transition-colors hover:bg-muted/40"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-lg font-semibold text-foreground break-words">
                {template.template_name}
              </h3>
              <Badge variant="outline" className="tabular-nums">
                {formatVersion(template.version)}
              </Badge>
            </div>
            <p className="text-base text-muted-foreground break-words">
              {template.email_subject}
            </p>
            <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
              <Badge variant="secondary">{categoryInfo.label}</Badge>
              <StatusBadge
                domain="template_approval"
                status={template.approval_status}
              />
              <span>Created {formatDate(template.created_at)}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleViewTemplate(template)}
            >
              <Eye className="h-4 w-4" aria-hidden="true" />
              <span>View</span>
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleEditTemplate(template)}
            >
              <Edit className="h-4 w-4" aria-hidden="true" />
              <span>Edit</span>
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={isUpdatingStatus === template.id}
                  aria-label={`Change status for ${template.template_name}`}
                  title="Change status"
                >
                  {isUpdatingStatus === template.id ? (
                    <Loader2
                      className="h-4 w-4 animate-spin"
                      aria-hidden="true"
                    />
                  ) : (
                    <MoreVertical className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>Status</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Change status</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() =>
                    handleUpdateApprovalStatus(template, 'APPROVED')
                  }
                  className="text-success"
                >
                  <CheckCircle2 className="mr-2 h-4 w-4" aria-hidden="true" />
                  Approve
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() =>
                    handleUpdateApprovalStatus(template, 'REJECTED')
                  }
                  className="text-destructive"
                >
                  <XCircle className="mr-2 h-4 w-4" aria-hidden="true" />
                  Reject
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => handleUpdateApprovalStatus(template, 'DRAFT')}
                  disabled={template.approval_status === 'DRAFT'}
                >
                  <FileEdit className="mr-2 h-4 w-4" aria-hidden="true" />
                  Move to draft
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() =>
                    handleUpdateApprovalStatus(template, 'PENDING_APPROVAL')
                  }
                  disabled={template.approval_status === 'PENDING_APPROVAL'}
                >
                  <Clock className="mr-2 h-4 w-4" aria-hidden="true" />
                  Mark pending
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    );
  };

  const renderEmptyState = (status: 'draft' | 'pending' | 'rejected') => {
    const descriptions: Record<typeof status, string> = {
      draft: 'New shared template drafts will appear here for review.',
      pending: 'Shared templates awaiting approval will appear here.',
      rejected: 'Rejected template submissions will appear here.',
    };
    const titles: Record<typeof status, string> = {
      draft: 'No draft templates',
      pending: 'No pending templates',
      rejected: 'No rejected templates',
    };

    return (
      <EmptyState
        icon={CheckSquare}
        title={titles[status]}
        description={descriptions[status]}
      />
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Approvals"
        description="Review, approve, or reject shared template submissions."
      />

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-semibold text-muted-foreground">
              Draft
            </CardTitle>
            <FileEdit
              className="h-5 w-5 text-muted-foreground"
              aria-hidden="true"
            />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold tabular-nums text-foreground">
              {draftTemplates.length.toLocaleString()}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-semibold text-muted-foreground">
              Pending approval
            </CardTitle>
            <Clock className="h-5 w-5 text-warning" aria-hidden="true" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold tabular-nums text-foreground">
              {pendingTemplates.length.toLocaleString()}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-semibold text-muted-foreground">
              Rejected
            </CardTitle>
            <XCircle className="h-5 w-5 text-destructive" aria-hidden="true" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold tabular-nums text-foreground">
              {rejectedTemplates.length.toLocaleString()}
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
            id="approvals-search"
            type="search"
            aria-label="Search template submissions"
            placeholder="Search templates by name or subject…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <Badge variant="secondary" className="w-fit tabular-nums">
          {filteredTemplates.length.toLocaleString()} total
        </Badge>
      </div>

      {isLoading ? (
        <LoadingState label="Loading template submissions…" />
      ) : error ? (
        <ErrorState
          title="Could not load approvals"
          message={error}
          onRetry={fetchTemplates}
        />
      ) : (
        <Tabs defaultValue="draft" className="space-y-4">
          <TabsList className="h-auto flex-wrap justify-start">
            <TabsTrigger value="draft" className="tabular-nums">
              Draft ({draftTemplates.length})
            </TabsTrigger>
            <TabsTrigger value="pending" className="tabular-nums">
              Pending ({pendingTemplates.length})
            </TabsTrigger>
            <TabsTrigger value="rejected" className="tabular-nums">
              Rejected ({rejectedTemplates.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="draft" className="space-y-3">
            {draftTemplates.length === 0
              ? renderEmptyState('draft')
              : draftTemplates.map(renderTemplateRow)}
          </TabsContent>

          <TabsContent value="pending" className="space-y-3">
            {pendingTemplates.length === 0
              ? renderEmptyState('pending')
              : pendingTemplates.map(renderTemplateRow)}
          </TabsContent>

          <TabsContent value="rejected" className="space-y-3">
            {rejectedTemplates.length === 0
              ? renderEmptyState('rejected')
              : rejectedTemplates.map(renderTemplateRow)}
          </TabsContent>
        </Tabs>
      )}

      {/* View Template Dialog */}
      <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle className="text-xl break-words">
              {selectedTemplate?.template_name}
            </DialogTitle>
            <DialogDescription className="break-words">
              {selectedTemplate?.email_subject}
            </DialogDescription>
          </DialogHeader>

          {selectedTemplate && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-sm font-semibold text-muted-foreground">
                    Category
                  </p>
                  <p className="mt-1 text-base text-foreground">
                    {
                      getCategoryInfo(
                        selectedTemplate.category?.toLowerCase() || 'other'
                      ).label
                    }
                  </p>
                </div>
                <div>
                  <p className="text-sm font-semibold text-muted-foreground">
                    Status
                  </p>
                  <div className="mt-1">
                    <StatusBadge
                      domain="template_approval"
                      status={selectedTemplate.approval_status}
                    />
                  </div>
                </div>
                <div>
                  <p className="text-sm font-semibold text-muted-foreground">
                    Version
                  </p>
                  <p className="mt-1 text-base tabular-nums text-foreground">
                    {formatVersion(selectedTemplate.version)}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-semibold text-muted-foreground">
                    Created
                  </p>
                  <p className="mt-1 text-base text-foreground">
                    {formatDate(selectedTemplate.created_at)}
                  </p>
                </div>
              </div>

              {selectedTemplate.email_body && (
                <div>
                  <p className="text-sm font-semibold text-muted-foreground">
                    Email content preview
                  </p>
                  <EmailHtmlFrame
                    html={selectedTemplate.email_body}
                    title={selectedTemplate.template_name || 'Template preview'}
                    className="mt-2 h-[300px]"
                    minHeight={260}
                  />
                </div>
              )}
            </div>
          )}

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setViewDialogOpen(false)}>
              Close
            </Button>
            {selectedTemplate &&
              selectedTemplate.approval_status !== 'APPROVED' && (
                <>
                  <Button
                    variant="destructive"
                    onClick={() => {
                      handleUpdateApprovalStatus(selectedTemplate, 'REJECTED');
                      setViewDialogOpen(false);
                    }}
                  >
                    <XCircle className="h-4 w-4" aria-hidden="true" />
                    <span>Reject</span>
                  </Button>
                  <Button
                    variant="success"
                    onClick={() => {
                      handleUpdateApprovalStatus(selectedTemplate, 'APPROVED');
                      setViewDialogOpen(false);
                    }}
                  >
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    <span>Approve</span>
                  </Button>
                </>
              )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
