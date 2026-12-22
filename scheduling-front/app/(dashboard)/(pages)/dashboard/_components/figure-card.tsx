import { Card } from '@/components/ui/card';

interface Props {
  label: string;
  value: string;
  help: string;
}

export function FigureCard({ label, value, help }: Props) {
  return (
    <Card className="p-4">
      <p className="text-sm font-medium text-ink-2">{label}</p>
      <p className="mt-1 text-3xl font-semibold tracking-tight text-ink">{value}</p>
      <p className="mt-1.5 text-[0.8125rem] leading-snug text-ink-3">{help}</p>
    </Card>
  );
}
