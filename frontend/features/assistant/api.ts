import apiClient from '@/lib/api-client';
import { unwrap } from '@/types/api';

export interface GenerateEmailContentPayload {
  template_name: string;
  email_subject: string;
  category?: string;
  tone?: string;
  audience?: string;
  cta_text?: string;
}

export interface GeneratedEmailContent {
  email_subject?: string;
  email_body?: string;
  text_body?: string;
  description?: string;
  preview_text?: string;
  tags?: string[];
}

export const generateEmailContentWithAI = async (
  payload: GenerateEmailContentPayload
): Promise<GeneratedEmailContent> => {
  const response = await apiClient.post('/ai/templates/generate/', payload);
  return unwrap<GeneratedEmailContent>(response);
};

export const executeContactAgentPrompt = async <T = Record<string, unknown>>(
  prompt: string
): Promise<T> => {
  const response = await apiClient.post('/ai/agents/contacts/', { prompt });
  return unwrap<T>(response);
};
