'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { BrandLogo } from '@/components/brand-logo';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import { TextSizeControl } from '@/components/ui/text-size-control';
import { SkipLink } from '@/components/skip-link';
import { cn } from '@/config/utils';

export function AuthShell({
  children,
  maxWidth = 'md',
  footerNote,
}: {
  children: ReactNode;
  maxWidth?: 'md' | 'lg';
  footerNote?: string;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <SkipLink />
      <header className="sticky top-0 z-30 border-b border-border bg-card shadow-xs">
        <div className="mx-auto flex h-[4.5rem] max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="inline-flex items-center rounded-md py-1 focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-ring"
            aria-label="EmailCampaign Home"
          >
            <BrandLogo size={32} wordmarkClassName="text-lg" priority />
          </Link>

          <div className="flex shrink-0 items-center gap-1.5">
            <Link
              href="/docs"
              className="hidden rounded-md px-3 py-2 text-base font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:inline-flex"
            >
              Help
            </Link>
            <TextSizeControl compact />
            <ThemeToggle compact />
          </div>
        </div>
      </header>

      <main
        id="main-content"
        tabIndex={-1}
        className="flex flex-1 flex-col items-center justify-center px-4 py-10 sm:px-6 sm:py-14"
      >
        <div className="mb-6 flex justify-center">
          <BrandLogo size={42} wordmarkClassName="text-xl" priority />
        </div>
        <div className={cn('w-full', maxWidth === 'lg' ? 'max-w-xl' : 'max-w-md')}>
          {children}
        </div>
      </main>

      <footer className="border-t border-border bg-card">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-5 text-sm text-muted-foreground sm:px-6 lg:px-8">
          <span>{footerNote ?? `© ${new Date().getFullYear()} EmailCampaign`}</span>
          <div className="flex flex-wrap items-center gap-5">
            <Link
              href="/"
              className="font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
            >
              Back to home
            </Link>
            <Link
              href="/docs"
              className="font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
            >
              Help and guides
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
