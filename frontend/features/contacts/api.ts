import apiClient, { API_BASE_URL } from '@/lib/api-client';
import { unwrap, unwrapList } from '@/types/api';

export const contactKeys = {
  lists: ['contact-lists'] as const,
  listDetail: (id: string) => ['contact-lists', id] as const,
  contacts: (listId?: string) => ['contacts', { listId }] as const,
};

export const fetchContactLists = async <T = Record<string, unknown>>(): Promise<T[]> => {
  const response = await apiClient.get('/contact-lists/');
  return unwrapList<T>(response);
};

export const fetchContactList = async <T = Record<string, unknown>>(id: string): Promise<T> => {
  const response = await apiClient.get(`/contact-lists/${id}/`);
  return unwrap<T>(response);
};

export const createContactList = async <T = Record<string, unknown>>(
  payload: Record<string, unknown>
): Promise<T> => {
  const response = await apiClient.post('/contact-lists/', payload);
  return unwrap<T>(response);
};

export const updateContactList = async <T = Record<string, unknown>>(
  id: string,
  payload: Record<string, unknown>
): Promise<T> => {
  const response = await apiClient.put(`/contact-lists/${id}/`, payload);
  return unwrap<T>(response);
};

export const deleteContactList = async (id: string): Promise<void> => {
  await apiClient.delete(`/contact-lists/${id}/`);
};

export const fetchContacts = async <T = Record<string, unknown>>(
  listId?: string
): Promise<T[]> => {
  const url = listId ? `/contacts/?list=${encodeURIComponent(listId)}` : '/contacts/';
  const response = await apiClient.get(url);
  return unwrapList<T>(response);
};

export const createContact = async <T = Record<string, unknown>>(
  payload: Record<string, unknown>
): Promise<T> => {
  const response = await apiClient.post('/contacts/', payload);
  return unwrap<T>(response);
};

export const updateContact = async <T = Record<string, unknown>>(
  id: string,
  payload: Record<string, unknown>
): Promise<T> => {
  const response = await apiClient.put(`/contacts/${id}/`, payload);
  return unwrap<T>(response);
};

export const deleteContact = async (id: string): Promise<void> => {
  await apiClient.delete(`/contacts/${id}/`);
};

export const toggleContactStatus = async <T = Record<string, unknown>>(
  id: string
): Promise<T> => {
  const response = await apiClient.post(`/contacts/${id}/toggle-status/`);
  return unwrap<T>(response);
};

export const bulkImportContacts = async <T = Record<string, unknown>>(
  formData: FormData
): Promise<T> => {
  const response = await apiClient.post('/contacts/bulk/', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return unwrap<T>(response);
};

export const fetchUnsubscribeInfo = async (token: string) => {
  const res = await fetch(
    `${API_BASE_URL}/public/unsubscribe/?token=${encodeURIComponent(token)}`
  );
  const json = await res.json();
  if (!res.ok) {
    throw new Error(json?.message || json?.error || 'Invalid or expired link');
  }
  return unwrap<Record<string, unknown>>(json);
};

export const confirmUnsubscribe = async (token: string, reason?: string) => {
  const res = await fetch(`${API_BASE_URL}/public/unsubscribe/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token, reason: reason || '' }),
  });
  const json = await res.json();
  if (!res.ok) {
    throw new Error(json?.message || json?.error || 'Failed to unsubscribe');
  }
  return unwrap<Record<string, unknown>>(json);
};
