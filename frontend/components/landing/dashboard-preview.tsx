'use client';

import { CheckCircle2, Clock } from 'lucide-react';

export function DashboardPreview() {
  const sampleCampaigns = [
    { name: 'March Community Update', status: 'Sent', tone: 'success', recipients: '1,240' },
    { name: 'Spring Event Reminder', status: 'Scheduled', tone: 'warning', recipients: '845' },
    { name: 'Welcome Series — Part 1', status: 'Sent', tone: 'success', recipients: '312' },
  ] as const;

  const sampleChecks = [
    { label: 'SPF record', value: 'Verified' },
    { label: 'DKIM signing', value: 'Verified' },
    { label: 'DMARC policy', value: 'Active' },
  ] as const;

  return (
    <figure
      role="img"
      aria-label="Illustration of the EmailCampaign dashboard showing sample campaigns and domain verification status"
      className="w-full overflow-hidden rounded-lg border border-border bg-card"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-muted/40 px-4 py-3">
        <span className="text-sm font-semibold text-foreground">EmailCampaign workspace</span>
        <span className="rounded-md border border-border bg-card px-2.5 py-0.5 text-sm font-medium text-muted-foreground">
          Sample view
        </span>
      </div>

      <div className="space-y-5 p-4 sm:p-6">
        {/* Sample totals strip */}
        <div className="grid grid-cols-2 divide-x divide-y divide-border overflow-hidden rounded-lg border border-border bg-background sm:grid-cols-4 sm:divide-y-0">
          <div className="p-3.5">
            <p className="text-sm text-muted-foreground">Campaigns</p>
            <p className="mt-1 text-xl font-bold text-foreground tabular-nums">12</p>
          </div>
          <div className="p-3.5">
            <p className="text-sm text-muted-foreground">Contacts</p>
            <p className="mt-1 text-xl font-bold text-foreground tabular-nums">2,410</p>
          </div>
          <div className="p-3.5">
            <p className="text-sm text-muted-foreground">Delivered</p>
            <p className="mt-1 text-xl font-bold text-foreground tabular-nums">9,840</p>
          </div>
          <div className="p-3.5">
            <p className="text-sm text-muted-foreground">Opened</p>
            <p className="mt-1 text-xl font-bold text-foreground tabular-nums">41%</p>
          </div>
        </div>

        {/* Sample recent campaigns list */}
        <div className="space-y-2">
          <p className="text-sm font-semibold text-muted-foreground">Recent campaigns</p>
          <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-background">
            {sampleCampaigns.map((item) => (
              <li
                key={item.name}
                className="flex flex-wrap items-center justify-between gap-2 px-4 py-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-base font-semibold text-foreground">{item.name}</p>
                  <p className="text-sm text-muted-foreground tabular-nums">
                    {item.recipients} recipients
                  </p>
                </div>
                <span
                  className={
                    item.tone === 'success'
                      ? 'inline-flex items-center gap-1.5 rounded-md border border-success/30 bg-success/10 px-2.5 py-0.5 text-sm font-semibold text-success'
                      : 'inline-flex items-center gap-1.5 rounded-md border border-warning/30 bg-warning/10 px-2.5 py-0.5 text-sm font-semibold text-warning'
                  }
                >
                  {item.tone === 'success' ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  ) : (
                    <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
                  )}
                  <span>{item.status}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* Sample sending domain checks */}
        <div className="rounded-lg border border-border bg-background p-4">
          <p className="text-sm font-semibold text-muted-foreground">Sending domain health</p>
          <ul className="mt-3 divide-y divide-border overflow-hidden rounded-md border border-border bg-card">
            {sampleChecks.map((check) => (
              <li
                key={check.label}
                className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 text-sm"
              >
                <span className="font-medium text-foreground">{check.label}</span>
                <span className="inline-flex shrink-0 items-center gap-1.5 font-semibold text-success">
                  <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{check.value}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <figcaption className="sr-only">
        Illustrative preview with sample numbers showing campaigns, contacts, and domain verification checks.
      </figcaption>
    </figure>
  );
}
