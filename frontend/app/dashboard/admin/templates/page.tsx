'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  BarChart3,
  CheckCircle2,
  Clock,
  Edit,
  Eye,
  FileEdit,
  FileText,
  Plus,
  Search,
  Trash2,
  TrendingUp,
  Users,
  XCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import api from '@/config/axios';
import { getApiErrorMessage } from '@/config/api-error';
import { TEMPLATE_CATEGORIES } from '@/config/constants';
import {
  formatDate,
  formatVersion,
  getCategoryInfo,
} from '@/config/template-utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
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
import { StatusBadge } from '@/components/ui/status-badge';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';

interface Template {
  id: string;
  template_name: string;
  email_subject: string;
  category: string;
  is_global: boolean;
  is_published: boolean;
  approval_status: string;
  version: number;
  usage_count: number;
  created_at: string;
  updated_at: string;
  email_body?: string;
  text_body?: string;
  preview_text?: string;
  description?: string;
  organization?: {
    id: string;
    name: string;
  };
}

const normalizeToLower = (value?: string | null) =>
  typeof value === 'string' ? value.toLowerCase() : '';

const APPROVAL_STATUS_OPTIONS = [
  {
    value: 'DRAFT',
    label: 'Draft',
    icon: FileEdit,
    color: 'text-muted-foreground',
  },
  {
    value: 'PENDING_APPROVAL',
    label: 'Pending approval',
    icon: Clock,
    color: 'text-warning',
  },
  {
    value: 'APPROVED',
    label: 'Approved',
    icon: CheckCircle2,
    color: 'text-success',
  },
  {
    value: 'REJECTED',
    label: 'Rejected',
    icon: XCircle,
    color: 'text-destructive',
  },
];

