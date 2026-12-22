export class SlotNotAvailableError extends Error {
  readonly kind = 'conflict' as const;
  readonly code = 'SLOT_NOT_AVAILABLE';
  constructor(slotId: number, reason: 'recovered' | 'expired') {
    super(
      reason === 'recovered'
        ? `El cupo ${slotId} ya fue recuperado.`
        : `El cupo ${slotId} ya no se puede ofrecer: su hora de inicio ya pasó.`,
    );
  }
}
