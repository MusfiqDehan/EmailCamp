'use client';

import { useCallback, useEffect, useState } from 'react';
import api from '@/config/axios';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { PageHeader } from '@/components/ui/page-header';
import { LoadingState } from '@/components/ui/loading-state';
import { ErrorState } from '@/components/ui/error-state';
import { EmptyState } from '@/components/ui/empty-state';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';
import {
  Inbox,
  Send,
  RefreshCw,
  Plus,
  Mail,
  MailOpen,
  Star,
  Trash2,
  Reply,
  Paperclip,
  ArrowLeft,
  Search,
} from 'lucide-react';
import type { AxiosError } from 'axios';

interface EmailAccount {
  id: string;
  name: string;
  email_address: string;
  account_type: 'GMAIL' | 'AWS_SES' | 'SENDGRID' | 'BREVO' | 'CUSTOM';
  display_name: string;
  sync_enabled: boolean;
  sync_status: string;
  last_synced_at: string | null;
  last_sync_error: string;
  is_default: boolean;
  unread_count: number;
}

interface MailboxMessage {
  id: string;
  account: string;
  account_email?: string;
  account_name?: string;
  direction: 'INBOUND' | 'OUTBOUND';
  folder: string;
  from_address: string;
  from_name: string;
  to_addresses: string[];
  cc_addresses?: string[];
  subject: string;
  snippet: string;
  text_body?: string;
  html_body?: string;
  is_read: boolean;
  is_starred: boolean;
  sent_at: string | null;
  received_at: string | null;
  has_attachments?: boolean;
  attachments_meta?: {
    filename?: string;
    content_type?: string;
    size?: number;
  }[];
  thread_key?: string;
}

interface MailboxStats {
  accounts: number;
  inbox: number;
  unread: number;
  sent: number;
  drafts: number;
  trash: number;
}

