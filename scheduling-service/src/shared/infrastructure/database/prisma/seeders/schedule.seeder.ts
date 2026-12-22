import { parseLocalDateTime } from '@/shared/application/dto/localTime';
import { SlotRules } from '@/schedule/domain/rules/slot.rules';
import { SEED_REFERENCE_NOW } from './constants/referenceNow.constants';
import { toAppointment } from './mappers/sourceRows.mapper';
import { readCsv, readJson } from './readData';
import { Seeder } from './seeder';

export const scheduleSeeder: Seeder = {
  name: 'schedule',
  async run(transaction) {
    const appointments = readCsv('agenda.csv').map(toAppointment);
    for (const appointment of appointments) {
      const { id, room, startsAt, durationMin, status, ...fixed } = appointment;
      const data = { room, startsAt, durationMin, status };
      await transaction.appointment.upsert({
        where: { id },
        create: { id, centerId: 'CEN-01', ...fixed, ...data },
        update: data,
      });
    }

    const referenceNow = parseLocalDateTime(process.env.REFERENCE_NOW ?? SEED_REFERENCE_NOW);
    const secretary = readJson<Array<{ id: string; rol: string; centro_id: string }>>('extras/usuarios.json').find(
      (sourceUser) => sourceUser.rol === 'secretaria' && sourceUser.centro_id === 'CEN-01',
    );
    const released = appointments.filter((appointment) => appointment.status === 'cancelled' && SlotRules.cancellationReleasesSlot(appointment.startsAt, referenceNow));
    for (const appointment of released) {
      await transaction.slot.upsert({
        where: { appointmentId: appointment.id },
        create: {
          appointmentId: appointment.id,
          centerId: 'CEN-01',
          professionalId: appointment.professionalId,
          room: appointment.room,
          specialtyCode: appointment.specialtyCode,
          startsAt: appointment.startsAt,
          endsAt: new Date(appointment.startsAt.getTime() + appointment.durationMin * 60_000),
          releasedAt: referenceNow,
          releasedBy: secretary?.id ?? 'USR-01',
        },
        update: {},
      });
    }
    return appointments.length;
  },
};
