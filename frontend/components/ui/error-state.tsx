'use client';

import * as React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/config/utils';

export interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  retryLabel?: string;
  className?: string;
}

export function ErrorState({
  title = "We couldn't load this",
  message,
  onRetry,
  retryLabel = 'Try again',
  className,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={cn(
        'rounded-lg border border-destructive/40 bg-destructive/10 p-6 text-foreground',
        className
      )}
    >
      <div className="flex items-start gap-3">
        <AlertCircle className="mt-0.5 h-6 w-6 shrink-0 text-destructive" aria-hidden="true" />
        <div className="space-y-2">
          <h2 className="text-xl font-semibold text-foreground">{title}</h2>
          <p className="text-base text-foreground/90">{message}</p>
          {onRetry && (
            <div className="pt-2">
              <Button variant="outline" onClick={onRetry}>
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                <span>{retryLabel}</span>
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
