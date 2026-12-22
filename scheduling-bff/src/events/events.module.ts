import { Global, Module } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { EventBusPort } from '@/shared/application/ports/eventBus.port';
import { EmitsChangeInterceptor } from '@/shared/infrastructure/interceptors/emitsChange.interceptor';
import { InMemoryEventBus } from '@/shared/infrastructure/services/inMemoryEventBus';
import { StreamChangesUseCase } from './application/useCases/streamChanges.useCase';
import { EventsController } from './infrastructure/controllers/events.controller';

@Global()
@Module({
  controllers: [EventsController],
  providers: [
    StreamChangesUseCase,
    { provide: EventBusPort, useClass: InMemoryEventBus },
    { provide: APP_INTERCEPTOR, useClass: EmitsChangeInterceptor },
  ],
  exports: [EventBusPort],
})
export class EventsModule {}
