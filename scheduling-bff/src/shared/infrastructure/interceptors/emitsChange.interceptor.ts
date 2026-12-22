import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { randomUUID } from 'node:crypto';
import { Observable, tap } from 'rxjs';
import { EventBusPort } from '../../application/ports/eventBus.port';
import { ACTOR_REQUEST_KEY } from '../constants/token.constants';
import { EMITS_CHANGE_KEY } from '../constants/events.constants';
import { EmitsChangeOptions } from './emitsChange.decorator';
import { SessionClaims } from '../../application/dto/sessionClaims';

@Injectable()
export class EmitsChangeInterceptor implements NestInterceptor {
  constructor(
    private readonly reflector: Reflector,
    private readonly eventBus: EventBusPort,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const options = this.reflector.get<EmitsChangeOptions | undefined>(EMITS_CHANGE_KEY, context.getHandler());
    if (!options) return next.handle();

    const request = context.switchToHttp().getRequest();
    const actor: SessionClaims | undefined = request[ACTOR_REQUEST_KEY];

    return next.handle().pipe(
      tap((response) => {
        if (!actor) return;
        this.eventBus.publish({
          id: randomUUID(),
          type: options.type,
          centerId: actor.centerId,
          actor: { id: actor.sub, name: actor.name },
          at: new Date().toISOString(),
          data: options.data(response, request),
        });
      }),
    );
  }
}
