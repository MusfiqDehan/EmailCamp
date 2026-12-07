'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/config/utils';

export function BottomNavBar({
  children,
  label,
  className,
}: {
  children: React.ReactNode;
  label: string;
  className?: string;
}) {
  return (
    <nav
      aria-label={label}
      className={cn(
        'fixed inset-x-0 bottom-0 z-50 border-t border-border bg-card lg:hidden',
        'pb-[env(safe-area-inset-bottom,0px)]',
        className
      )}
    >
      <div
        className={cn(
          'w-full overflow-x-auto overscroll-x-contain scroll-smooth',
          '[scrollbar-width:none] [&::-webkit-scrollbar]:hidden'
        )}
      >
        <div className="flex min-h-16 w-max min-w-full items-stretch justify-start gap-1 px-2">
          {children}
        </div>
      </div>
    </nav>
  );
}

type BottomNavItemProps = {
  icon: LucideIcon;
  label: string;
  active?: boolean;
  href?: string;
  onClick?: () => void;
  ariaExpanded?: boolean;
  ariaHasPopup?: boolean | 'dialog' | 'menu';
  ariaControls?: string;
  className?: string;
};

export function BottomNavItem({
  icon: Icon,
  label,
  active = false,
  href,
  onClick,
  ariaExpanded,
  ariaHasPopup,
  ariaControls,
  className: extraClassName,
}: BottomNavItemProps) {
  const itemRef = useRef<HTMLAnchorElement | HTMLButtonElement | null>(null);

  useEffect(() => {
    if (active && itemRef.current) {
      itemRef.current.scrollIntoView({
        behavior: 'smooth',
        inline: 'nearest',
        block: 'nearest',
      });
    }
  }, [active]);

  const className = cn(
    'relative flex min-h-16 min-w-[4.75rem] shrink-0 flex-col items-center justify-center gap-1 px-3 py-1.5 text-center text-sm font-medium leading-tight tracking-tight whitespace-nowrap touch-manipulation',
    'transition-colors focus-visible:outline-[3px] focus-visible:outline-offset-[-3px] focus-visible:outline-ring',
    active ? 'text-primary' : 'text-muted-foreground hover:text-foreground',
    extraClassName
  );

  const content = (
    <>
      {active && (
        <span
          aria-hidden="true"
          className="absolute inset-x-2 top-0 h-0.5 rounded-full bg-primary"
        />
      )}
      <Icon className={cn('h-5 w-5 shrink-0', active && 'stroke-[2.25]')} aria-hidden="true" />
      <span className={cn(active && 'font-semibold')}>{label}</span>
    </>
  );

  if (href) {
    return (
      <Link
        ref={itemRef as React.RefObject<HTMLAnchorElement>}
        href={href}
        onClick={onClick}
        className={className}
        aria-current={active ? 'page' : undefined}
      >
        {content}
      </Link>
    );
  }

  return (
    <button
      ref={itemRef as React.RefObject<HTMLButtonElement>}
      type="button"
      onClick={onClick}
      className={className}
      aria-current={active ? 'true' : undefined}
      aria-expanded={ariaExpanded}
      aria-haspopup={ariaHasPopup}
      aria-controls={ariaControls}
    >
      {content}
    </button>
  );
}
