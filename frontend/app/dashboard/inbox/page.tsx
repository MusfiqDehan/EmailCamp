'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import { useDebounce } from '@/hooks/useDebounce';
import {
  composeMailboxMessage,
  createMailboxAccount,
  deleteMailboxMessage,
  fetchMailboxAccounts,
  fetchMailboxMessage,
  fetchMailboxMessages,
  fetchMailboxStats,
  syncMailboxAccount,
  updateMailboxMessage,
  type EmailAccount,
  type MailboxMessage,
  type MailboxStats,
} from '@/features/inbox/api';
import { getApiErrorMessage } from '@/types/api';
import { Button } from '@/components/ui/button';
import { escapeHtml } from '@/lib/sanitize';
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { PageHeader } from '@/components/ui/page-header';
import { LoadingState } from '@/components/ui/loading-state';
import { ErrorState } from '@/components/ui/error-state';
import { EmptyState } from '@/components/ui/empty-state';
import { toast } from 'sonner';
import {
  Inbox,
  Send,
  RefreshCw,
  Plus,
  Mail,
  MailOpen,
  Trash2,
  Paperclip,
  Search,
} from 'lucide-react';
import {
  ConnectMailboxDialog,
  type ConnectMailboxFormState,
} from '@/features/inbox/components/ConnectMailboxDialog';
import {
  ComposeReplyDialog,
  type ComposeMailboxFormState,
} from '@/features/inbox/components/ComposeReplyDialog';
import { MessageReaderPane } from '@/features/inbox/components/MessageReaderPane';
function getProviderLabel(type: EmailAccount['account_type']): string {
  switch (type) {
    case 'GMAIL':
      return 'Gmail';
    case 'AWS_SES':
      return 'SES';
    case 'SENDGRID':
      return 'SendGrid';
    case 'BREVO':
      return 'Brevo';
    default:
      return 'SMTP';
  }
}

