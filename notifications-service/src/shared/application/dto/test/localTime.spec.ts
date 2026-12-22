import { parseLocalDateTime, toLocalDate, toLocalIso } from '../localTime';

describe('local time', () => {
  it('parses with and without seconds and with a space', () => {
    expect(toLocalIso(parseLocalDateTime('2026-12-16 09:30'))).toBe('2026-12-16T09:30:00');
    expect(toLocalIso(parseLocalDateTime('2026-12-16T09:30:15'))).toBe('2026-12-16T09:30:15');
  });

  it('formats as date', () => {
    const date = parseLocalDateTime('2026-12-16 09:30');
    expect(toLocalDate(date)).toBe('2026-12-16');
  });
});
