import type { Metadata } from 'next';
import { Suspense, type ReactNode } from 'react';
import { PAGE_METADATA } from '../../_constants/page.constants';

export default function RemindersLayout({ children }: { children: ReactNode }) {
  return <Suspense>{children}</Suspense>;
}

export const metadata: Metadata = PAGE_METADATA;
