import { TokenPort } from '../../application/ports/token.port';
import { BEARER_PREFIX } from '../constants/token.constants';
import { HEALTH_TIMEOUT_MS, RAW_MESSAGE_LIMIT, RETRY_BASE_DELAY_MS } from '../constants/upstreamClient.constants';
import { currentRequestId, currentToken } from '../interceptors/middlewares/requestContext.middleware';

export type FailureCause = 'response' | 'timeout' | 'red';

export class UpstreamError extends Error {
  readonly kind = 'upstream' as const;
  constructor(
    readonly service: string,
    readonly cause: FailureCause,
    readonly status: number | null,
    readonly body: unknown,
  ) {
    super(`${service}: ${cause}${status ? ` (${status})` : ''}`);
  }
}

export interface UpstreamOptions {
  timeoutMs: number;
  retries: number;
}

type Query = Record<string, string | number | boolean | undefined | null>;

export type Caller = 'user' | 'service';

interface RequestInput {
  query?: Query;
  body?: unknown;
  caller: Caller;
}

export class UpstreamClient {
  constructor(
    readonly service: string,
    private readonly baseUrl: string,
    private readonly tokens: TokenPort,
    private readonly options: UpstreamOptions,
  ) {}

  get<T>(path: string, query?: Query, caller: Caller = 'user'): Promise<T> {
    return this.request<T>('GET', path, { query, caller });
  }
  post<T>(path: string, body?: unknown, caller: Caller = 'user'): Promise<T> {
    return this.request<T>('POST', path, { body, caller });
  }
  patch<T>(path: string, body?: unknown, caller: Caller = 'user'): Promise<T> {
    return this.request<T>('PATCH', path, { body, caller });
  }

  async isLive(): Promise<boolean> {
    try {
      const response = await fetch(new URL('/health/live', this.baseUrl), { signal: AbortSignal.timeout(HEALTH_TIMEOUT_MS) });
      return response.ok;
    } catch {
      return false;
    }
  }

  async health(): Promise<{ status: 'up' | 'down'; version?: string }> {
    try {
      const response = await fetch(new URL('/api/v1/health', this.baseUrl), { signal: AbortSignal.timeout(HEALTH_TIMEOUT_MS) });
      if (!response.ok) return { status: 'down' };
      const body = (await response.json()) as { version?: string };
      return { status: 'up', version: body.version };
    } catch {
      return { status: 'down' };
    }
  }

  private async request<T>(method: string, path: string, init: RequestInput): Promise<T> {
    const url = this.buildUrl(path, init.query);
    const headers = this.buildHeaders(init);
    const attempts = method === 'GET' ? this.options.retries + 1 : 1;
    let lastError: UpstreamError | undefined;

    for (let attempt = 0; attempt < attempts; attempt++) {
      if (attempt > 0) await new Promise((resolve) => setTimeout(resolve, RETRY_BASE_DELAY_MS * 2 ** (attempt - 1)));
      try {
        return await this.send<T>(url, method, headers, init.body);
      } catch (error) {
        lastError = this.toUpstreamError(error);
        if (lastError.status !== null && lastError.status < 500) throw lastError;
      }
    }
    throw lastError!;
  }

  private buildUrl(path: string, query: Query = {}): URL {
    const url = new URL(path.replace(/^\//, ''), this.baseUrl.endsWith('/') ? this.baseUrl : `${this.baseUrl}/`);
    for (const [name, parameter] of Object.entries(query)) {
      if (parameter !== undefined && parameter !== null && parameter !== '') url.searchParams.set(name, String(parameter));
    }
    return url;
  }

  private buildHeaders({ body, caller }: RequestInput): Record<string, string> {
    const headers: Record<string, string> = { accept: 'application/json' };
    const token = caller === 'service' ? this.tokens.signService() : currentToken();
    if (token) headers.authorization = `${BEARER_PREFIX}${token}`;
    const requestId = currentRequestId();
    if (requestId) headers['x-request-id'] = requestId;
    if (body !== undefined) headers['content-type'] = 'application/json';
    return headers;
  }

  private async send<T>(url: URL, method: string, headers: Record<string, string>, body: unknown): Promise<T> {
    const response = await fetch(url, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(this.options.timeoutMs),
    });
    const text = await response.text();
    const responseBody = text ? safeJson(text) : null;
    if (!response.ok) throw new UpstreamError(this.service, 'response', response.status, responseBody);
    return responseBody as T;
  }

  private toUpstreamError(error: unknown): UpstreamError {
    if (error instanceof UpstreamError) return error;
    const name = (error as { name?: string } | null)?.name;
    const isTimeout = name === 'TimeoutError' || name === 'AbortError';
    return new UpstreamError(this.service, isTimeout ? 'timeout' : 'red', null, null);
  }
}

function safeJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return { message: text.slice(0, RAW_MESSAGE_LIMIT) };
  }
}
