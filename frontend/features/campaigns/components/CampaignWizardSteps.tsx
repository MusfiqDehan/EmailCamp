'use client';

import Link from 'next/link';
import { Check, FileText, Users } from 'lucide-react';
import { cn } from '@/config/utils';
import { EmailHtmlFrame } from '@/components/email/EmailHtmlFrame';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { EmptyState } from '@/components/ui/empty-state';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export interface WizardTemplateOption {
  id: string;
  template_name: string;
  email_subject?: string;
  preview_text?: string;
  email_body: string;
  is_global?: boolean;
}

export interface WizardContactListOption {
  id: string;
  name: string;
  total_contacts: number;
}

export interface WizardProviderOption {
  id: string;
  name: string;
  provider_type?: string;
}

interface CampaignWizardStepsProps {
  step: number;
  name: string;
  setName: (v: string) => void;
  tags: string;
  setTags: (v: string) => void;
  description: string;
  setDescription: (v: string) => void;
  subject: string;
  setSubject: (v: string) => void;
  previewText: string;
  setPreviewText: (v: string) => void;
  templates: WizardTemplateOption[];
  selectedTemplate: string;
  onSelectTemplate: (id: string) => void;
  currentTemplate?: WizardTemplateOption;
  contactLists: WizardContactListOption[];
  selectedLists: string[];
  onToggleList: (id: string) => void;
  providers: WizardProviderOption[];
  selectedProvider: string;
  setSelectedProvider: (id: string) => void;
  trackOpens: boolean;
  setTrackOpens: (v: boolean) => void;
  trackClicks: boolean;
  setTrackClicks: (v: boolean) => void;
  includeUnsubscribe: boolean;
  setIncludeUnsubscribe: (v: boolean) => void;
  variables: Record<string, string>;
  onVariableChange: (key: string, value: string) => void;
}

