import { AppEnv } from '../config/env';
import { LocalStorageRepository } from '../repositories/localStorage';

export class ApiError extends Error {
  status: number;
  data?: unknown;

  constructor(message: string, status: number, data?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  body?: unknown;
  headers?: Record<string, string>;
  timeoutMs?: number;
  skipAuth?: boolean;
}

function buildUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${AppEnv.apiBaseUrl}${normalizedPath}`;
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, headers = {}, timeoutMs = 15000, skipAuth = false } = options;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;
    const requestHeaders: Record<string, string> = {
      Accept: 'application/json',
      ...headers,
    };

    if (body !== undefined && !isFormData && !requestHeaders['Content-Type']) {
      requestHeaders['Content-Type'] = 'application/json';
    }

    if (!skipAuth) {
      const token = await LocalStorageRepository.getAuthToken();
      if (token) {
        requestHeaders.Authorization = `Bearer ${token}`;
      }
    }

    const requestBody =
      body === undefined ? undefined : isFormData ? (body as BodyInit) : JSON.stringify(body);

    const response = await fetch(buildUrl(path), {
      method,
      headers: requestHeaders,
      body: requestBody,
      signal: controller.signal,
    });

    const rawText = await response.text();
    let parsed: unknown = null;
    if (rawText) {
      try {
        parsed = JSON.parse(rawText);
      } catch {
        parsed = rawText;
      }
    }

    if (!response.ok) {
      if (response.status === 401) {
        await LocalStorageRepository.clearAuthSession();
      }
      const errObj = typeof parsed === 'object' && parsed !== null ? (parsed as Record<string, unknown>) : null;
      const errMsg =
        (typeof errObj?.message === 'string' && errObj.message) ||
        (typeof errObj?.error === 'string' && errObj.error) ||
        `Request failed with status ${response.status}`;
      throw new ApiError(errMsg, response.status, parsed);
    }

    return parsed as T;
  } catch (err) {
    if (err instanceof ApiError) throw err;
    if (err instanceof Error && err.name === 'AbortError') {
      throw new ApiError('Request timed out. Please check your internet connection.', 408);
    }
    const message = err instanceof Error ? err.message : 'Network communication error';
    throw new ApiError(message, 0);
  } finally {
    clearTimeout(timeoutId);
  }
}
