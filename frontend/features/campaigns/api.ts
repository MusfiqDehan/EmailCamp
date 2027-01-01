import apiClient from '@/lib/api-client';
import { unwrap, unwrapList } from '@/types/api';
import type { Campaign } from '@/types/campaign';

export type { Campaign };

export const campaignKeys = {
  all: ['campaigns'] as const,
  detail: (id: string) => ['campaigns', id] as const,
  analytics: (id: string) => ['campaigns', id, 'analytics'] as const,
  orgStats: ['organization', 'stats'] as const,
};

export const fetchOrgDashboardStats = async <T = Record<string, unknown>>(): Promise<T> => {
  const response = await apiClient.get('/organization/stats/');
  return unwrap<T>(response);
};

export const fetchCampaigns = async <T = Campaign>(): Promise<T[]> => {
  const response = await apiClient.get('/campaigns/');
  return unwrapList<T>(response);
};

export const fetchCampaign = async <T = Campaign>(id: string): Promise<T> => {
  const response = await apiClient.get(`/campaigns/${id}/`);
  return unwrap<T>(response);
};

export const fetchCampaignAnalytics = async <T = Record<string, unknown>>(
  id: string
): Promise<T> => {
  const response = await apiClient.get(`/campaigns/${id}/analytics/`);
  return unwrap<T>(response);
};

export const createCampaign = async <T = Campaign>(
  payload: Record<string, unknown>
): Promise<T> => {
  const response = await apiClient.post('/campaigns/', payload);
  return unwrap<T>(response);
};

export const updateCampaign = async <T = Campaign>(
  id: string,
  payload: Record<string, unknown>
): Promise<T> => {
  const response = await apiClient.patch(`/campaigns/${id}/`, payload);
  return unwrap<T>(response);
};

export const deleteCampaign = async (id: string): Promise<void> => {
  await apiClient.delete(`/campaigns/${id}/`);
};

export const launchCampaign = async (id: string): Promise<unknown> => {
  const response = await apiClient.post(`/campaigns/${id}/launch/`);
  return unwrap(response);
};

export const scheduleCampaign = async (
  id: string,
  scheduled_at: string
): Promise<unknown> => {
  const response = await apiClient.post(`/campaigns/${id}/schedule/`, { scheduled_at });
  return unwrap(response);
};

export const pauseCampaign = async (id: string): Promise<unknown> => {
  const response = await apiClient.post(`/campaigns/${id}/pause/`);
  return unwrap(response);
};

export const resumeCampaign = async (id: string): Promise<unknown> => {
  const response = await apiClient.post(`/campaigns/${id}/resume/`);
  return unwrap(response);
};

export const cancelCampaign = async (id: string): Promise<unknown> => {
  const response = await apiClient.post(`/campaigns/${id}/cancel/`);
  return unwrap(response);
};

export const resetCampaign = async (id: string): Promise<unknown> => {
  const response = await apiClient.post(`/campaigns/${id}/reset/`);
  return unwrap(response);
};

export const previewCampaign = async <T = { html_content?: string; html?: string; subject?: string }>(
  id: string,
  payload: Record<string, unknown> = {}
): Promise<T> => {
  const response = await apiClient.post(`/campaigns/${id}/preview/`, payload);
  return unwrap<T>(response);
};

export const testSendCampaign = async (
  id: string,
  payload: Record<string, unknown>
): Promise<unknown> => {
  const response = await apiClient.post(`/campaigns/${id}/test-send/`, payload);
  return unwrap(response);
};

export const duplicateCampaign = async <T = Campaign>(
  id: string,
  newName?: string
): Promise<T> => {
  const response = await apiClient.post(
    `/campaigns/${id}/duplicate/`,
    newName ? { new_name: newName } : {}
  );
  return unwrap<T>(response);
};

export const refreshCampaignStats = async (id: string): Promise<unknown> => {
  const response = await apiClient.post(`/campaigns/${id}/refresh-stats/`);
  return unwrap(response);
};
