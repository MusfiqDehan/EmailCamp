'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Loader2, Save, Sparkles } from 'lucide-react';
import { toast } from 'sonner';

import Editor from '@/components/editor';
import { EmailHtmlFrame } from '@/components/email/EmailHtmlFrame';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { ErrorState } from '@/components/ui/error-state';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { LoadingState } from '@/components/ui/loading-state';
import { PageHeader } from '@/components/ui/page-header';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import {
  createAdminTemplate,
  fetchAdminTemplate,
  updateAdminTemplate,
} from '@/features/admin/api';
import { generateEmailContentWithAI } from '@/features/assistant/api';
import {
  createTemplate,
  fetchTemplate,
  updateTemplate,
} from '@/features/templates/api';
import {
  normalizeTemplateCategory,
  TEMPLATE_CATEGORIES,
} from '@/features/templates/constants';
import { getApiErrorMessage } from '@/types/api';

const templateSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  subject: z.string().min(1, 'Subject is required'),
  content: z.string().min(1, 'Content is required'),
  category: z.string().min(1, 'Category is required'),
  preview_text: z.string().optional(),
  description: z.string().optional(),
  tags: z.string().optional(),
  text_body: z.string().optional(),
});

type TemplateFormValues = z.infer<typeof templateSchema>;

interface TemplateEditorFormProps {
  scope: 'organization' | 'admin';
  mode: 'create' | 'edit';
  templateId?: string;
}

interface RawTemplateRecord {
  template_name?: string;
  email_subject?: string;
  email_body?: string;
  text_body?: string;
  category?: string;
  preview_text?: string;
  description?: string;
  tags?: string[];
}

