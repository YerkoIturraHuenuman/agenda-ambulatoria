'use client';

import { QueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { ApiError } from '@/services/http-client';

export function useQueryClientInstance(): QueryClient {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 15_000,
            refetchOnWindowFocus: false,
            retry: (attempts, error) => !(error instanceof ApiError && error.status >= 400 && error.status < 500) && attempts < 2,
          },
          mutations: { retry: false },
        },
      }),
  );
  return client;
}
