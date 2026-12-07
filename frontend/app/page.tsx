import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { BrandLogo } from '@/components/brand-logo';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import { SiteNav } from '@/components/landing/site-nav';
import { DashboardPreview } from '@/components/landing/dashboard-preview';
import { PricingSection } from '@/components/landing/pricing-section';
import { FaqAccordion } from '@/components/landing/faq-accordion';

export const metadata: Metadata = {
  title: 'EmailCampaign — Email campaigns that reach the inbox',
  description:
    'Manage your contacts, write reusable email templates, send from your own verified domain, and read clear delivery reports.',
  alternates: {
    canonical: '/',
  },
};

const howItWorksSteps = [
  {
    title: 'Add your contacts',
    description:
      'Upload a spreadsheet (CSV or Excel) or enter contacts one by one, organized into clear lists.',
  },
  {
    title: 'Write your email',
    description:
      'Pick a reusable template or write a fresh message with a plain editor and optional writing assistance.',
  },
  {
    title: 'Send and see who opened it',
    description:
      'Send right away or schedule for later, then check delivered, opened, clicked, and bounced emails in one report.',
  },
];

const realFeatures = [
  {
    title: 'Your own sending domain with SPF and DKIM checks',
    description:
      'Add your domain and follow guided DNS steps so mail providers recognize your organization as a trusted sender.',
  },
  {
    title: 'Amazon SES, SMTP, SendGrid, or Brevo providers',
    description:
      'Connect the email service you already use and monitor its health right from your settings.',
  },
  {
    title: 'Reusable email templates',
    description:
      'Save newsletters, announcements, and event reminders once so you do not have to start from scratch each time.',
  },
  {
    title: 'Replies in one place',
    description:
      'Connect your mailbox to read and answer replies from subscribers without switching between tools.',
  },
  {
    title: 'Clear delivery reports',
    description:
      'See every sent message, who opened it, which addresses bounced, and who unsubscribed.',
  },
  {
    title: 'Team roles and separate workspaces',
    description:
      'Invite colleagues to your organization while keeping your contacts, templates, and domains private.',
  },
];

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background pb-[calc(4.5rem+env(safe-area-inset-bottom,0px))] text-foreground lg:pb-0">
      <SiteNav variant="home" />

      <main id="main-content" tabIndex={-1} className="flex-1">
        {/* Hero */}
        <section className="border-b border-border py-12 sm:py-16 lg:py-20">
          <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
            <div className="min-w-0 space-y-6 lg:col-span-6">
              <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
                Send email campaigns that reach the inbox.
              </h1>
              <p className="text-lg leading-relaxed text-muted-foreground">
                Organize your contacts, build reusable templates, verify your own sending domain, and read clear delivery reports — without complex menus.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Button asChild size="lg">
                  <Link href="/signup">
                    <span>Start free</span>
                    <ArrowRight className="h-5 w-5" aria-hidden="true" />
                  </Link>
                </Button>
                <Button asChild variant="outline" size="lg">
                  <Link href="#how-it-works">See how it works</Link>
                </Button>
              </div>
              <p className="text-sm text-muted-foreground">
                Free starter plan for up to 500 contacts. No credit card required.
              </p>
            </div>

            <div className="min-w-0 lg:col-span-6">
              <DashboardPreview />
            </div>
          </div>
        </section>

        {/* How it works */}
        <section
          id="how-it-works"
          className="scroll-mt-20 border-b border-border py-16 sm:py-20"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl space-y-2">
              <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                How it works
              </h2>
              <p className="text-base text-muted-foreground sm:text-lg">
                Three straightforward steps from contact list to sent campaign.
              </p>
            </div>

            <ol className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
              {howItWorksSteps.map((step, index) => (
                <li
                  key={step.title}
                  className="rounded-lg border border-border bg-card p-6 space-y-3"
                >
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-primary text-base font-bold text-primary-foreground tabular-nums">
                    {index + 1}
                  </span>
                  <h3 className="text-xl font-semibold text-foreground">{step.title}</h3>
                  <p className="text-base leading-relaxed text-muted-foreground">
                    {step.description}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* What you can do */}
        <section
          id="features"
          className="scroll-mt-20 border-b border-border py-16 sm:py-20"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl space-y-2">
              <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                What you can do
              </h2>
              <p className="text-base text-muted-foreground sm:text-lg">
                Everything a small business or organization needs to send reliable email updates.
              </p>
            </div>

            <dl className="mt-10 grid grid-cols-1 gap-x-10 gap-y-8 md:grid-cols-2">
              {realFeatures.map((feature) => (
                <div
                  key={feature.title}
                  className="space-y-1.5 border-t border-border pt-5"
                >
                  <dt className="text-lg font-semibold text-foreground">{feature.title}</dt>
                  <dd className="text-base leading-relaxed text-muted-foreground">
                    {feature.description}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* Pricing */}
        <section
          id="pricing"
          className="scroll-mt-20 border-b border-border py-16 sm:py-20"
        >
          <PricingSection />
        </section>

        {/* FAQ */}
        <section
          id="faq"
          className="scroll-mt-20 border-b border-border py-16 sm:py-20"
        >
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <div className="mb-8 space-y-2">
              <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                Common questions
              </h2>
              <p className="text-base text-muted-foreground sm:text-lg">
                Straight answers about domains, pricing, and getting started.
              </p>
            </div>
            <FaqAccordion />
          </div>
        </section>

        {/* Final CTA */}
        <section className="py-16 sm:py-20">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <div className="overflow-hidden rounded-lg border border-border bg-card">
              <div className="airmail-stripe w-full" aria-hidden="true" />
              <div className="space-y-5 p-6 sm:p-10">
                <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                  Ready to send your next newsletter?
                </h2>
                <p className="max-w-2xl text-base text-muted-foreground sm:text-lg">
                  Create your free workspace in a few minutes. Import your contacts, pick a template, and send when you are ready.
                </p>
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Button asChild size="lg">
                    <Link href="/signup">
                      <span>Create free account</span>
                      <ArrowRight className="h-5 w-5" aria-hidden="true" />
                    </Link>
                  </Button>
                  <Button asChild variant="outline" size="lg">
                    <Link href="/docs">Read the setup guide</Link>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-card">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
          <div className="space-y-2">
            <Link href="/" className="inline-flex items-center">
              <BrandLogo size={32} wordmarkClassName="text-lg" />
            </Link>
            <p className="text-sm text-muted-foreground">
              © {new Date().getFullYear()} EmailCampaign. All rights reserved.
            </p>
          </div>

          <nav aria-label="Footer" className="flex flex-wrap items-center gap-6 text-base">
            <Link
              href="/#features"
              className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
            >
              Features
            </Link>
            <Link
              href="/#pricing"
              className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
            >
              Pricing
            </Link>
            <Link
              href="/docs"
              className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
            >
              Help and guides
            </Link>
            <Link
              href="/login"
              className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
            >
              Sign in
            </Link>
            <ThemeToggle />
          </nav>
        </div>
      </footer>
    </div>
  );
}
