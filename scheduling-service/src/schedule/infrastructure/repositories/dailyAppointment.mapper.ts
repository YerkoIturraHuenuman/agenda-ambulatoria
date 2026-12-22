import { DailyAppointment } from '../../domain/entities/dailyAppointment.entity';

export type AppointmentRow = {
  id: string;
  professionalId: string;
  professional: { name: string };
  room: string;
  specialtyCode: number;
  specialty: { name: string };
  consultationTypeCode: number;
  clinicConsultation: { name: string };
  patientId: string;
  identifierType: number;
  startsAt: Date;
  endsAt: Date | null;
  durationMin: number;
  status: string;
  origin: string;
  slot: { id: bigint; status: string } | null;
};

export function toDailyAppointment(row: AppointmentRow, recoveredFrom: Map<string, string>): DailyAppointment {
  return {
    id: row.id,
    professionalId: row.professionalId,
    professionalName: row.professional.name,
    room: row.room,
    specialtyCode: row.specialtyCode,
    specialtyName: row.specialty.name,
    consultationTypeCode: row.consultationTypeCode,
    consultationTypeName: row.clinicConsultation.name,
    patientId: row.patientId,
    identifierType: row.identifierType,
    startsAt: row.startsAt,
    endsAt: row.endsAt!,
    durationMin: row.durationMin,
    status: row.status as DailyAppointment['status'],
    origin: row.origin as DailyAppointment['origin'],
    slotStatus: (row.slot?.status ?? null) as DailyAppointment['slotStatus'],
    slotId: row.slot ? Number(row.slot.id) : null,
    recoveredFrom: recoveredFrom.get(row.id) ?? null,
  };
}
