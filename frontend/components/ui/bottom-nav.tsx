'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, type LucideIcon } from 'lucide-react';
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
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const dragStateRef = useRef({
    isDown: false,
    startX: 0,
    startScrollLeft: 0,
    dragged: false,
  });

  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateScrollEdges = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    setCanScrollLeft(el.scrollLeft > 2);
    setCanScrollRight(maxScroll - el.scrollLeft > 2);
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    updateScrollEdges();

    const onScroll = () => updateScrollEdges();
    el.addEventListener('scroll', onScroll, { passive: true });

    const resizeObserver = new ResizeObserver(() => updateScrollEdges());
    resizeObserver.observe(el);
    if (el.firstElementChild) {
      resizeObserver.observe(el.firstElementChild);
    }

    return () => {
      el.removeEventListener('scroll', onScroll);
      resizeObserver.disconnect();
    };
  }, [updateScrollEdges, children]);

  const scrollByAmount = (direction: -1 | 1) => {
    const el = scrollRef.current;
    if (!el) return;
    const step = Math.max(160, Math.round(el.clientWidth * 0.65));
    el.scrollBy({ left: direction * step, behavior: 'smooth' });
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    const el = scrollRef.current;
    if (!el) return;
    if (el.scrollWidth <= el.clientWidth) return;
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      el.scrollLeft += e.deltaY;
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // Only use custom click-drag for mouse pointers; touch uses native momentum scrolling
    if (e.pointerType !== 'mouse') return;
    const el = scrollRef.current;
    if (!el) return;
    dragStateRef.current = {
      isDown: true,
      startX: e.clientX,
      startScrollLeft: el.scrollLeft,
      dragged: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || !dragStateRef.current.isDown) return;
    const el = scrollRef.current;
    if (!el) return;
    const dx = e.clientX - dragStateRef.current.startX;
    if (Math.abs(dx) > 6) {
      dragStateRef.current.dragged = true;
    }
    if (dragStateRef.current.dragged) {
      el.scrollLeft = dragStateRef.current.startScrollLeft - dx;
    }
  };

  const handlePointerUpOrCancel = () => {
    dragStateRef.current.isDown = false;
  };

  const handleClickCapture = (e: React.MouseEvent<HTMLDivElement>) => {
    if (dragStateRef.current.dragged) {
      e.preventDefault();
      e.stopPropagation();
      dragStateRef.current.dragged = false;
    }
  };

  return (
    <nav
      aria-label={label}
      className={cn(
        'fixed inset-x-0 bottom-0 z-50 border-t border-border bg-card lg:hidden',
        'pb-[env(safe-area-inset-bottom,0px)]',
        className
      )}
    >
      <div className="relative flex w-full items-stretch">
        {canScrollLeft && (
          <button
            type="button"
            onClick={() => scrollByAmount(-1)}
            aria-label="Scroll navigation left"
            className={cn(
              'z-10 flex w-9 shrink-0 items-center justify-center border-r border-border bg-card/95 text-foreground shadow-sm',
              'hover:bg-muted focus-visible:outline-[3px] focus-visible:outline-offset-[-3px] focus-visible:outline-ring'
            )}
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>
        )}

        <div
          ref={scrollRef}
          onWheel={handleWheel}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUpOrCancel}
          onPointerCancel={handlePointerUpOrCancel}
          onPointerLeave={handlePointerUpOrCancel}
          onClickCapture={handleClickCapture}
          className={cn(
            'min-w-0 flex-1 overflow-x-auto overscroll-x-contain touch-pan-x select-none',
            '[scrollbar-width:thin]'
          )}
        >
          <div className="flex min-h-16 w-max min-w-full items-stretch justify-start gap-1 px-2">
            {children}
          </div>
        </div>

        {canScrollRight && (
          <button
            type="button"
            onClick={() => scrollByAmount(1)}
            aria-label="Scroll navigation right"
            className={cn(
              'z-10 flex w-9 shrink-0 items-center justify-center border-l border-border bg-card/95 text-foreground shadow-sm',
              'hover:bg-muted focus-visible:outline-[3px] focus-visible:outline-offset-[-3px] focus-visible:outline-ring'
            )}
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
        )}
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
    'relative flex min-h-16 min-w-[4.75rem] shrink-0 flex-col items-center justify-center gap-1 px-3 py-1.5 text-center text-sm font-medium leading-tight tracking-tight whitespace-nowrap touch-pan-x',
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
        draggable={false}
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
