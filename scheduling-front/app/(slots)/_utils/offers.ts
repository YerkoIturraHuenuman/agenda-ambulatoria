import type { Offer, RecordedResponse } from '../_types/slots.types';

export const pendingOffer = (offers: Offer[]): Offer | undefined => offers.find((offer) => offer.response === 'pending');

export function responseMessage(recorded: RecordedResponse): { title: string; detail?: string } {
  if (recorded.offer.response === 'accepted') {
    return { title: `${recorded.offer.patientId} aceptó el cupo.`, detail: recorded.createdAppointment ? `Quedó agendado en este horario (cita ${recorded.createdAppointment.id}).` : undefined };
  }
  const reason = recorded.offer.response === 'rejected' ? 'rechazó' : 'no contestó';
  if (recorded.nextOffer) {
    return { title: `${recorded.offer.patientId} ${reason}.`, detail: `Se ofreció a ${recorded.nextOffer.patientId}, la siguiente persona de la lista.` };
  }
  return {
    title: `${recorded.offer.patientId} ${reason}.`,
    detail: recorded.noMoreCandidates ? 'No quedan más personas en la lista para este cupo.' : 'El cupo ya no se puede ofrecer.',
  };
}
