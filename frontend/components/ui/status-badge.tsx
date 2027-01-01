'use client';

import * as React from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Circle,
  Clock,
  Loader2,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import {
  getStateDefinition,
  type BadgeVariant,
  type StateMachineDomain,
} from '@/config/state-machines';
import { cn } from '@/config/utils';

export interface StatusBadgeProps {
  domain: StateMachineDomain;
  status?: string | null;
  labelOverride?: string;
  showPulse?: boolean;
  className?: string;
}

function StatusIcon({ variant }: { variant: BadgeVariant }) {
  switch (variant) {
    case 'success':
      return <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />;
    case 'info':
      return <Loader2 className="h-4 w-4 shrink-0" aria-hidden="true" />;
    case 'warning':
      return <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />;
    case 'destructive':
      return <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />;
    default:
      return <Circle className="h-4 w-4 shrink-0" aria-hidden="true" />;
  }
}

export function StatusBadge({
  domain,
  status,
  labelOverride,
  showPulse: _showPulse,
  className,
}: StatusBadgeProps) {
  void _showPulse;
  const def = getStateDefinition(domain, status);
  const label = labelOverride ?? def.label;

  return (
    <Badge
      variant={def.variant}
      title={def.description}
      data-state-domain={domain}
      data-state-key={def.key}
      className={cn('gap-1.5 font-semibold', className)}
    >
      <StatusIcon variant={def.variant} />
      <span>{label}</span>
    </Badge>
  );
}
