export class SlotNotFoundError extends Error {
  readonly kind = 'not_found' as const;
  readonly code = 'SLOT_NOT_FOUND';
  constructor(slotId: number | string) {
    super(`No existe el cupo ${slotId}.`);
  }
}