export default function InboxPage() {
  const [accounts, setAccounts] = useState<EmailAccount[]>([]);
  const [messages, setMessages] = useState<MailboxMessage[]>([]);
  const [stats, setStats] = useState<MailboxStats | null>(null);
  const [selected, setSelected] = useState<MailboxMessage | null>(null);
  const [folder, setFolder] = useState('INBOX');
  const [accountFilter, setAccountFilter] = useState<string>('all');
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 300);
  const messageListRef = useRef<HTMLDivElement>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [messagesError, setMessagesError] = useState<string | null>(null);
  const [accountsError, setAccountsError] = useState<string | null>(null);

  const [connectOpen, setConnectOpen] = useState(false);
  const [composeOpen, setComposeOpen] = useState(false);
  const [replyTo, setReplyTo] = useState<MailboxMessage | null>(null);

  const [connectForm, setConnectForm] = useState<ConnectMailboxFormState>({
    name: '',
    email_address: '',
    account_type: 'GMAIL',
    display_name: '',
    app_password: '',
    aws_access_key_id: '',
    aws_secret_access_key: '',
    region_name: 'us-east-1',
    configuration_set: '',
    api_key: '',
    smtp_server: '',
    smtp_port: '587',
    imap_server: '',
    imap_port: '993',
    password: '',
  });

  const [composeForm, setComposeForm] = useState<ComposeMailboxFormState>({
    account_id: '',
    to: '',
    cc: '',
    subject: '',
    body: '',
  });

  const fetchAccounts = useCallback(async () => {
    setAccountsError(null);
    try {
      const data = await fetchMailboxAccounts();
      setAccounts(data);
    } catch (error) {
      console.error(error);
      setAccountsError(
        'Could not load your connected mailboxes. Check your connection and try again.'
      );
      toast.error('Failed to load mailbox accounts');
    }
  }, []);

  const fetchStats = useCallback(async () => {
    try {
      const data = await fetchMailboxStats();
      setStats(data);
    } catch (error) {
      console.error(error);
    }
  }, []);

  const fetchMessages = useCallback(async (signal?: AbortSignal) => {
    setIsLoading(true);
    setMessagesError(null);
    try {
      const params = new URLSearchParams();
      params.set('folder', folder);
      if (accountFilter !== 'all') params.set('account_id', accountFilter);
      if (debouncedSearch) params.set('q', debouncedSearch);
      const data = await fetchMailboxMessages(params, signal);
      setMessages(data);
    } catch (error) {
      if ((error as { code?: string; name?: string })?.code === 'ERR_CANCELED' || (error as { name?: string })?.name === 'CanceledError') {
        return;
      }
      console.error(error);
      setMessagesError(
        'Could not load your replies. Check your connection and try again.'
      );
      toast.error('Failed to load messages');
    } finally {
      setIsLoading(false);
    }
  }, [folder, accountFilter, debouncedSearch]);

  useEffect(() => {
    fetchAccounts();
    fetchStats();
  }, [fetchAccounts, fetchStats]);

  useEffect(() => {
    const controller = new AbortController();
    fetchMessages(controller.signal);
    return () => controller.abort();
  }, [fetchMessages]);

  const rowVirtualizer = useVirtualizer({
    count: messages.length,
    getScrollElement: () => messageListRef.current,
    estimateSize: () => 112,
    overscan: 6,
  });

  const openMessage = async (id: string) => {
    try {
      const msg = await fetchMailboxMessage(id);
      setSelected(msg);
      // Optimistically mark as read without unmounting/flashing the list
      setMessages((prev) =>
        prev.map((item) => (item.id === id ? { ...item, is_read: true } : item))
      );
      fetchStats();
    } catch (error) {
      console.error(error);
      toast.error('Failed to open message');
    }
  };

  const handleSync = async (accountId?: string) => {
    const targets = accountId
      ? accounts.filter((a) => a.id === accountId)
      : accounts.filter(
          (a) => !['AWS_SES', 'SENDGRID', 'BREVO'].includes(a.account_type)
        );
    if (!targets.length) {
      toast.message(
        'No IMAP accounts to sync (SES, SendGrid, and Brevo use webhooks)'
      );
      return;
    }
    setIsSyncing(true);
    try {
      for (const account of targets) {
        await syncMailboxAccount(account.id);
      }
      toast.success('Mailbox synced');
      await fetchMessages();
      await fetchAccounts();
      await fetchStats();
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Sync failed'));
    } finally {
      setIsSyncing(false);
    }
  };

  const handleConnect = async () => {
    try {
      let config: Record<string, unknown> = {};
      if (connectForm.account_type === 'GMAIL') {
        if (!connectForm.app_password) {
          toast.error('Gmail App Password is required');
          return;
        }
        config = {
          app_password: connectForm.app_password,
          password: connectForm.app_password,
          username: connectForm.email_address,
          from_email: connectForm.email_address,
        };
      } else if (connectForm.account_type === 'AWS_SES') {
        if (
          !connectForm.aws_access_key_id ||
          !connectForm.aws_secret_access_key
        ) {
          toast.error('AWS credentials are required');
          return;
        }
        config = {
          aws_access_key_id: connectForm.aws_access_key_id,
          aws_secret_access_key: connectForm.aws_secret_access_key,
          region_name: connectForm.region_name,
          configuration_set: connectForm.configuration_set || undefined,
          from_email: connectForm.email_address,
        };
      } else if (
        connectForm.account_type === 'SENDGRID' ||
        connectForm.account_type === 'BREVO'
      ) {
        if (!connectForm.api_key) {
          toast.error('API key is required');
          return;
        }
        config = {
          api_key: connectForm.api_key,
          from_email: connectForm.email_address,
          enable_tracking: true,
        };
      } else {
        config = {
          smtp_server: connectForm.smtp_server,
          smtp_port: parseInt(connectForm.smtp_port || '587', 10),
          imap_server: connectForm.imap_server,
          imap_port: parseInt(connectForm.imap_port || '993', 10),
          username: connectForm.email_address,
          password: connectForm.password,
          from_email: connectForm.email_address,
          use_tls: true,
        };
      }

      await createMailboxAccount({
        name: connectForm.name || connectForm.email_address,
        email_address: connectForm.email_address,
        account_type: connectForm.account_type,
        display_name: connectForm.display_name,
        is_default: accounts.length === 0,
        config,
      });
      toast.success('Mailbox connected');
      setConnectOpen(false);
      fetchAccounts();
      fetchStats();
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Failed to connect account'));
    }
  };

  const openCompose = (reply?: MailboxMessage | null) => {
    setReplyTo(reply || null);
    setComposeForm({
      account_id: reply?.account || accounts[0]?.id || '',
      to: reply ? reply.from_address : '',
      cc: '',
      subject: reply
        ? reply.subject.startsWith('Re:')
          ? reply.subject
          : `Re: ${reply.subject}`
        : '',
      body: '',
    });
    setComposeOpen(true);
  };

  const handleSend = async () => {
    if (!composeForm.account_id || !composeForm.to || !composeForm.subject) {
      toast.error('Account, recipient, and subject are required');
      return;
    }
    try {
      await composeMailboxMessage({
        account_id: composeForm.account_id,
        to: composeForm.to
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        cc: composeForm.cc
          ? composeForm.cc
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean)
          : [],
        subject: composeForm.subject,
        text_body: composeForm.body,
        html_body: `<p>${escapeHtml(composeForm.body).replace(/\n/g, '<br/>')}</p>`,
        reply_to_message_id: replyTo?.id || null,
      });
      toast.success('Message sent');
      setComposeOpen(false);
      setFolder('SENT');
      fetchMessages();
      fetchStats();
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Failed to send message'));
    }
  };

  const toggleStar = async (msg: MailboxMessage) => {
    try {
      await updateMailboxMessage(msg.id, {
        is_starred: !msg.is_starred,
      });
      fetchMessages();
      if (selected?.id === msg.id) {
        setSelected({ ...msg, is_starred: !msg.is_starred });
      }
    } catch {
      toast.error('Failed to update message');
    }
  };

  const moveToTrash = async (msg: MailboxMessage) => {
    try {
      await deleteMailboxMessage(msg.id);
      toast.success('Moved to trash');
      setSelected(null);
      fetchMessages();
      fetchStats();
    } catch {
      toast.error('Failed to delete message');
    }
  };

  const formatDate = (value?: string | null) => {
    if (!value) return '';
    return new Date(value).toLocaleString();
  };

  const folders = [
    { id: 'INBOX', label: 'Replies', icon: Inbox, count: stats?.inbox },
    { id: 'SENT', label: 'Sent', icon: Send, count: stats?.sent },
    { id: 'TRASH', label: 'Trash', icon: Trash2, count: stats?.trash },
  ];

  const activeFolderLabel =
    folder === 'INBOX' ? 'Replies' : folder === 'SENT' ? 'Sent' : 'Trash';

  return (
    <div className="space-y-6">
      <PageHeader
        title="Replies"
        description="Read and answer email replies from your connected mailboxes."
        actions={
          <>
            <Button
              variant="outline"
              onClick={() => handleSync()}
              disabled={isSyncing}
            >
              <RefreshCw
                className={`h-4 w-4 shrink-0 ${isSyncing ? 'animate-spin motion-reduce:animate-none' : ''}`}
                aria-hidden="true"
              />
              <span>{isSyncing ? 'Syncing…' : 'Sync'}</span>
            </Button>
            <Button variant="outline" onClick={() => setConnectOpen(true)}>
              <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Connect mailbox</span>
            </Button>
            <Button onClick={() => openCompose()} disabled={!accounts.length}>
              <Send className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Compose</span>
            </Button>
          </>
        }
      />

      {accountsError && (
        <ErrorState
          title="Could not load mailboxes"
          message={accountsError}
          onRetry={fetchAccounts}
        />
      )}

      {/* Summary metrics */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Unread</CardDescription>
            <CardTitle className="text-2xl font-bold tabular-nums sm:text-3xl">
              {(stats?.unread ?? 0).toLocaleString()}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Replies</CardDescription>
            <CardTitle className="text-2xl font-bold tabular-nums sm:text-3xl">
              {(stats?.inbox ?? 0).toLocaleString()}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Sent</CardDescription>
            <CardTitle className="text-2xl font-bold tabular-nums sm:text-3xl">
              {(stats?.sent ?? 0).toLocaleString()}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Connected accounts</CardDescription>
            <CardTitle className="text-2xl font-bold tabular-nums sm:text-3xl">
              {(stats?.accounts ?? accounts.length).toLocaleString()}
            </CardTitle>
          </CardHeader>
        </Card>
      </div>

      {/* Connected accounts filter pills */}
      {accounts.length > 0 && (
        <div
          className="flex flex-wrap items-center gap-2"
          role="group"
          aria-label="Filter replies by mailbox account"
        >
          {accounts.map((account) => {
            const isSelectedAccount = accountFilter === account.id;
            return (
              <button
                key={account.id}
                type="button"
                aria-pressed={isSelectedAccount}
                onClick={() =>
                  setAccountFilter(isSelectedAccount ? 'all' : account.id)
                }
                className={`inline-flex min-h-11 items-center gap-2 rounded-md border px-3.5 py-2 text-sm font-semibold transition-colors focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-ring ${
                  isSelectedAccount
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-border bg-card text-foreground hover:bg-muted'
                }`}
              >
                <span className="break-all text-left">
                  {getProviderLabel(account.account_type)} ·{' '}
                  {account.email_address}
                </span>
                {account.unread_count > 0 && (
                  <span className="tabular-nums">
                    ({account.unread_count})
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Folder tabs & search toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div
          className="flex flex-wrap items-center gap-2"
          role="tablist"
          aria-label="Mailbox folders"
        >
          {folders.map((item) => {
            const isActive = folder === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => {
                  setFolder(item.id);
                  setSelected(null);
                }}
                className={`inline-flex min-h-11 items-center gap-2 rounded-md border px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-ring ${
                  isActive
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-border bg-card text-foreground hover:bg-muted'
                }`}
              >
                <item.icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
                <span className="tabular-nums opacity-85">
                  {(item.count ?? 0).toLocaleString()}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:max-w-sm">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            id="search-replies"
            type="search"
            aria-label="Search replies"
            placeholder="Search replies..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {/* Main content: empty (no account), error, or responsive stacked/split pane */}
      {!accounts.length && !accountsError ? (
        <EmptyState
          icon={Mail}
          title="No mailbox connected"
          description="Connect Gmail (App Password) or Amazon SES to read and answer replies here."
          action={
            <Button onClick={() => setConnectOpen(true)}>
              <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Connect mailbox</span>
            </Button>
          }
        />
      ) : messagesError ? (
        <ErrorState message={messagesError} onRetry={fetchMessages} />
      ) : (
        <div className="grid min-h-[32rem] grid-cols-1 overflow-hidden rounded-lg border border-border bg-card lg:grid-cols-[minmax(300px,380px)_minmax(0,1fr)]">
          {/* Message list pane: full width on mobile when nothing selected, left column on lg+ */}
          <div
            className={`min-w-0 flex-col border-border lg:border-r ${
              selected ? 'hidden lg:flex' : 'flex'
            }`}
          >
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              <h2 className="text-lg font-semibold text-foreground">
                {activeFolderLabel}
              </h2>
              <span className="text-sm text-muted-foreground tabular-nums">
                {messages.length.toLocaleString()}{' '}
                {messages.length === 1 ? 'message' : 'messages'}
              </span>
            </div>

            {isLoading ? (
              <LoadingState label="Loading replies…" />
            ) : messages.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  compact
                  icon={Mail}
                  title={`No messages in ${activeFolderLabel.toLowerCase()}`}
                  description={
                    search
                      ? 'No messages match your search. Try a different keyword.'
                      : 'When replies arrive in this folder, they will appear here.'
                  }
                />
              </div>
            ) : (
              <div
                ref={messageListRef}
                className="overflow-y-auto lg:max-h-[40rem]"
              >
                <ul
                  style={{
                    height: `${rowVirtualizer.getTotalSize()}px`,
                    position: 'relative',
                    width: '100%',
                  }}
                >
                  {rowVirtualizer.getVirtualItems().map((virtualRow) => {
                    const msg = messages[virtualRow.index];
                    const isCurrent = selected?.id === msg.id;
                    return (
                      <li
                        key={msg.id}
                        data-index={virtualRow.index}
                        ref={rowVirtualizer.measureElement}
                        style={{
                          position: 'absolute',
                          top: 0,
                          left: 0,
                          width: '100%',
                          transform: `translateY(${virtualRow.start}px)`,
                        }}
                        className="border-b border-border"
                      >
                        <button
                          type="button"
                          onClick={() => openMessage(msg.id)}
                          className={`flex w-full items-start gap-3 px-4 py-3.5 text-left transition-colors hover:bg-muted/60 focus-visible:outline-[3px] focus-visible:outline-offset-[-3px] focus-visible:outline-ring ${
                            isCurrent
                              ? 'border-l-4 border-l-primary bg-primary/10'
                              : !msg.is_read
                                ? 'bg-muted/40'
                                : ''
                          }`}
                        >
                          <div className="mt-1 shrink-0">
                            {msg.is_read ? (
                              <MailOpen
                                className="h-4 w-4 text-muted-foreground"
                                aria-hidden="true"
                              />
                            ) : (
                              <Mail
                                className="h-4 w-4 text-primary"
                                aria-hidden="true"
                              />
                            )}
                          </div>
                          <div className="min-w-0 flex-1 space-y-1">
                            <div className="flex items-baseline justify-between gap-2">
                              <p
                                className={`truncate text-sm text-foreground ${
                                  !msg.is_read ? 'font-bold' : 'font-medium'
                                }`}
                              >
                                {folder === 'SENT'
                                  ? (msg.to_addresses || []).join(', ')
                                  : msg.from_name || msg.from_address}
                              </p>
                              {msg.has_attachments && (
                                <Paperclip
                                  className="h-4 w-4 shrink-0 text-muted-foreground"
                                  aria-label="Has attachments"
                                />
                              )}
                            </div>
                            <p
                              className={`truncate text-sm ${
                                !msg.is_read
                                  ? 'font-semibold text-foreground'
                                  : 'text-foreground/90'
                              }`}
                            >
                              {msg.subject || '(no subject)'}
                            </p>
                            <p className="truncate text-sm text-muted-foreground">
                              {msg.snippet}
                            </p>
                            <p className="text-sm text-muted-foreground tabular-nums">
                              {formatDate(msg.received_at || msg.sent_at)}
                            </p>
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>

          <MessageReaderPane
            message={selected}
            formatDate={formatDate}
            onBack={() => setSelected(null)}
            onReply={(msg) => openCompose(msg)}
            onToggleStar={toggleStar}
            onMoveToTrash={moveToTrash}
          />
        </div>
      )}

      <ConnectMailboxDialog
        open={connectOpen}
        onOpenChange={setConnectOpen}
        form={connectForm}
        setForm={setConnectForm}
        onSubmit={handleConnect}
      />

      <ComposeReplyDialog
        open={composeOpen}
        onOpenChange={setComposeOpen}
        replyTo={replyTo}
        accounts={accounts}
        form={composeForm}
        setForm={setComposeForm}
        onSend={handleSend}
      />
    </div>
  );
}
