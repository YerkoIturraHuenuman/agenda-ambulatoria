import { OfferRules } from '../offer.rules';

describe('R5 · effect of the response to an offer', () => {
  it('accepting recovers the slot', () => {
    expect(OfferRules.responseEffect('accepted')).toBe('recover_slot');
  });
  it('rejecting or not answering passes the slot to the next person', () => {
    expect(OfferRules.responseEffect('rejected')).toBe('pass_to_next');
    expect(OfferRules.responseEffect('no_answer')).toBe('pass_to_next');
  });
});
