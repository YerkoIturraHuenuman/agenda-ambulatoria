'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { createSessionAction } from '@/services/auth/auth.actions';
import { unwrap } from '@/utils/action-result';
import { setUnauthorizedHandler } from '@/utils/auth-token';
import { getAppContext } from '@/services/catalogs/catalogs.service';
import { withoutFictionalSuffix } from '@/utils/text';
import { useSession } from './use-session';

export function useAppContext() {
  const [hydrated, setHydrated] = useState(false);
  const queryClient = useQueryClient();
  const router = useRouter();
  const { token, userId, profile, signIn, exit } = useSession();

  useEffect(() => {
    void Promise.resolve(useSession.persist.rehydrate()).then(() => setHydrated(true));
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      exit();
      router.replace('/');
    });
    return () => setUnauthorizedHandler(null);
  }, [exit, router]);

  const consultation = useQuery({
    queryKey: ['context', userId],
    queryFn: ({ signal }) => getAppContext(signal),
    enabled: hydrated && Boolean(token),
    staleTime: 60_000,
  });

  const login = useMutation({
    mutationFn: async ({ code, captchaToken }: { code: string; captchaToken?: string }) => unwrap(await createSessionAction(code, captchaToken)),
    onSuccess: (session) => {
      queryClient.clear();
      signIn(session.token, session.user, session.expiresIn);
      router.replace('/');
    },
  });

  const context = consultation.data;
  const users = context?.users ?? [];
  const user = token ? (context ? users.find((staffMember) => staffMember.id === userId) : (profile ?? undefined)) : undefined;
  const userCenter = context?.centers.find((center) => center.id === user?.centerId);
  const center = userCenter ? { ...userCenter, name: withoutFictionalSuffix(userCenter.name) } : undefined;
  const centerName = (id?: string) => {
    const found = context?.centers.find((center) => center.id === id);
    return found ? withoutFictionalSuffix(found.name) : undefined;
  };
  const active = consultation;

  return {
    context,
    users,
    user,
    role: user?.role,
    center,
    centerName,
    centerId: user?.centerId,
    today: context?.now.date,
    now: context?.now.now,
    nowFetchedAt: consultation.dataUpdatedAt,
    loading: !hydrated || (Boolean(token) && !profile && active.isPending),
    error: token ? active.error : null,
    pending: Boolean(token) && active.isPending,
    signingIn: login.isPending,
    signInError: login.error,
    retry: () => void active.refetch(),
    signIn: (code: string, captchaToken?: string) => login.mutate({ code, captchaToken }),
    exit: () => {
      queryClient.clear();
      exit();
      router.replace('/');
    },
  };
}
