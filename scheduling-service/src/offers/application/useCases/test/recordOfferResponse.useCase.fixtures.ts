import { ClockPort } from '@/shared/application/ports/clock.port';
import { UnitOfWorkPort } from '@/shared/application/ports/unitOfWork.port';
import { OfferSlot } from '../../../domain/entities/offerSlot.entity';

export const NOW = new Date('2026-12-16T12:00:00Z');

export const unitOfWork: UnitOfWorkPort = { run: (work) => work() };

export const clock: ClockPort = { now: () => NOW };

export const slotBase: OfferSlot = {
  id: 1, appointmentId: 'CIT-0068', centerId: 'CEN-01', professionalId: 'PROF-01', professionalName: 'Dra. X', room: 'B1',
  specialtyCode: 3, specialtyName: 'Cardiología', startsAt: new Date('2026-12-17T09:00:00Z'),
  endsAt: new Date('2026-12-17T09:30:00Z'), status: 'open', releasedAt: NOW, offersTotal: 0, pendingOffer: null,
};

export const WAITING = [
  { position: 1, waitlistId: 22, patientId: 'PAC-022', identifierType: 7, priority: 'High', entryDate: '2026-11-28', reason: 'High, 28-11' },
  { position: 2, waitlistId: 14, patientId: 'PAC-014', identifierType: 7, priority: 'High', entryDate: '2026-12-01', reason: 'High, 01-12' },
  { position: 3, waitlistId: 31, patientId: 'PAC-031', identifierType: 7, priority: 'Medium', entryDate: '2026-11-20', reason: 'Media, 20-11' },
];
