import Link from 'next/link';
import type { ReactNode } from 'react';

/** Inline link styled consistently across the docs body. */
export function DocLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="font-semibold text-primary underline underline-offset-4 hover:text-primary/80"
    >
      {children}
    </Link>
  );
}
