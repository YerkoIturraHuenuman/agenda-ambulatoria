import { Injectable } from '@nestjs/common';
import { Observable, Subject, filter } from 'rxjs';
import { ChangeEvent } from '../../application/dto/changeEvent';
import { EventBusPort } from '../../application/ports/eventBus.port';

@Injectable()
export class InMemoryEventBus extends EventBusPort {
  private readonly events = new Subject<ChangeEvent>();

  publish(event: ChangeEvent): void {
    this.events.next(event);
  }

  stream(centerId: string): Observable<ChangeEvent> {
    return this.events.pipe(filter((event) => event.centerId === centerId));
  }
}
