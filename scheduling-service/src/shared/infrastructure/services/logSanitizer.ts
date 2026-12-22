import { BODY_LIMIT, REDACTED, SENSITIVE_KEYS, TRUNCATED_SUFFIX } from '../constants/httpLogging.constants';

export function redact(payload: unknown, extraKeys: string[] = []): unknown {
  if (Array.isArray(payload)) return payload.map((item) => redact(item, extraKeys));
  if (payload && typeof payload === 'object') {
    return Object.fromEntries(
      Object.entries(payload as Record<string, unknown>).map(([key, inner]) => [
        key,
        SENSITIVE_KEYS.includes(key.toLowerCase()) || extraKeys.includes(key.toLowerCase()) ? REDACTED : redact(inner, extraKeys),
      ]),
    );
  }
  return payload;
}

export function parseBody(body: unknown): unknown {
  if (body === undefined || body === null || body === '') return undefined;
  if (Buffer.isBuffer(body)) return undefined;
  if (typeof body !== 'string') return body;
  try {
    return JSON.parse(body);
  } catch {
    return body;
  }
}

export function loggableBody(rawBody: unknown, extraKeys: string[] = []): unknown {
  const body = redact(parseBody(rawBody), extraKeys);
  if (body === undefined) return undefined;
  const text = typeof body === 'string' ? body : JSON.stringify(body);
  return text.length > BODY_LIMIT ? `${text.slice(0, BODY_LIMIT)}${TRUNCATED_SUFFIX}` : body;
}
