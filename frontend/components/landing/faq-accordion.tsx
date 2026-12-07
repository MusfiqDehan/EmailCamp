'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/config/utils';

const faqs = [
  {
    id: 'item-1',
    question: 'How does EmailCampaign help emails reach the inbox?',
    answer:
      'EmailCampaign guides you through setting up SPF, DKIM, and DMARC records for your own domain and tracks bounces and complaints automatically. Sending from your verified domain through Amazon SES or your own SMTP server helps keep messages out of spam folders.',
  },
  {
    id: 'item-2',
    question: 'Can I use my own domain and sender email address?',
    answer:
      'Yes. Add your domain in Settings, copy the DNS records shown to your domain host, and verify. Once verified, you can create sender addresses such as hello@yourorganization.org and choose them when sending campaigns.',
  },
  {
    id: 'item-3',
    question: 'Is there a free plan to try it out?',
    answer:
      'Yes. The Starter plan is free forever for up to 500 contacts and works with standard SMTP providers like Gmail or Outlook, with no credit card needed.',
  },
  {
    id: 'item-4',
    question: 'How is my contact list kept private and compliant?',
    answer:
      'Each organization has its own isolated workspace. Sending credentials are encrypted at rest, and every campaign can include a one-click unsubscribe link so people can opt out immediately.',
  },
  {
    id: 'item-5',
    question: 'Can people who are not technical use EmailCampaign?',
    answer:
      'Yes. Every screen uses clear labels, large readable type, and step-by-step instructions. You can also increase text size across the entire app from the top bar or your Profile page.',
  },
];

export function FaqAccordion() {
  const [openId, setOpenId] = useState<string | null>('item-1');

  const toggle = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-card">
      {faqs.map((faq) => {
        const isOpen = openId === faq.id;
        return (
          <div key={faq.id}>
            <h3>
              <button
                type="button"
                onClick={() => toggle(faq.id)}
                aria-expanded={isOpen}
                aria-controls={`faq-answer-${faq.id}`}
                className="flex min-h-14 w-full items-center justify-between gap-4 px-5 py-4 text-left text-base font-semibold text-foreground transition-colors hover:bg-muted/50 focus-visible:outline-[3px] focus-visible:outline-offset-[-3px] focus-visible:outline-ring sm:px-6"
              >
                <span>{faq.question}</span>
                <ChevronDown
                  className={cn(
                    'h-5 w-5 shrink-0 text-muted-foreground transition-transform',
                    isOpen && 'rotate-180 text-primary'
                  )}
                  aria-hidden="true"
                />
              </button>
            </h3>
            {isOpen && (
              <div
                id={`faq-answer-${faq.id}`}
                className="px-5 pb-5 text-base leading-relaxed text-muted-foreground sm:px-6"
              >
                {faq.answer}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
