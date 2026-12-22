import { ClockPort } from '@/shared/application/ports/clock.port';
import { AttendanceHistoryPort } from '../../../domain/ports/attendanceHistory.port';
import { ScheduleQueryPort } from '../../../domain/ports/scheduleQuery.port';
import { GetAppointmentsToRemindUseCase } from '../getAppointmentsToRemind.useCase';

const appointment = (id: string, patientId: string, status: string, startsAt: string) => ({
  id,
  patientId,
  status,
  identifierType: 7,
  startsAt: new Date(startsAt),
  professionalName: 'Dra. Isabel Fuentes',
  specialtyName: 'Cardiología',
  room: 'B1',
});

describe('GetAppointmentsToRemindUseCase', () => {
  it('keeps only future scheduled appointments of patients with registered no-shows', async () => {
    const schedule = {
      dayAppointments: jest.fn().mockResolvedValue([
        appointment('CIT-1', 'PAC-052', 'scheduled', '2026-12-17T10:00:00Z'),
        appointment('CIT-2', 'PAC-100', 'scheduled', '2026-12-17T11:00:00Z'),
        appointment('CIT-5', 'PAC-103', 'scheduled', '2026-12-17T13:00:00Z'),
        appointment('CIT-3', 'PAC-101', 'confirmed', '2026-12-17T12:00:00Z'),
        appointment('CIT-4', 'PAC-102', 'scheduled', '2026-12-16T09:00:00Z'),
      ]),
    } as unknown as ScheduleQueryPort;
    const history = { noShowsByPatient: jest.fn().mockResolvedValue(new Map([['PAC-052', 2], ['PAC-103', 1]])) } as unknown as AttendanceHistoryPort;
    const clock = { now: () => new Date('2026-12-16T12:00:00Z') } as ClockPort;

    const reminders = await new GetAppointmentsToRemindUseCase(schedule, history, clock).execute({ centerId: 'CEN-01', date: '2026-12-17' });

    expect(reminders.map((reminder) => reminder.appointmentId)).toEqual(['CIT-1', 'CIT-5']);
    expect(reminders[1]).toMatchObject({ patientId: 'PAC-103', noShows90d: 1, noShowRisk: false });
    expect(reminders[0]).toMatchObject({ patientId: 'PAC-052', noShows90d: 2, noShowRisk: true, startsAt: '2026-12-17T10:00:00' });
    expect((history.noShowsByPatient as jest.Mock).mock.calls[0][0]).toEqual(['PAC-052', 'PAC-100', 'PAC-103']);
  });
});
