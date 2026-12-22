export type Priority = 'High' | 'Medium' | 'Low';

export interface WaitlistEntry {
  id: number;
  patientId: string;
  identifierType: number;
  specialtyCode: number;
  centerId: string;
  priority: Priority;
  entryDate: string;
}
