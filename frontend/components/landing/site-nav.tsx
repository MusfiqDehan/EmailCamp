'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { BrandLogo } from '@/components/brand-logo';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import { TextSizeControl } from '@/components/ui/text-size-control';
import { SkipLink } from '@/components/skip-link';
import { cn } from '@/config/utils';

const marketingLinks = [
  { href: '/#how-it-works', hash: '#how-it-works', label: 'How it works' },
  { href: '/#features', hash: '#features', label: 'Features' },
  { href: '/#pricing', hash: '#pricing', label: 'Pricing' },
  { href: '/docs', hash: null, label: 'Help' },
] as const;

type SiteNavProps = {
  variant?: 'home' | 'docs';
};

export function SiteNav({ variant = 'home' }: SiteNavProps) {
  const pathname = usePathname();
  const [hash, setHash] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const syncHash = () => setHash(window.location.hash);
    syncHash();
    window.addEventListener('hashchange', syncHash);
    return () => window.removeEventListener('hashchange', syncHash);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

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
      <header className="sticky top-0 z-40 w-full border-b border-border bg-card shadow-xs">
        <div className="mx-auto flex h-[4.5rem] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          {/* Brand */}
          <div className="flex min-w-0 shrink-0 items-center gap-3">
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              className="inline-flex items-center rounded-md py-1 focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-ring"
              aria-label="EmailCampaign Home"
            >
              <BrandLogo size={32} wordmarkClassName="text-lg" priority />
            </Link>
            {variant === 'docs' && (
              <span className="hidden rounded-md border border-border bg-muted px-2.5 py-0.5 text-sm font-semibold text-foreground sm:inline-block">
                Guides
              </span>
            )}
          </div>

          {/* Desktop center links */}
          <nav
            aria-label="Primary"
            className="hidden items-center gap-1 lg:flex"
          >
            {marketingLinks.map((link) => {
              const active = isLinkActive(link.href, link.hash);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    'whitespace-nowrap rounded-md px-3.5 py-2 text-base font-medium transition-colors hover:bg-muted hover:text-foreground',
                    active ? 'bg-accent font-semibold text-accent-foreground' : 'text-muted-foreground'
                  )}
                  aria-current={active ? 'page' : undefined}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Desktop right controls */}
          <div className="hidden shrink-0 items-center gap-1.5 lg:flex">
            <TextSizeControl compact />
            <ThemeToggle compact />
            <Button asChild variant="ghost" className="px-3.5">
              <Link href="/login">Sign in</Link>
            </Button>
            <Button asChild className="px-5">
              <Link href="/signup">Start free</Link>
            </Button>
          </div>

          {/* Mobile / Tablet right controls */}
          <div className="flex shrink-0 items-center gap-2 lg:hidden">
            <Button asChild size="sm" className="hidden sm:inline-flex">
              <Link href="/signup">Start free</Link>
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setMobileOpen((v) => !v)}
              aria-expanded={mobileOpen}
              aria-controls="site-mobile-menu"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="h-11 gap-2 px-3.5"
            >
              {mobileOpen ? (
                <>
                  <X className="h-5 w-5" aria-hidden="true" />
                  <span>Close</span>
                </>
              ) : (
                <>
                  <Menu className="h-5 w-5" aria-hidden="true" />
                  <span>Menu</span>
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Mobile / Tablet dropdown drawer */}
        {mobileOpen && (
          <div
            id="site-mobile-menu"
            className="border-t border-border bg-card px-4 pb-6 pt-4 shadow-md sm:px-6 lg:hidden"
          >
            <nav aria-label="Mobile navigation" className="space-y-1">
              {marketingLinks.map((link) => {
                const active = isLinkActive(link.href, link.hash);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'flex min-h-12 items-center rounded-md px-3 py-2 text-base transition-colors',
                      active
                        ? 'bg-accent font-semibold text-accent-foreground'
                        : 'font-medium text-foreground hover:bg-muted'
                    )}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>

            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border pt-4">
              <TextSizeControl />
              <ThemeToggle />
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 border-t border-border pt-4 sm:grid-cols-2">
              <Button asChild variant="outline" size="lg" className="w-full">
                <Link href="/login" onClick={() => setMobileOpen(false)}>
                  Sign in
                </Link>
              </Button>
              <Button asChild size="lg" className="w-full">
                <Link href="/signup" onClick={() => setMobileOpen(false)}>
                  Start free
                </Link>
              </Button>
            </div>
          </div>
        )}
      </header>
    </>
  );
}
