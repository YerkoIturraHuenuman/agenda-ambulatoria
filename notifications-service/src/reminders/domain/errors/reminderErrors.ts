export class ReminderNotFoundError extends Error {
  readonly kind = 'not_found' as const;
  readonly code = 'REMINDER_NOT_FOUND';
  constructor(id: number) {
    super(`No existe el recordatorio ${id}.`);
  }
}

export class ReminderAlreadySentError extends Error {
  readonly kind = 'conflict' as const;
  readonly code = 'REMINDER_ALREADY_SENT';
  constructor(id: number) {
    super(`El recordatorio ${id} ya fue enviado.`);
  }
}
