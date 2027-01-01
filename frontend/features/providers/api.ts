import apiClient from '@/lib/api-client';
import { unwrap, unwrapList } from '@/types/api';

export const fetchOrgProviders = async <T = Record<string, unknown>>(): Promise<T[]> => {
  const res = await apiClient.get('/providers/own/');
  return unwrapList<T>(res);
};

export const fetchOrgProvider = async <T = Record<string, unknown>>(id: string): Promise<T> => {
  const res = await apiClient.get(`/providers/own/${id}/`);
  return unwrap<T>(res);
};

export const createOrgProvider = async <T = Record<string, unknown>>(
  payload: Record<string, unknown>
): Promise<T> => {
  const res = await apiClient.post('/providers/own/', payload);
  return unwrap<T>(res);
};

export const updateOrgProvider = async <T = Record<string, unknown>>(
  id: string,
  payload: Record<string, unknown>
): Promise<T> => {
  const res = await apiClient.patch(`/providers/own/${id}/`, payload);
  return unwrap<T>(res);
};

export const deleteOrgProvider = async (id: string): Promise<void> => {
  await apiClient.delete(`/providers/own/${id}/`);
};

export const healthCheckOrgProvider = async <T = Record<string, unknown>>(
  id: string
): Promise<T> => {
  const res = await apiClient.post(`/providers/own/${id}/health-check/`);
  return unwrap<T>(res);
};

export const testSendOrgProvider = async <T = Record<string, unknown>>(
  id: string,
  payload: Record<string, unknown>
): Promise<T> => {
  const res = await apiClient.post(`/providers/own/${id}/test-send/`, payload);
  return unwrap<T>(res);
};
