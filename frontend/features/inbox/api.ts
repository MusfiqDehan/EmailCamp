import apiClient from '@/lib/api-client';
import { unwrap, unwrapList } from '@/types/api';

export interface EmailAccount {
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

export interface MailboxMessage {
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

export interface MailboxStats {
  accounts: number;
  inbox: number;
  unread: number;
  sent: number;
  drafts: number;
  trash: number;
}

export const fetchMailboxAccounts = async (): Promise<EmailAccount[]> => {
  const res = await apiClient.get('/mailbox/accounts/');
  return unwrapList<EmailAccount>(res);
};

export const createMailboxAccount = async (
  payload: Record<string, unknown>
): Promise<EmailAccount> => {
  const res = await apiClient.post('/mailbox/accounts/', payload);
  return unwrap<EmailAccount>(res);
};

export const syncMailboxAccount = async (accountId: string): Promise<unknown> => {
  const res = await apiClient.post(`/mailbox/accounts/${accountId}/sync/`);
  return unwrap(res);
};

export const fetchMailboxStats = async (): Promise<MailboxStats> => {
  const res = await apiClient.get('/mailbox/stats/');
  return unwrap<MailboxStats>(res);
};

export const fetchMailboxMessages = async (
  params: URLSearchParams,
  signal?: AbortSignal
): Promise<MailboxMessage[]> => {
  const res = await apiClient.get(`/mailbox/messages/?${params.toString()}`, { signal });
  return unwrapList<MailboxMessage>(res);
};

export const fetchMailboxMessage = async (id: string): Promise<MailboxMessage> => {
  const res = await apiClient.get(`/mailbox/messages/${id}/`);
  return unwrap<MailboxMessage>(res);
};

export const updateMailboxMessage = async (
  id: string,
  payload: Record<string, unknown>
): Promise<MailboxMessage> => {
  const res = await apiClient.patch(`/mailbox/messages/${id}/`, payload);
  return unwrap<MailboxMessage>(res);
};

export const deleteMailboxMessage = async (id: string): Promise<void> => {
  await apiClient.delete(`/mailbox/messages/${id}/`);
};

export const composeMailboxMessage = async (
  payload: Record<string, unknown>
): Promise<unknown> => {
  const res = await apiClient.post('/mailbox/compose/', payload);
  return unwrap(res);
};
