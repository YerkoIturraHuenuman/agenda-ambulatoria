import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { PAGE_METADATA } from '../../_constants/page.constants';

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return children;
}

export const metadata: Metadata = PAGE_METADATA;
