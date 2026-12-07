'use client';

import * as React from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/config/utils';

export interface LoadingStateProps {
  label?: string;
  className?: string;
}

export function LoadingState({
  label = 'Loading…',
  className,
}: LoadingStateProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        'flex min-h-[16rem] flex-col items-center justify-center gap-3 py-12 text-center',
        className
      )}
    >
      <Loader2 className="h-7 w-7 animate-spin text-primary" aria-hidden="true" />
      <p className="text-base font-medium text-muted-foreground">{label}</p>
    </div>
  );
}
