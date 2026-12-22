import { SQLSTATE, PRISMA_TO_SQLSTATE } from '../../constants/dbErrors.constants';

export interface ErrorPostgres {
  code: string;
  constraint?: string;
}

function findSqlstate(cause: unknown, depth = 0): string | undefined {
  if (!cause || typeof cause !== 'object' || depth > 5) return undefined;
  const record = cause as Record<string, unknown>;
  for (const key of ['originalCode', 'sqlState', 'sqlstate', 'code']) {
    const nested = record[key];
    if (typeof nested === 'string' && SQLSTATE.test(nested) && !PRISMA_TO_SQLSTATE[nested] && !/^P\d{4}$/.test(nested)) return nested;
  }
  for (const nested of Object.values(record)) {
    const found = findSqlstate(nested, depth + 1);
    if (found) return found;
  }
  return undefined;
}

function findConstraint(cause: unknown, depth = 0): string | undefined {
  if (!cause || typeof cause !== 'object' || depth > 5) return undefined;
  const record = cause as Record<string, unknown>;
  if (typeof record.constraint === 'string') return record.constraint;
  const index = (record.constraint as { index?: unknown } | undefined)?.index;
  if (typeof index === 'string') return index;
  if (typeof record.originalMessage === 'string') {
    const match = /constraint "([^"]+)"/.exec(record.originalMessage);
    if (match) return match[1];
  }
  for (const nested of Object.values(record)) {
    const found = findConstraint(nested, depth + 1);
    if (found) return found;
  }
  return undefined;
}

export function postgresError(error: unknown): ErrorPostgres | null {
  if (!error || typeof error !== 'object') return null;
  const prisma = (error as { code?: unknown }).code;
  const code =
    (typeof prisma === 'string' && PRISMA_TO_SQLSTATE[prisma]) ||
    findSqlstate((error as { meta?: unknown }).meta) ||
    findSqlstate(error);
  if (!code) return null;
  return { code, constraint: findConstraint((error as { meta?: unknown }).meta) ?? findConstraint(error) };
}