export function CampaignWizardSteps({
  step,
  name,
  setName,
  tags,
  setTags,
  description,
  setDescription,
  subject,
  setSubject,
  previewText,
  setPreviewText,
  templates,
  selectedTemplate,
  onSelectTemplate,
  currentTemplate,
  contactLists,
  selectedLists,
  onToggleList,
  providers,
  selectedProvider,
  setSelectedProvider,
  trackOpens,
  setTrackOpens,
  trackClicks,
  setTrackClicks,
  includeUnsubscribe,
  setIncludeUnsubscribe,
  variables,
  onVariableChange,
}: CampaignWizardStepsProps) {
  if (step === 1) {
    return (
      <div className="mx-auto max-w-2xl space-y-5">
        <div className="space-y-1">
          <h2 className="text-xl font-semibold text-foreground">
            1. Campaign details
          </h2>
          <p className="text-base text-muted-foreground">
            Give your campaign a name for your records and write the subject
            line recipients will see.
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
            <p className="text-sm text-muted-foreground">
              Separate multiple tags with commas.
            </p>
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
          <Label htmlFor="campaign-subject">
            Email subject line (required)
          </Label>
          <Input
            id="campaign-subject"
            placeholder="What recipients see in their inbox"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="campaign-preview-text">
            Inbox preview text (optional)
          </Label>
          <Input
            id="campaign-preview-text"
            placeholder="Short summary shown next to the subject line"
            value={previewText}
            onChange={(e) => setPreviewText(e.target.value)}
          />
        </div>
      </div>
    );
  }

  if (step === 2) {
    return (
      <div className="space-y-6">
        <div className="space-y-1">
          <h2 className="text-xl font-semibold text-foreground">
            2. Choose a template
          </h2>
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
              <Label htmlFor="campaign-template-select">
                Email template (required)
              </Label>
              <Select value={selectedTemplate} onValueChange={onSelectTemplate}>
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
                <p className="text-sm font-semibold text-muted-foreground">
                  Template preview
                </p>
                <EmailHtmlFrame
                  html={currentTemplate.email_body}
                  title={currentTemplate.template_name || 'Template preview'}
                  className="h-[380px]"
                  minHeight={320}
                />
              </div>
            )}
          </>
        )}
      </div>
    );
  }

  if (step === 3) {
    return (
      <div className="space-y-5">
        <div className="space-y-1">
          <h2 className="text-xl font-semibold text-foreground">
            3. Choose recipients
          </h2>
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
                  onClick={() => onToggleList(list.id)}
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
                      <Check
                        className="h-5 w-5 shrink-0 text-primary"
                        aria-hidden="true"
                      />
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
    );
  }

  if (step === 4) {
    return (
      <div className="mx-auto max-w-xl space-y-6">
        <div className="space-y-1">
          <h2 className="text-xl font-semibold text-foreground">
            4. Provider and tracking
          </h2>
          <p className="text-base text-muted-foreground">
            Choose which email service sends the campaign and what results you
            want to track.
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="campaign-provider-select">
            Email provider (required)
          </Label>
          {providers.length === 0 ? (
            <div className="rounded-lg border border-border bg-muted/40 p-4 space-y-3">
              <p className="text-base text-foreground">
                No email providers are configured yet. Add an SMTP or Amazon SES
                provider first.
              </p>
              <Button asChild variant="outline">
                <Link href="/dashboard/settings/providers/new">
                  Add an email provider
                </Link>
              </Button>
            </div>
          ) : (
            <Select
              value={selectedProvider}
              onValueChange={setSelectedProvider}
            >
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
          <h3 className="text-base font-semibold text-foreground">
            Tracking options
          </h3>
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
    );
  }

  if (step === 5) {
    return (
      <div className="mx-auto max-w-xl space-y-5">
        <div className="space-y-1">
          <h2 className="text-xl font-semibold text-foreground">
            5. Personalization
          </h2>
          <p className="text-base text-muted-foreground">
            Fill in default values for any placeholders used in your template.
            Leave blank if your template does not use them.
          </p>
        </div>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="var-company-name">
              Organization or company name
            </Label>
            <Input
              id="var-company-name"
              value={variables.company_name}
              onChange={(e) => onVariableChange('company_name', e.target.value)}
              placeholder="e.g., Community Library"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="var-first-name">Fallback first name</Label>
            <Input
              id="var-first-name"
              value={variables.first_name}
              onChange={(e) => onVariableChange('first_name', e.target.value)}
              placeholder="Used if a contact has no first name (e.g., Friend)"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="var-year">Year</Label>
            <Input
              id="var-year"
              value={variables.year}
              onChange={(e) => onVariableChange('year', e.target.value)}
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div className="space-y-1">
        <h2 className="text-xl font-semibold text-foreground">
          6. Review and create
        </h2>
        <p className="text-base text-muted-foreground">
          Check the summary below. After creating the campaign, you can send or
          schedule it right away.
        </p>
      </div>

      <dl className="grid grid-cols-1 gap-4 rounded-lg border border-border bg-background p-5 sm:grid-cols-2">
        <div className="space-y-1">
          <dt className="text-sm font-semibold text-muted-foreground">
            Campaign name
          </dt>
          <dd className="text-base font-semibold text-foreground">
            {name || '—'}
          </dd>
        </div>
        <div className="space-y-1">
          <dt className="text-sm font-semibold text-muted-foreground">
            Subject line
          </dt>
          <dd className="text-base font-semibold text-foreground">
            {subject || '—'}
          </dd>
        </div>
        <div className="space-y-1">
          <dt className="text-sm font-semibold text-muted-foreground">
            Template
          </dt>
          <dd className="text-base font-semibold text-foreground">
            {currentTemplate?.template_name || 'Not selected'}
          </dd>
        </div>
        <div className="space-y-1">
          <dt className="text-sm font-semibold text-muted-foreground">
            Recipients
          </dt>
          <dd className="text-base font-semibold text-foreground tabular-nums">
            {selectedLists.length}{' '}
            {selectedLists.length === 1 ? 'list' : 'lists'} selected
          </dd>
        </div>
        <div className="space-y-1">
          <dt className="text-sm font-semibold text-muted-foreground">
            Email provider
          </dt>
          <dd className="text-base font-semibold text-foreground">
            {providers.find((p) => p.id === selectedProvider)?.name ||
              'Not selected'}
          </dd>
        </div>
        <div className="space-y-1">
          <dt className="text-sm font-semibold text-muted-foreground">
            Tracking
          </dt>
          <dd className="text-base text-foreground">
            Opens: {trackOpens ? 'On' : 'Off'} · Clicks:{' '}
            {trackClicks ? 'On' : 'Off'} · Unsubscribe:{' '}
            {includeUnsubscribe ? 'On' : 'Off'}
          </dd>
        </div>
      </dl>
    </div>
  );
}
