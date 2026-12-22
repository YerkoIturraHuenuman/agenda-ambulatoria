'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useTurnstile } from './use-turnstile';

export function useUserPicker(onSignIn: (code: string, captchaToken?: string) => void, error: string) {
  const [code, setCode] = useState('');
  const captcha = useTurnstile();
  const { reset } = captcha;
  const canSubmit = code.length >= 4 && captcha.ready;

  useEffect(() => {
    if (error) reset();
  }, [error, reset]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (canSubmit) onSignIn(code, captcha.token || undefined);
  };

  return { code, setCode, submit, canSubmit, captchaRef: captcha.containerRef, hasCaptcha: captcha.enabled };
}
