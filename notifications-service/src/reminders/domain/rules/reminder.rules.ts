import { Reminder } from '../entities/reminder.entity';

export abstract class ReminderRules {
  static explainPriority(reminder: Pick<Reminder, 'noShows90d' | 'noShowRisk'>): string {
    if (reminder.noShowRisk) return `Riesgo de inasistencia: ${reminder.noShows90d} inasistencias en los últimos 90 días.`;
    if (reminder.noShows90d === 1) return '1 inasistencia en los últimos 90 días.';
    return 'Sin inasistencias en los últimos 90 días.';
  }
}
