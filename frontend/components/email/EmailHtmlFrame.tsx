'use client';

import { useMemo } from 'react';
import { sanitizeEmailHtml } from '@/lib/sanitize';
import { cn } from '@/config/utils';

interface EmailHtmlFrameProps {
  html: string;
  title?: string;
  className?: string;
  minHeight?: number;
}

/**
 * Isolated renderer for untrusted email HTML (inbound messages, templates, campaign previews).
 * Defense-in-depth:
 *   1. DOMPurify strips scripts, forms, iframes, objects, and inline event handlers.
 *   2. `<iframe sandbox="">` disables scripts, same-origin access, forms, and top navigation.
 *   3. Embedded CSP blocks scripts/frames and restricts images to https:/data:.
 */
export function EmailHtmlFrame({
  html,
  title = 'Email preview',
  className,
  minHeight = 320,
}: EmailHtmlFrameProps) {
  const srcDoc = useMemo(() => {
    const cleanHtml = sanitizeEmailHtml(html);
    return `<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src https: data:; style-src 'unsafe-inline'; font-src https: data:;" />
    <style>
      html, body {
        margin: 0;
        padding: 16px;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
        font-size: 14px;
        line-height: 1.55;
        color: #18181b;
        background: #ffffff;
        word-break: break-word;
      }
      img { max-width: 100%; height: auto; }
      a { color: #2563eb; }
      table { max-width: 100%; border-collapse: collapse; }
      pre { white-space: pre-wrap; overflow-x: auto; }
    </style>
  </head>
  <body>${cleanHtml}</body>
</html>`;
  }, [html]);

  return (
    <iframe
      title={title}
      sandbox=""
      referrerPolicy="no-referrer"
      srcDoc={srcDoc}
      style={{ minHeight }}
      className={cn(
        'w-full rounded-lg border border-border bg-white',
        className
      )}
    />
  );
}
