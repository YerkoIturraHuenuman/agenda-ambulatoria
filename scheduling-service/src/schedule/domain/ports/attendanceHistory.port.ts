export abstract class AttendanceHistoryPort {
  abstract noShowsByPatient(
    patientIds: string[],
    from: string,
    to: string,
  ): Promise<Map<string, number>>;
}
