import { Select, type Option } from '@/components/ui/select';

interface Props {
  hour: string;
  hourOptions: Option[];
  onHour: (hour: string) => void;
}

export function ScheduleFilters({ hour, hourOptions, onHour }: Props) {
  return <Select label="Hora" value={hour} onChange={onHour} options={hourOptions} className="w-44" />;
}
