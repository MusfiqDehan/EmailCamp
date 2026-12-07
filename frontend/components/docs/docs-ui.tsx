import type { ReactNode } from 'react';
import { AlertTriangle, Info, Lightbulb, ShieldAlert } from 'lucide-react';
import { cn } from '@/config/utils';

export function Section({
  id,
  title,
  lead,
  children,
}: {
  id: string;
  title: string;
  lead?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      className="scroll-mt-24 border-t border-border pt-12 first:border-0 first:pt-0"
    >
      <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">{title}</h2>
      {lead && <p className="mt-3 text-base leading-relaxed text-muted-foreground">{lead}</p>}
      <div className="mt-6 space-y-6">{children}</div>
    </section>
  );
}

export function SubHeading({ children }: { children: ReactNode }) {
  return <h3 className="text-xl font-semibold tracking-tight text-foreground">{children}</h3>;
}

export function Prose({ children }: { children: ReactNode }) {
  return <p className="text-base leading-relaxed text-muted-foreground">{children}</p>;
}

export function Steps({ children }: { children: ReactNode }) {
  return <ol className="space-y-4">{children}</ol>;
}

export function Step({ n, title, children }: { n: number; title: string; children?: ReactNode }) {
  return (
    <li className="flex gap-4">
      <span
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-primary/30 bg-accent text-sm font-bold text-accent-foreground tabular-nums"
        aria-hidden="true"
      >
        {n}
      </span>
      <div className="min-w-0 flex-1 pt-0.5">
        <p className="text-base font-semibold text-foreground">{title}</p>
        {children && (
          <div className="mt-1.5 text-base leading-relaxed text-muted-foreground">{children}</div>
        )}
      </div>
    </li>
  );
}

export function Bullets({ children }: { children: ReactNode }) {
  return <ul className="list-disc space-y-2 pl-6 text-base leading-relaxed text-muted-foreground">{children}</ul>;
}

export function Bullet({ children }: { children: ReactNode }) {
  return <li>{children}</li>;
}

const CALLOUT_STYLES = {
  note: {
    icon: Info,
    wrapper: 'border-info/30 bg-info/10',
    iconColor: 'text-info',
  },
  tip: {
    icon: Lightbulb,
    wrapper: 'border-success/30 bg-success/10',
    iconColor: 'text-success',
  },
  warning: {
    icon: AlertTriangle,
    wrapper: 'border-warning/30 bg-warning/10',
    iconColor: 'text-warning',
  },
  security: {
    icon: ShieldAlert,
    wrapper: 'border-destructive/30 bg-destructive/10',
    iconColor: 'text-destructive',
  },
} as const;

export function Callout({
  variant = 'note',
  title,
  children,
}: {
  variant?: keyof typeof CALLOUT_STYLES;
  title?: string;
  children: ReactNode;
}) {
  const style = CALLOUT_STYLES[variant];
  const Icon = style.icon;
  return (
    <div className={cn('flex gap-3 rounded-lg border p-4', style.wrapper)}>
      <Icon className={cn('mt-0.5 h-5 w-5 shrink-0', style.iconColor)} aria-hidden="true" />
      <div className="min-w-0 flex-1 space-y-1">
        {title && <p className="text-base font-semibold text-foreground">{title}</p>}
        <div className="text-base leading-relaxed text-foreground/90">{children}</div>
      </div>
    </div>
  );
}

export function Code({ children }: { children: ReactNode }) {
  return (
    <code className="break-all rounded-md border border-border bg-muted px-1.5 py-0.5 font-mono text-sm text-foreground">
      {children}
    </code>
  );
}

export function row(...cells: ReactNode[]): ReactNode[] {
  return cells;
}

export function DataTable({ headers, rows }: { headers: string[]; rows: ReactNode[][] }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-border bg-card">
      <table className="w-full text-left text-base">
        <thead className="border-b border-border bg-muted/50">
          <tr>
            {headers.map((header) => (
              <th
                key={header}
                className="whitespace-nowrap px-4 py-3 text-sm font-semibold text-muted-foreground"
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {rows.map((cells, i) => (
            <tr key={i} className="align-top">
              {cells.map((cell, j) => (
                <td key={j} className="px-4 py-3 text-base text-foreground/90">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function StatusPill({
  tone,
  children,
}: {
  tone: 'green' | 'amber' | 'blue' | 'red' | 'purple' | 'gray';
  children: ReactNode;
}) {
  const tones = {
    green: 'border-success/30 bg-success/10 text-success',
    amber: 'border-warning/30 bg-warning/10 text-warning',
    blue: 'border-info/30 bg-info/10 text-info',
    purple: 'border-primary/30 bg-primary/10 text-primary',
    red: 'border-destructive/30 bg-destructive/10 text-destructive',
    gray: 'border-border bg-muted text-muted-foreground',
  } as const;
  return (
    <span
      className={cn(
        'inline-block whitespace-nowrap rounded-md border px-2.5 py-0.5 font-mono text-sm font-semibold',
        tones[tone]
      )}
    >
      {children}
    </span>
  );
}
