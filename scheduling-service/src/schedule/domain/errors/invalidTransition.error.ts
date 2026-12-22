import { STATUS_LABEL } from '../constants/appointmentStatusLabels.constants';

const label = (status: string): string => STATUS_LABEL[status] ?? status;

export class InvalidTransitionError extends Error {
  readonly kind = 'unprocessable' as const;
  readonly code = 'INVALID_TRANSITION';
  readonly details: { appointmentId: string; from: string; to: string; allowed: string[] };

  constructor(appointmentId: string, from: string, to: string, allowed: string[]) {
    super(
      allowed.length
        ? `La cita ${appointmentId} está "${label(from)}": no puede pasar a "${label(to)}". Desde "${label(from)}" solo se permite: ${allowed.map(label).join(', ')}.`
        : `La cita ${appointmentId} está "${label(from)}" y es un estado final: no puede pasar a "${label(to)}".`,
    );
    this.details = { appointmentId, from, to, allowed };
  }
}
