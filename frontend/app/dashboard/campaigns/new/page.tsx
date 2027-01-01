'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { createCampaign } from '@/features/campaigns/api';
import { fetchContactLists } from '@/features/contacts/api';
import { fetchOrgProviders } from '@/features/providers/api';
import { fetchTemplates } from '@/features/templates/api';
import { getApiErrorMessage } from '@/types/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { PageHeader } from '@/components/ui/page-header';
import { LoadingState } from '@/components/ui/loading-state';
import { ErrorState } from '@/components/ui/error-state';
import { toast } from 'sonner';
import { ArrowLeft, ArrowRight, Check, Loader2 } from 'lucide-react';
import { cn } from '@/config/utils';
import {
  CampaignWizardSteps,
  type WizardContactListOption as ContactList,
  type WizardProviderOption as Provider,
  type WizardTemplateOption as Template,
} from '@/features/campaigns/components/CampaignWizardSteps';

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
      const [templatesData, listsData, providersData] = await Promise.all([
        fetchTemplates<Template>(),
        fetchContactLists<ContactList>(),
        fetchOrgProviders<Provider>(),
      ]);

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
      await createCampaign(payload);
      toast.success('Campaign created. You can send or schedule it from the Campaigns list.');
      router.push('/dashboard/campaigns');
    } catch (error: unknown) {
      console.error(error);
      toast.error(
        getApiErrorMessage(
          error,
          'Could not create the campaign. Check your selections and try again.'
        )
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
    <div className="max-w-5xl space-y-6 pb-28">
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
        <ol className="grid grid-cols-3 gap-2 rounded-lg border border-border bg-card p-3">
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
          <CampaignWizardSteps
            step={step}
            name={name}
            setName={setName}
            tags={tags}
            setTags={setTags}
            description={description}
            setDescription={setDescription}
            subject={subject}
            setSubject={setSubject}
            previewText={previewText}
            setPreviewText={setPreviewText}
            templates={templates}
            selectedTemplate={selectedTemplate}
            onSelectTemplate={handleTemplateSelect}
            currentTemplate={currentTemplate}
            contactLists={contactLists}
            selectedLists={selectedLists}
            onToggleList={handleListToggle}
            providers={providers}
            selectedProvider={selectedProvider}
            setSelectedProvider={setSelectedProvider}
            trackOpens={trackOpens}
            setTrackOpens={setTrackOpens}
            trackClicks={trackClicks}
            setTrackClicks={setTrackClicks}
            includeUnsubscribe={includeUnsubscribe}
            setIncludeUnsubscribe={setIncludeUnsubscribe}
            variables={variables}
            onVariableChange={handleVariableChange}
          />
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
