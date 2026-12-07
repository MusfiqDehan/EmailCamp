'use client';

import { FormEvent, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import api from '@/config/axios';
import { getApiErrorMessage } from '@/config/api-error';
import { TEMPLATE_CATEGORIES } from '@/config/constants';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { PageHeader } from '@/components/ui/page-header';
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
  preview_description: string;
  body_html: string;
  body_text: string;
}

const DEFAULT_CATEGORY = TEMPLATE_CATEGORIES[0]?.value ?? 'welcome';

export default function CreateTemplatePage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [formState, setFormState] = useState<TemplateFormState>({
    name: '',
    subject: '',
    category: DEFAULT_CATEGORY,
    preview_description: '',
    body_html: '',
    body_text: '',
  });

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
      if (description) handleChange('preview_description', description);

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
        preview_text: formState.preview_description,
        approval_status: 'DRAFT',
        is_global: true,
        is_draft: true,
        is_published: false,
      };

      await api.post('/campaigns/admin/templates/', payload);

      toast.success(
        'Template created as draft. You can review and approve it in Approvals.'
      );
      router.push('/dashboard/admin/approvals');
      router.refresh();
    } catch (err: unknown) {
      console.error(err);
      toast.error(getApiErrorMessage(err, 'Failed to create template'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="New shared template"
        description="Write the content and details for a new shared template draft."
        backHref="/dashboard/admin/templates"
        backLabel="Back to shared templates"
      />

      <Card>
        <CardHeader>
          <CardTitle>Template details</CardTitle>
        </CardHeader>
        <CardContent>
          <form className="space-y-6" onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="name">Template name *</Label>
                <Input
                  id="name"
                  value={formState.name}
                  onChange={(event) => handleChange('name', event.target.value)}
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
                <Label htmlFor="preview_description">Preview description</Label>
                <Input
                  id="preview_description"
                  value={formState.preview_description}
                  onChange={(event) =>
                    handleChange('preview_description', event.target.value)
                  }
                  placeholder="Short summary shown in the template list"
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <Label htmlFor="body_html">HTML body *</Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleGenerateAI}
                  disabled={isGenerating || !formState.name || !formState.subject}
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
                rows={10}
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
                {isSubmitting && (
                  <Loader2
                    className="h-4 w-4 animate-spin"
                    aria-hidden="true"
                  />
                )}
                <span>{isSubmitting ? 'Creating…' : 'Create template'}</span>
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
