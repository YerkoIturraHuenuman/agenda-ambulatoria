import type { ReactNode } from 'react';

interface Props {
  label: string;
  htmlFor: string;
  error?: string;
  help?: string;
  children: ReactNode;
}

export function Field({ label, htmlFor, error, help, children }: Props) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-[0.8125rem] font-medium text-ink-2">
        {label}
      </label>
      {children}
      {error ? (
        <p role="alert" className="text-xs text-bad-600">
          {error}
        </p>
      ) : (
        help && <p className="text-xs text-ink-3">{help}</p>
      )}
    </div>
  );
}
