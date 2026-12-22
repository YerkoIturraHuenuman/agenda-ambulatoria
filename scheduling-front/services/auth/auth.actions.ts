'use server';

import { createSession, refreshSession } from '@/services/auth/auth.service';
import { readClientIp } from './client-ip';
import { toResult } from '@/utils/action-result';

export const createSessionAction = async (code: string, captchaToken?: string) => toResult(createSession(code, captchaToken, await readClientIp()));

export const refreshSessionAction = async (token: string | null) => toResult(refreshSession(token, await readClientIp()));
