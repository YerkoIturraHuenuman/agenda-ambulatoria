'use client';

import { useNavigation } from './use-navigation';
import { useAppContext } from './use-app-context';

export type StatusShell = 'loading' | 'choose' | 'ready';

export function useShell() {
  const { user, role, center, loading, error, pending, retry, signIn, signingIn, signInError, exit } = useAppContext();
  const navigation = useNavigation(role);

  const status: StatusShell = loading ? 'loading' : user ? 'ready' : 'choose';

  return {
    status,
    messageError: error ? 'No pudimos conectar. Revisa tu conexión a internet e intenta de nuevo. Si sigue igual, avisa a soporte.' : '',
    retry,
    contextFailed: Boolean(error) && Boolean(user),
    contextPending: pending,
    user,
    center,
    navigation,
    signIn,
    signingIn,
    signInMessage: signInError ? signInError.message : '',
    signOut: exit,
  };
}
