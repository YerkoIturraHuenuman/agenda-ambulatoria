import { ClockPort } from '@/shared/application/ports/clock.port';
import { UnitOfWorkPort } from '@/shared/application/ports/unitOfWork.port';
import { Reminder } from '../../../domain/entities/reminder.entity';
import { ReminderChannelPort } from '../../../domain/ports/reminderChannel.port';

export const base: Reminder = {
  id: 1, appointmentId: 'CIT-1', patientId: 'PAC-1', identifierType: 7, centerId: 'CEN-01', appointmentDate: '2026-12-17',
  appointmentStartsAt: new Date('2026-12-17T09:00:00Z'), professional: 'Dra. X', specialty: 'Cardiología', room: 'B1',
  noShows90d: 2, noShowRisk: true, status: 'pending', channel: null, deliveryReference: null,
  createdAt: new Date('2026-12-16T12:00:00Z'), sentAt: null, sentBy: null,
};

export const channel: ReminderChannelPort = { send: async () => ({ channel: 'simulated', reference: 'SIM-CIT-1' }) };

export const unitOfWork: UnitOfWorkPort = { run: (work) => work() };

export const clock: ClockPort = { now: () => new Date('2026-12-16T12:00:00Z') };
