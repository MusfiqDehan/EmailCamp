import apiClient from '@/lib/api-client';
import { unwrap } from '@/types/api';

export interface DnsRecord {
  type: string;
  name: string;
  value: string;
  purpose: string;
}

export interface SendingDomain {
  id: string;
  domain: string;
  ownership_mode: 'PLATFORM' | 'ORG';
  region: string;
  status: 'PENDING_DNS' | 'PENDING_VERIFICATION' | 'VERIFIED' | 'FAILED' | 'SUSPENDED' | 'DISABLED';
  dns_records: DnsRecord[];
  mail_from_subdomain: string;
  mail_from_status: string;
  verified_at: string | null;
  last_checked_at: string | null;
  verification_error: string;
  suspension_reason: string;
  legacy: boolean;
  is_usable: boolean;
  sender_email_count: number;
  created_at: string;
  updated_at: string;
}

export interface DomainLimits {
  max_domains: number | null;
  used: number;
  feature_enabled: boolean;
  custom_domain_allowed: boolean;
  org_owned_ses_allowed: boolean;
}

export interface DomainListResponse {
  domains: SendingDomain[];
  limits: DomainLimits;
}

export interface SenderEmail {
  id: string;
  domain: string;
  domain_name: string;
  local_part: string;
  email_address: string;
  display_name: string;
  status: 'ACTIVE' | 'SUSPENDED';
  suspension_reason: string;
  mailbox_account: string | null;
  receiving_supported: boolean;
  is_usable: boolean;
  created_at: string;
  updated_at: string;
}

export interface SenderEmailListResponse {
  sender_emails: SenderEmail[];
  limits: {
    max_sender_emails: number | null;
    used: number;
  };
}

export const fetchDomains = async (): Promise<DomainListResponse> => {
  const response = await apiClient.get('/domains/');
  return unwrap<DomainListResponse>(response);
};

export const registerDomain = async (payload: {
  domain: string;
  ownership_mode?: 'PLATFORM' | 'ORG';
  provider_id?: string | null;
  mail_from_subdomain?: string;
}): Promise<SendingDomain> => {
  const response = await apiClient.post('/domains/', payload);
  return unwrap<SendingDomain>(response);
};

export const fetchDomain = async (domainId: string): Promise<SendingDomain> => {
  const response = await apiClient.get(`/domains/${domainId}/`);
  return unwrap<SendingDomain>(response);
};

export const deleteDomain = async (domainId: string): Promise<void> => {
  await apiClient.delete(`/domains/${domainId}/`);
};

export const fetchDomainDnsRecords = async (
  domainId: string
): Promise<{ domain: string; status: string; dns_records: DnsRecord[] }> => {
  const response = await apiClient.get(`/domains/${domainId}/dns-records/`);
  return unwrap(response);
};

export const verifyDomainNow = async (
  domainId: string
): Promise<{ domain: SendingDomain; verified: boolean; detail: Record<string, unknown> }> => {
  const response = await apiClient.post(`/domains/${domainId}/verify/`);
  return unwrap(response);
};

export const fetchSenderEmails = async (
  domainId?: string
): Promise<SenderEmailListResponse> => {
  const params: Record<string, string> = {};
  if (domainId) params.domain = domainId;
  const response = await apiClient.get('/sender-emails/', { params });
  return unwrap<SenderEmailListResponse>(response);
};

export const createSenderEmail = async (payload: {
  domain_id: string;
  local_part: string;
  display_name?: string;
}): Promise<SenderEmail> => {
  const response = await apiClient.post('/sender-emails/', payload);
  return unwrap<SenderEmail>(response);
};

export const updateSenderEmail = async (
  senderEmailId: string,
  payload: { display_name?: string }
): Promise<SenderEmail> => {
  const response = await apiClient.patch(`/sender-emails/${senderEmailId}/`, payload);
  return unwrap<SenderEmail>(response);
};

export const deleteSenderEmail = async (senderEmailId: string): Promise<void> => {
  await apiClient.delete(`/sender-emails/${senderEmailId}/`);
};
