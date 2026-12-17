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
  skipSessionResetOn401?: boolean;
}

function buildUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${AppEnv.apiBaseUrl}${normalizedPath}`;
}

function parseRawResponse(rawText: string): unknown {
  if (!rawText) return null;
  try {
    return JSON.parse(rawText);
  } catch {
    return rawText;
  }
}

async function handleApiResponse<T>(
  status: number,
  ok: boolean,
  rawText: string,
  skipSessionResetOn401: boolean
): Promise<T> {
  const parsed = parseRawResponse(rawText);
  if (!ok) {
    if (status === 401 && !skipSessionResetOn401) {
      await LocalStorageRepository.clearAuthSession();
    }
    const errObj =
      typeof parsed === 'object' && parsed !== null ? (parsed as Record<string, unknown>) : null;
    const errMsg =
      (typeof errObj?.message === 'string' && errObj.message) ||
      (typeof errObj?.error === 'string' && errObj.error) ||
      `Request failed with status ${status}`;
    throw new ApiError(errMsg, status, parsed);
  }
  return parsed as T;
}

function sendFormDataWithXhr<T>(
  url: string,
  method: string,
  headers: Record<string, string>,
  formData: FormData,
  timeoutMs: number,
  skipSessionResetOn401: boolean
): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open(method, url);
    xhr.timeout = timeoutMs;

    for (const [key, value] of Object.entries(headers)) {
      if (key.toLowerCase() === 'content-type') continue;
      xhr.setRequestHeader(key, value);
    }

    xhr.onload = () => {
      const ok = xhr.status >= 200 && xhr.status < 300;
      handleApiResponse<T>(xhr.status, ok, xhr.responseText || '', skipSessionResetOn401)
        .then(resolve)
        .catch(reject);
    };

    xhr.onerror = () => {
      reject(new ApiError('Network communication error', 0));
    };

    xhr.ontimeout = () => {
      reject(new ApiError('Request timed out. Please check your internet connection.', 408));
    };

    xhr.onabort = () => {
      reject(new ApiError('Upload was cancelled.', 0));
    };

    xhr.send(formData as unknown as XMLHttpRequestBodyInit);
  });
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const {
    method = 'GET',
    body,
    headers = {},
    timeoutMs = 15000,
    skipAuth = false,
    skipSessionResetOn401 = false,
  } = options;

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

  const targetUrl = buildUrl(path);

  if (isFormData) {
    return sendFormDataWithXhr<T>(
      targetUrl,
      method,
      requestHeaders,
      body,
      timeoutMs,
      skipSessionResetOn401
    );
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const requestBody = body === undefined ? undefined : JSON.stringify(body);

    const response = await fetch(targetUrl, {
      method,
      headers: requestHeaders,
      body: requestBody,
      signal: controller.signal,
    });

    const rawText = await response.text();
    return await handleApiResponse<T>(
      response.status,
      response.ok,
      rawText,
      skipSessionResetOn401
    );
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
