import apiClient from '@/lib/api-client';
import { unwrap, unwrapPaginated, type Paginated } from '@/types/api';

export interface EmailDeliveryLog {
  id: string;
  recipient_email: string;
  sender_email: string;
  subject: string;
  delivery_status: string;
  sent_at: string | null;
  delivered_at: string | null;
  opened_at: string | null;
  clicked_at: string | null;
  bounced_at: string | null;
  open_count: number;
  click_count: number;
  bounce_type: string | null;
  bounce_reason: string | null;
  error_message: string | null;
  provider_name: string | null;
  trigger_type: string | null;
  automation_rule_name: string | null;
  email_template_body?: string;
  email_template_text_body?: string;
  created_at: string;
}

export interface DeliveryAnalytics {
  total_emails: number;
  delivery_rates: Record<string, { count: number; percentage: number }>;
  engagement_rates: {
    open_rate: number;
    click_rate: number;
    bounce_rate?: number;
    complaint_rate?: number;
    delivery_rate?: number;
    unique_opens?: number;
    total_opens?: number;
    unique_clicks?: number;
    total_clicks?: number;
    hard_bounces?: number;
    soft_bounces?: number;
    complaints?: number;
  };
  provider_stats: Array<{
    provider: string;
    total: number;
    delivery_rate: number;
    bounce_rate: number;
    open_rate?: number;
    click_rate?: number;
  }>;
}

export const fetchDeliveryLogs = async (
  params: URLSearchParams,
  signal?: AbortSignal
): Promise<Paginated<EmailDeliveryLog>> => {
  const res = await apiClient.get(`/delivery/logs/?${params.toString()}`, { signal });
  return unwrapPaginated<EmailDeliveryLog>(res);
};

export const fetchDeliveryAnalytics = async (): Promise<DeliveryAnalytics> => {
  const res = await apiClient.get('/delivery/logs/analytics/');
  return unwrap<DeliveryAnalytics>(res);
};

export const fetchDeliveryLogDetail = async (logId: string): Promise<EmailDeliveryLog> => {
  const res = await apiClient.get(`/delivery/logs/${logId}/`);
  return unwrap<EmailDeliveryLog>(res);
};

export const resendDeliveryLog = async (
  logId: string,
  reason = 'Manual resend from dashboard'
): Promise<unknown> => {
  const res = await apiClient.post(`/delivery/logs/${logId}/resend/`, { reason });
  return unwrap(res);
};

export const forwardDeliveryLog = async (
  logId: string,
  newRecipient: string,
  reason = 'Manual forward from dashboard'
): Promise<unknown> => {
  const res = await apiClient.post(`/delivery/logs/${logId}/forward/`, {
    new_recipient: newRecipient,
    reason,
  });
  return unwrap(res);
};
