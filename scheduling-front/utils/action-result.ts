import { ApiError } from '@/services/http-client';
import type { ActionResult } from '@/types/action-result.types';
import { getAuthToken, notifyUnauthorized } from './auth-token';

export async function toResult<T>(call: Promise<T>): Promise<ActionResult<T>> {
  try {
    return { ok: true, data: await call };
  } catch (error) {
    if (error instanceof ApiError) return { ok: false, status: error.status, code: error.code, message: error.message };
    throw error;
  }
}

export function unwrap<T>(actionResult: ActionResult<T>): T {
  if (actionResult.ok) return actionResult.data;
  if (actionResult.status === 401 && getAuthToken()) notifyUnauthorized();
  throw new ApiError(actionResult.status, actionResult.code, actionResult.message);
}