export function TemplateEditorForm({
  scope,
  mode,
  templateId,
}: TemplateEditorFormProps) {
  const router = useRouter();
  const [isLoadingInitial, setIsLoadingInitial] = useState(mode === 'edit');
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiTone, setAiTone] = useState('professional');
  const [aiAudience, setAiAudience] = useState('');
  const [aiCta, setAiCta] = useState('');

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    control,
    reset,
    formState: { errors },
  } = useForm<TemplateFormValues>({
    resolver: zodResolver(templateSchema),
    defaultValues: {
      category: 'NEWSLETTER',
      name: '',
      subject: '',
      content: '',
      preview_text: '',
      description: '',
      tags: '',
      text_body: '',
    },
  });

  const content = watch('content');
  const subject = watch('subject');
  const name = watch('name');
  const category = watch('category');

  const backHref =
    scope === 'admin' ? '/dashboard/admin/templates' : '/dashboard/templates';
  const backLabel =
    scope === 'admin' ? 'Back to shared templates' : 'Back to templates';

  useEffect(() => {
    if (mode !== 'edit' || !templateId) return;
    let cancelled = false;

    const load = async () => {
      setIsLoadingInitial(true);
      setLoadError(null);
      try {
        const record = (
          scope === 'admin'
            ? await fetchAdminTemplate<RawTemplateRecord>(templateId)
            : await fetchTemplate<RawTemplateRecord>(templateId)
        ) as RawTemplateRecord;

        if (cancelled) return;
        reset({
          name: record.template_name || '',
          subject: record.email_subject || '',
          content: record.email_body || '',
          text_body: record.text_body || '',
          category: normalizeTemplateCategory(record.category),
          preview_text: record.preview_text || '',
          description: record.description || '',
          tags: Array.isArray(record.tags) ? record.tags.join(', ') : '',
        });
      } catch (err) {
        if (cancelled) return;
        setLoadError(getApiErrorMessage(err, 'Could not load template details.'));
      } finally {
        if (!cancelled) setIsLoadingInitial(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [mode, scope, templateId, reset]);

  const handleGenerateAI = async () => {
    if (!name.trim() || !subject.trim()) {
      toast.error('Please enter a template name and email subject first.');
      return;
    }

    setIsGenerating(true);
    try {
      const result = await generateEmailContentWithAI({
        template_name: name.trim(),
        email_subject: subject.trim(),
        category,
        tone: aiTone,
        audience: aiAudience || undefined,
        cta_text: aiCta || undefined,
      });

      if (result.email_body) setValue('content', result.email_body);
      if (result.text_body) setValue('text_body', result.text_body);
      if (result.description) setValue('description', result.description);
      if (result.preview_text) setValue('preview_text', result.preview_text);
      if (Array.isArray(result.tags)) setValue('tags', result.tags.join(', '));

      toast.success('AI content generated successfully');
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to generate AI content'));
    } finally {
      setIsGenerating(false);
    }
  };

  const onSubmit = async (data: TemplateFormValues) => {
    setIsSubmitting(true);
    try {
      const tagsArray = data.tags
        ? data.tags
            .split(',')
            .map((t) => t.trim())
            .filter(Boolean)
        : [];

      const basePayload: Record<string, unknown> = {
        template_name: data.name.trim(),
        email_subject: data.subject.trim(),
        email_body: data.content,
        text_body: data.text_body || '',
        category: normalizeTemplateCategory(data.category),
        preview_text: data.preview_text || '',
        description: data.description || '',
        tags: tagsArray,
      };

      if (scope === 'admin') {
        if (mode === 'create') {
          await createAdminTemplate({
            ...basePayload,
            approval_status: 'DRAFT',
            is_global: true,
            is_draft: true,
            is_published: false,
          });
          toast.success(
            'Shared template created as draft. Review and approve it in Approvals.'
          );
          router.push('/dashboard/admin/approvals');
        } else if (templateId) {
          await updateAdminTemplate(templateId, basePayload);
          toast.success('Shared template updated');
          router.push('/dashboard/admin/templates');
        }
      } else {
        if (mode === 'create') {
          await createTemplate(basePayload);
          toast.success('Template created successfully');
        } else if (templateId) {
          await updateTemplate(templateId, basePayload);
          toast.success('Template updated successfully');
        }
        router.push('/dashboard/templates');
      }
      router.refresh();
    } catch (err) {
      toast.error(
        getApiErrorMessage(
          err,
          mode === 'create'
            ? 'Failed to create template'
            : 'Failed to update template'
        )
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoadingInitial) {
    return <LoadingState label="Loading template…" />;
  }

  if (loadError) {
    return (
      <ErrorState
        title="Template unavailable"
        message={loadError}
        onRetry={() => router.refresh()}
      />
    );
  }

  const pageTitle =
    scope === 'admin'
      ? mode === 'create'
        ? 'New shared template'
        : 'Edit shared template'
      : mode === 'create'
        ? 'Create template'
        : 'Edit template';

  const pageDescription =
    scope === 'admin'
      ? 'Design a global template available across tenant workspaces.'
      : 'Design and personalize reusable email content for your campaigns.';

  return (
    <div className="max-w-6xl space-y-6">
      <PageHeader
        title={pageTitle}
        description={pageDescription}
        backHref={backHref}
        backLabel={backLabel}
      />

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Template details</CardTitle>
              <CardDescription>
                Configure subject line, category, and email body.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="tpl-name">Template name</Label>
                  <Input
                    id="tpl-name"
                    placeholder="Monthly Product Update"
                    {...register('name')}
                  />
                  {errors.name && (
                    <p className="text-sm text-destructive">{errors.name.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="tpl-category">Category</Label>
                  <Controller
                    control={control}
                    name="category"
                    render={({ field }) => (
                      <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger id="tpl-category">
                          <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                        <SelectContent>
                          {TEMPLATE_CATEGORIES.map((cat) => (
                            <SelectItem key={cat.value} value={cat.value}>
                              {cat.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="tpl-subject">Email subject</Label>
                <Input
                  id="tpl-subject"
                  placeholder="Hello {{first_name}}, see what's new this month"
                  {...register('subject')}
                />
                {errors.subject && (
                  <p className="text-sm text-destructive">{errors.subject.message}</p>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="tpl-preview">Preview text</Label>
                  <Input
                    id="tpl-preview"
                    placeholder="Short inbox snippet shown next to subject"
                    {...register('preview_text')}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="tpl-tags">Tags (comma-separated)</Label>
                  <Input
                    id="tpl-tags"
                    placeholder="newsletter, q4, onboarding"
                    {...register('tags')}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="tpl-description">Description</Label>
                <Textarea
                  id="tpl-description"
                  rows={2}
                  placeholder="Internal notes about when to use this template"
                  {...register('description')}
                />
              </div>

              <Tabs defaultValue="editor" className="space-y-3">
                <TabsList>
                  <TabsTrigger value="editor">Visual editor</TabsTrigger>
                  <TabsTrigger value="html">Raw HTML</TabsTrigger>
                  <TabsTrigger value="text">Plain text</TabsTrigger>
                  <TabsTrigger value="preview">Safe preview</TabsTrigger>
                </TabsList>

                <TabsContent value="editor" className="space-y-2">
                  <Controller
                    control={control}
                    name="content"
                    render={({ field }) => (
                      <Editor value={field.value} onChange={field.onChange} />
                    )}
                  />
                  {errors.content && (
                    <p className="text-sm text-destructive">{errors.content.message}</p>
                  )}
                </TabsContent>

                <TabsContent value="html">
                  <Textarea
                    rows={14}
                    className="font-mono text-sm"
                    placeholder="<h1>Hello {{first_name}}</h1>"
                    {...register('content')}
                  />
                </TabsContent>

                <TabsContent value="text">
                  <Textarea
                    rows={10}
                    placeholder="Plain-text fallback for email clients without HTML"
                    {...register('text_body')}
                  />
                </TabsContent>

                <TabsContent value="preview">
                  <div className="rounded-lg border border-border bg-background p-3">
                    <EmailHtmlFrame
                      html={content || '<p>No content yet.</p>'}
                      title={subject || name || 'Template preview'}
                      minHeight={360}
                    />
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>

          <Card className="h-fit">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Sparkles className="h-4 w-4 text-primary" aria-hidden="true" />
                AI draft assistant
              </CardTitle>
              <CardDescription>
                Generate starter copy from your template name and subject.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="ai-tone">Tone</Label>
                <Select value={aiTone} onValueChange={setAiTone}>
                  <SelectTrigger id="ai-tone">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="professional">Professional</SelectItem>
                    <SelectItem value="friendly">Friendly</SelectItem>
                    <SelectItem value="concise">Concise</SelectItem>
                    <SelectItem value="persuasive">Persuasive</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="ai-audience">Audience (optional)</Label>
                <Input
                  id="ai-audience"
                  value={aiAudience}
                  onChange={(e) => setAiAudience(e.target.value)}
                  placeholder="SaaS founders, returning customers…"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="ai-cta">Call to action (optional)</Label>
                <Input
                  id="ai-cta"
                  value={aiCta}
                  onChange={(e) => setAiCta(e.target.value)}
                  placeholder="Start free trial"
                />
              </div>
              <Button
                type="button"
                variant="secondary"
                className="w-full"
                onClick={handleGenerateAI}
                disabled={isGenerating}
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Generating…
                  </>
                ) : (
                  <>
                    <Sparkles className="mr-2 h-4 w-4" />
                    Generate with AI
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="flex items-center justify-end gap-3">
          <Button type="button" variant="outline" asChild>
            <Link href={backHref}>Cancel</Link>
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving…
              </>
            ) : (
              <>
                <Save className="mr-2 h-4 w-4" />
                {mode === 'create' ? 'Create template' : 'Save changes'}
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
