import apiClient from '@/lib/api-client';
import { unwrap, unwrapList } from '@/types/api';
import type { Package, PackageInput } from '@/features/billing/api';
import type { SenderEmail, SendingDomain } from '@/features/domains/api';

export type { Package, PackageInput };

// ─── Packages ────────────────────────────────────────────────────────────

export const fetchPackages = async (): Promise<Package[]> => {
  const response = await apiClient.get('/admin/packages/');
  return unwrapList<Package>(response);
};

export const createPackage = async (payload: PackageInput): Promise<Package> => {
  const response = await apiClient.post('/admin/packages/', payload);
  return unwrap<Package>(response);
};

export const updatePackage = async (
  packageId: string,
  payload: Partial<PackageInput>
): Promise<Package> => {
  const response = await apiClient.patch(`/admin/packages/${packageId}/`, payload);
  return unwrap<Package>(response);
};

export const deletePackage = async (packageId: string): Promise<void> => {
  await apiClient.delete(`/admin/packages/${packageId}/`);
};

// ─── Organizations ───────────────────────────────────────────────────────

export const fetchAdminOrganizations = async <T = Record<string, unknown>>(): Promise<T[]> => {
  const response = await apiClient.get('/admin/organizations/');
  return unwrapList<T>(response);
};

export const activateOrganization = async (orgId: string): Promise<void> => {
  await apiClient.post(`/admin/organizations/${orgId}/activate/`);
};

export const deactivateOrganization = async (orgId: string, reason: string): Promise<void> => {
  await apiClient.post(`/admin/organizations/${orgId}/deactivate/`, { reason });
};

export const assignPackage = async (organizationId: string, packageId: string) => {
  const response = await apiClient.post(
    `/admin/organizations/${organizationId}/assign-package/`,
    { package_id: packageId }
  );
  return unwrap(response);
};

export const fetchLimitOverrides = async (organizationId: string) => {
  const response = await apiClient.get(
    `/admin/organizations/${organizationId}/limit-overrides/`
  );
  return unwrap(response);
};

export const updateLimitOverrides = async (
  organizationId: string,
  overrides: Record<string, number | boolean | null>
) => {
  const response = await apiClient.patch(
    `/admin/organizations/${organizationId}/limit-overrides/`,
    overrides
  );
  return unwrap(response);
};

export const setDomainFeature = async (organizationId: string, enabled: boolean) => {
  const response = await apiClient.post(
    `/admin/organizations/${organizationId}/domain-feature/`,
    { enabled }
  );
  return response.data;
};

export const fetchDomainUsage = async (organizationId: string) => {
  const response = await apiClient.get(
    `/admin/organizations/${organizationId}/domain-usage/`
  );
  return unwrap(response);
};

export const createDomainForOrganization = async (
  organizationId: string,
  payload: { domain: string; ownership_mode?: 'PLATFORM' | 'ORG'; provider_id?: string }
): Promise<SendingDomain> => {
  const response = await apiClient.post(
    `/admin/organizations/${organizationId}/domains/`,
    payload
  );
  return unwrap<SendingDomain>(response);
};

export const createSenderEmailForOrganization = async (
  organizationId: string,
  payload: { domain_id: string; local_part: string; display_name?: string }
): Promise<SenderEmail> => {
  const response = await apiClient.post(
    `/admin/organizations/${organizationId}/sender-emails/`,
    payload
  );
  return unwrap<SenderEmail>(response);
};

// ─── Cross-tenant Domains & Senders ──────────────────────────────────────

export const fetchAllDomains = async (filters?: {
  organization?: string;
  status?: string;
}): Promise<SendingDomain[]> => {
  const response = await apiClient.get('/admin/domains/', { params: filters });
  return unwrapList<SendingDomain>(response);
};

export const suspendDomain = async (domainId: string, reason?: string) => {
  const response = await apiClient.post(`/admin/domains/${domainId}/suspend/`, { reason });
  return unwrap(response);
};

export const reactivateDomain = async (domainId: string) => {
  const response = await apiClient.post(`/admin/domains/${domainId}/reactivate/`);
  return unwrap(response);
};

export const suspendSenderEmail = async (senderEmailId: string, reason?: string) => {
  const response = await apiClient.post(`/admin/sender-emails/${senderEmailId}/suspend/`, {
    reason,
  });
  return unwrap(response);
};

export const reactivateSenderEmail = async (senderEmailId: string) => {
  const response = await apiClient.post(`/admin/sender-emails/${senderEmailId}/reactivate/`);
  return unwrap(response);
};

// ─── Admin Templates & Approvals ─────────────────────────────────────────

export const fetchAdminTemplateSummary = async <T = Record<string, unknown>>(): Promise<T> => {
  const response = await apiClient.get('/admin/templates/analytics/summary/');
  return unwrap<T>(response);
};

export const fetchAdminTemplates = async <T = Record<string, unknown>>(
  params?: Record<string, string>
): Promise<T[]> => {
  const response = await apiClient.get('/admin/templates/', { params });
  return unwrapList<T>(response);
};

export const fetchAdminTemplate = async <T = Record<string, unknown>>(id: string): Promise<T> => {
  const response = await apiClient.get(`/admin/templates/${id}/`);
  return unwrap<T>(response);
};

export const createAdminTemplate = async <T = Record<string, unknown>>(
  payload: Record<string, unknown>
): Promise<T> => {
  const response = await apiClient.post('/admin/templates/', payload);
  return unwrap<T>(response);
};

export const updateAdminTemplate = async <T = Record<string, unknown>>(
  id: string,
  payload: Record<string, unknown>
): Promise<T> => {
  const response = await apiClient.patch(`/admin/templates/${id}/`, payload);
  return unwrap<T>(response);
};

export const deleteAdminTemplate = async (id: string): Promise<void> => {
  await apiClient.delete(`/admin/templates/${id}/`);
};

export const fetchAdminTemplateAnalytics = async <T = Record<string, unknown>>(
  id: string
): Promise<T> => {
  const response = await apiClient.get(`/admin/templates/${id}/analytics/`);
  return unwrap<T>(response);
};

export const fetchPendingApprovals = async <T = Record<string, unknown>>(): Promise<T[]> => {
  const response = await apiClient.get('/admin/approvals/pending/');
  return unwrapList<T>(response);
};
