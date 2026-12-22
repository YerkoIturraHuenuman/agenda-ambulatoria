import { DashboardSummaryRules } from '../dashboardSummary.rules';

describe('ratio', () => {
  it('rounds to 3 decimals', () => expect(DashboardSummaryRules.ratio(1, 3)).toBe(0.333));
  it('without data it does not invent a rate', () => expect(DashboardSummaryRules.ratio(0, 0)).toBeNull());
  it('0 of N is 0, not null', () => expect(DashboardSummaryRules.ratio(0, 5)).toBe(0));
});
