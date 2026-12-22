export class SlotNotRecoverableError extends Error {
  readonly kind = 'conflict' as const;
  readonly code = 'SLOT_NOT_RECOVERABLE';
  constructor(slotId: number, reason: string) {
    super(`El cupo ${slotId} no se puede recuperar: ${reason}.`);
  }
}
