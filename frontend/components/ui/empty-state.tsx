'use client';

import * as React from 'react';
import { LucideIcon } from 'lucide-react';
import { cn } from '@/config/utils';

export interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: React.ReactNode;
  compact?: boolean;
  className?: string;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  compact = false,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center rounded-lg border border-dashed border-border bg-card text-center',
        compact ? 'px-6 py-8' : 'px-6 py-12',
        className
      )}
    >
      <Icon className="mb-3 h-8 w-8 text-muted-foreground" aria-hidden="true" />
      <h2 className="text-xl font-semibold text-foreground">{title}</h2>
      <p className="mt-2 max-w-md text-base text-muted-foreground">{description}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
