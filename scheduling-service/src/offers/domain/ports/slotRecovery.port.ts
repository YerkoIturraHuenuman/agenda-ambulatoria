export abstract class SlotRecoveryPort {
  abstract recover(data: {
    slotId: number;
    patientId: string;
    identifierType: number;
    centerId: string;
    specialtyCode: number;
  }): Promise<{ appointmentId: string }>;
}
