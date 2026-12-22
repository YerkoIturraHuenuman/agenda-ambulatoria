import { toLocalIso } from '@/shared/application/dto/localTime';
import { DailyAppointment } from '../../domain/entities/dailyAppointment.entity';
import { NoShowRiskRules } from '../../domain/rules/noShowRisk.rules';
import { ScheduleRoomDto } from '../dto/dailySchedule.dto';

const toRoom = (appointment: DailyAppointment): ScheduleRoomDto => ({
  room: appointment.room,
  professional: { id: appointment.professionalId, name: appointment.professionalName },
  specialty: { code: appointment.specialtyCode, name: appointment.specialtyName },
  appointments: [],
});

const toRoomAppointment = (appointment: DailyAppointment, noShowCount: number): ScheduleRoomDto['appointments'][number] => ({
  id: appointment.id,
  startsAt: toLocalIso(appointment.startsAt),
  endsAt: toLocalIso(appointment.endsAt),
  durationMin: appointment.durationMin,
  status: appointment.status,
  origin: appointment.origin,
  slotStatus: appointment.slotStatus,
  slotId: appointment.slotId,
  recoveredFrom: appointment.recoveredFrom,
  consultationType: { code: appointment.consultationTypeCode, name: appointment.consultationTypeName },
  patient: {
    id: appointment.patientId,
    identifierType: appointment.identifierType,
    noShowRisk: NoShowRiskRules.isNoShowRisk(noShowCount),
    noShows90d: noShowCount,
  },
});

export function toScheduleRooms(appointments: DailyAppointment[], noShows: Map<string, number>): ScheduleRoomDto[] {
  const rooms = new Map<string, ScheduleRoomDto>();
  for (const appointment of appointments) {
    const key = `${appointment.room}|${appointment.professionalId}`;
    const room = rooms.get(key) ?? toRoom(appointment);
    room.appointments.push(toRoomAppointment(appointment, noShows.get(appointment.patientId) ?? 0));
    rooms.set(key, room);
  }
  return [...rooms.values()];
}
