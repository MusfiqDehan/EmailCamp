'use client';

import { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useRouter } from 'next/navigation';
import api from '@/config/axios';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { PageHeader } from '@/components/ui/page-header';
import type { AxiosError } from 'axios';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { Loader2, Save } from 'lucide-react';
import Link from 'next/link';
import Editor from '@/components/editor';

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

const CATEGORIES = [
  { value: 'NEWSLETTER', label: 'Newsletter' },
  { value: 'PROMOTIONAL', label: 'Promotional' },
  { value: 'ANNOUNCEMENT', label: 'Announcement' },
  { value: 'WELCOME', label: 'Welcome' },
  { value: 'EMAIL_VERIFICATION', label: 'Email Verification' },
  { value: 'PASSWORD_RESET', label: 'Password Reset' },
  { value: 'INVITATION', label: 'Invitation' },
  { value: 'REMINDER', label: 'Reminder' },
  { value: 'NOTIFICATION', label: 'Notification' },
  { value: 'SUBSCRIPTION_CONFIRMATION', label: 'Subscription Confirmation' },
  { value: 'SUBSCRIPTION_RENEWAL', label: 'Subscription Renewal' },
  { value: 'OTHER', label: 'Other' },
];

export default function NewTemplatePage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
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
    formState: { errors },
  } = useForm<TemplateFormValues>({
    resolver: zodResolver(templateSchema),
    defaultValues: {
      category: 'OTHER',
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

  const handleGenerateAI = async () => {
    if (!name || !subject) {
      toast.error('Please enter Template Name and Subject first');
      return;
    }

    setIsGenerating(true);
    try {
      const response = await api.post('/campaigns/ai/generate/email/content/', {
        template_name: name,
        email_subject: subject,
        category,
        tone: aiTone,
        audience: aiAudience || undefined,
        cta_text: aiCta || undefined,
      });

      const { email_body, text_body, description, tags, preview_text } = response.data;

      if (email_body) setValue('content', email_body);
      if (text_body) setValue('text_body', text_body);
      if (description) setValue('description', description);
      if (preview_text) setValue('preview_text', preview_text);
      if (tags && Array.isArray(tags)) setValue('tags', tags.join(', '));

      toast.success('AI content generated successfully');
    } catch (error: unknown) {
      console.error(error);
      const axiosError = error as AxiosError<{ error?: string }>;
      toast.error(axiosError.response?.data?.error || 'Failed to generate AI content');
    } finally {
      setIsGenerating(false);
    }
  };

  const onSubmit = async (data: TemplateFormValues) => {
    setIsLoading(true);
    try {
      const tagsArray = data.tags
        ? data.tags
            .split(',')
            .map((tag) => tag.trim())
            .filter((tag) => tag !== '')
        : [];

      await api.post('/campaigns/templates/', {
        template_name: data.name,
        email_subject: data.subject,
        email_body: data.content,
        category: data.category,
        preview_text: data.preview_text,
        description: data.description,
        tags: tagsArray,
        text_body: data.text_body,
      });
      toast.success('Template created successfully');
      router.push('/dashboard/templates');
    } catch (error: unknown) {
      console.error(error);
      const axiosError = error as AxiosError<{ detail?: string }>;
      toast.error(axiosError.response?.data?.detail || 'Failed to create template');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader
        title="Create template"
        description="Design your email content."
        backHref="/dashboard/templates"
        backLabel="Back to templates"
      />

      <Card>
        <CardHeader>
          <CardTitle>Template details</CardTitle>
          <CardDescription>
            Configure the basic details and content of your template.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="min-w-0 space-y-2">
                <Label htmlFor="name">Template name</Label>
                <Input id="name" placeholder="e.g., Monthly Newsletter" {...register('name')} />
                {errors.name && (
                  <p className="text-sm text-destructive">{errors.name.message}</p>
                )}
              </div>
              <div className="min-w-0 space-y-2">
                <Label htmlFor="category">Category</Label>
                <Controller
                  name="category"
                  control={control}
                  render={({ field }) => (
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <SelectTrigger id="category">
                        <SelectValue placeholder="Select a category" />
                      </SelectTrigger>
                      <SelectContent>
                        {CATEGORIES.map((cat) => (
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

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="min-w-0 space-y-2">
                <Label htmlFor="subject">Default subject</Label>
                <Input
                  id="subject"
                  placeholder="e.g., Check out our latest news"
                  {...register('subject')}
                />
                {errors.subject && (
                  <p className="text-sm text-destructive">{errors.subject.message}</p>
                )}
              </div>
              <div className="min-w-0 space-y-2">
                <Label htmlFor="preview_text">Preview text</Label>
                <Input
                  id="preview_text"
                  placeholder="Short preview text"
                  {...register('preview_text')}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Internal description</Label>
              <Textarea
                id="description"
                placeholder="What is this template for?"
                {...register('description')}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="tags">Tags (comma separated)</Label>
              <Input
                id="tags"
                placeholder="marketing, newsletter, summer"
                {...register('tags')}
              />
            </div>

            <div className="space-y-3">
              <div className="flex flex-col gap-4 rounded-lg border border-border bg-muted/40 p-4 lg:flex-row lg:items-end lg:justify-between">
                <div className="grid min-w-0 flex-1 grid-cols-1 gap-3 sm:grid-cols-3">
                  <div className="min-w-0 space-y-2">
                    <Label htmlFor="ai-tone">AI tone</Label>
                    <Select value={aiTone} onValueChange={setAiTone}>
                      <SelectTrigger id="ai-tone">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="professional">Professional</SelectItem>
                        <SelectItem value="friendly">Friendly</SelectItem>
                        <SelectItem value="persuasive">Persuasive</SelectItem>
                        <SelectItem value="warm">Warm</SelectItem>
                        <SelectItem value="concise">Concise</SelectItem>
                        <SelectItem value="playful">Playful</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="min-w-0 space-y-2">
                    <Label htmlFor="ai-audience">Audience</Label>
                    <Input
                      id="ai-audience"
                      placeholder="e.g. SaaS founders"
                      value={aiAudience}
                      onChange={(e) => setAiAudience(e.target.value)}
                    />
                  </div>
                  <div className="min-w-0 space-y-2">
                    <Label htmlFor="ai-cta">Call to action text</Label>
                    <Input
                      id="ai-cta"
                      placeholder="e.g. Start free trial"
                      value={aiCta}
                      onChange={(e) => setAiCta(e.target.value)}
                    />
                  </div>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleGenerateAI}
                  disabled={isGenerating}
                  className="w-full shrink-0 lg:w-auto"
                >
                  {isGenerating && (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  )}
                  <span>{isGenerating ? 'Writing…' : 'Write with AI'}</span>
                </Button>
              </div>

              <div className="space-y-2">
                <Label htmlFor="email-content">Email content (HTML)</Label>
                <Editor
                  id="email-content"
                  value={content || ''}
                  onChange={(val) => setValue('content', val)}
                  placeholder="Start typing your email content..."
                />
                {errors.content && (
                  <p className="text-sm text-destructive">{errors.content.message}</p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="text_body">Plain text body (fallback)</Label>
              <Textarea
                id="text_body"
                placeholder="Plain text version of your email..."
                className="min-h-[150px]"
                {...register('text_body')}
              />
            </div>

            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-end">
              <Button type="button" variant="outline" asChild className="w-full sm:w-auto">
                <Link href="/dashboard/templates">Cancel</Link>
              </Button>
              <Button type="submit" disabled={isLoading} className="w-full sm:w-auto">
                {isLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Save className="h-4 w-4" aria-hidden="true" />
                )}
                <span>{isLoading ? 'Saving…' : 'Save template'}</span>
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
