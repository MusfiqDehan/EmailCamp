'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import api from '@/config/axios';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { PageHeader } from '@/components/ui/page-header';
import { LoadingState } from '@/components/ui/loading-state';
import { ErrorState } from '@/components/ui/error-state';
import { EmptyState } from '@/components/ui/empty-state';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import {
  Plus,
  FileText,
  Trash2,
  Search,
  MoreHorizontal,
  Edit,
  Copy,
  Mail,
  Globe,
  Building2,
  Eye,
  Download,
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
import { getCategoryInfo, formatDate } from '@/config/template-utils';

interface Template {
  id: string;
  template_name: string;
  email_subject: string;
  email_body?: string;
  preview_text?: string;
  description?: string;
  category: string;
  is_global: boolean;
  version?: number;
  usage_count?: number;
  created_at: string;
  updated_at?: string;
}

export default function TemplatesPage() {
  const router = useRouter();
  const [templates, setTemplates] = useState<Template[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [templateToDelete, setTemplateToDelete] = useState<Template | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // View dialog state
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);

  // Duplicate dialog state
  const [duplicateDialogOpen, setDuplicateDialogOpen] = useState(false);
  const [templateToDuplicate, setTemplateToDuplicate] = useState<Template | null>(null);
  const [isDuplicating, setIsDuplicating] = useState(false);

  const fetchTemplates = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await api.get('/campaigns/templates/');
      setTemplates(response.data.data || []);
    } catch (err) {
      console.error(err);
      setError('Could not load your templates. Check your connection and try again.');
      toast.error('Failed to fetch templates');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTemplates();
  }, [fetchTemplates]);

  // Filter templates by search query
  const filteredTemplates = templates.filter(
    (template) =>
      template.template_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      template.email_subject?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Separate shared and organization templates
  const sharedTemplates = filteredTemplates.filter((t) => t.is_global);
  const orgTemplates = filteredTemplates.filter((t) => !t.is_global);

  // View template handler
  const handleViewTemplate = (template: Template) => {
    setSelectedTemplate(template);
    setViewDialogOpen(true);
  };

  // Edit template handler
  const handleEditTemplate = (template: Template) => {
    router.push(`/dashboard/templates/${template.id}/edit`);
  };

  // Delete handlers
  const handleDeleteClick = (template: Template) => {
    setTemplateToDelete(template);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!templateToDelete) return;

    setIsDeleting(true);
    try {
      await api.delete(`/campaigns/templates/${templateToDelete.id}/`);
      toast.success('Template deleted');
      fetchTemplates();
    } catch (err: unknown) {
      console.error(err);
      const detail = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail;
      toast.error(detail || 'Failed to delete template');
    } finally {
      setIsDeleting(false);
      setDeleteDialogOpen(false);
      setTemplateToDelete(null);
    }
  };

  // Duplicate handlers
  const handleDuplicateClick = (template: Template) => {
    setTemplateToDuplicate(template);
    setDuplicateDialogOpen(true);
  };

  const handleDuplicateConfirm = async () => {
    if (!templateToDuplicate) return;

    setIsDuplicating(true);
    try {
      // For global templates, use the /use/ endpoint to create an org copy
      // For org templates, use the regular duplicate endpoint
      if (templateToDuplicate.is_global) {
        await api.post(`/campaigns/templates/${templateToDuplicate.id}/use/`);
        toast.success('Template added to your organization');
      } else {
        await api.post(`/campaigns/templates/${templateToDuplicate.id}/duplicate/`);
        toast.success('Template duplicated successfully');
      }
      fetchTemplates();
    } catch (err: unknown) {
      console.error(err);
      const detail = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail;
      toast.error(detail || 'Failed to duplicate template');
    } finally {
      setIsDuplicating(false);
      setDuplicateDialogOpen(false);
      setTemplateToDuplicate(null);
    }
  };

  // Template Card component for reuse
  const TemplateCard = ({ template, isGlobal = false }: { template: Template; isGlobal?: boolean }) => {
    const categoryInfo = getCategoryInfo(template.category?.toLowerCase() || 'other');

    return (
      <Card className="flex h-full min-w-0 flex-col transition-colors hover:border-primary/40">
        <CardHeader className="space-y-3 pb-3">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                {isGlobal ? (
                  <Globe className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                ) : (
                  <FileText className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                )}
                <CardTitle className="min-w-0 break-words text-lg font-semibold leading-snug">
                  {template.template_name}
                </CardTitle>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="outline">{categoryInfo.label}</Badge>
                {isGlobal && <Badge variant="info">Shared</Badge>}
              </div>
            </div>

            {!isGlobal && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="shrink-0"
                    aria-label={`More actions for ${template.template_name}`}
                    title="More actions"
                  >
                    <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem className="gap-2" onClick={() => handleDuplicateClick(template)}>
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    Duplicate
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    className="gap-2 text-destructive focus:text-destructive"
                    onClick={() => handleDeleteClick(template)}
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        </CardHeader>

        <CardContent className="flex-1 space-y-3 pt-0">
          <div className="flex items-center gap-2 rounded-md border border-border bg-muted/50 px-3 py-2">
            <Mail className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            <p className="min-w-0 truncate text-sm text-foreground">
              {template.email_subject || 'No subject'}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground tabular-nums">
            <span>{formatDate(template.created_at)}</span>
            <div className="flex flex-wrap items-center gap-3">
              {template.version !== undefined && <span>Version {template.version}</span>}
              {template.usage_count !== undefined && <span>{template.usage_count} uses</span>}
            </div>
          </div>
        </CardContent>

        <CardFooter className="flex flex-wrap items-center gap-2 border-t border-border pt-4">
          <Button variant="outline" size="sm" onClick={() => handleViewTemplate(template)}>
            <Eye className="h-4 w-4" aria-hidden="true" />
            <span>Preview</span>
          </Button>
          {isGlobal ? (
            <Button variant="secondary" size="sm" onClick={() => handleDuplicateClick(template)}>
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Use template</span>
            </Button>
          ) : (
            <Button variant="secondary" size="sm" onClick={() => handleEditTemplate(template)}>
              <Edit className="h-4 w-4" aria-hidden="true" />
              <span>Edit</span>
            </Button>
          )}
        </CardFooter>
      </Card>
    );
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      <PageHeader
        title="Templates"
        description="Create and manage your email designs"
        actions={
          <Button asChild className="w-full sm:w-auto">
            <Link href="/dashboard/templates/new">
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Create template</span>
            </Link>
          </Button>
        }
      />

      {/* Search */}
      <div className="relative w-full max-w-md">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <Input
          aria-label="Search templates"
          placeholder="Search templates by name or subject..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      {error && !isLoading ? (
        <ErrorState message={error} onRetry={fetchTemplates} />
      ) : (
        <Tabs defaultValue="my-templates" className="space-y-6">
          <TabsList className="h-auto w-full flex-wrap justify-start gap-1 sm:w-fit">
            <TabsTrigger value="my-templates" className="gap-2 tabular-nums">
              <Building2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>My templates ({orgTemplates.length})</span>
            </TabsTrigger>
            <TabsTrigger value="shared-templates" className="gap-2 tabular-nums">
              <Globe className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Shared templates ({sharedTemplates.length})</span>
            </TabsTrigger>
          </TabsList>

          {/* My Organization Templates */}
          <TabsContent value="my-templates" className="space-y-4">
            {isLoading ? (
              <LoadingState label="Loading templates…" />
            ) : orgTemplates.length === 0 ? (
              <EmptyState
                icon={FileText}
                title="No templates found"
                description={
                  searchQuery
                    ? 'No templates match your search. Try a different word or clear the search.'
                    : 'Create your first email template or copy one from Shared templates to get started.'
                }
                action={
                  searchQuery ? (
                    <Button variant="outline" onClick={() => setSearchQuery('')}>
                      Clear search
                    </Button>
                  ) : (
                    <Button asChild>
                      <Link href="/dashboard/templates/new">
                        <Plus className="h-4 w-4" aria-hidden="true" />
                        <span>Create template</span>
                      </Link>
                    </Button>
                  )
                }
              />
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {orgTemplates.map((template) => (
                  <TemplateCard key={template.id} template={template} isGlobal={false} />
                ))}
              </div>
            )}
          </TabsContent>

          {/* Shared Templates */}
          <TabsContent value="shared-templates" className="space-y-4">
            <div className="flex items-start gap-3 rounded-lg border border-info/30 bg-info/10 p-4">
              <Globe className="mt-0.5 h-5 w-5 shrink-0 text-info" aria-hidden="true" />
              <div className="min-w-0 space-y-1">
                <p className="text-base font-semibold text-foreground">Shared templates library</p>
                <p className="text-sm text-muted-foreground">
                  These templates are available for all organizations. Choose &quot;Use template&quot; to save an editable copy to your templates.
                </p>
              </div>
            </div>

            {isLoading ? (
              <LoadingState label="Loading shared templates…" />
            ) : sharedTemplates.length === 0 ? (
              <EmptyState
                icon={Globe}
                title="No shared templates available"
                description={
                  searchQuery
                    ? 'No shared templates match your search.'
                    : 'No shared templates have been published yet.'
                }
                action={
                  searchQuery ? (
                    <Button variant="outline" onClick={() => setSearchQuery('')}>
                      Clear search
                    </Button>
                  ) : undefined
                }
              />
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {sharedTemplates.map((template) => (
                  <TemplateCard key={template.id} template={template} isGlobal={true} />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      )}

      {/* View Template Dialog */}
      <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
        <DialogContent className="w-[calc(100vw-2rem)] max-w-3xl max-h-[90dvh] overflow-y-auto sm:w-full">
          <DialogHeader>
            <div className="flex flex-wrap items-center gap-2">
              <DialogTitle className="break-words text-xl">
                {selectedTemplate?.template_name}
              </DialogTitle>
              {selectedTemplate?.is_global && <Badge variant="info">Shared</Badge>}
            </div>
            <DialogDescription className="break-words">
              {selectedTemplate?.email_subject}
            </DialogDescription>
          </DialogHeader>

          {selectedTemplate && (
            <div className="space-y-6">
              {/* Template Info */}
              <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <dt className="text-sm font-semibold text-muted-foreground">Category</dt>
                  <dd className="mt-1 text-base text-foreground">
                    {getCategoryInfo(selectedTemplate.category?.toLowerCase() || 'other').label}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-semibold text-muted-foreground">Created</dt>
                  <dd className="mt-1 text-base text-foreground tabular-nums">
                    {formatDate(selectedTemplate.created_at)}
                  </dd>
                </div>
                {selectedTemplate.version !== undefined && (
                  <div>
                    <dt className="text-sm font-semibold text-muted-foreground">Version</dt>
                    <dd className="mt-1 text-base text-foreground tabular-nums">
                      v{selectedTemplate.version}
                    </dd>
                  </div>
                )}
                {selectedTemplate.usage_count !== undefined && (
                  <div>
                    <dt className="text-sm font-semibold text-muted-foreground">Usage count</dt>
                    <dd className="mt-1 text-base text-foreground tabular-nums">
                      {selectedTemplate.usage_count} times
                    </dd>
                  </div>
                )}
              </dl>

              {/* Preview Text */}
              {selectedTemplate.preview_text && (
                <div>
                  <p className="text-sm font-semibold text-muted-foreground">Preview text</p>
                  <p className="mt-1 break-words text-base text-foreground">
                    {selectedTemplate.preview_text}
                  </p>
                </div>
              )}

              {/* Description */}
              {selectedTemplate.description && (
                <div>
                  <p className="text-sm font-semibold text-muted-foreground">Description</p>
                  <p className="mt-1 break-words text-base text-foreground">
                    {selectedTemplate.description}
                  </p>
                </div>
              )}

              {/* Email Body Preview */}
              {selectedTemplate.email_body && (
                <div>
                  <p className="text-sm font-semibold text-muted-foreground">Email content preview</p>
                  <div
                    className="mt-2 max-h-[300px] overflow-auto rounded-lg border border-border bg-muted/30 p-4 prose prose-sm max-w-none break-words dark:prose-invert"
                    dangerouslySetInnerHTML={{ __html: selectedTemplate.email_body }}
                  />
                </div>
              )}
            </div>
          )}

          <DialogFooter className="gap-2 sm:gap-2">
            <Button variant="outline" onClick={() => setViewDialogOpen(false)}>
              Close
            </Button>
            {selectedTemplate && !selectedTemplate.is_global && (
              <Button
                onClick={() => {
                  setViewDialogOpen(false);
                  handleEditTemplate(selectedTemplate);
                }}
              >
                <Edit className="h-4 w-4" aria-hidden="true" />
                <span>Edit template</span>
              </Button>
            )}
            {selectedTemplate?.is_global && (
              <Button
                onClick={() => {
                  setViewDialogOpen(false);
                  handleDuplicateClick(selectedTemplate);
                }}
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Use template</span>
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={(open) => {
          setDeleteDialogOpen(open);
          if (!open) setTemplateToDelete(null);
        }}
        title="Delete template"
        description={
          templateToDelete
            ? `Delete "${templateToDelete.template_name}"? This template will be permanently removed and cannot be recovered.`
            : ''
        }
        confirmLabel="Delete template"
        variant="destructive"
        busy={isDeleting}
        onConfirm={handleDeleteConfirm}
      />

      {/* Duplicate / Use Template Confirmation Dialog */}
      <ConfirmDialog
        open={duplicateDialogOpen}
        onOpenChange={(open) => {
          setDuplicateDialogOpen(open);
          if (!open) setTemplateToDuplicate(null);
        }}
        title={templateToDuplicate?.is_global ? 'Use shared template' : 'Duplicate template'}
        description={
          templateToDuplicate?.is_global
            ? `Create an editable copy of "${templateToDuplicate.template_name}" in your templates.`
            : `Create a copy of "${templateToDuplicate?.template_name ?? ''}" that you can edit independently.`
        }
        confirmLabel={templateToDuplicate?.is_global ? 'Use template' : 'Duplicate'}
        busy={isDuplicating}
        onConfirm={handleDuplicateConfirm}
      />
    </div>
  );
}
