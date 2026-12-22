export type ReminderStatus = 'pending' | 'sent';

export interface Reminder {
  id: number;
  appointmentId: string;
  patientId: string;
  identifierType: number;
  centerId: string;
  appointmentDate: string;
  appointmentStartsAt: Date;
  professional: string;
  specialty: string;
  room: string;
  noShows90d: number;
  noShowRisk: boolean;
  status: ReminderStatus;
  channel: string | null;
  deliveryReference: string | null;
  createdAt: Date;
  sentAt: Date | null;
  sentBy: string | null;
}

export type NewReminder = Pick<
  Reminder,
  | 'appointmentId' | 'patientId' | 'identifierType' | 'centerId' | 'appointmentDate' | 'appointmentStartsAt'
  | 'professional' | 'specialty' | 'room' | 'noShows90d' | 'noShowRisk'
>;
