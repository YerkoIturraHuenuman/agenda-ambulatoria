import * as RadixTabs from '@radix-ui/react-tabs';
import { cn } from '@/utils/cn';

export interface Tab {
  value: string;
  label: string;
  amount?: number;
}

interface Props {
  value: string;
  onChange: (value: string) => void;
  tabs: Tab[];
  label: string;
}

export function Tabs({ value, onChange, tabs, label }: Props) {
  return (
    <RadixTabs.Root value={value} onValueChange={onChange}>
      <RadixTabs.List aria-label={label} className="inline-flex gap-1 rounded-control bg-brand-100/60 p-1">
        {tabs.map((tab) => (
          <RadixTabs.Trigger
            key={tab.value}
            value={tab.value}
            className={cn(
              'inline-flex h-8 items-center gap-2 rounded-lg px-3 text-sm font-medium text-ink-2 transition-[background-color,color,box-shadow] duration-150',
              'data-[state=active]:bg-surface data-[state=active]:text-brand-800 data-[state=active]:shadow-sm [@media(hover:hover)]:hover:text-brand-800',
            )}
          >
            {tab.label}
            {tab.amount !== undefined && <span className="text-xs text-ink-3">{tab.amount}</span>}
          </RadixTabs.Trigger>
        ))}
      </RadixTabs.List>
    </RadixTabs.Root>
  );
}
