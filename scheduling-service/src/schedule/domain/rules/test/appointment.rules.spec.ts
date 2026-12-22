import { Appointment, AppointmentStatus } from '../../entities/appointment.entity';
import { APPOINTMENT_STATUSES } from '../../constants/appointment.entity.constants';
import { InvalidTransitionError } from '../../errors/invalidTransition.error';
import { BEFORE } from './appointment.rules.fixtures';
import { AppointmentRules } from '../appointment.rules';

const appointment = (status: AppointmentStatus, startsAt = '2026-12-17T10:00:00Z') =>
  new Appointment('CIT-1', 'CEN-01', 'PROF-01', 'B1', 3, 'PAC-001', new Date(startsAt), 30, status);

describe('R1 · appointment status transitions', () => {
  const allowed: Array<[AppointmentStatus, AppointmentStatus]> = [
    ['scheduled', 'confirmed'],
    ['scheduled', 'cancelled'],
    ['scheduled', 'no_show'],
    ['confirmed', 'arrived'],
    ['confirmed', 'cancelled'],
    ['confirmed', 'no_show'],
    ['arrived', 'attended'],
  ];

  it.each(allowed)('%s → %s is accepted', (from, to) => {
    expect(AppointmentRules.transition(appointment(from), to, BEFORE).appointment.status).toBe(to);
  });

  const rejected = APPOINTMENT_STATUSES.flatMap((fromStatus) => APPOINTMENT_STATUSES.map((toStatus) => [fromStatus, toStatus] as [AppointmentStatus, AppointmentStatus])).filter(
    ([fromStatus, toStatus]) => !allowed.some(([allowedFrom, allowedTo]) => allowedFrom === fromStatus && allowedTo === toStatus),
  );

  it.each(rejected)('%s → %s is rejected', (from, to) => {
    expect(() => AppointmentRules.transition(appointment(from), to, BEFORE)).toThrow(InvalidTransitionError);
  });

  it('CA4: an attended appointment cannot be marked no_show', () => {
    expect(() => AppointmentRules.transition(appointment('attended'), 'no_show', BEFORE)).toThrow(InvalidTransitionError);
  });

  it('the error states which transitions are allowed', () => {
    expect.assertions(1);
    try {
      AppointmentRules.transition(appointment('arrived'), 'cancelled', BEFORE);
    } catch (error) {
      expect((error as InvalidTransitionError).details.allowed).toEqual(['attended']);
    }
  });

  it('does not mutate the original appointment', () => {
    const original = appointment('scheduled');
    AppointmentRules.transition(original, 'confirmed', BEFORE);
    expect(original.status).toBe('scheduled');
  });
});

describe('R2 · slot released by cancellation', () => {
  const startsAt = '2026-12-17T10:00:00Z';

  it('releases with 60 minutes or more notice (exact limit included)', () => {
    expect(AppointmentRules.transition(appointment('confirmed', startsAt), 'cancelled', new Date('2026-12-17T09:00:00Z')).releasesSlot).toBe(true);
    expect(AppointmentRules.transition(appointment('scheduled', startsAt), 'cancelled', new Date('2026-12-16T12:00:00Z')).releasesSlot).toBe(true);
  });

  it('CA3: cancelled 30 minutes before its time, the slot is not offered', () => {
    expect(AppointmentRules.transition(appointment('confirmed', startsAt), 'cancelled', new Date('2026-12-17T09:30:00Z')).releasesSlot).toBe(false);
  });

  it('59 minutes before does not release', () => {
    expect(AppointmentRules.transition(appointment('confirmed', startsAt), 'cancelled', new Date('2026-12-17T09:01:00Z')).releasesSlot).toBe(false);
  });

  it('a no_show never releases a slot', () => {
    expect(AppointmentRules.transition(appointment('confirmed', startsAt), 'no_show', BEFORE).releasesSlot).toBe(false);
  });

  it('other status changes do not release a slot', () => {
    expect(AppointmentRules.transition(appointment('scheduled', startsAt), 'confirmed', BEFORE).releasesSlot).toBe(false);
  });
});
