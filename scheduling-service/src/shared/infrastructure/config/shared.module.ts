import { Global, Module } from '@nestjs/common';
import { ClockPort } from '@/shared/application/ports/clock.port';
import { clockProvider } from './clock.providers';
import { HealthController } from './health.controller';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { ErrorLoggingInterceptor } from '../interceptors/errorLogging.interceptor';
import { HttpLoggingInterceptor } from '../interceptors/httpLogging.interceptor';

@Global()
@Module({
  controllers: [HealthController],
  providers: [
    clockProvider,
    { provide: APP_INTERCEPTOR, useClass: HttpLoggingInterceptor },
    { provide: APP_INTERCEPTOR, useClass: ErrorLoggingInterceptor },
  ],
  exports: [ClockPort],
})
export class SharedModule {}
