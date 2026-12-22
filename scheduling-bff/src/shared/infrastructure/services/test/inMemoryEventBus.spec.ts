import { ChangeEvent } from '../../../application/dto/changeEvent';
import { InMemoryEventBus } from '../inMemoryEventBus';

const event = (centerId: string): ChangeEvent => ({
  id: centerId,
  type: 'slot.offered',
  centerId,
  actor: { id: 'USR-01', name: 'Camila' },
  at: '2026-12-16T12:00:00',
  data: {},
});

describe('InMemoryEventBus', () => {
  it('delivers each event only to the subscribers of its center', () => {
    const eventBus = new InMemoryEventBus();
    const received: string[] = [];
    eventBus.stream('CEN-01').subscribe((event) => received.push(event.id));
    eventBus.publish(event('CEN-01'));
    eventBus.publish(event('CEN-02'));
    expect(received).toEqual(['CEN-01']);
  });
});
