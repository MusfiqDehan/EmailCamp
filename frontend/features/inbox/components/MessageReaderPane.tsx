'use client';

import { ArrowLeft, MailOpen, Reply, Star, Trash2 } from 'lucide-react';
import type { MailboxMessage } from '@/features/inbox/api';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { EmailHtmlFrame } from '@/components/email/EmailHtmlFrame';

interface MessageReaderPaneProps {
  message: MailboxMessage | null;
  formatDate: (d: string | null) => string;
  onBack: () => void;
  onReply: (message: MailboxMessage) => void;
  onToggleStar: (message: MailboxMessage) => void;
  onMoveToTrash: (message: MailboxMessage) => void;
}

export function MessageReaderPane({
  message,
  formatDate,
  onBack,
  onReply,
  onToggleStar,
  onMoveToTrash,
}: MessageReaderPaneProps) {
  return (
    <div className={`min-w-0 flex-col ${message ? 'flex' : 'hidden lg:flex'}`}>
      {message ? (
        <>
          <div className="flex flex-wrap items-center gap-2 border-b border-border px-4 py-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={onBack}
              className="lg:hidden"
            >
              <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Back to list</span>
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onReply(message)}
            >
              <Reply className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Reply</span>
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onToggleStar(message)}
              aria-label={message.is_starred ? 'Remove star' : 'Star message'}
              title={message.is_starred ? 'Remove star' : 'Star message'}
            >
              <Star
                className={`h-4 w-4 shrink-0 ${
                  message.is_starred
                    ? 'fill-warning text-warning'
                    : 'text-muted-foreground'
                }`}
                aria-hidden="true"
              />
              <span>{message.is_starred ? 'Starred' : 'Star'}</span>
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="text-destructive hover:bg-destructive/10 hover:text-destructive"
              onClick={() => onMoveToTrash(message)}
            >
              <Trash2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Move to trash</span>
            </Button>
          </div>

          <div className="min-w-0 flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
            <div className="space-y-1.5 border-b border-border pb-4">
              <h3 className="text-xl font-semibold text-foreground break-words">
                {message.subject || '(no subject)'}
              </h3>
              <p className="text-sm text-muted-foreground break-words">
                <span className="font-semibold text-foreground">From:</span>{' '}
                {message.from_name || message.from_address} &lt;
                {message.from_address}&gt;
              </p>
              <p className="text-sm text-muted-foreground break-words">
                <span className="font-semibold text-foreground">To:</span>{' '}
                {(message.to_addresses || []).join(', ')}
              </p>
              <p className="text-sm text-muted-foreground tabular-nums">
                <span className="font-semibold text-foreground">Date:</span>{' '}
                {formatDate(message.received_at || message.sent_at)}
              </p>
            </div>

            {message.html_body ? (
              <EmailHtmlFrame
                html={message.html_body}
                title={message.subject || 'Email message'}
                minHeight={360}
              />
            ) : (
              <pre className="overflow-x-auto whitespace-pre-wrap break-words rounded-md border border-border bg-muted/30 p-4 font-sans text-base text-foreground">
                {message.text_body || message.snippet}
              </pre>
            )}
          </div>
        </>
      ) : (
        <div className="flex flex-1 items-center justify-center p-6">
          <EmptyState
            compact
            icon={MailOpen}
            title="Select a message"
            description="Choose a message from the list on the left to read it and reply."
            className="border-0 bg-transparent"
          />
        </div>
      )}
    </div>
  );
}
