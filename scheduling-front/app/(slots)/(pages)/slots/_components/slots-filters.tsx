import { Select, type Option } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { professionalName } from '@/utils/professionals';
import { ALL_PROFESSIONALS, HOUR_OPTIONS, ORDER_OPTIONS } from '../../../_constants/slots.constants';

interface Props {
  professionals: Array<{ id: string; name: string }>;
  professionalId: string;
  onProfessional: (id: string) => void;
  date: string;
  onDate: (date: string) => void;
  hour: string;
  onHour: (hour: string) => void;
  order: string;
  onOrder: (order: string) => void;
}

export function SlotsFilters({ professionals, professionalId, onProfessional, date, onDate, hour, onHour, order, onOrder }: Props) {
  const professionalOptions: Option[] = [
    { value: ALL_PROFESSIONALS, label: 'Todos los profesionales' },
    ...professionals.map((professional) => ({ value: professional.id, label: professionalName(professional.name) })),
  ];
  return (
    <div className="mb-5 flex flex-wrap items-end gap-3">
      <div className="w-60">
        <span className="mb-1 block text-xs font-medium text-ink-2">Profesional</span>
        <Select label="Profesional" value={professionalId} onChange={onProfessional} options={professionalOptions} />
      </div>
      <div>
        <label htmlFor="slots-date" className="mb-1 block text-xs font-medium text-ink-2">
          Día
        </label>
        <Input id="slots-date" type="date" value={date} onChange={(event) => onDate(event.target.value)} className="w-40" />
      </div>
      <div className="w-40">
        <span className="mb-1 block text-xs font-medium text-ink-2">Hora</span>
        <Select label={date ? 'Hora' : 'Hora (elige un día primero)'} value={hour} onChange={onHour} options={date ? HOUR_OPTIONS : [HOUR_OPTIONS[0]]} />
      </div>
      <div className="w-56">
        <span className="mb-1 block text-xs font-medium text-ink-2">Ordenar</span>
        <Select label="Ordenar por día" value={order} onChange={onOrder} options={ORDER_OPTIONS} />
      </div>
    </div>
  );
}
