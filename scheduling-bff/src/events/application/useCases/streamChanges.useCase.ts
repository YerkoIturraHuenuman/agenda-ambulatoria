import { Injectable, MessageEvent } from '@nestjs/common';
import { Observable, interval, map, merge, takeUntil, timer } from 'rxjs';
import { EventBusPort } from '@/shared/application/ports/eventBus.port';
import { CHANGE_EVENT_NAME, HEARTBEAT_EVENT_NAME, HEARTBEAT_MS } from '@/shared/infrastructure/constants/events.constants';

@Injectable()
export class StreamChangesUseCase {
  constructor(private readonly eventBus: EventBusPort) {}

  execute(centerId: string, expiresAt?: number): Observable<MessageEvent> {
    const changes = this.eventBus.stream(centerId).pipe(map((event) => ({ id: event.id, type: CHANGE_EVENT_NAME, data: event })));
    const heartbeat = interval(HEARTBEAT_MS).pipe(map(() => ({ type: HEARTBEAT_EVENT_NAME, data: '' })));
    const stream = merge(changes, heartbeat);
    return expiresAt ? stream.pipe(takeUntil(timer(Math.max(0, expiresAt * 1000 - Date.now())))) : stream;
  }
}
