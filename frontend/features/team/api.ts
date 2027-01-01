import apiClient from '@/lib/api-client';
import { unwrap, unwrapList } from '@/types/api';

export const fetchOrganizationTemplateUsage = async <T = Record<string, unknown>>(): Promise<T[]> => {
  const response = await apiClient.get('/organization/template-usage/');
  return unwrapList<T>(response);
};

export const fetchTeamTemplateStats = async <T = Record<string, unknown>>(): Promise<T> => {
  const response = await apiClient.get('/organization/team-template-stats/');
  return unwrap<T>(response);
};
