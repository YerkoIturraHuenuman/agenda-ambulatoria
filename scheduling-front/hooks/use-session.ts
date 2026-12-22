'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { setAuthToken } from '@/utils/auth-token';
import type { User } from '@/types/catalogs.types';
import { useNotifications } from './use-notifications';

interface Session {
  token: string | null;
  userId: string | null;
  profile: User | null;
  expiresAt: number | null;
  signIn: (token: string, user: User, expiresIn: number) => void;
  renew: (token: string, expiresIn: number) => void;
  exit: () => void;
}

export const useSession = create<Session>()(
  persist(
    (set) => ({
      token: null,
      userId: null,
      profile: null,
      expiresAt: null,
      signIn: (token, user, expiresIn) => {
        setAuthToken(token);
        set({ token, userId: user.id, profile: user, expiresAt: Date.now() + expiresIn * 1000 });
      },
      renew: (token, expiresIn) => {
        setAuthToken(token);
        set({ token, expiresAt: Date.now() + expiresIn * 1000 });
      },
      exit: () => {
        setAuthToken(null);
        useNotifications.getState().clear();
        set({ token: null, userId: null, profile: null, expiresAt: null });
      },
    }),
    {
      name: 'session-schedule',
      skipHydration: true,
      onRehydrateStorage: () => (state) => setAuthToken(state?.token ?? null),
    },
  ),
);
