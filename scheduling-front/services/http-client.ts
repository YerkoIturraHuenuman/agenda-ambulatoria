import { BASE_URL, NETWORK_ERROR_MESSAGE, SERVER_BFF_URL } from '../constants/http-client.constants';
import { getAuthToken, notifyUnauthorized } from '@/utils/auth-token';

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

type Query = Record<string, string | number | boolean | undefined | null>;

interface Options {
  method?: 'GET' | 'POST' | 'PATCH';
  query?: Query;
  body?: unknown;
  signal?: AbortSignal;
  token?: string | null;
  clientIp?: string | null;
}

function message(body: unknown, status: number): string {
  const message = (body as { message?: string | string[] } | null)?.message;
  if (Array.isArray(message)) return message.join('. ');
  if (typeof message === 'string' && message) return message;
  return status >= 500 ? 'Tuvimos un problema de nuestro lado. Intenta de nuevo en unos segundos.' : 'No se pudo completar la acción.';
}

export function resolveUrl(path: string): URL {
  if (typeof window === 'undefined') return new URL(`${SERVER_BFF_URL.replace(/\/$/, '')}/${path.replace(/^\//, '')}`);
  const base = BASE_URL.startsWith('/') ? `${window.location.origin}${BASE_URL}` : BASE_URL;
  return new URL(`${base.replace(/\/$/, '')}/${path.replace(/^\//, '')}`);
}

export async function http<T>(path: string, { method = 'GET', query, body, signal, token: given, clientIp }: Options = {}): Promise<T> {
  const url = resolveUrl(path);
  for (const [name, parameter] of Object.entries(query ?? {})) {
    if (parameter !== undefined && parameter !== null && parameter !== '') url.searchParams.set(name, String(parameter));
  }
  const headers: Record<string, string> = { accept: 'application/json' };
  if (body !== undefined) headers['content-type'] = 'application/json';
  if (clientIp) headers['x-forwarded-for'] = clientIp;
  const token = given ?? getAuthToken();
  if (token) headers.authorization = `Bearer ${token}`;

  let response: Response;
  try {
    response = await fetch(url, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined, signal });
  } catch (error) {
    if ((error as Error).name === 'AbortError') throw error;
    throw new ApiError(0, 'NO_CONNECTION', NETWORK_ERROR_MESSAGE);
  }

  const text = await response.text();
  const payload = text ? safeJson(text) : null;
  if (!response.ok) {
    if (response.status === 401 && token) notifyUnauthorized();
    const code = (payload as { code?: string } | null)?.code ?? 'ERROR';
    throw new ApiError(response.status, code, message(payload, response.status));
  }
  return payload as T;
}

function safeJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}
