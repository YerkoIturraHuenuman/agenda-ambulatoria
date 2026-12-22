import type { ComponentProps } from 'react';
import { cn } from '@/utils/cn';

export function Input({ className, ...props }: ComponentProps<'input'>) {
  return (
    <input
      className={cn(
        'h-10 w-full rounded-control border border-line-strong bg-surface px-3 text-sm text-ink placeholder:text-ink-3',
        'transition-[border-color,box-shadow] duration-150 focus-visible:border-brand-500 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-100',
        'aria-[invalid=true]:border-bad-600 aria-[invalid=true]:ring-bad-50',
        className,
      )}
      {...props}
    />
  );
}
