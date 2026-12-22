import { AUTH_STATE } from '../constants/auth-token.constants';

export function setAuthToken(token: string | null): void {
  AUTH_STATE.token = token;
}

export function getAuthToken(): string | null {
  return AUTH_STATE.token;
}

export function setUnauthorizedHandler(handler: (() => void) | null): void {
  AUTH_STATE.onUnauthorized = handler;
}

export function notifyUnauthorized(): void {
  AUTH_STATE.onUnauthorized?.();
}
