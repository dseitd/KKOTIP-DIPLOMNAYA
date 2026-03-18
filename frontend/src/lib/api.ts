import { getDeviceFingerprint } from './deviceFingerprint';

const API_BASE = '/api/v1';

class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

let accessToken: string | null = null;

export function setAccessToken(token: string | null) {
  accessToken = token;
}

export function getAccessToken() {
  return accessToken;
}

async function refreshAccessToken(): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/auth/refresh`, {
      method: 'POST',
      credentials: 'include',
    });
    if (!res.ok) return false;
    const data = await res.json();
    accessToken = data.accessToken;
    return true;
  } catch {
    return false;
  }
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const fingerprint = getDeviceFingerprint();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };
  if (fingerprint) headers['X-Device-Fingerprint'] = fingerprint;
  if (accessToken) headers['Authorization'] = `Bearer ${accessToken}`;

  let res = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
    credentials: 'include',
  });

  if (res.status === 401 && accessToken) {
    const refreshed = await refreshAccessToken();
    if (refreshed) {
      headers['Authorization'] = `Bearer ${accessToken}`;
      res = await fetch(`${API_BASE}${endpoint}`, {
        ...options,
        headers,
        credentials: 'include',
      });
    }
  }

  if (!res.ok) {
    const body = await res.json().catch(() => ({ message: 'Request failed' }));
    throw new ApiError(res.status, body.message ?? 'Request failed');
  }

  if (res.status === 204) return undefined as T;

  // Некоторые эндпоинты (например DELETE) могут возвращать 200/201 без тела ответа.
  // В таком случае res.json() упадёт, поэтому аккуратно парсим.
  const text = await res.text().catch(() => '');
  if (!text) return undefined as T;
  try {
    return JSON.parse(text) as T;
  } catch {
    // Если сервер вернул не-JSON (редко, но возможно) — отдаём как есть.
    return text as unknown as T;
  }
}

export const api = {
  get: <T>(url: string) => request<T>(url),
  post: <T>(url: string, data?: unknown) =>
    request<T>(url, { method: 'POST', body: data ? JSON.stringify(data) : undefined }),
  put: <T>(url: string, data?: unknown) =>
    request<T>(url, { method: 'PUT', body: data ? JSON.stringify(data) : undefined }),
  patch: <T>(url: string, data?: unknown) =>
    request<T>(url, { method: 'PATCH', body: data ? JSON.stringify(data) : undefined }),
  delete: <T>(url: string) => request<T>(url, { method: 'DELETE' }),
  upload: async <T>(url: string, file: File): Promise<T> => {
    const formData = new FormData();
    formData.append('file', file);
    const headers: Record<string, string> = {};
    const fp = getDeviceFingerprint();
    if (fp) headers['X-Device-Fingerprint'] = fp;
    if (accessToken) headers['Authorization'] = `Bearer ${accessToken}`;
    
    let res = await fetch(`${API_BASE}${url}`, {
      method: 'POST',
      headers,
      body: formData,
      credentials: 'include',
    });

    // Handle 401 with token refresh
    if (res.status === 401 && accessToken) {
      const refreshed = await refreshAccessToken();
      if (refreshed) {
        headers['Authorization'] = `Bearer ${accessToken}`;
        res = await fetch(`${API_BASE}${url}`, {
          method: 'POST',
          headers,
          body: formData,
          credentials: 'include',
        });
      }
    }

    if (!res.ok) {
      const body = await res.json().catch(() => ({ message: 'Upload failed' }));
      throw new ApiError(res.status, body.message ?? 'Upload failed');
    }
    return res.json();
  },
};
