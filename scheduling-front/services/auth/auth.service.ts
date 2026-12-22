import { http } from '../http-client';
import type { Session } from '../../types/auth.types';

export const refreshSession = (token?: string | null, clientIp?: string | null) => http<Session>('/auth/refresh', { method: 'POST', token, clientIp });

export const createSession = (code: string, captchaToken?: string, clientIp?: string | null) => http<Session>('/auth/session', { method: 'POST', body: { code, captchaToken }, clientIp });
