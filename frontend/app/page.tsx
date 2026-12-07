import Link from 'next/link';
import type { Metadata } from 'next';
import {
  ArrowRight,
  BarChart3,
  Check,
  FileText,
  Globe,
  Inbox,
  MailCheck,
  Server,
  Type,
  Users,
  UsersRound,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { BrandLogo } from '@/components/brand-logo';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import { TextSizeControl } from '@/components/ui/text-size-control';
import { SiteNav } from '@/components/landing/site-nav';
import { DashboardPreview } from '@/components/landing/dashboard-preview';
import {
  PostalDeliveryFlowSvg,
  ReadabilityPreviewSvg,
  StepComposeSvg,
  StepContactsSvg,
  StepDeliverSvg,
} from '@/components/landing/postal-svg-animations';
import { PricingSection } from '@/components/landing/pricing-section';
import { FaqAccordion } from '@/components/landing/faq-accordion';

export const metadata: Metadata = {
  title: {
    absolute: 'EmailCampaign — Email campaigns that reach the inbox',
  },
  description:
    'Manage your contacts, write reusable email templates, send from your own verified domain, and read clear delivery reports.',
  alternates: {
    canonical: '/',
  },
};

const heroHighlights = [
  'Free up to 500 contacts',
  'No credit card required',
  'Guided domain setup',
] as const;

const howItWorksSteps = [
  {
    number: '01',
    icon: Users,
    title: 'Add your contacts',
    description:
      'Upload a spreadsheet (CSV or Excel) or enter people one by one, organized into clear lists.',
  },
  {
    number: '02',
    icon: FileText,
    title: 'Write your email',
    description:
      'Pick a saved template or write a fresh message in a plain editor with optional writing assistance.',
  },
  {
    number: '03',
    icon: BarChart3,
    title: 'Send and see who opened it',
    description:
      'Send right away or schedule for later, then review delivered, opened, clicked, and bounced emails in one clear report.',
  },
];

const realFeatures = [
  {
    icon: Globe,
    title: 'Your own sending domain',
    description:
      'Confirm domain ownership with guided SPF and DKIM steps so mail providers trust your organization.',
  },
  {
    icon: Server,
    title: 'Flexible email providers',
    description:
      'Connect Amazon SES, standard SMTP, SendGrid, or Brevo and check connection health anytime.',
  },
  {
    icon: FileText,
    title: 'Reusable templates',
    description:
      'Save newsletters, announcements, and event reminders once so you never start from scratch.',
  },
  {
    icon: Inbox,
    title: 'Replies in one place',
    description:
      'Connect your mailbox to read and answer subscriber replies without jumping between apps.',
  },
  {
    icon: BarChart3,
    title: 'Plain-language reports',
    description:
      'See who received your email, who opened it, and which addresses bounced — without confusing charts.',
  },
  {
    icon: UsersRound,
    title: 'Team workspaces',
    description:
      'Keep each organization separate with its own contacts, templates, domains, and role permissions.',
  },
];

const accessibilityHighlights = [
  {
    title: 'Adjustable text size everywhere',
    description:
      'Switch between Normal, Large, and Extra large text from any page with one click.',
  },
  {
    title: 'High-contrast Light and Dark themes',
    description:
      'Warm paper backgrounds and deep blue actions designed for comfortable reading without glare.',
  },
  {
    title: 'Plain words and labelled buttons',
    description:
      'Every icon carries a clear text label and every status uses both an icon and plain words.',
  },
  {
    title: 'Step-by-step campaign sending',
    description:
      'A guided 6-step checklist helps you review recipients, subject lines, and tracking before sending.',
  },
];

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <SiteNav variant="home" />

      <main id="main-content" tabIndex={-1} className="flex-1">
        {/* Hero */}
        <section className="py-12 sm:py-16 lg:py-24">
          <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
            <div className="min-w-0 space-y-6 lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 text-sm font-semibold text-foreground shadow-xs">
                <MailCheck className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                <span>Clear, reliable email campaigns</span>
              </div>

              <h1 className="text-4xl font-bold leading-[1.12] tracking-tight text-foreground sm:text-5xl lg:text-[3.25rem]">
                Send email campaigns that reach the inbox.
              </h1>

              <p className="max-w-xl text-lg leading-relaxed text-muted-foreground sm:text-xl">
                Organize your contacts, build reusable templates, verify your own sending domain,
                and read straightforward delivery reports — designed so anyone on your team can use
                it comfortably.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Button asChild size="lg" className="px-7 shadow-xs">
                  <Link href="/signup">
                    <span>Start free</span>
                    <ArrowRight className="h-5 w-5" aria-hidden="true" />
                  </Link>
                </Button>
                <Button asChild variant="outline" size="lg" className="px-6">
                  <Link href="#how-it-works">See how it works</Link>
                </Button>
              </div>

              <ul className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-sm font-medium text-muted-foreground">
                {heroHighlights.map((item) => (
                  <li key={item} className="inline-flex items-center gap-2">
                    <Check className="h-4 w-4 shrink-0 text-success" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="min-w-0 lg:col-span-6">
              <DashboardPreview />
            </div>
          </div>
        </section>

        {/* Animated Postal Delivery Flow */}
        <section className="pb-14 sm:pb-16 lg:pb-20" aria-label="How messages travel to the inbox">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <PostalDeliveryFlowSvg />
          </div>
        </section>

        {/* How it works */}
        <section
          id="how-it-works"
          className="scroll-mt-20 border-y border-border bg-card py-16 sm:py-20 lg:py-24"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl space-y-3">
              <p className="text-sm font-semibold text-primary">How it works</p>
              <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                Three steps from contact list to sent campaign
              </h2>
              <p className="text-base text-muted-foreground sm:text-lg">
                No hidden settings or complicated workflows. Move at your own pace from start to
                finish.
              </p>
            </div>

            <ol className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3 lg:gap-8">
              {howItWorksSteps.map((step, index) => (
                <li
                  key={step.title}
                  className="flex flex-col justify-between gap-5 rounded-xl border border-border bg-background p-6 sm:p-7"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center rounded-md border border-primary/25 bg-accent px-2.5 py-1 text-sm font-bold text-accent-foreground tabular-nums">
                        Step {step.number}
                      </span>
                      <step.icon
                        className="h-6 w-6 shrink-0 text-muted-foreground"
                        aria-hidden="true"
                      />
                    </div>
                    <div>
                      {index === 0 && <StepContactsSvg />}
                      {index === 1 && <StepComposeSvg />}
                      {index === 2 && <StepDeliverSvg />}
                    </div>
                    <h3 className="text-xl font-bold text-foreground">{step.title}</h3>
                    <p className="text-base leading-relaxed text-muted-foreground">
                      {step.description}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Features */}
        <section
          id="features"
          className="scroll-mt-20 bg-background py-16 sm:py-20 lg:py-24"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl space-y-3">
              <p className="text-sm font-semibold text-primary">Features</p>
              <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                Everything a small organization needs
              </h2>
              <p className="text-base text-muted-foreground sm:text-lg">
                Built around the real tasks you do every week, with none of the clutter.
              </p>
            </div>

            <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {realFeatures.map((feature) => (
                <div
                  key={feature.title}
                  className="rounded-xl border border-border bg-card p-6 shadow-xs transition-colors hover:border-primary/40"
                >
                  <feature.icon
                    className="h-6 w-6 text-primary"
                    aria-hidden="true"
                  />
                  <h3 className="mt-4 text-xl font-bold text-foreground">{feature.title}</h3>
                  <p className="mt-2 text-base leading-relaxed text-muted-foreground">
                    {feature.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Ease of use & Accessibility spotlight */}
        <section className="border-y border-border bg-card py-16 sm:py-20 lg:py-24">
          <div className="mx-auto grid max-w-7xl grid-cols-1 items-start gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
            <div className="space-y-4 lg:col-span-5">
              <p className="inline-flex items-center gap-2 text-sm font-semibold text-primary">
                <Type className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Designed for everyone</span>
              </p>
              <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                Calm, readable, and easy to navigate
              </h2>
              <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
                Most email marketing tools pack dozens of tiny icons into every corner.
                EmailCampaign uses Braille Institute&apos;s Atkinson Hyperlegible typeface, large
                buttons, and plain wording so anyone can send an update with confidence.
              </p>
              <div className="pt-2">
                <ReadabilityPreviewSvg />
              </div>
              <div className="pt-2">
                <Button asChild variant="outline" size="lg">
                  <Link href="/docs">Browse the setup guide</Link>
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
              {accessibilityHighlights.map((item) => (
                <div
                  key={item.title}
                  className="rounded-xl border border-border bg-background p-5 space-y-2"
                >
                  <h3 className="text-lg font-bold text-foreground">{item.title}</h3>
                  <p className="text-base leading-relaxed text-muted-foreground">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing */}
        <section
          id="pricing"
          className="scroll-mt-20 bg-background py-16 sm:py-20 lg:py-24"
        >
          <PricingSection />
        </section>

        {/* FAQ */}
        <section
          id="faq"
          className="scroll-mt-20 border-y border-border bg-card py-16 sm:py-20 lg:py-24"
        >
          <div className="mx-auto grid max-w-7xl grid-cols-1 items-start gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
            <div className="space-y-3 lg:col-span-4">
              <p className="text-sm font-semibold text-primary">Questions</p>
              <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                Common questions
              </h2>
              <p className="text-base text-muted-foreground">
                Straight answers about domains, pricing, privacy, and getting started.
              </p>
              <div className="pt-2">
                <Link
                  href="/docs"
                  className="inline-flex items-center gap-1.5 text-base font-semibold text-primary underline underline-offset-4 hover:text-primary/80"
                >
                  <span>Read the full help guide</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
            <div className="lg:col-span-8">
              <FaqAccordion />
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="bg-background py-16 sm:py-20 lg:py-24">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <div className="overflow-hidden rounded-xl border border-border bg-primary text-primary-foreground shadow-md">
              <div className="airmail-stripe w-full" aria-hidden="true" />
              <div className="flex flex-col gap-6 p-7 sm:p-10 lg:flex-row lg:items-center lg:justify-between lg:p-12">
                <div className="max-w-xl space-y-3">
                  <div className="inline-flex items-center gap-2.5 rounded-md bg-card/15 px-3 py-1.5">
                    <BrandLogo size={26} showWordmark={false} />
                    <span className="text-sm font-semibold">EmailCampaign</span>
                  </div>
                  <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                    Ready to send your next newsletter?
                  </h2>
                  <p className="text-base text-primary-foreground/90 sm:text-lg">
                    Create your free account in minutes. Upload your contacts, pick a template, and
                    send whenever you are ready.
                  </p>
                </div>
                <div className="flex shrink-0 flex-wrap items-center gap-3">
                  <Button
                    asChild
                    size="lg"
                    variant="secondary"
                    className="px-6 font-bold"
                  >
                    <Link href="/signup">
                      <span>Create free account</span>
                      <ArrowRight className="h-5 w-5" aria-hidden="true" />
                    </Link>
                  </Button>
                  <Button
                    asChild
                    size="lg"
                    variant="outline"
                    className="border-primary-foreground/40 bg-transparent px-6 text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
                  >
                    <Link href="/docs">Read setup guide</Link>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-card">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-3 sm:col-span-2 lg:col-span-1">
              <Link href="/" className="inline-flex items-center">
                <BrandLogo size={32} wordmarkClassName="text-lg" />
              </Link>
              <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
                Email campaigns that reach the inbox — built for small businesses, nonprofits, and
                community organizations.
              </p>
            </div>

            <div className="space-y-3">
              <p className="text-sm font-semibold text-foreground">Product</p>
              <ul className="space-y-2 text-base">
                <li>
                  <Link
                    href="/#how-it-works"
                    className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                  >
                    How it works
                  </Link>
                </li>
                <li>
                  <Link
                    href="/#features"
                    className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                  >
                    Features
                  </Link>
                </li>
                <li>
                  <Link
                    href="/#pricing"
                    className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                  >
                    Pricing
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <p className="text-sm font-semibold text-foreground">Resources</p>
              <ul className="space-y-2 text-base">
                <li>
                  <Link
                    href="/docs"
                    className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                  >
                    Help and guides
                  </Link>
                </li>
                <li>
                  <Link
                    href="/login"
                    className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                  >
                    Sign in
                  </Link>
                </li>
                <li>
                  <Link
                    href="/signup"
                    className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                  >
                    Create free account
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <p className="text-sm font-semibold text-foreground">Display</p>
              <div className="flex flex-wrap items-center gap-2">
                <TextSizeControl />
                <ThemeToggle />
              </div>
            </div>
          </div>

          <div className="mt-10 border-t border-border pt-6 text-sm text-muted-foreground">
            © {new Date().getFullYear()} EmailCampaign. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
