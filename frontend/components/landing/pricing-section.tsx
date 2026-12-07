'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/config/utils';

export function PricingSection() {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');

  const plans = [
    {
      name: 'Starter',
      description: 'For small organizations and first-time senders getting started.',
      monthlyPrice: '$0',
      yearlyPrice: '$0',
      period: 'forever',
      features: [
        'Gmail and Outlook SMTP sending',
        'Up to 500 contacts included',
        'Template editor',
        'Open and click tracking',
        'Community support',
      ],
      highlighted: false,
      cta: 'Start free',
      href: '/signup',
    },
    {
      name: 'Pro',
      description: 'For growing teams that need Amazon SES, custom SMTP, and larger lists.',
      monthlyPrice: '$49',
      yearlyPrice: '$39',
      period: '/ month',
      badge: 'Most popular',
      features: [
        'Everything in Starter',
        'Amazon SES and custom SMTP support',
        'Up to 15,000 contacts',
        'Writing assistance for subject lines and body text',
        'Scheduled sending by date and time',
        'Priority support',
      ],
      highlighted: true,
      cta: 'Start 14-day free trial',
      href: '/signup',
    },
    {
      name: 'Growth',
      description: 'For high-volume senders managing multiple domains and team members.',
      monthlyPrice: '$129',
      yearlyPrice: '$99',
      period: '/ month',
      features: [
        'Everything in Pro',
        'Unlimited contact lists',
        '150,000+ monthly emails',
        'Multiple sending domains with SPF and DKIM checks',
        'Assistant for managing contacts and lists',
        'Dedicated support',
      ],
      highlighted: false,
      cta: 'Choose Growth',
      href: '/signup',
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl space-y-3">
        <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Clear pricing with a free starter plan
        </h2>
        <p className="text-base text-muted-foreground sm:text-lg">
          Pick a plan that fits your contact list. You can change or cancel at any time.
        </p>

        {/* Billing cycle toggle */}
        <div
          role="group"
          aria-label="Billing cycle"
          className="mt-6 inline-flex flex-wrap items-center gap-2 rounded-lg border border-border bg-muted p-1"
        >
          <button
            type="button"
            aria-pressed={billingCycle === 'monthly'}
            onClick={() => setBillingCycle('monthly')}
            className={cn(
              'min-h-11 rounded-md px-4 py-2 text-base font-semibold transition-colors',
              billingCycle === 'monthly'
                ? 'bg-card text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            Billed monthly
          </button>
          <button
            type="button"
            aria-pressed={billingCycle === 'yearly'}
            onClick={() => setBillingCycle('yearly')}
            className={cn(
              'min-h-11 rounded-md px-4 py-2 text-base font-semibold transition-colors',
              billingCycle === 'yearly'
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            Billed yearly (save 20%)
          </button>
        </div>
      </div>

      {/* Cards Grid */}
      <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
        {plans.map((plan) => {
          const price = billingCycle === 'yearly' ? plan.yearlyPrice : plan.monthlyPrice;
          return (
            <div
              key={plan.name}
              className={cn(
                'flex flex-col justify-between rounded-lg border bg-card p-6',
                plan.highlighted ? 'border-2 border-primary' : 'border-border'
              )}
            >
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-xl font-bold text-foreground">{plan.name}</h3>
                  {plan.badge && <Badge variant="default">{plan.badge}</Badge>}
                </div>

                <p className="text-base text-muted-foreground">{plan.description}</p>

                <div className="flex items-baseline gap-1.5 border-b border-border pb-5">
                  <span className="text-4xl font-bold tracking-tight text-foreground tabular-nums">
                    {price}
                  </span>
                  <span className="text-base text-muted-foreground">{plan.period}</span>
                </div>

                <div className="space-y-3">
                  <p className="text-sm font-semibold text-muted-foreground">What is included</p>
                  <ul className="space-y-2.5 text-base">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2.5">
                        <Check
                          className="mt-1 h-4 w-4 shrink-0 text-primary"
                          aria-hidden="true"
                        />
                        <span className="text-foreground">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-8 pt-2">
                <Button
                  asChild
                  size="lg"
                  variant={plan.highlighted ? 'default' : 'outline'}
                  className="w-full"
                >
                  <Link href={plan.href}>{plan.cta}</Link>
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
