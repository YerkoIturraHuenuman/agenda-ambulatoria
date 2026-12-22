import { Card } from '@/components/ui/card';
import type { TimedRoom, ScheduleAppointment } from '../../../_types/schedule.types';
import { professionalName } from '@/utils/professionals';
import type { AppointmentAction } from '../../../_utils/transitions';
import { AppointmentRow } from './appointment-row';

interface Props {
  room: TimedRoom;
  centerName?: string;
  date: string;
  inProcessId: string | null;
  onAction: (appointment: ScheduleAppointment, action: AppointmentAction) => void;
}

export function RoomCard({ room, centerName, date, inProcessId, onAction }: Props) {
  return (
    <Card className="cv-card overflow-hidden">
      <header className="flex items-center gap-3 border-b border-line bg-surface-2 px-4 py-3">
        <span className="inline-flex h-9 shrink-0 items-center gap-1 rounded-control bg-brand-600 px-2.5 text-xs font-semibold text-white" aria-label={`Box ${room.room}`}>
          <span className="font-medium text-brand-100">Box</span>
          {room.room}
        </span>
        <div className="min-w-0">
          <h2 className="truncate font-semibold text-ink">{professionalName(room.professional.name)}</h2>
          <p className="truncate text-xs text-ink-3">
            {room.specialty.name}
            {centerName && ` · ${centerName}`}
          </p>
        </div>
        <span className="ml-auto text-xs text-ink-3">{room.appointments.length} citas</span>
      </header>
      <ul className="@container divide-y divide-line">
        {room.rows.map((row) => (
          <AppointmentRow key={row.appointment.id} {...row} date={date} occupied={inProcessId === row.appointment.id} onAction={onAction} />
        ))}
      </ul>
    </Card>
  );
}
