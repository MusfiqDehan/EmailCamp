'use client';

import * as React from 'react';
import { Type } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/config/utils';

export type TextSizeOption = 'normal' | 'large' | 'xlarge';

const STORAGE_KEY = 'ecmp-text-size';

const TEXT_SIZE_OPTIONS: Array<{
  value: TextSizeOption;
  label: string;
  description: string;
}> = [
  { value: 'normal', label: 'Normal', description: 'Standard reading size (16px)' },
  { value: 'large', label: 'Large', description: 'Slightly larger text (18px)' },
  { value: 'xlarge', label: 'Extra large', description: 'Largest text across the app (20px)' },
];

function applyTextSize(size: TextSizeOption) {
  if (typeof document === 'undefined') return;
  if (size === 'normal') {
    delete document.documentElement.dataset.textSize;
  } else {
    document.documentElement.dataset.textSize = size;
  }
  try {
    localStorage.setItem(STORAGE_KEY, size);
  } catch {
    // Ignore storage errors in private browsing
  }
  window.dispatchEvent(new CustomEvent<TextSizeOption>('ecmp-text-size-change', { detail: size }));
}

function readStoredTextSize(): TextSizeOption {
  if (typeof window === 'undefined') return 'normal';
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === 'large' || stored === 'xlarge') return stored;
  } catch {
    // Ignore
  }
  return 'normal';
}

export function useTextSize(): [TextSizeOption, (size: TextSizeOption) => void] {
  const [size, setSize] = React.useState<TextSizeOption>('normal');

  React.useEffect(() => {
    setSize(readStoredTextSize());
    const handler = (event: Event) => {
      const custom = event as CustomEvent<TextSizeOption>;
      if (custom.detail) setSize(custom.detail);
    };
    window.addEventListener('ecmp-text-size-change', handler);
    return () => window.removeEventListener('ecmp-text-size-change', handler);
  }, []);

  const updateSize = React.useCallback((next: TextSizeOption) => {
    setSize(next);
    applyTextSize(next);
  }, []);

  return [size, updateSize];
}

export function TextSizeControl({
  className,
  compact = false,
}: {
  className?: string;
  compact?: boolean;
}) {
  const [size, setSize] = useTextSize();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          className={cn(
            'h-11 min-w-11 gap-2 text-sm font-semibold',
            compact ? 'px-2.5' : 'px-3',
            className
          )}
          aria-label="Text size"
          title="Text size"
        >
          <Type className="h-4 w-4 shrink-0" aria-hidden="true" />
          {!compact && <span className="hidden md:inline">Text size</span>}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuRadioGroup
          value={size}
          onValueChange={(value) => setSize(value as TextSizeOption)}
        >
          {TEXT_SIZE_OPTIONS.map((opt) => (
            <DropdownMenuRadioItem key={opt.value} value={opt.value}>
              {opt.label}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function TextSizeOptions({ className }: { className?: string }) {
  const [size, setSize] = useTextSize();

  return (
    <fieldset className={cn('space-y-3', className)}>
      <legend className="text-base font-semibold text-foreground">
        Choose how large text appears across EmailCampaign
      </legend>
      <div className="grid gap-3 sm:grid-cols-3">
        {TEXT_SIZE_OPTIONS.map((opt) => {
          const checked = size === opt.value;
          return (
            <label
              key={opt.value}
              className={cn(
                'flex cursor-pointer items-start gap-3 rounded-lg border p-4 transition-colors',
                checked
                  ? 'border-primary bg-accent text-accent-foreground'
                  : 'border-border bg-card text-foreground hover:bg-muted/50'
              )}
            >
              <input
                type="radio"
                name="ecmp-text-size"
                value={opt.value}
                checked={checked}
                onChange={() => setSize(opt.value)}
                className="mt-1 h-4 w-4 accent-primary"
              />
              <span className="space-y-0.5">
                <span className="block text-base font-semibold">{opt.label}</span>
                <span className="block text-sm text-muted-foreground">{opt.description}</span>
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
