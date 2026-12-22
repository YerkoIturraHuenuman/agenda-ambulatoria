import { PatientWithAppointmentError } from '../../../../schedule/domain/errors/patientWithAppointment.error';
import { NoShowBeforeStartError } from '../../../../schedule/domain/errors/noShowBeforeStart.error';
import { SlotNotRecoverableError } from '../../../../schedule/domain/errors/slotNotRecoverable.error';
import { InvalidAccessCodeError } from '../../../../users/domain/errors/userErrors';
import { NoCandidatesError, OfferAlreadyAnsweredError, OfferNotFoundError, PendingOfferError } from '../offerErrors';
import { SlotNotAvailableError } from '../slotNotAvailable.error';
import { SlotNotFoundError } from '../slotNotFound.error';

describe('domain errors', () => {
  it.each([
    [new OfferNotFoundError(4), 'not_found', 'OFFER_NOT_FOUND'],
    [new OfferAlreadyAnsweredError(4, 'rejected'), 'conflict', 'OFFER_ALREADY_ANSWERED'],
    [new PendingOfferError(2, 'PAC-1'), 'conflict', 'EXISTING_PENDING_OFFER'],
    [new NoCandidatesError(2), 'conflict', 'NO_CANDIDATES'],
    [new SlotNotAvailableError(2, 'recovered'), 'conflict', 'SLOT_NOT_AVAILABLE'],
    [new SlotNotAvailableError(2, 'expired'), 'conflict', 'SLOT_NOT_AVAILABLE'],
    [new SlotNotFoundError(2), 'not_found', 'SLOT_NOT_FOUND'],
    [new SlotNotRecoverableError(2, 'ya fue recuperado'), 'conflict', 'SLOT_NOT_RECOVERABLE'],
    [new PatientWithAppointmentError('PAC-1', 'CIT-1'), 'conflict', 'PATIENT_WITH_APPOINTMENT_IN_HOURS'],
    [new NoShowBeforeStartError('CIT-1', '2026-12-17T10:00:00'), 'unprocessable', 'NO_SHOW_BEFORE_START'],
    [new InvalidAccessCodeError(), 'unauthorized', 'INVALID_ACCESS_CODE'],
  ])('%s carries its kind and code', (error, kind, code) => {
    expect(error).toMatchObject({ kind, code });
    expect(error.message.length).toBeGreaterThan(10);
  });

  it('names the response in plain Spanish', () => {
    expect(new OfferAlreadyAnsweredError(4, 'rejected').message).toContain('rechazó');
  });
});
