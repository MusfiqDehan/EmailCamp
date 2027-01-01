import type { AxiosResponse } from 'axios';

export interface PaginationMeta {
  count?: number;
  page?: number;
  pages?: number;
  page_size?: number;
  next?: string | null;
  previous?: string | null;
  request_id?: string;
}

export interface ApiEnvelope<T = unknown> {
  success: boolean;
  message: string;
  data: T;
  errors: unknown;
  meta: PaginationMeta & Record<string, unknown>;
}

export interface Paginated<T> {
  items: T[];
  count: number;
  page: number;
  pages: number;
  page_size: number;
  next: string | null;
  previous: string | null;
}

function isEnvelope(value: unknown): value is ApiEnvelope<unknown> {
  return (
    typeof value === 'object' &&
    value !== null &&
    'success' in value &&
    'data' in value
  );
}

/**
 * Unwrap the canonical `{ success, message, data, errors, meta }` API envelope
 * from either an AxiosResponse or a raw parsed JSON body.
 */
export function unwrap<T>(responseOrPayload: AxiosResponse<unknown> | unknown): T {
  const body =
    typeof responseOrPayload === 'object' &&
    responseOrPayload !== null &&
    'data' in responseOrPayload &&
    'status' in responseOrPayload
      ? (responseOrPayload as AxiosResponse<unknown>).data
      : responseOrPayload;

  if (isEnvelope(body)) {
    return body.data as T;
  }
  return body as T;
}

export function unwrapList<T>(responseOrPayload: AxiosResponse<unknown> | unknown): T[] {
  const data = unwrap<unknown>(responseOrPayload);
  if (Array.isArray(data)) return data as T[];
  if (typeof data === 'object' && data !== null && 'results' in data) {
    const results = (data as { results?: unknown }).results;
    if (Array.isArray(results)) return results as T[];
  }
  return [];
}

export function unwrapPaginated<T>(
  responseOrPayload: AxiosResponse<unknown> | unknown
): Paginated<T> {
  const body =
    typeof responseOrPayload === 'object' &&
    responseOrPayload !== null &&
    'data' in responseOrPayload &&
    'status' in responseOrPayload
      ? (responseOrPayload as AxiosResponse<unknown>).data
      : responseOrPayload;

  if (isEnvelope(body)) {
    const rawData = body.data;
    const meta = body.meta || {};
    if (Array.isArray(rawData)) {
      return {
        items: rawData as T[],
        count: typeof meta.count === 'number' ? meta.count : rawData.length,
        page: typeof meta.page === 'number' ? meta.page : 1,
        pages: typeof meta.pages === 'number' ? meta.pages : 1,
        page_size: typeof meta.page_size === 'number' ? meta.page_size : rawData.length,
        next: meta.next ?? null,
        previous: meta.previous ?? null,
      };
    }
    if (typeof rawData === 'object' && rawData !== null && 'results' in rawData) {
      const nested = rawData as {
        results: T[];
        count?: number;
        next?: string | null;
        previous?: string | null;
      };
      return {
        items: Array.isArray(nested.results) ? nested.results : [],
        count: typeof nested.count === 'number' ? nested.count : nested.results?.length ?? 0,
        page: typeof meta.page === 'number' ? meta.page : 1,
        pages: typeof meta.pages === 'number' ? meta.pages : 1,
        page_size: typeof meta.page_size === 'number' ? meta.page_size : nested.results?.length ?? 0,
        next: nested.next ?? null,
        previous: nested.previous ?? null,
      };
    }
  }

  const fallback = unwrapList<T>(body);
  return {
    items: fallback,
    count: fallback.length,
    page: 1,
    pages: 1,
    page_size: fallback.length,
    next: null,
    previous: null,
  };
}

export function getApiErrorMessage(
  error: unknown,
  fallback = 'Unexpected error'
): string {
  if (typeof error === 'object' && error !== null) {
    const response = (
      error as {
        response?: {
          data?: {
            message?: unknown;
            error?: unknown;
            detail?: unknown;
            errors?: Record<string, unknown>;
          };
        };
      }
    ).response;
    const data = response?.data;
    if (data) {
      if (typeof data.message === 'string' && data.message.trim()) {
        return data.message;
      }
      if (typeof data.error === 'string' && data.error.trim()) {
        return data.error;
      }
      if (typeof data.detail === 'string' && data.detail.trim()) {
        return data.detail;
      }
      if (data.errors && typeof data.errors === 'object') {
        const first = Object.values(data.errors)[0];
        if (Array.isArray(first) && typeof first[0] === 'string') {
          return first[0];
        }
        if (typeof first === 'string' && first.trim()) {
          return first;
        }
      }
    }
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return fallback;
}
