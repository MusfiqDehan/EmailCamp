import type { Metadata } from 'next';
import Link from 'next/link';
import { BookOpen, Rocket } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import { BrandLogo } from '@/components/brand-logo';
import { SiteNav } from '@/components/landing/site-nav';
import { DocsMobileNav, DocsSidebar } from '@/components/docs/docs-nav';
import { GettingStartedAndSendingSections } from '@/components/docs/sections/GettingStartedAndSendingSections';
import { CampaignBuilderSections } from '@/components/docs/sections/CampaignBuilderSections';
import { AfterSendAndAdminSections } from '@/components/docs/sections/AfterSendAndAdminSections';

export const metadata: Metadata = {
  title: 'Help and guides',
  description:
    'Everything your organization needs to self-onboard on EmailCampaign: connect a provider, verify a custom sending domain, create sender addresses, import contacts, build templates and launch tracked campaigns.',
  keywords: [
    'email campaign documentation',
    'self onboarding',
    'custom sending domain',
    'DKIM SPF DMARC setup',
    'email marketing guide',
    'AWS SES setup guide',
    'email deliverability checklist',
  ],
  alternates: {
    canonical: '/docs',
  },
  openGraph: {
    title: 'Documentation — EmailCampaign',
    description:
      'Self-onboarding guide for organizations: providers, custom domains, sender emails, contacts, templates, campaigns and analytics.',
    url: '/docs',
    type: 'article',
    images: [
      {
        url: '/social-cover.png',
        width: 1200,
        height: 630,
        alt: 'EmailCampaign Documentation & Self-Onboarding Guide',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Documentation — EmailCampaign',
    description:
      'Self-onboarding guide for organizations: providers, custom domains, sender emails, contacts, templates, campaigns and analytics.',
    images: ['/social-cover.png'],
  },
};

export default function DocsPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteNav variant="docs" />

      {/* Hero */}
      <section className="border-b border-border bg-card py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="inline-flex items-center gap-2 text-sm font-semibold text-primary">
            <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Help and guides</span>
          </p>
          <h1 className="mt-3 max-w-3xl text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
            Everything you need to get started and send
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            A plain-language guide for organizations. Sign up, connect an email provider, verify
            your own domain, add contacts, and send tracked campaigns.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button asChild size="lg">
              <Link href="#quick-start">
                <Rocket className="h-4 w-4" aria-hidden="true" />
                <span>Start the quick start</span>
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="#domains">Set up a sending domain</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Body */}
      <main id="main-content" tabIndex={-1} className="flex-1">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:flex lg:gap-12 lg:px-8 lg:py-16">
          <DocsSidebar />

          <div className="min-w-0 flex-1">
            <DocsMobileNav />

            <article className="max-w-3xl space-y-12">
              <GettingStartedAndSendingSections />
              <CampaignBuilderSections />
              <AfterSendAndAdminSections />
            </article>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-card">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 sm:flex-row sm:px-6 lg:px-8">
          <Link href="/" className="inline-flex items-center">
            <BrandLogo size={32} wordmarkClassName="text-lg" />
          </Link>
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} EmailCampaign. All rights reserved.
          </p>
          <ThemeToggle />
        </div>
      </footer>
    </div>
  );
}
