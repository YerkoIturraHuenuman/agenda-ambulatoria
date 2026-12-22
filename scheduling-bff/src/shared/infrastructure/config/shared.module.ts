import { Module } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { ErrorLoggingInterceptor } from '../interceptors/errorLogging.interceptor';
import { HttpLoggingInterceptor } from '../interceptors/httpLogging.interceptor';
import { HealthController } from './health.controller';

@Module({
  controllers: [HealthController],
  providers: [
    { provide: APP_INTERCEPTOR, useClass: HttpLoggingInterceptor },
    { provide: APP_INTERCEPTOR, useClass: ErrorLoggingInterceptor },
  ],
})
export class SharedModule {}
