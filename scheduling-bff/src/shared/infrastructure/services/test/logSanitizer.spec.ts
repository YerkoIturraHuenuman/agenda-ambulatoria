import { BODY_LIMIT, REDACTED, TRUNCATED_SUFFIX } from '../../constants/httpLogging.constants';
import { loggableBody, parseBody, redact } from '../logSanitizer';

describe('log sanitizer', () => {
  it('redacts sensitive keys at any depth', () => {
    const redacted = redact({ code: 'ERR', user: { token: 'abc', name: 'Camila' }, list: [{ password: 'x', id: 1 }] });
    expect(redacted).toEqual({ code: 'ERR', user: { token: REDACTED, name: 'Camila' }, list: [{ password: REDACTED, id: 1 }] });
  });

  it('redacts extra keys when asked', () => {
    expect(redact({ code: '123456', list: [{ code: '1' }] }, ['code'])).toEqual({ code: REDACTED, list: [{ code: REDACTED }] });
  });

  it('keeps primitives as they are', () => {
    expect(redact('text')).toBe('text');
    expect(redact(null)).toBeNull();
  });

  it('parses JSON strings and leaves other text', () => {
    expect(parseBody('{"a":1}')).toEqual({ a: 1 });
    expect(parseBody('plain')).toBe('plain');
    expect(parseBody(undefined)).toBeUndefined();
    expect(parseBody('')).toBeUndefined();
    expect(parseBody(Buffer.from('x'))).toBeUndefined();
    expect(parseBody({ a: 1 })).toEqual({ a: 1 });
  });

  it('returns redacted objects and truncates long bodies', () => {
    expect(loggableBody('{"token":"abc","ok":true}')).toEqual({ token: REDACTED, ok: true });
    expect(loggableBody(undefined)).toBeUndefined();
    const long = loggableBody(JSON.stringify({ text: 'a'.repeat(BODY_LIMIT + 10) })) as string;
    expect(long.endsWith(TRUNCATED_SUFFIX)).toBe(true);
  });
});
