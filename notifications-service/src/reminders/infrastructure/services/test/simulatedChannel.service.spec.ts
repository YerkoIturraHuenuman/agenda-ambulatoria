import { base } from '../../../application/useCases/test/sendReminder.useCase.fixtures';
import { SimulatedChannelService } from '../simulatedChannel.service';

describe('SimulatedChannelService', () => {
  it('does not contact anyone and returns a reference per appointment', async () => {
    const service = new SimulatedChannelService();
    jest.spyOn((service as any).logger, 'log').mockImplementation(() => undefined);
    expect(await service.send(base)).toEqual({ channel: 'simulated', reference: 'SIM-CIT-1' });
  });
});
