import { WaitlistRules } from '../waitlist.rules';

describe('R3 · waitlist position', () => {
  it('explains the position in plain language', () => {
    expect(WaitlistRules.explainPosition({ priority: 'High', entryDate: '2026-11-28' }, 1, 9)).toContain('en espera desde 28-11-2026');
    expect(WaitlistRules.explainPosition({ priority: 'Medium', entryDate: '2026-11-20' }, 3, 9)).toContain('va 3.º de 9 elegibles');
  });
});
