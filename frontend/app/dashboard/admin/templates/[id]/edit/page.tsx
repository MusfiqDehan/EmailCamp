'use client';

import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { Loader2, Save } from 'lucide-react';
import { toast } from 'sonner';
import api from '@/config/axios';
import { getApiErrorMessage } from '@/config/api-error';
import { TEMPLATE_CATEGORIES } from '@/config/constants';
import { formatVersion } from '@/config/template-utils';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { PageHeader } from '@/components/ui/page-header';
import { LoadingState } from '@/components/ui/loading-state';
import { ErrorState } from '@/components/ui/error-state';
import { StatusBadge } from '@/components/ui/status-badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface TemplateFormState {
  name: string;
  subject: string;
  category: string;
  preview_text: string;
  description: string;
  body_html: string;
  body_text: string;
}

interface TemplateData {
  id: string;
  template_name: string;
  email_subject: string;
  email_body: string;
  text_body: string;
  category: string;
  preview_text: string;
  description: string;
  is_global: boolean;
  approval_status: string;
  version: number;
  usage_count: number;
  created_at: string;
  updated_at: string;
}

const DEFAULT_CATEGORY = TEMPLATE_CATEGORIES[0]?.value ?? 'welcome';

export default function EditTemplatePage() {
  const params = useParams();
  const router = useRouter();
  const templateId = params.id as string;

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [templateData, setTemplateData] = useState<TemplateData | null>(null);
  const [formState, setFormState] = useState<TemplateFormState>({
    name: '',
    subject: '',
    category: DEFAULT_CATEGORY,
    preview_text: '',
    description: '',
    body_html: '',
    body_text: '',
  });

  const fetchTemplate = useCallback(async () => {
    if (!templateId) return;
    setIsLoading(true);
    setError(null);
    try {
      const response = await api.get(`/campaigns/admin/templates/${templateId}/`);
      const template = response.data.data;
      setTemplateData(template);
      setFormState({
        name: template.template_name || '',
        subject: template.email_subject || '',
        category: template.category?.toLowerCase() || DEFAULT_CATEGORY,
        preview_text: template.preview_text || '',
        description: template.description || '',
        body_html: template.email_body || '',
        body_text: template.text_body || '',
      });
    } catch (err) {
      console.error(err);
      setError(
        getApiErrorMessage(
          err,
          'Unable to load this template. Try again or return to shared templates.'
        )
      );
    } finally {
      setIsLoading(false);
    }
  }, [templateId]);

  useEffect(() => {
    fetchTemplate();
  }, [fetchTemplate]);

  const isFormValid = useMemo(() => {
    return (
      formState.name.trim().length > 0 &&
      formState.subject.trim().length > 0 &&
      formState.body_html.trim().length > 0
    );
  }, [formState]);

  const handleChange = (field: keyof TemplateFormState, value: string) => {
    setFormState((prev) => ({ ...prev, [field]: value }));
  };

  const handleGenerateAI = async () => {
    if (!formState.name || !formState.subject) {
      toast.error('Please enter a template name and email subject first');
      return;
    }

    setIsGenerating(true);
    try {
      const response = await api.post('/campaigns/ai/generate/email/content/', {
        template_name: formState.name,
        email_subject: formState.subject,
      });

      const { email_body, text_body, description } = response.data;

      if (email_body) handleChange('body_html', email_body);
      if (text_body) handleChange('body_text', text_body);
      if (description) handleChange('description', description);

      toast.success('Draft content written with AI');
    } catch (err: unknown) {
      console.error(err);
      toast.error(getApiErrorMessage(err, 'Failed to write content with AI'));
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isFormValid) {
      toast.error('Please complete all required fields.');
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        template_name: formState.name.trim(),
        email_subject: formState.subject.trim(),
        email_body: formState.body_html,
        text_body: formState.body_text,
        category: formState.category.toUpperCase(),
        preview_text: formState.preview_text,
        description: formState.description,
      };

      await api.patch(`/campaigns/admin/templates/${templateId}/`, payload);

      toast.success('Template updated.');
      router.push('/dashboard/admin/templates');
      router.refresh();
    } catch (err: unknown) {
      console.error(err);
      toast.error(getApiErrorMessage(err, 'Failed to update template'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Edit template"
        description="Update the content and details for this template."
        backHref="/dashboard/admin/templates"
        backLabel="Back to shared templates"
        badge={
          templateData ? (
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={templateData.is_global ? 'default' : 'secondary'}>
                {templateData.is_global ? 'Shared' : 'Organization'}
              </Badge>
              <Badge variant="outline" className="tabular-nums">
                {formatVersion(templateData.version)}
              </Badge>
              <StatusBadge
                domain="template_approval"
                status={templateData.approval_status}
              />
            </div>
          ) : undefined
        }
      />

      {isLoading ? (
        <LoadingState label="Loading template…" />
      ) : error ? (
        <ErrorState
          title="Could not load template"
          message={error}
          onRetry={fetchTemplate}
        />
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Template details</CardTitle>
            {templateData && (
              <CardDescription>
                Last updated:{' '}
                {new Date(templateData.updated_at).toLocaleDateString()}
              </CardDescription>
            )}
          </CardHeader>
          <CardContent>
            <form className="space-y-6" onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="name">Template name *</Label>
                  <Input
                    id="name"
                    value={formState.name}
                    onChange={(event) =>
                      handleChange('name', event.target.value)
                    }
                    placeholder="Onboarding welcome"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="subject">Email subject *</Label>
                  <Input
                    id="subject"
                    value={formState.subject}
                    onChange={(event) =>
                      handleChange('subject', event.target.value)
                    }
                    placeholder="Welcome to the platform"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="category">Category *</Label>
                  <Select
                    value={formState.category}
                    onValueChange={(value) => handleChange('category', value)}
                  >
                    <SelectTrigger id="category">
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {TEMPLATE_CATEGORIES.map((category) => (
                        <SelectItem key={category.value} value={category.value}>
                          {category.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="preview_text">Preview text</Label>
                  <Input
                    id="preview_text"
                    value={formState.preview_text}
                    onChange={(event) =>
                      handleChange('preview_text', event.target.value)
                    }
                    placeholder="Short summary shown in email inboxes"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  rows={2}
                  value={formState.description}
                  onChange={(event) =>
                    handleChange('description', event.target.value)
                  }
                  placeholder="Internal description for this template"
                />
              </div>

              <div className="space-y-2">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <Label htmlFor="body_html">HTML body *</Label>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleGenerateAI}
                    disabled={
                      isGenerating || !formState.name || !formState.subject
                    }
                  >
                    {isGenerating && (
                      <Loader2
                        className="h-4 w-4 animate-spin"
                        aria-hidden="true"
                      />
                    )}
                    <span>{isGenerating ? 'Writing…' : 'Write with AI'}</span>
                  </Button>
                </div>
                <Textarea
                  id="body_html"
                  rows={12}
                  value={formState.body_html}
                  onChange={(event) =>
                    handleChange('body_html', event.target.value)
                  }
                  placeholder="<h1>Hello {{ first_name }}</h1>"
                  required
                />
                <p className="text-sm text-muted-foreground">
                  Include merge tags using{' '}
                  <code className="font-mono text-sm">
                    {'{{ variable_name }}'}
                  </code>{' '}
                  syntax.
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="body_text">Plain text body</Label>
                <Textarea
                  id="body_text"
                  rows={6}
                  value={formState.body_text}
                  onChange={(event) =>
                    handleChange('body_text', event.target.value)
                  }
                  placeholder="Hello {{ first_name }}, welcome aboard!"
                />
              </div>

              <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-end">
                <Button type="button" variant="outline" asChild>
                  <Link href="/dashboard/admin/templates">Cancel</Link>
                </Button>
                <Button type="submit" disabled={!isFormValid || isSubmitting}>
                  {isSubmitting ? (
                    <Loader2
                      className="h-4 w-4 animate-spin"
                      aria-hidden="true"
                    />
                  ) : (
                    <Save className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>{isSubmitting ? 'Saving…' : 'Save changes'}</span>
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
