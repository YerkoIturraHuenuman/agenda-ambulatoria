import { ReminderAlreadySentError, ReminderNotFoundError } from '../reminderErrors';

describe('reminder errors', () => {
  it('carry their kind, code and a plain message', () => {
    expect(new ReminderNotFoundError(4)).toMatchObject({ kind: 'not_found', code: 'REMINDER_NOT_FOUND', message: 'No existe el recordatorio 4.' });
    expect(new ReminderAlreadySentError(4)).toMatchObject({ kind: 'conflict', code: 'REMINDER_ALREADY_SENT' });
  });
});
