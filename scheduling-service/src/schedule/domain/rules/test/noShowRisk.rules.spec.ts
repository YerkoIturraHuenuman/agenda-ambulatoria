import { NoShowRiskRules } from '../noShowRisk.rules';

describe('R7 · no-show risk', () => {
  it('flags risk from 2 no-shows', () => {
    expect(NoShowRiskRules.isNoShowRisk(0)).toBe(false);
    expect(NoShowRiskRules.isNoShowRisk(1)).toBe(false);
    expect(NoShowRiskRules.isNoShowRisk(2)).toBe(true);
    expect(NoShowRiskRules.isNoShowRisk(5)).toBe(true);
  });

  it('the window is the 90 days up to the reference date, both ends included', () => {
    const ref = new Date('2026-12-16T12:00:00Z');
    expect(NoShowRiskRules.riskWindow(ref)).toEqual({ from: '2026-09-17', to: '2026-12-16' });
  });

  it('CA5: PAC-052 with no-shows on 05-10 and 20-11 falls inside the window of reference 16-12', () => {
    const { from, to } = NoShowRiskRules.riskWindow(new Date('2026-12-16T12:00:00Z'));
    const inside = ['2026-10-05', '2026-11-20'].filter((date) => date >= from && date <= to);
    expect(NoShowRiskRules.isNoShowRisk(inside.length)).toBe(true);
  });
});
