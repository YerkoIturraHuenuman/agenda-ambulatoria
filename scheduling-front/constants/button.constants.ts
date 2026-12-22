import { cva } from 'class-variance-authority';

export const buttonVariants = cva(
  [
    'inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-control font-medium select-none',
    'transition-[transform,background-color,border-color,color,box-shadow] duration-150 ease-[var(--ease-out)]',
    'active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50',
  ],
  {
    variants: {
      variant: {
        primary: 'bg-brand-600 text-white shadow-sm [@media(hover:hover)]:hover:bg-brand-700',
        secondary: 'border border-line-strong bg-surface text-ink [@media(hover:hover)]:hover:border-brand-300 [@media(hover:hover)]:hover:bg-brand-50',
        soft: 'bg-brand-50 text-brand-700 [@media(hover:hover)]:hover:bg-brand-100',
        ghost: 'text-ink-2 [@media(hover:hover)]:hover:bg-brand-50 [@media(hover:hover)]:hover:text-brand-700',
        danger: 'border border-bad-600/25 bg-bad-50 text-bad-600 [@media(hover:hover)]:hover:bg-bad-600 [@media(hover:hover)]:hover:text-white',
        success: 'bg-ok-600 text-white [@media(hover:hover)]:hover:brightness-110',
      },
      size: {
        sm: 'h-8 px-3 text-[0.8125rem]',
        md: 'h-10 px-4 text-sm',
        lg: 'h-11 px-5 text-[0.9375rem]',
        icon: 'size-10',
      },
    },
    defaultVariants: { variant: 'secondary', size: 'md' },
  },
);
