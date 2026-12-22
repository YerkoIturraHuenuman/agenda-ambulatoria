import { cn } from '@/utils/cn';

export function Logo({ className }: { className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/cm-aurora.svg"
      alt="CM Aurora"
      width={230}
      height={46}
      draggable={false}
      className={cn('h-8 w-auto select-none', className)}
    />
  );
}