function unwrapData<T>(payload: unknown): T {
  if (payload && typeof payload === 'object' && 'data' in payload) {
    return (payload as { data: T }).data;
  }
  return payload as T;
}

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
  const [isLoading, setIsLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [messagesError, setMessagesError] = useState<string | null>(null);
  const [accountsError, setAccountsError] = useState<string | null>(null);

  const [connectOpen, setConnectOpen] = useState(false);
  const [composeOpen, setComposeOpen] = useState(false);
  const [replyTo, setReplyTo] = useState<MailboxMessage | null>(null);

  const [connectForm, setConnectForm] = useState({
    name: '',
    email_address: '',
    account_type: 'GMAIL' as EmailAccount['account_type'],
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

  const [composeForm, setComposeForm] = useState({
    account_id: '',
    to: '',
    cc: '',
    subject: '',
    body: '',
  });

  const fetchAccounts = useCallback(async () => {
    setAccountsError(null);
    try {
      const res = await api.get('/campaigns/mailbox/accounts/');
      const data = unwrapData<EmailAccount[]>(res.data);
      setAccounts(Array.isArray(data) ? data : []);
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
      const res = await api.get('/campaigns/mailbox/stats/');
      setStats(unwrapData<MailboxStats>(res.data));
    } catch (error) {
      console.error(error);
    }
  }, []);

  const fetchMessages = useCallback(async () => {
    setIsLoading(true);
    setMessagesError(null);
    try {
      const params = new URLSearchParams();
      params.set('folder', folder);
      if (accountFilter !== 'all') params.set('account_id', accountFilter);
      if (search) params.set('q', search);
      const res = await api.get(
        `/campaigns/mailbox/messages/?${params.toString()}`
      );
      const data = unwrapData<{ results: MailboxMessage[] }>(res.data);
      setMessages(data?.results || []);
    } catch (error) {
      console.error(error);
      setMessagesError(
        'Could not load your replies. Check your connection and try again.'
      );
      toast.error('Failed to load messages');
    } finally {
      setIsLoading(false);
    }
  }, [folder, accountFilter, search]);

  useEffect(() => {
    fetchAccounts();
    fetchStats();
  }, [fetchAccounts, fetchStats]);

  useEffect(() => {
    fetchMessages();
  }, [fetchMessages]);

  const openMessage = async (id: string) => {
    try {
      const res = await api.get(`/campaigns/mailbox/messages/${id}/`);
      const msg = unwrapData<MailboxMessage>(res.data);
      setSelected(msg);
      fetchMessages();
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
        await api.post(`/campaigns/mailbox/accounts/${account.id}/sync/`);
      }
      toast.success('Mailbox synced');
      await fetchMessages();
      await fetchAccounts();
      await fetchStats();
    } catch (error) {
      const axiosError = error as AxiosError<{ message?: string }>;
      toast.error(axiosError.response?.data?.message || 'Sync failed');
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

      await api.post('/campaigns/mailbox/accounts/', {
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
      const axiosError = error as AxiosError<{ message?: string }>;
      toast.error(
        axiosError.response?.data?.message || 'Failed to connect account'
      );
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
      await api.post('/campaigns/mailbox/compose/', {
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
        html_body: `<p>${composeForm.body.replace(/\n/g, '<br/>')}</p>`,
        reply_to_message_id: replyTo?.id || null,
      });
      toast.success('Message sent');
      setComposeOpen(false);
      setFolder('SENT');
      fetchMessages();
      fetchStats();
    } catch (error) {
      const axiosError = error as AxiosError<{
        message?: string;
        data?: { error?: { message?: string } };
      }>;
      const msg =
        axiosError.response?.data?.message ||
        axiosError.response?.data?.data?.error?.message ||
        'Failed to send message';
      toast.error(msg);
    }
  };

  const toggleStar = async (msg: MailboxMessage) => {
    try {
      await api.patch(`/campaigns/mailbox/messages/${msg.id}/`, {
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
      await api.delete(`/campaigns/mailbox/messages/${msg.id}/`);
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
              <ul className="divide-y divide-border overflow-y-auto lg:max-h-[40rem]">
                {messages.map((msg) => {
                  const isCurrent = selected?.id === msg.id;
                  return (
                    <li key={msg.id}>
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
            )}
          </div>

          {/* Message reader pane: full width on mobile when selected, right column on lg+ */}
          <div
            className={`min-w-0 flex-col ${selected ? 'flex' : 'hidden lg:flex'}`}
          >
            {selected ? (
              <>
                <div className="flex flex-wrap items-center gap-2 border-b border-border px-4 py-3">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSelected(null)}
                    className="lg:hidden"
                  >
                    <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Back to list</span>
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => openCompose(selected)}
                  >
                    <Reply className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Reply</span>
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => toggleStar(selected)}
                    aria-label={
                      selected.is_starred ? 'Remove star' : 'Star message'
                    }
                    title={selected.is_starred ? 'Remove star' : 'Star message'}
                  >
                    <Star
                      className={`h-4 w-4 shrink-0 ${
                        selected.is_starred
                          ? 'fill-warning text-warning'
                          : 'text-muted-foreground'
                      }`}
                      aria-hidden="true"
                    />
                    <span>{selected.is_starred ? 'Starred' : 'Star'}</span>
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                    onClick={() => moveToTrash(selected)}
                  >
                    <Trash2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Move to trash</span>
                  </Button>
                </div>

                <div className="min-w-0 flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
                  <div className="space-y-1.5 border-b border-border pb-4">
                    <h3 className="text-xl font-semibold text-foreground break-words">
                      {selected.subject || '(no subject)'}
                    </h3>
                    <p className="text-sm text-muted-foreground break-words">
                      <span className="font-semibold text-foreground">
                        From:
                      </span>{' '}
                      {selected.from_name || selected.from_address} &lt;
                      {selected.from_address}&gt;
                    </p>
                    <p className="text-sm text-muted-foreground break-words">
                      <span className="font-semibold text-foreground">To:</span>{' '}
                      {(selected.to_addresses || []).join(', ')}
                    </p>
                    <p className="text-sm text-muted-foreground tabular-nums">
                      <span className="font-semibold text-foreground">
                        Date:
                      </span>{' '}
                      {formatDate(selected.received_at || selected.sent_at)}
                    </p>
                  </div>

                  {selected.html_body ? (
                    <div
                      className="prose prose-base dark:prose-invert max-w-none overflow-x-auto rounded-md border border-border bg-muted/30 p-4 text-foreground"
                      dangerouslySetInnerHTML={{ __html: selected.html_body }}
                    />
                  ) : (
                    <pre className="overflow-x-auto whitespace-pre-wrap break-words rounded-md border border-border bg-muted/30 p-4 font-sans text-base text-foreground">
                      {selected.text_body || selected.snippet}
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
        </div>
      )}

      {/* Connect mailbox dialog */}
      <Dialog open={connectOpen} onOpenChange={setConnectOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Connect mailbox</DialogTitle>
            <DialogDescription>
              Gmail uses SMTP and IMAP with an App Password. Amazon SES sends
              via API and receives via SNS inbound webhook.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="connect-account-type">Account type</Label>
              <Select
                value={connectForm.account_type}
                onValueChange={(val) =>
                  setConnectForm((f) => ({
                    ...f,
                    account_type: val as EmailAccount['account_type'],
                  }))
                }
              >
                <SelectTrigger id="connect-account-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="GMAIL">Gmail</SelectItem>
                  <SelectItem value="AWS_SES">Amazon SES</SelectItem>
                  <SelectItem value="SENDGRID">SendGrid</SelectItem>
                  <SelectItem value="BREVO">Brevo</SelectItem>
                  <SelectItem value="CUSTOM">Custom SMTP/IMAP</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="connect-email-address">Email address</Label>
              <Input
                id="connect-email-address"
                type="email"
                value={connectForm.email_address}
                onChange={(e) =>
                  setConnectForm((f) => ({
                    ...f,
                    email_address: e.target.value,
                  }))
                }
                placeholder="you@example.com"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="connect-display-name">Display name</Label>
              <Input
                id="connect-display-name"
                value={connectForm.display_name}
                onChange={(e) =>
                  setConnectForm((f) => ({
                    ...f,
                    display_name: e.target.value,
                  }))
                }
                placeholder="Support team"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="connect-account-label">Account label</Label>
              <Input
                id="connect-account-label"
                value={connectForm.name}
                onChange={(e) =>
                  setConnectForm((f) => ({ ...f, name: e.target.value }))
                }
                placeholder="Work Gmail"
              />
            </div>

            {connectForm.account_type === 'GMAIL' && (
              <div className="space-y-2">
                <Label htmlFor="connect-app-password">App password</Label>
                <Input
                  id="connect-app-password"
                  type="password"
                  value={connectForm.app_password}
                  onChange={(e) =>
                    setConnectForm((f) => ({
                      ...f,
                      app_password: e.target.value,
                    }))
                  }
                  placeholder="16-character Google App Password"
                />
                <p className="text-sm text-muted-foreground">
                  Google Account → Security → 2-Step Verification → App
                  passwords.
                </p>
              </div>
            )}

            {connectForm.account_type === 'AWS_SES' && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="connect-aws-key">AWS Access Key ID</Label>
                  <Input
                    id="connect-aws-key"
                    value={connectForm.aws_access_key_id}
                    onChange={(e) =>
                      setConnectForm((f) => ({
                        ...f,
                        aws_access_key_id: e.target.value,
                      }))
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="connect-aws-secret">
                    AWS Secret Access Key
                  </Label>
                  <Input
                    id="connect-aws-secret"
                    type="password"
                    value={connectForm.aws_secret_access_key}
                    onChange={(e) =>
                      setConnectForm((f) => ({
                        ...f,
                        aws_secret_access_key: e.target.value,
                      }))
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="connect-aws-region">Region</Label>
                  <Input
                    id="connect-aws-region"
                    value={connectForm.region_name}
                    onChange={(e) =>
                      setConnectForm((f) => ({
                        ...f,
                        region_name: e.target.value,
                      }))
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="connect-config-set">
                    Configuration set (for opens and bounces)
                  </Label>
                  <Input
                    id="connect-config-set"
                    value={connectForm.configuration_set}
                    onChange={(e) =>
                      setConnectForm((f) => ({
                        ...f,
                        configuration_set: e.target.value,
                      }))
                    }
                    placeholder="my-ses-config-set"
                  />
                  <p className="text-sm text-muted-foreground break-words">
                    Point SNS to{' '}
                    <code className="rounded bg-muted px-1 py-0.5 font-mono text-sm">
                      /api/v1/campaigns/webhooks/ses/
                    </code>{' '}
                    for bounce, open, click, and received events.
                  </p>
                </div>
              </>
            )}

            {(connectForm.account_type === 'SENDGRID' ||
              connectForm.account_type === 'BREVO') && (
              <div className="space-y-2">
                <Label htmlFor="connect-api-key">API key</Label>
                <Input
                  id="connect-api-key"
                  type="password"
                  value={connectForm.api_key}
                  onChange={(e) =>
                    setConnectForm((f) => ({ ...f, api_key: e.target.value }))
                  }
                  placeholder={
                    connectForm.account_type === 'SENDGRID'
                      ? 'SG....'
                      : 'xkeysib-...'
                  }
                />
                <p className="text-sm text-muted-foreground break-words">
                  {connectForm.account_type === 'SENDGRID'
                    ? 'Event webhook → /api/v1/campaigns/webhooks/sendgrid/ · Inbound Parse → /webhooks/sendgrid/inbound/'
                    : 'Transactional webhook → /api/v1/campaigns/webhooks/brevo/'}
                </p>
              </div>
            )}

            {connectForm.account_type === 'CUSTOM' && (
              <>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="connect-smtp-server">SMTP server</Label>
                    <Input
                      id="connect-smtp-server"
                      value={connectForm.smtp_server}
                      onChange={(e) =>
                        setConnectForm((f) => ({
                          ...f,
                          smtp_server: e.target.value,
                        }))
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="connect-smtp-port">SMTP port</Label>
                    <Input
                      id="connect-smtp-port"
                      value={connectForm.smtp_port}
                      onChange={(e) =>
                        setConnectForm((f) => ({
                          ...f,
                          smtp_port: e.target.value,
                        }))
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="connect-imap-server">IMAP server</Label>
                    <Input
                      id="connect-imap-server"
                      value={connectForm.imap_server}
                      onChange={(e) =>
                        setConnectForm((f) => ({
                          ...f,
                          imap_server: e.target.value,
                        }))
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="connect-imap-port">IMAP port</Label>
                    <Input
                      id="connect-imap-port"
                      value={connectForm.imap_port}
                      onChange={(e) =>
                        setConnectForm((f) => ({
                          ...f,
                          imap_port: e.target.value,
                        }))
                      }
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="connect-custom-password">Password</Label>
                  <Input
                    id="connect-custom-password"
                    type="password"
                    value={connectForm.password}
                    onChange={(e) =>
                      setConnectForm((f) => ({
                        ...f,
                        password: e.target.value,
                      }))
                    }
                  />
                </div>
              </>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConnectOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleConnect}>Connect</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Compose / Reply dialog */}
      <Dialog open={composeOpen} onOpenChange={setComposeOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{replyTo ? 'Reply' : 'Compose message'}</DialogTitle>
            <DialogDescription>
              Send an email from a connected mailbox account.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="compose-from-account">From account</Label>
              <Select
                value={composeForm.account_id}
                onValueChange={(val) =>
                  setComposeForm((f) => ({ ...f, account_id: val }))
                }
              >
                <SelectTrigger id="compose-from-account">
                  <SelectValue placeholder="Select account" />
                </SelectTrigger>
                <SelectContent>
                  {accounts.map((a) => (
                    <SelectItem key={a.id} value={a.id}>
                      {a.email_address}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="compose-to">To</Label>
              <Input
                id="compose-to"
                value={composeForm.to}
                onChange={(e) =>
                  setComposeForm((f) => ({ ...f, to: e.target.value }))
                }
                placeholder="recipient@example.com"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="compose-cc">Cc (optional)</Label>
              <Input
                id="compose-cc"
                value={composeForm.cc}
                onChange={(e) =>
                  setComposeForm((f) => ({ ...f, cc: e.target.value }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="compose-subject">Subject</Label>
              <Input
                id="compose-subject"
                value={composeForm.subject}
                onChange={(e) =>
                  setComposeForm((f) => ({ ...f, subject: e.target.value }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="compose-body">Message</Label>
              <Textarea
                id="compose-body"
                rows={8}
                value={composeForm.body}
                onChange={(e) =>
                  setComposeForm((f) => ({ ...f, body: e.target.value }))
                }
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setComposeOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSend}>
              <Send className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Send</span>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
