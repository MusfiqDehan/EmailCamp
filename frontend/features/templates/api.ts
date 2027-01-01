import apiClient from '@/lib/api-client';
import { unwrap, unwrapList } from '@/types/api';

export const templateKeys = {
  all: ['templates'] as const,
  detail: (id: string) => ['templates', id] as const,
};

export const fetchTemplates = async <T = Record<string, unknown>>(
  params?: Record<string, string>
): Promise<T[]> => {
  const response = await apiClient.get('/templates/', { params });
  return unwrapList<T>(response);
};

export const fetchTemplate = async <T = Record<string, unknown>>(id: string): Promise<T> => {
  const response = await apiClient.get(`/templates/${id}/`);
  return unwrap<T>(response);
};

export const createTemplate = async <T = Record<string, unknown>>(
  payload: Record<string, unknown>
): Promise<T> => {
  const response = await apiClient.post('/templates/', payload);
  return unwrap<T>(response);
};

export const updateTemplate = async <T = Record<string, unknown>>(
  id: string,
  payload: Record<string, unknown>
): Promise<T> => {
  const response = await apiClient.patch(`/templates/${id}/`, payload);
  return unwrap<T>(response);
};

export const deleteTemplate = async (id: string): Promise<void> => {
  await apiClient.delete(`/templates/${id}/`);
};

export const adoptGlobalTemplate = async <T = Record<string, unknown>>(id: string): Promise<T> => {
  const response = await apiClient.post(`/templates/${id}/use/`);
  return unwrap<T>(response);
};

export const duplicateTemplate = async <T = Record<string, unknown>>(id: string): Promise<T> => {
  const response = await apiClient.post(`/templates/${id}/duplicate/`);
  return unwrap<T>(response);
};
