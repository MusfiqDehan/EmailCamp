import apiClient, { ensureCsrfToken } from '@/lib/api-client';
import { unwrap } from '@/types/api';

export interface RequestPasswordResetPayload {
  email: string;
}

export interface ResetPasswordPayload {
  token: string;
  new_password: string;
}

export interface ChangePasswordPayload {
  old_password: string;
  new_password: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface SignupPayload {
  email: string;
  username: string;
  password: string;
  first_name?: string;
  last_name?: string;
  organization_name?: string;
}

export interface AuthOrganization {
  id: string;
  name: string;
  slug: string;
  is_owner?: boolean;
  is_admin?: boolean;
}

export interface AuthResponse {
  csrfToken?: string;
  user: {
    id: string;
    email: string;
    first_name: string;
    last_name: string;
    is_platform_admin?: boolean;
    is_org_admin?: boolean;
    is_org_owner?: boolean;
    organization?: AuthOrganization;
  };
  organization?: AuthOrganization;
}

export const ensureCsrfCookie = async (): Promise<void> => {
  await ensureCsrfToken();
};

export const fetchProfileDetails = async <T = Record<string, unknown>>(): Promise<T> => {
  const response = await apiClient.get('/auth/profile/details/');
  return unwrap<T>(response);
};

export const updateProfileDetails = async <T = Record<string, unknown>>(
  formData: FormData
): Promise<T> => {
  const response = await apiClient.patch('/auth/profile/details/', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return unwrap<T>(response);
};

export const loginUser = async (payload: LoginPayload): Promise<AuthResponse> => {
  const response = await apiClient.post('/auth/login/', payload);
  return unwrap<AuthResponse>(response);
};

export const signupUser = async (payload: SignupPayload): Promise<AuthResponse> => {
  const response = await apiClient.post('/auth/signup/', payload);
  return unwrap<AuthResponse>(response);
};

export const logoutUser = async (): Promise<void> => {
  await apiClient.post('/auth/logout/', {});
};

export const verifyEmailToken = async (token: string): Promise<unknown> => {
  const response = await apiClient.post('/auth/verify-email/', { token });
  return unwrap(response);
};

export const requestPasswordReset = async (payload: RequestPasswordResetPayload) => {
  const response = await apiClient.post('/auth/request-password-reset/', payload);
  return response.data;
};

export const resetPassword = async (payload: ResetPasswordPayload) => {
  const response = await apiClient.post('/auth/reset-password/', payload);
  return response.data;
};

export const changePassword = async (payload: ChangePasswordPayload) => {
  const response = await apiClient.post('/auth/change-password/', payload);
  return response.data;
};

export const reauthenticate = async (
  email: string,
  password: string
): Promise<AuthResponse> => {
  return loginUser({ email, password });
};
