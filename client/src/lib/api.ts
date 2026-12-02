import type { ApiErrorBody } from '@tsa-hub/shared';

/** Error thrown for any non-2xx API response, carrying the server's error code. */
export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details?: unknown;

  constructor(status: number, body: ApiErrorBody['error']) {
    super(body.message);
    this.name = 'ApiError';
    this.status = status;
    this.code = body.code;
    this.details = body.details;
  }
}

/**
 * Calls the API on the same origin (/api), sending the auth cookie.
 * Throws ApiError on failure so React Query treats it as an error.
 */
export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body !== undefined && !(init.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }

  const res = await fetch(`/api${path}`, { ...init, headers, credentials: 'include' });

  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as ApiErrorBody | null;
    throw new ApiError(res.status, body?.error ?? { code: 'NETWORK', message: res.statusText });
  }
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}