export default function AdminTemplatesPage() {
  const router = useRouter();
  const [templates, setTemplates] = useState<Template[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);

  const [templateToDelete, setTemplateToDelete] = useState<Template | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [isUpdatingStatus, setIsUpdatingStatus] = useState<string | null>(null);

  const fetchTemplates = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const params: Record<string, string> = {};
      if (selectedCategory !== 'all') {
        params.category = selectedCategory;
      }
      const response = await api.get('/campaigns/admin/templates/', { params });
      const rawTemplates: unknown[] = Array.isArray(response?.data?.data)
        ? response.data.data
        : [];

      const sanitizedTemplates: Template[] = rawTemplates
        .filter(
          (template: unknown): template is Record<string, unknown> =>
            typeof template === 'object' &&
            template !== null &&
            typeof (template as Record<string, unknown>).id === 'string'
        )
        .map((template: Record<string, unknown>) => ({
          ...(template as unknown as Template),
          template_name:
            (template.template_name as string | undefined) ?? 'Untitled template',
          email_subject:
            (template.email_subject as string | undefined) ?? 'No subject provided',
          category: (template.category as string | undefined) ?? 'OTHER',
          approval_status:
            (template.approval_status as string | undefined) ?? 'PENDING_APPROVAL',
          version: Number(template.version ?? 1),
          usage_count: Number(template.usage_count ?? 0),
          created_at:
            (template.created_at as string | undefined) ??
            (template.updated_at as string | undefined) ??
            '',
          updated_at:
            (template.updated_at as string | undefined) ??
            (template.created_at as string | undefined) ??
            '',
          is_global: Boolean(template.is_global),
          is_published: Boolean(template.is_published),
        }));

      setTemplates(sanitizedTemplates);
    } catch (err) {
      console.error(err);
      setError(
        getApiErrorMessage(err, 'Unable to load templates. Try again in a moment.')
      );
    } finally {
      setIsLoading(false);
    }
  }, [selectedCategory]);

  useEffect(() => {
    fetchTemplates();
  }, [fetchTemplates]);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredTemplates = templates.filter((template) => {
    if (!normalizedQuery) {
      return true;
    }

    return (
      normalizeToLower(template?.template_name).includes(normalizedQuery) ||
      normalizeToLower(template?.email_subject).includes(normalizedQuery)
    );
  });

  // Shared templates tab shows APPROVED global templates; drafts/pending/rejected live in Approvals
  const globalTemplates = filteredTemplates.filter(
    (t) => t.is_global && t.approval_status === 'APPROVED'
  );
  const orgTemplates = filteredTemplates.filter((t) => !t.is_global);
  const totalUsage = templates.reduce((sum, t) => sum + t.usage_count, 0);

  const handleViewTemplate = (template: Template) => {
    setSelectedTemplate(template);
    setViewDialogOpen(true);
  };

  const handleEditTemplate = (template: Template) => {
    router.push(`/dashboard/admin/templates/${template.id}/edit`);
  };

  const handleDeleteClick = (template: Template) => {
    setTemplateToDelete(template);
  };

  const handleDeleteConfirm = async () => {
    if (!templateToDelete) return;

    setIsDeleting(true);
    try {
      await api.delete(`/campaigns/admin/templates/${templateToDelete.id}/`);
      toast.success('Template deleted');
      setTemplateToDelete(null);
      fetchTemplates();
    } catch (err: unknown) {
      console.error(err);
      toast.error(getApiErrorMessage(err, 'Failed to delete template'));
    } finally {
      setIsDeleting(false);
    }
  };

  const handleViewAnalytics = (template: Template) => {
    router.push(`/dashboard/admin/templates/${template.id}/analytics`);
  };

  const handleUpdateApprovalStatus = async (
    template: Template,
    newStatus: string
  ) => {
    setIsUpdatingStatus(template.id);
    try {
      await api.patch(`/campaigns/admin/templates/${template.id}/`, {
        approval_status: newStatus,
      });
      toast.success(
        `Template status updated to ${newStatus.replaceAll('_', ' ').toLowerCase()}`
      );
      fetchTemplates();
    } catch (err: unknown) {
      console.error(err);
      toast.error(getApiErrorMessage(err, 'Failed to update approval status'));
    } finally {
      setIsUpdatingStatus(null);
    }
  };

  const deleteDescription = templateToDelete
    ? templateToDelete.usage_count > 0
      ? `Delete "${templateToDelete.template_name}"? This template has been used ${templateToDelete.usage_count} ${templateToDelete.usage_count === 1 ? 'time' : 'times'}. Deleting it cannot be undone.`
      : `Delete "${templateToDelete.template_name}"? This permanently removes the template and cannot be undone.`
    : '';

  return (
    <div className="space-y-6">
      <PageHeader
        title="Shared templates"
        description="Manage approved shared templates and inspect organization templates."
        actions={
          <Button asChild>
            <Link href="/dashboard/admin/templates/create">
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>New shared template</span>
            </Link>
          </Button>
        }
      />

      {/* Quick Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-semibold text-muted-foreground">
              Total templates
            </CardTitle>
            <FileText
              className="h-5 w-5 text-muted-foreground"
              aria-hidden="true"
            />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold tabular-nums text-foreground">
              {templates.length.toLocaleString()}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-semibold text-muted-foreground">
              Shared templates
            </CardTitle>
            <FileText
              className="h-5 w-5 text-muted-foreground"
              aria-hidden="true"
            />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold tabular-nums text-foreground">
              {globalTemplates.length.toLocaleString()}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-semibold text-muted-foreground">
              Organization templates
            </CardTitle>
            <Users className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold tabular-nums text-foreground">
              {orgTemplates.length.toLocaleString()}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-semibold text-muted-foreground">
              Total usage
            </CardTitle>
            <TrendingUp className="h-5 w-5 text-success" aria-hidden="true" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold tabular-nums text-foreground">
              {totalUsage.toLocaleString()}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1 sm:max-w-md">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            id="admin-templates-search"
            type="search"
            aria-label="Search templates by name or subject"
            placeholder="Search templates…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex items-center gap-2">
          <Label
            htmlFor="admin-template-category"
            className="text-sm font-medium text-muted-foreground shrink-0"
          >
            Category
          </Label>
          <Select value={selectedCategory} onValueChange={setSelectedCategory}>
            <SelectTrigger
              id="admin-template-category"
              className="w-full sm:w-[200px]"
            >
              <SelectValue placeholder="All categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All categories</SelectItem>
              {TEMPLATE_CATEGORIES.map((cat) => (
                <SelectItem key={cat.value} value={cat.value}>
                  {cat.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {isLoading ? (
        <LoadingState label="Loading templates…" />
      ) : error ? (
        <ErrorState
          title="Could not load templates"
          message={error}
          onRetry={fetchTemplates}
        />
      ) : (
        <Tabs defaultValue="global" className="space-y-4">
          <TabsList className="h-auto flex-wrap justify-start">
            <TabsTrigger value="global" className="tabular-nums">
              Shared templates ({globalTemplates.length})
            </TabsTrigger>
            <TabsTrigger value="organizations" className="tabular-nums">
              Organization templates ({orgTemplates.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="global" className="space-y-4">
            {globalTemplates.length === 0 ? (
              <EmptyState
                icon={FileText}
                title="No shared templates"
                description="Create your first shared template to make it available across organizations."
                action={
                  <Button asChild>
                    <Link href="/dashboard/admin/templates/create">
                      <Plus className="h-4 w-4" aria-hidden="true" />
                      <span>New shared template</span>
                    </Link>
                  </Button>
                }
              />
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {globalTemplates.map((template) => {
                  const categoryInfo = getCategoryInfo(
                    template.category.toLowerCase()
                  );
                  return (
                    <Card
                      key={template.id}
                      className="flex flex-col justify-between"
                    >
                      <CardHeader>
                        <div className="space-y-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <Badge variant="secondary">
                              {categoryInfo.label}
                            </Badge>
                            <Badge variant="outline" className="tabular-nums">
                              {formatVersion(template.version)}
                            </Badge>
                          </div>
                          <CardTitle className="text-lg break-words">
                            {template.template_name}
                          </CardTitle>
                          <p className="text-sm text-muted-foreground break-words">
                            {template.email_subject}
                          </p>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="space-y-2 text-sm">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-muted-foreground">Status</span>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-auto p-0 hover:bg-transparent"
                                  disabled={isUpdatingStatus === template.id}
                                  aria-label={`Change approval status for ${template.template_name}`}
                                  title="Change approval status"
                                >
                                  <StatusBadge
                                    domain="template_approval"
                                    status={template.approval_status}
                                    labelOverride={
                                      isUpdatingStatus === template.id
                                        ? 'Updating…'
                                        : undefined
                                    }
                                  />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuLabel>
                                  Change status
                                </DropdownMenuLabel>
                                <DropdownMenuSeparator />
                                {APPROVAL_STATUS_OPTIONS.map((option) => {
                                  const Icon = option.icon;
                                  const isActive =
                                    template.approval_status === option.value;
                                  return (
                                    <DropdownMenuItem
                                      key={option.value}
                                      onClick={() =>
                                        handleUpdateApprovalStatus(
                                          template,
                                          option.value
                                        )
                                      }
                                      disabled={isActive}
                                      className={isActive ? 'bg-muted' : ''}
                                    >
                                      <Icon
                                        className={`mr-2 h-4 w-4 ${option.color}`}
                                        aria-hidden="true"
                                      />
                                      <span>{option.label}</span>
                                      {isActive && (
                                        <span className="ml-auto text-sm text-muted-foreground">
                                          (current)
                                        </span>
                                      )}
                                    </DropdownMenuItem>
                                  );
                                })}
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-muted-foreground">Usage</span>
                            <span className="font-medium tabular-nums text-foreground">
                              {template.usage_count.toLocaleString()}{' '}
                              {template.usage_count === 1 ? 'time' : 'times'}
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-muted-foreground">
                              Updated
                            </span>
                            <span className="text-sm text-foreground">
                              {formatDate(template.updated_at)}
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 pt-2">
                          <Button
                            variant="outline"
                            size="sm"
                            className="flex-1"
                            onClick={() => handleViewTemplate(template)}
                          >
                            <Eye className="h-4 w-4" aria-hidden="true" />
                            <span>View</span>
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            className="flex-1"
                            onClick={() => handleEditTemplate(template)}
                          >
                            <Edit className="h-4 w-4" aria-hidden="true" />
                            <span>Edit</span>
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleViewAnalytics(template)}
                            aria-label={`View analytics for ${template.template_name}`}
                            title="View analytics"
                          >
                            <BarChart3 className="h-4 w-4" aria-hidden="true" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-destructive hover:text-destructive"
                            onClick={() => handleDeleteClick(template)}
                            aria-label={`Delete ${template.template_name}`}
                            title="Delete template"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </TabsContent>

          <TabsContent value="organizations" className="space-y-4">
            {orgTemplates.length === 0 ? (
              <EmptyState
                icon={Users}
                title="No organization templates"
                description="Templates created by individual organizations will appear here."
              />
            ) : (
              <div className="overflow-x-auto rounded-lg border border-border bg-card">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Template</TableHead>
                      <TableHead>Organization</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Uses</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {orgTemplates.map((template) => {
                      const categoryInfo = getCategoryInfo(
                        template.category.toLowerCase()
                      );
                      return (
                        <TableRow key={template.id}>
                          <TableCell className="min-w-[220px]">
                            <div className="font-semibold text-foreground break-words">
                              {template.template_name}
                            </div>
                            <div className="text-sm text-muted-foreground break-words">
                              {template.email_subject}
                            </div>
                          </TableCell>
                          <TableCell className="text-sm text-foreground break-words">
                            {template.organization?.name || '—'}
                          </TableCell>
                          <TableCell>
                            <Badge variant="secondary">
                              {categoryInfo.label}
                            </Badge>
                          </TableCell>
                          <TableCell className="tabular-nums">
                            {template.usage_count.toLocaleString()}
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-wrap items-center gap-2">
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
                              <Button
                                variant="outline"
                                size="sm"
                                className="text-destructive hover:text-destructive"
                                onClick={() => handleDeleteClick(template)}
                              >
                                <Trash2
                                  className="h-4 w-4"
                                  aria-hidden="true"
                                />
                                <span>Delete</span>
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            )}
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
                      getCategoryInfo(selectedTemplate.category.toLowerCase())
                        .label
                    }
                  </p>
                </div>
                <div>
                  <p className="text-sm font-semibold text-muted-foreground">
                    Status
                  </p>
                  <div className="mt-1">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-auto p-0 hover:bg-transparent"
                          disabled={isUpdatingStatus === selectedTemplate.id}
                          aria-label={`Change approval status for ${selectedTemplate.template_name}`}
                          title="Change approval status"
                        >
                          <StatusBadge
                            domain="template_approval"
                            status={selectedTemplate.approval_status}
                            labelOverride={
                              isUpdatingStatus === selectedTemplate.id
                                ? 'Updating…'
                                : undefined
                            }
                          />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="start">
                        <DropdownMenuLabel>Change status</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        {APPROVAL_STATUS_OPTIONS.map((option) => {
                          const Icon = option.icon;
                          const isActive =
                            selectedTemplate.approval_status === option.value;
                          return (
                            <DropdownMenuItem
                              key={option.value}
                              onClick={() => {
                                handleUpdateApprovalStatus(
                                  selectedTemplate,
                                  option.value
                                );
                                setSelectedTemplate({
                                  ...selectedTemplate,
                                  approval_status: option.value,
                                });
                              }}
                              disabled={isActive}
                              className={isActive ? 'bg-muted' : ''}
                            >
                              <Icon
                                className={`mr-2 h-4 w-4 ${option.color}`}
                                aria-hidden="true"
                              />
                              <span>{option.label}</span>
                              {isActive && (
                                <span className="ml-auto text-sm text-muted-foreground">
                                  (current)
                                </span>
                              )}
                            </DropdownMenuItem>
                          );
                        })}
                      </DropdownMenuContent>
                    </DropdownMenu>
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
                    Usage count
                  </p>
                  <p className="mt-1 text-base tabular-nums text-foreground">
                    {selectedTemplate.usage_count.toLocaleString()}{' '}
                    {selectedTemplate.usage_count === 1 ? 'time' : 'times'}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-semibold text-muted-foreground">
                    Scope
                  </p>
                  <div className="mt-1">
                    <Badge
                      variant={
                        selectedTemplate.is_global ? 'default' : 'secondary'
                      }
                    >
                      {selectedTemplate.is_global ? 'Shared' : 'Organization'}
                    </Badge>
                  </div>
                </div>
                <div>
                  <p className="text-sm font-semibold text-muted-foreground">
                    Last updated
                  </p>
                  <p className="mt-1 text-base text-foreground">
                    {formatDate(selectedTemplate.updated_at)}
                  </p>
                </div>
              </div>

              {selectedTemplate.preview_text && (
                <div>
                  <p className="text-sm font-semibold text-muted-foreground">
                    Preview text
                  </p>
                  <p className="mt-1 text-base text-foreground break-words">
                    {selectedTemplate.preview_text}
                  </p>
                </div>
              )}

              {selectedTemplate.description && (
                <div>
                  <p className="text-sm font-semibold text-muted-foreground">
                    Description
                  </p>
                  <p className="mt-1 text-base text-foreground break-words">
                    {selectedTemplate.description}
                  </p>
                </div>
              )}

              {selectedTemplate.email_body && (
                <div>
                  <p className="text-sm font-semibold text-muted-foreground">
                    Email content preview
                  </p>
                  <div
                    className="mt-2 max-h-[300px] overflow-auto rounded-lg border border-border bg-muted/30 p-4 prose prose-sm max-w-none dark:prose-invert"
                    dangerouslySetInnerHTML={{
                      __html: selectedTemplate.email_body,
                    }}
                  />
                </div>
              )}
            </div>
          )}

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setViewDialogOpen(false)}>
              Close
            </Button>
            <Button
              onClick={() => {
                setViewDialogOpen(false);
                if (selectedTemplate) handleEditTemplate(selectedTemplate);
              }}
            >
              <Edit className="h-4 w-4" aria-hidden="true" />
              <span>Edit template</span>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        open={Boolean(templateToDelete)}
        onOpenChange={(open) => {
          if (!open) setTemplateToDelete(null);
        }}
        title="Delete template"
        description={deleteDescription}
        confirmLabel="Delete template"
        variant="destructive"
        busy={isDeleting}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
}
