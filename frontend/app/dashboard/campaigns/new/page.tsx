'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import api from '@/config/axios';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { PageHeader } from '@/components/ui/page-header';
import { LoadingState } from '@/components/ui/loading-state';
import { ErrorState } from '@/components/ui/error-state';
import { EmptyState } from '@/components/ui/empty-state';
import { toast } from 'sonner';
import type { AxiosError } from 'axios';
import { ArrowLeft, ArrowRight, Check, FileText, Loader2, Users } from 'lucide-react';
import { cn } from '@/config/utils';

interface Template {
  id: string;
  template_name: string;
  email_subject?: string;
  preview_text?: string;
  email_body: string;
  is_global?: boolean;
}

interface ContactList {
  id: string;
  name: string;
  total_contacts: number;
}

interface Provider {
  id: string;
  name: string;
  provider_type?: string;
}

const WIZARD_STEPS = [
  { id: 1, name: 'Details' },
  { id: 2, name: 'Template' },
  { id: 3, name: 'Recipients' },
  { id: 4, name: 'Provider & tracking' },
  { id: 5, name: 'Personalization' },
  { id: 6, name: 'Review & create' },
] as const;

export default function NewCampaignPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [isFetchingResources, setIsFetchingResources] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);

  // Form State
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [subject, setSubject] = useState('');
  const [previewText, setPreviewText] = useState('');
  const [tags, setTags] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState<string>('');
  const [selectedLists, setSelectedLists] = useState<string[]>([]);
  const [selectedProvider, setSelectedProvider] = useState<string>('');

  // Settings
  const [trackOpens, setTrackOpens] = useState(true);
  const [trackClicks, setTrackClicks] = useState(true);
  const [includeUnsubscribe, setIncludeUnsubscribe] = useState(true);

  // Variables
  const [variables, setVariables] = useState<Record<string, string>>({
    company_name: '',
    first_name: '',
    year: new Date().getFullYear().toString(),
  });

  // Data State
  const [templates, setTemplates] = useState<Template[]>([]);
  const [contactLists, setContactLists] = useState<ContactList[]>([]);
  const [providers, setProviders] = useState<Provider[]>([]);

  const fetchResources = useCallback(async () => {
    setIsFetchingResources(true);
    setFetchError(null);
    try {
      const [templatesRes, listsRes, providersRes] = await Promise.all([
        api.get('/campaigns/templates/'),
        api.get('/campaigns/contact-lists/'),
        api.get('/campaigns/org/providers/'),
      ]);

      const templatesData = Array.isArray(templatesRes.data)
        ? templatesRes.data
        : templatesRes.data.data || [];
      const listsData = Array.isArray(listsRes.data)
        ? listsRes.data
        : listsRes.data.data || [];
      const providersData = Array.isArray(providersRes.data)
        ? providersRes.data
        : providersRes.data.data || [];

      const orgTemplates = templatesData.filter((t: Template) => !t.is_global);
      setTemplates(orgTemplates);
      setContactLists(listsData);
      setProviders(providersData);
    } catch (error) {
      console.error(error);
      setFetchError('We could not load your templates, contact lists, or email providers. Try again.');
    } finally {
      setIsFetchingResources(false);
    }
  }, []);

  useEffect(() => {
    void fetchResources();
  }, [fetchResources]);

  const handleTemplateSelect = (templateId: string) => {
    setSelectedTemplate(templateId);
    const template = templates.find((t) => t.id === templateId);
    if (template) {
      if (!subject) setSubject(template.email_subject || '');
      if (!previewText) setPreviewText(template.preview_text || '');
    }
  };

  const handleVariableChange = (key: string, value: string) => {
    setVariables((prev) => ({ ...prev, [key]: value }));
  };

  const handleListToggle = (listId: string) => {
    setSelectedLists((prev) =>
      prev.includes(listId) ? prev.filter((id) => id !== listId) : [...prev, listId]
    );
  };

  const buildPayload = () => ({
    name,
    description,
    subject,
    preview_text: previewText,
    email_template: selectedTemplate,
    contact_list_ids: selectedLists,
    email_provider: selectedProvider,
    tags: tags
      .split(',')
      .map((tag) => tag.trim())
      .filter((tag) => tag !== ''),
    settings: {
      track_opens: trackOpens,
      track_clicks: trackClicks,
      include_unsubscribe: includeUnsubscribe,
    },
    email_variables: {
      ...variables,
      organization_name: variables.company_name || undefined,
    },
  });

  const validateWizardStep = (targetStep: number): string | null => {
    if (targetStep === 1) {
      if (!name.trim()) return 'Enter a campaign name before continuing.';
      if (!subject.trim()) return 'Enter an email subject line before continuing.';
    } else if (targetStep === 2) {
      if (!selectedTemplate) return 'Choose an email template before continuing.';
    } else if (targetStep === 3) {
      if (selectedLists.length === 0) return 'Choose at least one contact list before continuing.';
    } else if (targetStep === 4) {
      if (!selectedProvider) return 'Choose an email provider before continuing.';
    }
    return null;
  };

  const handleCreate = async () => {
    for (const s of [1, 2, 3, 4]) {
      const err = validateWizardStep(s);
      if (err) {
        toast.error(err);
        setStep(s);
        return;
      }
    }

    setIsLoading(true);
    try {
      const payload = buildPayload();
      await api.post('/campaigns/', payload);
      toast.success('Campaign created. You can send or schedule it from the Campaigns list.');
      router.push('/dashboard/campaigns');
    } catch (error: unknown) {
      console.error(error);
      const axiosError = error as AxiosError<{ detail?: string; error?: string }>;
      toast.error(
        axiosError.response?.data?.detail ||
          axiosError.response?.data?.error ||
          'Could not create the campaign. Check your selections and try again.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const nextStep = () => {
    const err = validateWizardStep(step);
    if (err) {
      toast.error(err);
      return;
    }
    setStep((s) => Math.min(s + 1, 6));
  };

  const prevStep = () => setStep((s) => Math.max(s - 1, 1));

  const currentTemplate = templates.find((t) => t.id === selectedTemplate);
  const currentStepInfo = WIZARD_STEPS[step - 1];
  const progressPct = Math.round((step / WIZARD_STEPS.length) * 100);

  if (isFetchingResources) {
    return <LoadingState label="Loading templates, contact lists, and providers…" />;
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-8">
      <PageHeader
        title="Create a campaign"
        description="Follow the steps below to prepare your email campaign."
        backHref="/dashboard/campaigns"
        backLabel="Back to campaigns"
      />

      {fetchError && (
        <ErrorState
          title="Could not load campaign options"
          message={fetchError}
          onRetry={() => void fetchResources()}
        />
      )}

      {/* Mobile stepper */}
      <div className="rounded-lg border border-border bg-card p-4 md:hidden" aria-live="polite">
        <div className="flex items-center justify-between gap-2 text-base font-semibold text-foreground">
          <span>
            Step {step} of {WIZARD_STEPS.length}: {currentStepInfo.name}
          </span>
          <span className="text-sm text-muted-foreground tabular-nums">{progressPct}%</span>
        </div>
        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-muted" aria-hidden="true">
          <div
            className="h-full bg-primary transition-colors"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Desktop/tablet stepper */}
      <nav aria-label="Campaign steps" className="hidden md:block">
        <ol className="grid grid-cols-3 gap-2 rounded-lg border border-border bg-card p-3 lg:grid-cols-6">
          {WIZARD_STEPS.map((s) => {
            const isCurrent = step === s.id;
            const isDone = step > s.id;
            const isDisabled = s.id > step + 1;
            return (
              <li key={s.id} aria-current={isCurrent ? 'step' : undefined}>
                <button
                  type="button"
                  onClick={() => {
                    if (s.id < step) setStep(s.id);
                    else if (s.id === step + 1) nextStep();
                  }}
                  disabled={isDisabled}
                  className={cn(
                    'flex min-h-14 w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left transition-colors',
                    'focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-ring',
                    'disabled:cursor-not-allowed disabled:opacity-50',
                    isCurrent
                      ? 'bg-accent font-semibold text-accent-foreground'
                      : isDone
                        ? 'text-foreground hover:bg-muted/60'
                        : 'text-muted-foreground hover:bg-muted/40'
                  )}
                >
                  <span
                    className={cn(
                      'flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-bold tabular-nums',
                      isCurrent
                        ? 'bg-primary text-primary-foreground'
                        : isDone
                          ? 'bg-success/15 text-success'
                          : 'border border-border bg-muted text-muted-foreground'
                    )}
                    aria-hidden="true"
                  >
                    {isDone ? <Check className="h-4 w-4" /> : s.id}
                  </span>
                  <span className="min-w-0 text-sm leading-tight">
                    {s.name}
                    {isDone && <span className="sr-only"> (done)</span>}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      <Card>
        <CardContent className="pt-6">
          {step === 1 && (
            <div className="mx-auto max-w-2xl space-y-5">
              <div className="space-y-1">
                <h2 className="text-xl font-semibold text-foreground">1. Campaign details</h2>
                <p className="text-base text-muted-foreground">
                  Give your campaign a name for your records and write the subject line recipients will see.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="campaign-name">Campaign name (required)</Label>
                  <Input
                    id="campaign-name"
                    placeholder="e.g., March Newsletter"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="campaign-tags">Tags (optional)</Label>
                  <Input
                    id="campaign-tags"
                    placeholder="newsletter, members"
                    value={tags}
                    onChange={(e) => setTags(e.target.value)}
                  />
                  <p className="text-sm text-muted-foreground">Separate multiple tags with commas.</p>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="campaign-description">Internal notes (optional)</Label>
                <Input
                  id="campaign-description"
                  placeholder="Short note for your team about this send"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="campaign-subject">Email subject line (required)</Label>
                <Input
                  id="campaign-subject"
                  placeholder="What recipients see in their inbox"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="campaign-preview-text">Inbox preview text (optional)</Label>
                <Input
                  id="campaign-preview-text"
                  placeholder="Short summary shown next to the subject line"
                  value={previewText}
                  onChange={(e) => setPreviewText(e.target.value)}
                />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div className="space-y-1">
                <h2 className="text-xl font-semibold text-foreground">2. Choose a template</h2>
                <p className="text-base text-muted-foreground">
                  Select one of your saved templates to use as the email body.
                </p>
              </div>

              {templates.length === 0 ? (
                <EmptyState
                  icon={FileText}
                  title="No templates found"
                  description="Create an email template first, then return here to send it."
                  action={
                    <Button asChild>
                      <Link href="/dashboard/templates/new">Create a template</Link>
                    </Button>
                  }
                />
              ) : (
                <>
                  <div className="max-w-md space-y-2">
                    <Label htmlFor="campaign-template-select">Email template (required)</Label>
                    <Select value={selectedTemplate} onValueChange={handleTemplateSelect}>
                      <SelectTrigger id="campaign-template-select">
                        <SelectValue placeholder="Choose a template" />
                      </SelectTrigger>
                      <SelectContent>
                        {templates.map((t) => (
                          <SelectItem key={t.id} value={t.id}>
                            {t.template_name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {currentTemplate && (
                    <div className="space-y-2 rounded-lg border border-border bg-muted/40 p-4 sm:p-6">
                      <p className="text-sm font-semibold text-muted-foreground">Template preview</p>
                      <div
                        dangerouslySetInnerHTML={{ __html: currentTemplate.email_body }}
                        className="prose prose-base max-h-[400px] max-w-none overflow-auto rounded-md border border-border bg-card p-5 dark:prose-invert"
                      />
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <div className="space-y-1">
                <h2 className="text-xl font-semibold text-foreground">3. Choose recipients</h2>
                <p className="text-base text-muted-foreground">
                  Select one or more contact lists to receive this email.
                </p>
              </div>

              {contactLists.length === 0 ? (
                <EmptyState
                  icon={Users}
                  title="No contact lists yet"
                  description="Import or create a contact list before choosing recipients."
                  action={
                    <Button asChild>
                      <Link href="/dashboard/contacts/import">Import contacts</Link>
                    </Button>
                  }
                />
              ) : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {contactLists.map((list) => {
                    const selected = selectedLists.includes(list.id);
                    return (
                      <button
                        type="button"
                        key={list.id}
                        aria-pressed={selected}
                        onClick={() => handleListToggle(list.id)}
                        className={cn(
                          'flex min-h-20 flex-col justify-between rounded-lg border p-4 text-left transition-colors',
                          'focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-ring',
                          selected
                            ? 'border-primary bg-accent text-accent-foreground'
                            : 'border-border bg-card text-foreground hover:bg-muted/50'
                        )}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-base font-semibold">{list.name}</span>
                          {selected && (
                            <Check className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
                          )}
                        </div>
                        <p className="mt-2 text-sm text-muted-foreground tabular-nums">
                          {list.total_contacts.toLocaleString()} contacts
                        </p>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {step === 4 && (
            <div className="mx-auto max-w-xl space-y-6">
              <div className="space-y-1">
                <h2 className="text-xl font-semibold text-foreground">4. Provider and tracking</h2>
                <p className="text-base text-muted-foreground">
                  Choose which email service sends the campaign and what results you want to track.
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="campaign-provider-select">Email provider (required)</Label>
                {providers.length === 0 ? (
                  <div className="rounded-lg border border-border bg-muted/40 p-4 space-y-3">
                    <p className="text-base text-foreground">
                      No email providers are configured yet. Add an SMTP or Amazon SES provider first.
                    </p>
                    <Button asChild variant="outline">
                      <Link href="/dashboard/settings/providers/new">Add an email provider</Link>
                    </Button>
                  </div>
                ) : (
                  <Select value={selectedProvider} onValueChange={setSelectedProvider}>
                    <SelectTrigger id="campaign-provider-select">
                      <SelectValue placeholder="Choose a sending provider" />
                    </SelectTrigger>
                    <SelectContent>
                      {providers.map((p) => (
                        <SelectItem key={p.id} value={p.id}>
                          {p.name} {p.provider_type ? `(${p.provider_type})` : ''}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              </div>

              <div className="space-y-3 border-t border-border pt-6">
                <h3 className="text-base font-semibold text-foreground">Tracking options</h3>
                <div className="divide-y divide-border rounded-lg border border-border bg-background">
                  <label
                    htmlFor="track-opens"
                    className="flex min-h-14 cursor-pointer items-center justify-between gap-4 px-4 py-3 hover:bg-muted/50"
                  >
                    <span>
                      <span className="block text-base font-semibold text-foreground">
                        Track email opens
                      </span>
                      <span className="block text-sm text-muted-foreground">
                        Count how many recipients open your email.
                      </span>
                    </span>
                    <Checkbox
                      id="track-opens"
                      checked={trackOpens}
                      onCheckedChange={(val) => setTrackOpens(val === true)}
                    />
                  </label>

                  <label
                    htmlFor="track-clicks"
                    className="flex min-h-14 cursor-pointer items-center justify-between gap-4 px-4 py-3 hover:bg-muted/50"
                  >
                    <span>
                      <span className="block text-base font-semibold text-foreground">
                        Track link clicks
                      </span>
                      <span className="block text-sm text-muted-foreground">
                        Count clicks on links inside your email.
                      </span>
                    </span>
                    <Checkbox
                      id="track-clicks"
                      checked={trackClicks}
                      onCheckedChange={(val) => setTrackClicks(val === true)}
                    />
                  </label>

                  <label
                    htmlFor="include-unsub"
                    className="flex min-h-14 cursor-pointer items-center justify-between gap-4 px-4 py-3 hover:bg-muted/50"
                  >
                    <span>
                      <span className="block text-base font-semibold text-foreground">
                        Include an unsubscribe link
                      </span>
                      <span className="block text-sm text-muted-foreground">
                        Recommended so recipients can opt out easily.
                      </span>
                    </span>
                    <Checkbox
                      id="include-unsub"
                      checked={includeUnsubscribe}
                      onCheckedChange={(val) => setIncludeUnsubscribe(val === true)}
                    />
                  </label>
                </div>
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="mx-auto max-w-xl space-y-5">
              <div className="space-y-1">
                <h2 className="text-xl font-semibold text-foreground">5. Personalization</h2>
                <p className="text-base text-muted-foreground">
                  Fill in default values for any placeholders used in your template. Leave blank if your template does not use them.
                </p>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="var-company-name">Organization or company name</Label>
                  <Input
                    id="var-company-name"
                    value={variables.company_name}
                    onChange={(e) => handleVariableChange('company_name', e.target.value)}
                    placeholder="e.g., Community Library"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="var-first-name">Fallback first name</Label>
                  <Input
                    id="var-first-name"
                    value={variables.first_name}
                    onChange={(e) => handleVariableChange('first_name', e.target.value)}
                    placeholder="Used if a contact has no first name (e.g., Friend)"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="var-year">Year</Label>
                  <Input
                    id="var-year"
                    value={variables.year}
                    onChange={(e) => handleVariableChange('year', e.target.value)}
                  />
                </div>
              </div>
            </div>
          )}

          {step === 6 && (
            <div className="mx-auto max-w-2xl space-y-5">
              <div className="space-y-1">
                <h2 className="text-xl font-semibold text-foreground">6. Review and create</h2>
                <p className="text-base text-muted-foreground">
                  Check the summary below. After creating the campaign, you can send or schedule it right away.
                </p>
              </div>

              <dl className="grid grid-cols-1 gap-4 rounded-lg border border-border bg-background p-5 sm:grid-cols-2">
                <div className="space-y-1">
                  <dt className="text-sm font-semibold text-muted-foreground">Campaign name</dt>
                  <dd className="text-base font-semibold text-foreground">{name || '—'}</dd>
                </div>
                <div className="space-y-1">
                  <dt className="text-sm font-semibold text-muted-foreground">Subject line</dt>
                  <dd className="text-base font-semibold text-foreground">{subject || '—'}</dd>
                </div>
                <div className="space-y-1">
                  <dt className="text-sm font-semibold text-muted-foreground">Template</dt>
                  <dd className="text-base font-semibold text-foreground">
                    {currentTemplate?.template_name || 'Not selected'}
                  </dd>
                </div>
                <div className="space-y-1">
                  <dt className="text-sm font-semibold text-muted-foreground">Recipients</dt>
                  <dd className="text-base font-semibold text-foreground tabular-nums">
                    {selectedLists.length} {selectedLists.length === 1 ? 'list' : 'lists'} selected
                  </dd>
                </div>
                <div className="space-y-1">
                  <dt className="text-sm font-semibold text-muted-foreground">Email provider</dt>
                  <dd className="text-base font-semibold text-foreground">
                    {providers.find((p) => p.id === selectedProvider)?.name || 'Not selected'}
                  </dd>
                </div>
                <div className="space-y-1">
                  <dt className="text-sm font-semibold text-muted-foreground">Tracking</dt>
                  <dd className="text-base text-foreground">
                    Opens: {trackOpens ? 'On' : 'Off'} · Clicks: {trackClicks ? 'On' : 'Off'} · Unsubscribe:{' '}
                    {includeUnsubscribe ? 'On' : 'Off'}
                  </dd>
                </div>
              </dl>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Sticky footer action bar */}
      <div className="sticky bottom-[calc(4.5rem+env(safe-area-inset-bottom,0px))] z-20 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card p-4 shadow-sm lg:bottom-4">
        <Button
          type="button"
          variant="outline"
          size="lg"
          onClick={prevStep}
          disabled={step === 1 || isLoading}
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back</span>
        </Button>

        {step < 6 ? (
          <Button type="button" size="lg" onClick={nextStep} disabled={isLoading}>
            <span>Continue</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        ) : (
          <Button type="button" size="lg" onClick={handleCreate} disabled={isLoading}>
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Creating campaign…</span>
              </>
            ) : (
              <span>Create campaign</span>
            )}
          </Button>
        )}
      </div>
    </div>
  );
}
