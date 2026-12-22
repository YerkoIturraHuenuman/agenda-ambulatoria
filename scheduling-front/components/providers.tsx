'use client';

import { QueryClientProvider } from '@tanstack/react-query';
import * as RadixTooltip from '@radix-ui/react-tooltip';
import type { ReactNode } from 'react';
import { useQueryClientInstance } from '@/hooks/use-query-client';
import { AccessibilityMenu } from './shell/accessibility-menu';
import { Toaster } from './ui/toaster';

export function Providers({ children }: { children: ReactNode }) {
  const client = useQueryClientInstance();
  return (
    <QueryClientProvider client={client}>
      <RadixTooltip.Provider delayDuration={400} skipDelayDuration={300}>
        {children}
        <AccessibilityMenu />
        <Toaster />
      </RadixTooltip.Provider>
    </QueryClientProvider>
  );
}
