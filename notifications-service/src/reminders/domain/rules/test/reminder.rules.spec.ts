import { ReminderRules } from '../reminder.rules';

describe('Reminder priority reason', () => {
  it('explains the reason in plain language', () => {
    expect(ReminderRules.explainPriority({ noShows90d: 3, noShowRisk: true })).toContain('3 inasistencias');
    expect(ReminderRules.explainPriority({ noShows90d: 1, noShowRisk: false })).toContain('1 inasistencia');
    expect(ReminderRules.explainPriority({ noShows90d: 0, noShowRisk: false })).toContain('Sin inasistencias');
  });
});
