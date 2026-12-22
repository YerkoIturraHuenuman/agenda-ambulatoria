export const withoutFictionalSuffix = (value: string): string =>
  value.replace(/\s*\(ficticio\)\s*$/i, '').trim();
