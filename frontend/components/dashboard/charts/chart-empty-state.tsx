import { LucideIcon, BarChart3 } from 'lucide-react';

interface ChartEmptyStateProps {
  message?: string;
  icon?: LucideIcon;
  height?: number;
}

export function ChartEmptyState({
  message = 'No data yet',
  icon: Icon = BarChart3,
  height = 260,
}: ChartEmptyStateProps) {
  return (
    <div
      className="flex min-w-0 w-full flex-col items-center justify-center gap-2 px-4 text-center text-muted-foreground"
      style={{ minHeight: height }}
    >
      <Icon className="h-8 w-8 shrink-0 text-muted-foreground" aria-hidden="true" />
      <p className="text-sm">{message}</p>
    </div>
  );
}
