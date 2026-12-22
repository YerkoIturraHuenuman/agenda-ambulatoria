import { DEV_STAFF_CODES } from './constants/devStaffCodes.constants';

export function readStaffCodes(): Record<string, string> {
  const configuredCodes = process.env.SEED_STAFF_CODES;
  if (!configuredCodes) return DEV_STAFF_CODES;
  try {
    const parsed = JSON.parse(configuredCodes);
    return parsed !== null && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    throw new Error('SEED_STAFF_CODES must be a JSON object such as {"USR-01":"<code>"}');
  }
}
