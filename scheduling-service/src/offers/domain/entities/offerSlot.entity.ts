export interface OfferSlot {
  id: number;
  appointmentId: string;
  centerId: string;
  professionalId: string;
  professionalName: string;
  room: string;
  specialtyCode: number;
  specialtyName: string;
  startsAt: Date;
  endsAt: Date;
  status: 'open' | 'recovered';
  releasedAt: Date;
  offersTotal: number;
  pendingOffer: { id: number; patientId: string } | null;
}
