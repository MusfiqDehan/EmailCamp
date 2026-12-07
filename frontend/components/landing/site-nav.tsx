'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  BookOpen,
  CreditCard,
  ListChecks,
  UserRound,
  Workflow,
} from 'lucide-react';
import { BrandLogo } from '@/components/brand-logo';
import { Button } from '@/components/ui/button';
import { BottomNavBar, BottomNavItem } from '@/components/ui/bottom-nav';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import { TextSizeControl } from '@/components/ui/text-size-control';
import { SkipLink } from '@/components/skip-link';
import { cn } from '@/config/utils';

const marketingLinks = [
  { href: '/#how-it-works', hash: '#how-it-works', label: 'How it works', icon: Workflow },
  { href: '/#features', hash: '#features', label: 'Features', icon: ListChecks },
  { href: '/#pricing', hash: '#pricing', label: 'Pricing', icon: CreditCard },
  { href: '/docs', hash: null, label: 'Help', icon: BookOpen },
] as const;

type SiteNavProps = {
  variant?: 'home' | 'docs';
};

export function SiteNav({ variant = 'home' }: SiteNavProps) {
  const pathname = usePathname();
  const [hash, setHash] = useState('');

  useEffect(() => {
    const syncHash = () => setHash(window.location.hash);
    syncHash();
    window.addEventListener('hashchange', syncHash);
    return () => window.removeEventListener('hashchange', syncHash);
  }, [pathname]);

  const isLinkActive = (href: string, linkHash: string | null) => {
    if (href === '/docs') {
      return pathname === '/docs' || pathname.startsWith('/docs/');
    }
    if (pathname !== '/') {
      return false;
    }
    return Boolean(linkHash) && hash === linkHash;
  };

  return (
    <>
      <SkipLink />
      <header className="sticky top-0 z-40 w-full border-b border-border bg-card">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center rounded-md py-1 focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-ring"
              aria-label="EmailCampaign Home"
            >
              <BrandLogo size={32} showWordmark={false} className="sm:hidden" priority />
              <BrandLogo
                size={34}
                wordmarkClassName="text-lg"
                className="hidden sm:inline-flex"
                priority
              />
            </Link>
            {variant === 'docs' && (
              <span className="hidden rounded-md border border-border bg-muted px-2.5 py-0.5 text-sm font-semibold text-foreground sm:inline-block">
                Help and guides
              </span>
            )}
          </div>

          <nav
            aria-label="Primary"
            className="hidden items-center gap-4 lg:flex xl:gap-6"
          >
            {marketingLinks.map((link) => {
              const active = isLinkActive(link.href, link.hash);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    'whitespace-nowrap rounded-md px-2 py-2 text-base font-medium transition-colors hover:text-foreground',
                    active ? 'font-semibold text-primary' : 'text-muted-foreground'
                  )}
                  aria-current={active ? 'page' : undefined}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            <TextSizeControl className="px-2 sm:px-3" />
            <ThemeToggle className="px-2 sm:px-3" />
            <Button asChild variant="ghost" className="hidden lg:inline-flex">
              <Link href="/login">Sign in</Link>
            </Button>
            <Button asChild size="default" className="px-4 sm:px-5">
              <Link href="/signup">Start free</Link>
            </Button>
          </div>
        </div>
      </header>

      <BottomNavBar label="Primary">
        {marketingLinks.map((link) => (
          <BottomNavItem
            key={link.href}
            href={link.href}
            icon={link.icon}
            label={link.label}
            active={isLinkActive(link.href, link.hash)}
          />
        ))}
        <BottomNavItem href="/login" icon={UserRound} label="Sign in" />
      </BottomNavBar>
    </>
  );
}
