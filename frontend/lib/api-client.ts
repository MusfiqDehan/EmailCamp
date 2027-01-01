import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8001/api/v1';

interface RetriableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
  _csrfRetry?: boolean;
}

const UNSAFE_METHODS = new Set(['post', 'put', 'patch', 'delete']);

let csrfTokenMemory: string | null = null;
let csrfPromise: Promise<string | null> | null = null;
let refreshPromise: Promise<void> | null = null;

export function readCsrfCookie(): string | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie
    .split('; ')
    .find((row) => row.startsWith('csrftoken='));
  return match ? decodeURIComponent(match.split('=').slice(1).join('=')) : null;
}

export function setCsrfToken(token: string | null): void {
  csrfTokenMemory = token || null;
}

export function clearCsrfToken(): void {
  csrfTokenMemory = null;
}

function extractCsrfTokenFromBody(body: unknown): string | null {
  if (!body || typeof body !== 'object') return null;
  const record = body as Record<string, unknown>;
  const data = record.data as Record<string, unknown> | undefined;
  if (typeof data?.csrfToken === 'string' && data.csrfToken) {
    return data.csrfToken;
  }
  if (typeof record.csrfToken === 'string' && record.csrfToken) {
    return record.csrfToken;
  }
  return null;
}

export async function ensureCsrfToken(forceRefresh = false): Promise<string | null> {
  if (!forceRefresh) {
    const existing = csrfTokenMemory || readCsrfCookie();
    if (existing) {
      csrfTokenMemory = existing;
      return existing;
    }
  }

  if (!csrfPromise) {
    csrfPromise = axios
      .get(`${API_BASE_URL}/auth/csrf/`, { withCredentials: true })
      .then((res) => {
        const token = extractCsrfTokenFromBody(res.data) || readCsrfCookie();
        csrfTokenMemory = token;
        return token;
      })
      .catch(() => readCsrfCookie())
      .finally(() => {
        csrfPromise = null;
      });
  }
  return csrfPromise;
}

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  withXSRFToken: true,
  xsrfCookieName: 'csrftoken',
  xsrfHeaderName: 'X-CSRFToken',
  headers: {
    'Content-Type': 'application/json',
  },
});

const AUTH_SKIP_REFRESH_PATHS = [
  '/auth/login/',
  '/auth/signup/',
  '/auth/refresh/',
  '/auth/logout/',
  '/auth/verify-email/',
  '/auth/request-password-reset/',
  '/auth/reset-password/',
];

const PUBLIC_BROWSER_PATHS = [
  '/',
  '/login',
  '/signup',
  '/forgot-password',
  '/verify-email',
  '/reset-password',
  '/unsubscribe',
  '/docs',
];

function isPublicPath(pathname: string): boolean {
  if (pathname === '/') return true;
  return PUBLIC_BROWSER_PATHS.some((p) => p !== '/' && pathname.startsWith(p));
}

function isCsrfFailure(error: AxiosError): boolean {
  if (error.response?.status !== 403) return false;
  const payload = error.response.data;
  const text =
    typeof payload === 'string'
      ? payload
      : JSON.stringify(payload || '');
  return text.toLowerCase().includes('csrf');
}

apiClient.interceptors.request.use(async (config) => {
  const method = (config.method || 'get').toLowerCase();
  if (UNSAFE_METHODS.has(method)) {
    const token = await ensureCsrfToken();
    if (token) {
      config.headers.set('X-CSRFToken', token);
    }
  }
  return config;
});

async function performTokenRefresh(): Promise<void> {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      const token = await ensureCsrfToken();
      const res = await axios.post(
        `${API_BASE_URL}/auth/refresh/`,
        {},
        {
          withCredentials: true,
          withXSRFToken: true,
          xsrfCookieName: 'csrftoken',
          xsrfHeaderName: 'X-CSRFToken',
          headers: token ? { 'X-CSRFToken': token } : undefined,
        }
      );
      const nextCsrf = extractCsrfTokenFromBody(res.data);
      if (nextCsrf) setCsrfToken(nextCsrf);
    })().finally(() => {
      refreshPromise = null;
    });
  }
  return refreshPromise;
}

apiClient.interceptors.response.use(
  (response) => {
    const token = extractCsrfTokenFromBody(response.data);
    if (token) {
      setCsrfToken(token);
    }
    return response;
  },
  async (error: AxiosError) => {
    const originalRequest = error.config as RetriableRequestConfig | undefined;
    const requestUrl = originalRequest?.url || '';

    // Auto-recover once if the CSRF cookie rotated or expired
    if (originalRequest && !originalRequest._csrfRetry && isCsrfFailure(error)) {
      originalRequest._csrfRetry = true;
      const freshToken = await ensureCsrfToken(true);
      if (freshToken) {
        originalRequest.headers.set('X-CSRFToken', freshToken);
        return apiClient(originalRequest);
      }
    }

    const shouldSkipRefresh = AUTH_SKIP_REFRESH_PATHS.some((path) =>
      requestUrl.includes(path)
    );

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !shouldSkipRefresh
    ) {
      originalRequest._retry = true;
      try {
        await performTokenRefresh();
        return apiClient(originalRequest);
      } catch (refreshError) {
        if (typeof window !== 'undefined' && !isPublicPath(window.location.pathname)) {
          window.location.href = '/login';
        }
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default apiClient;
