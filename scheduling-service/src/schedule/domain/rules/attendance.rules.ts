export abstract class AttendanceRules {
  static isAppointmentDayReached(startsAt: Date, now: Date): boolean {
    return startsAt.toISOString().slice(0, 10) <= now.toISOString().slice(0, 10);
  }
}
