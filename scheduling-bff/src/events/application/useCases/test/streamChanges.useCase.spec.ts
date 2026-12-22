import { firstValueFrom, Subject, take, toArray } from 'rxjs';
import { ChangeEvent } from '@/shared/application/dto/changeEvent';
import { EventBusPort } from '@/shared/application/ports/eventBus.port';
import { StreamChangesUseCase } from '../streamChanges.useCase';

const event: ChangeEvent = { id: 'e1', type: 'slot.offered', centerId: 'CEN-01', actor: { id: 'USR-01', name: 'C' }, at: '2026-12-16T12:00:00', data: {} };

describe('StreamChangesUseCase', () => {
  afterEach(() => jest.useRealTimers());

  it('forwards the changes of the center as named events', async () => {
    const source = new Subject<ChangeEvent>();
    const eventBus = { stream: () => source.asObservable() } as unknown as EventBusPort;
    const firstEvent = firstValueFrom(new StreamChangesUseCase(eventBus).execute('CEN-01').pipe(take(1)));
    source.next(event);
    expect(await firstEvent).toEqual({ id: 'e1', type: 'change', data: event });
  });

  it('sends a heartbeat and ends when the session expires', async () => {
    jest.useFakeTimers();
    const eventBus = { stream: () => new Subject<ChangeEvent>().asObservable() } as unknown as EventBusPort;
    const expiresAt = Math.floor(Date.now() / 1000) + 60;
    const received = firstValueFrom(new StreamChangesUseCase(eventBus).execute('CEN-01', expiresAt).pipe(toArray()));
    await jest.advanceTimersByTimeAsync(61_000);
    const messages = await received;
    expect(messages.length).toBeGreaterThanOrEqual(2);
    expect(messages[0]).toEqual({ type: 'ping', data: '' });
  });

  it('ends at once when the session already expired', async () => {
    jest.useFakeTimers();
    const eventBus = { stream: () => new Subject<ChangeEvent>().asObservable() } as unknown as EventBusPort;
    const received = firstValueFrom(new StreamChangesUseCase(eventBus).execute('CEN-01', 1).pipe(toArray()));
    await jest.advanceTimersByTimeAsync(10);
    expect(await received).toEqual([]);
  });
});
